/**
 * The user table's columns, including the per-row Edit / Reset-password actions.
 *
 * A builder (not a constant) because the cells close over the host's `t`, the
 * tenant labels, and the row callbacks. Kept beside the panel so the component body
 * stays about wiring, not cell rendering.
 */
import { View } from 'react-native';

import { Button } from '@dloizides/ui-buttons';
import type { DataTableColumn } from '@dloizides/ui-tables';

import { ACCESS_ADMIN_I18N } from '../constants';
import { activeLabel, createdLabel, rolesLabel, tenantLabel } from './userManagementFormat';
import type {
  UserManagementTenant,
  UserManagementTranslate,
  UserManagementUser,
} from './userManagementTypes';

const ACTIONS_GAP = 8;
const CREATED_KEY = 'created';

export interface UserColumnDeps {
  readonly t: UserManagementTranslate;
  readonly tenants: readonly UserManagementTenant[];
  readonly testIDPrefix: string;
  readonly onEdit: (user: UserManagementUser) => void;
  readonly onReset?: (user: UserManagementUser) => void;
  readonly extraColumns?: ReadonlyArray<DataTableColumn<UserManagementUser>>;
  readonly hideCreated?: boolean;
  readonly rowActionsVisible?: (user: UserManagementUser) => boolean;
}

const allRowsVisible = (): boolean => true;

export function buildUserColumns({
  t,
  tenants,
  testIDPrefix,
  onEdit,
  onReset,
  extraColumns = [],
  hideCreated = false,
  rowActionsVisible = allRowsVisible,
}: UserColumnDeps): ReadonlyArray<DataTableColumn<UserManagementUser>> {
  const columns: Array<DataTableColumn<UserManagementUser>> = [
    {
      key: 'email',
      header: t(ACCESS_ADMIN_I18N.usersColEmail),
      render: (user) => user.email,
    },
    {
      key: 'displayName',
      header: t(ACCESS_ADMIN_I18N.usersColDisplayName),
      render: (user) => user.displayName,
    },
    {
      key: 'roles',
      header: t(ACCESS_ADMIN_I18N.usersColRoles),
      render: (user) => rolesLabel(user.roles, t),
    },
    {
      key: 'tenant',
      header: t(ACCESS_ADMIN_I18N.usersColTenant),
      render: (user) => tenantLabel(user.tenantId, tenants, t),
    },
    {
      key: 'active',
      header: t(ACCESS_ADMIN_I18N.usersColActive),
      render: (user) => activeLabel(user.active, t),
    },
    {
      key: CREATED_KEY,
      header: t(ACCESS_ADMIN_I18N.usersColCreated),
      render: (user) => createdLabel(user.createdAt, t),
    },
  ];
  const shown = hideCreated ? columns.filter((column) => column.key !== CREATED_KEY) : columns;
  return [
    ...shown,
    ...extraColumns,
    {
      key: 'actions',
      header: t(ACCESS_ADMIN_I18N.usersColActions),
      render: (user) => !rowActionsVisible(user) ? null : (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: ACTIONS_GAP }}>
          <Button
            accessibilityHint={t(ACCESS_ADMIN_I18N.usersEditHint)}
            accessibilityLabel={t(ACCESS_ADMIN_I18N.usersEdit)}
            label={t(ACCESS_ADMIN_I18N.usersEdit)}
            onPress={() => onEdit(user)}
            size="sm"
            testID={`${testIDPrefix}-edit-${user.id}`}
            variant="secondary"
          />
          {onReset !== undefined ? (
              <Button
              accessibilityHint={t(ACCESS_ADMIN_I18N.usersResetHint)}
              accessibilityLabel={t(ACCESS_ADMIN_I18N.usersReset)}
              label={t(ACCESS_ADMIN_I18N.usersReset)}
              onPress={() => onReset(user)}
              size="sm"
              testID={`${testIDPrefix}-reset-${user.id}`}
              variant="secondary"
            />
          ) : null}
        </View>
      ),
    },
  ];
}
