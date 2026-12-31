import { fireEvent, render } from '@testing-library/react';

import { UsersTable } from './UsersTable';

import type { AdminUserRow, UsersTableLabels } from './types';

const USER: AdminUserRow = { id: 'u-1', email: 'ana@example.test', displayName: 'Ana', roles: ['viewer'], active: true, mfaEnrolled: false };
const LABELS: UsersTableLabels = { email: 'Email', name: 'Name', role: 'Role', status: 'Status', active: 'Active', disabled: 'Disabled', statusHint: 'status', empty: 'none', noMatch: 'no match', roleHint: (email) => `role of ${email}` };
const showRole = (role: string): string => role;
const detail = (): React.ReactNode => <span data-testid="user-detail">detail</span>;

const renderTable = (): ReturnType<typeof render> => render(<UsersTable labels={LABELS} renderRowDetail={detail} roleEdit={{ roles: ['admin', 'viewer'], onRole: jest.fn() }} roleLabel={showRole} testID="users" users={[USER]} />);

describe('UsersTable row open', () => {
  it('with the row pressed, opens that user record under the row', () => {
    const screen = renderTable();

    fireEvent.click(screen.getAllByTestId('users-row-u-1')[0]);

    expect(screen.queryByTestId('user-detail')).not.toBeNull();
  });

  it.each(['click', 'keyDown'] as const)('with a %s on the role select, leaves the row closed', (eventName) => {
    const screen = renderTable();

    fireEvent[eventName](screen.getAllByTestId(/^users-role-u-1/)[0], { key: 'Enter' });

    expect(screen.queryByTestId('user-detail')).toBeNull();
  });
});
