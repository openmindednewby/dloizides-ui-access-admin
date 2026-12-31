/**
 * UserManagementPanel — the brand-agnostic, cross-portal in-app user administration
 * surface: a users table plus create / edit / reset-password flows, wired to the
 * host's API by injection.
 *
 * ── WHAT THE HOST OWNS ────────────────────────────────────────────────────────
 * The four writes (`api`), the scope (`isPlatformAdmin`, `assignableRoles`,
 * `tenants`) and the words (`t`). Everything else — the table, the modals, the
 * search, the loading / empty / error states and the success / failure toasts — is
 * the package's. Colours come from the host's `UiProvider` theme.
 *
 * ── SCOPE IS ENFORCED IN TWO PLACES ───────────────────────────────────────────
 * This panel is the UI half. It never OFFERS a role outside `assignableRoles` and
 * never shows a tenant control to a non-platform admin, so a tenant admin is not
 * handed a lever they cannot pull. The backend still authorizes every write — the
 * hidden control is a guardrail, not the gate.
 */
import React, { useMemo, useState } from 'react';

import { StyleSheet, Text, View } from 'react-native';

import { Button } from '@dloizides/ui-buttons';
import { ToastHost } from '@dloizides/ui-feedback';
import { DataTable, FilterBar } from '@dloizides/ui-tables';
import { FormField } from '@dloizides/ui-forms';

import { ACCESS_ADMIN_I18N, ACCESS_ADMIN_TEST_IDS } from '../constants';
import { useAccessAdminPalette, type AccessAdminPalette } from '../theme/useAccessAdminPalette';
import { buildUserColumns } from './buildUserColumns';
import { CreateUserModal } from './CreateUserModal';
import { EditUserModal } from './EditUserModal';
import { ResetPasswordModal } from './ResetPasswordModal';
import { UserPanelActions } from './UserPanelActions';
import { filterUsers } from './userManagementFormat';
import { useUserManagement } from './useUserManagement';
import type { UserManagementPanelProps, UserManagementUser } from './userManagementTypes';

const SPACE_XS = 4;
const SPACE_SM = 8;
const SPACE_MD = 12;
const FONT_SM = 12;
const FONT_MD = 13;
const SEARCH_MIN_WIDTH = 220;

const enum OpenModal {
  None = 'none',
  Create = 'create',
  Edit = 'edit',
  Reset = 'reset',
}

export const UserManagementPanel = ({
  api,
  isPlatformAdmin,
  assignableRoles,
  tenants = [],
  t,
  testID = ACCESS_ADMIN_TEST_IDS.usersPanel,
  extraColumns,
  hideCreated,
  onInvite,
  rowActionsVisible,
  nameReadOnly = false,
}: UserManagementPanelProps): React.ReactElement => {
  const palette = useAccessAdminPalette();
  const styles = useMemo(() => buildStyles(palette), [palette]);

  const controller = useUserManagement(api, t);
  const [query, setQuery] = useState('');
  const [openModal, setOpenModal] = useState<OpenModal>(OpenModal.None);
  const [activeUser, setActiveUser] = useState<UserManagementUser | null>(null);

  const visibleUsers = useMemo(
    () => filterUsers(controller.users, query),
    [controller.users, query],
  );

  const openEdit = (user: UserManagementUser): void => {
    setActiveUser(user);
    setOpenModal(OpenModal.Edit);
  };
  const openReset = (user: UserManagementUser): void => {
    setActiveUser(user);
    setOpenModal(OpenModal.Reset);
  };
  const openRow = (user: UserManagementUser): void => {
    if (rowActionsVisible?.(user) !== false) openEdit(user);
  };
  const closeModal = (): void => setOpenModal(OpenModal.None);
  const canCreate = api.createUser !== undefined;
  const canReset = api.resetPassword !== undefined;

  const columns = useMemo(
    () =>
      buildUserColumns({
        t,
        tenants,
        testIDPrefix: testID,
        onEdit: openEdit,
        onReset: canReset ? openReset : undefined,
        extraColumns,
        hideCreated,
        rowActionsVisible,
      }),
    [t, tenants, testID, canReset, extraColumns, hideCreated, rowActionsVisible],
  );

  return (
    <View style={styles.panel} testID={testID}>
      <ToastHost subscribe={controller.toastSubscribe} toastTestID={`${testID}-toast`} />

      <Text style={styles.heading}>{t(ACCESS_ADMIN_I18N.usersHeading)}</Text>
      <Text style={styles.note}>{t(ACCESS_ADMIN_I18N.usersNote)}</Text>

      <FilterBar
        actions={
          canCreate || onInvite !== undefined ? (
            <UserPanelActions
              t={t}
              testID={testID}
              onCreate={canCreate ? () => setOpenModal(OpenModal.Create) : undefined}
              onInvite={onInvite}
            />
          ) : undefined
        }
        resultsCount={visibleUsers.length}
        resultsLabel={t(ACCESS_ADMIN_I18N.usersResultsLabel)}
        testID={`${testID}-filter-bar`}
      >
        <View style={styles.search}>
          <FormField
            accessibilityLabel={t(ACCESS_ADMIN_I18N.usersSearchLabel)}
            accessibilityHint={t(ACCESS_ADMIN_I18N.usersSearchHint)}
            autoCapitalize="none"
            label={t(ACCESS_ADMIN_I18N.usersSearchLabel)}
            onChangeText={setQuery}
            placeholder={t(ACCESS_ADMIN_I18N.usersSearchPlaceholder)}
            testID={`${testID}-search`}
            value={query}
          />
        </View>
      </FilterBar>

      {controller.loadFailed ? (
        <View style={styles.errorBox} testID={`${testID}-load-error`}>
          <Text style={styles.warning}>{t(ACCESS_ADMIN_I18N.usersLoadError)}</Text>
          <Button
            accessibilityHint={t(ACCESS_ADMIN_I18N.usersRetryHint)}
            accessibilityLabel={t(ACCESS_ADMIN_I18N.usersRetry)}
            label={t(ACCESS_ADMIN_I18N.usersRetry)}
            onPress={controller.reload}
            testID={`${testID}-retry`}
            variant="secondary"
          />
        </View>
      ) : (
        <DataTable
          columns={columns}
          emptyLabel={t(ACCESS_ADMIN_I18N.usersEmpty)}
          keyExtractor={(user) => user.id}
          loading={controller.loading}
          loadingLabel={t(ACCESS_ADMIN_I18N.usersLoading)}
          onRowPress={openRow}
          rows={visibleUsers}
          testID={`${testID}-table`}
          zebra
        />
      )}

      {canCreate ? (
        <CreateUserModal
          assignableRoles={assignableRoles}
          isPlatformAdmin={isPlatformAdmin}
          onCancel={closeModal}
          onSubmit={controller.create}
          t={t}
          tenants={tenants}
          testIDPrefix={`${testID}-create-modal`}
          visible={openModal === OpenModal.Create}
        />
      ) : null}
      <EditUserModal
        assignableRoles={assignableRoles}
        isPlatformAdmin={isPlatformAdmin}
        nameReadOnly={nameReadOnly}
        onCancel={closeModal}
        onSubmit={controller.update}
        t={t}
        tenants={tenants}
        testIDPrefix={`${testID}-edit-modal`}
        user={activeUser}
        visible={openModal === OpenModal.Edit}
      />
      {canReset ? (
        <ResetPasswordModal
          onCancel={closeModal}
          onSubmit={controller.resetPassword}
          t={t}
          testIDPrefix={`${testID}-reset-modal`}
          user={activeUser}
          visible={openModal === OpenModal.Reset}
        />
      ) : null}
    </View>
  );
};

/** Builds the panel styles from the live palette (re-run when the theme changes). */
const buildStyles = (c: AccessAdminPalette) =>
  StyleSheet.create({
    errorBox: {
      backgroundColor: c.panelSurface,
      borderColor: c.border,
      borderRadius: SPACE_SM,
      borderWidth: 1,
      gap: SPACE_SM,
      marginTop: SPACE_SM,
      padding: SPACE_MD,
    },
    heading: { color: c.textPrimary, fontSize: FONT_MD, fontWeight: '700' },
    note: { color: c.textSecondary, fontSize: FONT_SM },
    panel: { gap: SPACE_XS },
    search: { minWidth: SEARCH_MIN_WIDTH },
    warning: { color: c.danger, fontSize: FONT_SM, fontWeight: '600' },
  });
