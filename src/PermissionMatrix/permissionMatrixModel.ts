import { ACCESS_ADMIN_I18N } from '../constants';
import type {
  PermissionMatrixColumn,
  PermissionMatrixGrants,
  PermissionMatrixPermission,
  PermissionMatrixRole,
  PermissionMatrixTranslate,
} from './permissionMatrixTypes';

export function buildPermissionMatrix(
  roles: readonly PermissionMatrixRole[],
  permissions: readonly PermissionMatrixPermission[],
  grants: PermissionMatrixGrants,
): PermissionMatrixColumn[] {
  return roles.map((role) => {
    const held = new Set(grants[role.id] ?? []);
    const cells = permissions.map((permission) => ({ permission, granted: held.has(permission.id) }));
    return { role, cells, grantedCount: cells.filter((cell) => cell.granted).length };
  });
}

export function grantStatusLabel(granted: boolean, t: PermissionMatrixTranslate): string {
  return granted ? t(ACCESS_ADMIN_I18N.permissionsGranted) : t(ACCESS_ADMIN_I18N.permissionsNotGranted);
}

export function cellAccessibilityLabel(
  role: PermissionMatrixRole,
  permission: PermissionMatrixPermission,
  granted: boolean,
  t: PermissionMatrixTranslate,
): string {
  return t(ACCESS_ADMIN_I18N.permissionsCellLabel, role.label, permission.label, grantStatusLabel(granted, t));
}
