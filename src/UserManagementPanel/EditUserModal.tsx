/**
 * Edit-user modal — role, tenant (platform admin only), active toggle, display name.
 *
 * Seeded from the row being edited and reset whenever a different row opens it, so
 * one user's values never bleed into the next. Like create, the tenant control is
 * withheld from a tenant admin, and the role picker offers only `assignableRoles`.
 */
import React, { useEffect, useState } from 'react';

import { Text, View } from 'react-native';

import { Button } from '@dloizides/ui-buttons';
import { Field, FormField, FormSwitch } from '@dloizides/ui-forms';
import { ModalShell } from '@dloizides/ui-layout';

import { ACCESS_ADMIN_I18N } from '../constants';
import { useAccessAdminPalette } from '../theme/useAccessAdminPalette';
import { PickerField } from './PickerField';
import { modalFormStyles } from './userManagementStyles';
import {
  buildEditPatch,
  isBlockReasonMissing,
  NO_TENANT_VALUE,
  roleOptions,
  tenantOptions,
  tenantValueToId,
} from './userManagementFormat';
import type {
  UserManagementPatch,
  UserManagementTenant,
  UserManagementTranslate,
  UserManagementUser,
} from './userManagementTypes';

export interface EditUserModalProps {
  readonly visible: boolean;
  /** The row being edited, or null while the modal is closed. */
  readonly user: UserManagementUser | null;
  readonly isPlatformAdmin: boolean;
  readonly assignableRoles: readonly string[];
  readonly tenants: readonly UserManagementTenant[];
  readonly t: UserManagementTranslate;
  readonly testIDPrefix: string;
  readonly nameReadOnly?: boolean;
  readonly onSubmit: (
    id: string,
    patch: UserManagementPatch,
  ) => Promise<boolean>;
  readonly onCancel: () => void;
}

export const EditUserModal = ({
  visible,
  user,
  isPlatformAdmin,
  assignableRoles,
  tenants,
  t,
  testIDPrefix,
  nameReadOnly = false,
  onSubmit,
  onCancel,
}: EditUserModalProps): React.ReactElement => {
  const palette = useAccessAdminPalette();
  const [displayName, setDisplayName] = useState('');
  const [role, setRole] = useState('');
  const [tenantValue, setTenantValue] = useState(NO_TENANT_VALUE);
  const [active, setActive] = useState(true);
  const [blockedReason, setBlockedReason] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const userId = user?.id;
  useEffect(() => {
    if (!visible || user === null) return;
    setDisplayName(user.displayName);
    setRole(user.roles[0] ?? '');
    setTenantValue(user.tenantId ?? NO_TENANT_VALUE);
    setActive(user.active);
    setBlockedReason(user.blockedReason ?? '');
    setSubmitting(false);
    // Keyed on the row id, not the object, so a re-fetch that returns an equal user
    // does not stomp an in-progress edit.
  }, [visible, userId, user]);

  const wasActive = user?.active ?? true;
  const canSubmit =
    !submitting &&
    (nameReadOnly || displayName.trim() !== '') &&
    role !== '' &&
    !isBlockReasonMissing(wasActive, active, blockedReason);

  const handleSubmit = async (): Promise<void> => {
    if (user === null) return;
    setSubmitting(true);
    const patch = buildEditPatch({
      displayName: nameReadOnly ? undefined : displayName,
      role,
      wasActive,
      active,
      blockedReason,
      tenantId: isPlatformAdmin ? tenantValueToId(tenantValue) : undefined,
    });
    const ok = await onSubmit(user.id, patch);
    setSubmitting(false);
    if (ok) onCancel();
  };

  const submitIfReady = (): void => {
    if (canSubmit) void handleSubmit();
  };

  return (
    <ModalShell onCancel={onCancel} title={t(ACCESS_ADMIN_I18N.usersEditTitle)} visible={visible}>
      <View style={modalFormStyles.body} testID={testIDPrefix}>
        {nameReadOnly ? (
          <Field label={t(ACCESS_ADMIN_I18N.usersFieldDisplayName)}>
            <Text style={{ color: palette.textPrimary }} testID={`${testIDPrefix}-display-name-text`}>{displayName}</Text>
          </Field>
        ) : (
          <FormField
            label={t(ACCESS_ADMIN_I18N.usersFieldDisplayName)}
            onChangeText={setDisplayName}
            onSubmitEditing={submitIfReady}
            placeholder={t(ACCESS_ADMIN_I18N.usersDisplayNamePlaceholder)}
            required
            testID={`${testIDPrefix}-display-name`}
            value={displayName}
          />
        )}
        <PickerField
          hint={t(ACCESS_ADMIN_I18N.usersRolePickerHint)}
          label={t(ACCESS_ADMIN_I18N.usersFieldRole)}
          onChange={setRole}
          options={roleOptions(assignableRoles)}
          placeholder={t(ACCESS_ADMIN_I18N.usersRolePlaceholder)}
          testID={`${testIDPrefix}-role`}
          value={role}
        />
        {isPlatformAdmin ? (
          <PickerField
            hint={t(ACCESS_ADMIN_I18N.usersTenantPickerHint)}
            label={t(ACCESS_ADMIN_I18N.usersFieldTenant)}
            onChange={setTenantValue}
            options={tenantOptions(tenants, t)}
            placeholder={t(ACCESS_ADMIN_I18N.usersTenantPlaceholder)}
            testID={`${testIDPrefix}-tenant`}
            value={tenantValue}
          />
        ) : null}
        <FormSwitch
          accessibilityHint={t(ACCESS_ADMIN_I18N.usersActiveToggleHint)}
          label={t(ACCESS_ADMIN_I18N.usersFieldActive)}
          onValueChange={setActive}
          testID={`${testIDPrefix}-active`}
          value={active}
        />
        {active ? null : (
          <FormField
            accessibilityHint={t(ACCESS_ADMIN_I18N.usersBlockedReasonHint)}
            label={t(ACCESS_ADMIN_I18N.usersFieldBlockedReason)}
            onChangeText={setBlockedReason}
            onSubmitEditing={submitIfReady}
            placeholder={t(ACCESS_ADMIN_I18N.usersBlockedReasonPlaceholder)}
            required={wasActive}
            testID={`${testIDPrefix}-blocked-reason`}
            value={blockedReason}
          />
        )}
        <View style={modalFormStyles.actions}>
          <Button
            accessibilityHint={t(ACCESS_ADMIN_I18N.usersSubmitSaveHint)}
            accessibilityLabel={t(ACCESS_ADMIN_I18N.usersSubmitSave)}
            disabled={!canSubmit}
            label={t(ACCESS_ADMIN_I18N.usersSubmitSave)}
            loading={submitting}
            onPress={handleSubmit}
            testID={`${testIDPrefix}-submit`}
          />
          <Button
            accessibilityHint={t(ACCESS_ADMIN_I18N.usersCancelHint)}
            accessibilityLabel={t(ACCESS_ADMIN_I18N.usersCancel)}
            disabled={submitting}
            label={t(ACCESS_ADMIN_I18N.usersCancel)}
            onPress={onCancel}
            testID={`${testIDPrefix}-cancel`}
            variant="secondary"
          />
        </View>
      </View>
    </ModalShell>
  );
};
