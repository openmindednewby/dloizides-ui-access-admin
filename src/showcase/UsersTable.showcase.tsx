import React, { useState } from 'react';
import { Text } from 'react-native';

import { UiProvider, type UiTheme } from '@dloizides/ui-feedback';
import { BulkActionBar, TextButton } from '@dloizides/ui-tables';

import { UsersTable } from '../UsersTable/UsersTable';
import type { AdminUserRow, UsersTableCellMarkers, UsersTableLabels } from '../UsersTable/types';

const USERS: AdminUserRow[] = [
  { id: 'u1', email: 'first@example.test', displayName: 'First User', roles: ['admin'], active: true, mfaEnrolled: true },
  { id: 'u2', email: 'second@example.test', displayName: 'Second User', roles: ['viewer'], active: false, mfaEnrolled: false },
  { id: 'u3', email: 'third@example.test', displayName: 'Third User', roles: ['viewer'], active: true, mfaEnrolled: false },
];
const ROLES = ['admin', 'viewer'];
const LABELS: UsersTableLabels = {
  email: 'showcase.users.email', name: 'showcase.users.name', role: 'showcase.users.role', status: 'showcase.users.status',
  active: 'showcase.users.active', disabled: 'showcase.users.disabled', statusHint: 'showcase.users.statusHint',
  empty: 'showcase.users.empty', noMatch: 'showcase.users.noMatch', roleHint: (email) => `showcase.users.roleHint ${email}`,
};
const showKey = (key: string): string => key;
const noop = (): void => undefined;
const MARKERS: UsersTableCellMarkers<AdminUserRow> = {
  identity: (user) => ({ testID: `showcase-user-identity-${user.id}`, dataSet: { roles: user.roles.join(',') } }),
  role: (user) => ({ testID: `showcase-user-role-${user.id}`, dataSet: { userId: user.id } }),
};
const detail = (user: AdminUserRow): React.ReactNode => <Text testID="showcase-users-detail">{user.email}</Text>;

export interface UsersTableShowcaseProps {
  theme: UiTheme;
}

/** Showcase story: the shared users table with role select (never opens the row), row detail, bulk select and the bar over the table. */
export const UsersTableShowcase = ({ theme }: UsersTableShowcaseProps): React.ReactElement => {
  const [selected, setSelected] = useState<readonly string[]>(['u2']);
  const clear = selected.length > 0 ? { label: 'showcase.users.clear', hint: 'showcase.users.clearHint', onPress: () => setSelected([]) } : undefined;
  const bar = <BulkActionBar sticky accessibilityLabel="showcase.users.bulk" actions={<TextButton hint="showcase.users.bulkActHint" label="showcase.users.bulkAct" testID="showcase-users-bulk-act" onPress={noop} />} clear={clear} countText={`${selected.length} showcase.users.selected`} testID="showcase-users-bulk" />;
  return (
    <UiProvider t={showKey} theme={theme}>
      <UsersTable bulkBar={bar} labels={LABELS} renderRowDetail={detail} roleEdit={{ roles: ROLES, onRole: noop }} roleLabel={showKey} selection={{ selectedKeys: selected, onChange: setSelected }} testID="showcase-users-table" users={USERS} />
    </UiProvider>
  );
};

/** Showcase story: the users table with host cell marks, a testID and data attributes on each identity cell and role select. */
export const UsersTableCellMarksShowcase = ({ theme }: UsersTableShowcaseProps): React.ReactElement => (
  <UiProvider t={showKey} theme={theme}>
    <UsersTable cellMarks={MARKERS} labels={LABELS} roleEdit={{ roles: ROLES, onRole: noop }} roleLabel={showKey} testID="showcase-users-marks" users={USERS} />
  </UiProvider>
);
