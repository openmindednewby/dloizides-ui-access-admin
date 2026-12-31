import { render } from '@testing-library/react';

import { UsersTable } from './UsersTable';

import type { AdminUserRow, UsersTableCellMarks, UsersTableLabels, UsersTableProps } from './types';

const USER: AdminUserRow = { id: 'u-1', email: 'ana@example.test', displayName: 'Ana', roles: ['viewer'], active: true };
const LABELS: UsersTableLabels = { email: 'Email', name: 'Name', role: 'Role', status: 'Status', active: 'Active', disabled: 'Disabled', statusHint: 'status', empty: 'none', noMatch: 'no match', roleHint: (email) => `role of ${email}` };
const ROLE_EDIT = { roles: ['admin', 'viewer'], onRole: jest.fn() };
const identityMarks = (user: AdminUserRow): UsersTableCellMarks => ({ testID: 'user-identity', dataSet: { roles: user.roles.join(','), ownerId: 'tenant-7' } });
const roleMarks = (user: AdminUserRow): UsersTableCellMarks => ({ testID: 'user-role', dataSet: { userId: user.id } });

const renderTable = (extra: Partial<UsersTableProps<AdminUserRow>>): ReturnType<typeof render> => render(<UsersTable labels={LABELS} roleLabel={(role) => role} testID="users" users={[USER]} {...extra} />);

describe('UsersTable cellMarks', () => {
  it('with identity marks, puts the testID and data attributes on the identity cell', () => {
    const screen = renderTable({ cellMarks: { identity: identityMarks } });

    const cell = screen.getAllByTestId('user-identity')[0];

    expect([cell.getAttribute('data-roles'), cell.getAttribute('data-owner-id'), cell.textContent]).toEqual(['viewer', 'tenant-7', 'ana@example.test']);
  });

  it('with role marks on an editable role, names the select by the given testID and marks its cell', () => {
    const screen = renderTable({ roleEdit: ROLE_EDIT, cellMarks: { role: roleMarks } });

    const select = screen.queryAllByTestId('user-role');

    expect([select.length > 0, screen.queryAllByTestId('users-role-u-1').length, select[0]?.closest('[data-user-id="u-1"]') !== null]).toEqual([true, 0, true]);
  });

  it('with role marks on a read-only role, marks the role cell', () => {
    const screen = renderTable({ cellMarks: { role: roleMarks } });

    const cell = screen.getAllByTestId('user-role')[0];

    expect([cell.getAttribute('data-user-id'), cell.textContent]).toEqual(['u-1', 'viewer']);
  });

  it('without marks, keeps the default role select testID and adds no identity mark', () => {
    const screen = renderTable({ roleEdit: ROLE_EDIT });

    const defaults = screen.queryAllByTestId('users-role-u-1');

    expect([defaults.length > 0, screen.container.querySelector('[data-roles]')]).toEqual([true, null]);
  });
});
