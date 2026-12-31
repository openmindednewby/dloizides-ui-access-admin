export type PermissionMatrixTranslate = (key: string, p1?: string, p2?: string, p3?: string) => string;

export interface PermissionMatrixRole {
  readonly id: string;
  readonly label: string;
}

export interface PermissionMatrixPermission {
  readonly id: string;
  readonly label: string;
}

export type PermissionMatrixGrants = Readonly<Record<string, readonly string[] | undefined>>;

export interface PermissionMatrixCell {
  readonly permission: PermissionMatrixPermission;
  readonly granted: boolean;
}

export interface PermissionMatrixColumn {
  readonly role: PermissionMatrixRole;
  readonly cells: readonly PermissionMatrixCell[];
  readonly grantedCount: number;
}

export interface PermissionMatrixProps {
  readonly roles: readonly PermissionMatrixRole[];
  readonly permissions: readonly PermissionMatrixPermission[];
  readonly grants: PermissionMatrixGrants;
  readonly t: PermissionMatrixTranslate;
  readonly testID?: string;
}
