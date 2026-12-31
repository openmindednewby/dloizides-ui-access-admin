import React from 'react';

import { StyleSheet } from 'react-native';

import { CellText, type DataTableColumn } from '@dloizides/ui-tables';

import { MarkedCell } from './MarkedCell';
import { RoleSelect } from './RoleSelect';
import { UserStatusBadge } from './UserStatusBadge';

import type { AdminUserRow, UsersTableProps } from './types';

const EMAIL_MIN_WIDTH = 120;
const NAME_MIN_WIDTH = 76;
const ROLE_MIN_WIDTH = 160;
const STATUS_MIN_WIDTH = 66;
const EMAIL_WEIGHT = 2;
const NAME_WEIGHT = 1.2;
const styles = StyleSheet.create({ email: { overflowWrap: 'anywhere', wordBreak: 'break-word' } as object });

type ColumnInputs<T extends AdminUserRow> = Pick<UsersTableProps<T>, 'labels' | 'roleLabel' | 'roleEdit' | 'extraColumns' | 'cellMarks' | 'testID'> & { primaryRole: (user: T) => string };

function roleCell<T extends AdminUserRow>(user: T, inputs: ColumnInputs<T>): React.ReactNode {
  const role = inputs.primaryRole(user);
  const edit = inputs.roleEdit;
  const marks = inputs.cellMarks?.role?.(user);
  if (edit === undefined) return <MarkedCell marks={marks}><CellText>{inputs.roleLabel(role)}</CellText></MarkedCell>;
  const selectTestID = marks?.testID ?? `${inputs.testID}-role-${user.id}`;
  const select = <RoleSelect label={inputs.labels.roleHint(user.email)} roleLabel={inputs.roleLabel} roles={edit.roles} testID={selectTestID} value={role} onChange={(next) => edit.onRole(user, next)} />;
  return <MarkedCell marks={marks === undefined ? undefined : { dataSet: marks.dataSet }}>{select}</MarkedCell>;
}

/** Email, name, role (a select when roles are editable), status, then the host's own columns. */
export function buildUsersColumns<T extends AdminUserRow>(inputs: ColumnInputs<T>): ReadonlyArray<DataTableColumn<T>> {
  const { labels, testID } = inputs;
  return [
    { key: 'email', header: labels.email, weight: EMAIL_WEIGHT, minWidth: EMAIL_MIN_WIDTH, render: (user) => <MarkedCell marks={inputs.cellMarks?.identity?.(user)}><CellText style={styles.email}>{user.email}</CellText></MarkedCell> },
    { key: 'name', header: labels.name, weight: NAME_WEIGHT, minWidth: NAME_MIN_WIDTH, render: (user) => <CellText>{user.displayName}</CellText> },
    { key: 'role', header: labels.role, minWidth: ROLE_MIN_WIDTH, render: (user) => roleCell(user, inputs) },
    { key: 'status', header: labels.status, minWidth: STATUS_MIN_WIDTH, render: (user) => <UserStatusBadge active={user.active} activeLabel={labels.active} disabledLabel={labels.disabled} hint={labels.statusHint} testID={`${testID}-status-${user.id}`} /> },
    ...(inputs.extraColumns ?? []),
  ];
}
