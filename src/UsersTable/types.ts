import type React from 'react';

import type { DataTableColumn } from '@dloizides/ui-tables';

/** The user fields the shared users table reads; a host row may carry more. */
export interface AdminUserRow {
  id: string;
  email: string;
  displayName: string;
  roles: readonly string[];
  active: boolean;
  mfaEnrolled?: boolean;
}

/** Already-translated text for the users table. */
export interface UsersTableLabels {
  email: string;
  name: string;
  role: string;
  status: string;
  active: string;
  disabled: string;
  statusHint: string;
  empty: string;
  noMatch: string;
  roleHint: (email: string) => string;
}

export interface UsersTableRoleEdit<T extends AdminUserRow> {
  roles: readonly string[];
  onRole: (user: T, role: string) => void;
}

export interface UsersTableSelection {
  selectedKeys: readonly string[];
  onChange: (selectedKeys: readonly string[]) => void;
}

/** Per-row marks a host puts on a cell: a testID and data attributes (`dataSet` keys become `data-*`). */
export interface UsersTableCellMarks {
  testID?: string;
  dataSet?: Readonly<Record<string, string>>;
}

/** Opt-in per-row marks for the identity (email) cell and the role cell or select; unset keeps the defaults. */
export interface UsersTableCellMarkers<T extends AdminUserRow> {
  identity?: (user: T) => UsersTableCellMarks;
  role?: (user: T) => UsersTableCellMarks;
}

export interface UsersTableProps<T extends AdminUserRow> {
  users: readonly T[] | null;
  labels: UsersTableLabels;
  roleLabel: (role: string) => string;
  primaryRole?: (user: T) => string;
  roleEdit?: UsersTableRoleEdit<T>;
  extraColumns?: ReadonlyArray<DataTableColumn<T>>;
  renderRowDetail?: (user: T) => React.ReactNode;
  selection?: UsersTableSelection;
  bulkBar?: React.ReactNode;
  searching?: boolean;
  cellMarks?: UsersTableCellMarkers<T>;
  testID: string;
}
