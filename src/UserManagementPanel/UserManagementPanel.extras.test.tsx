import { fireEvent, screen, waitFor } from '@testing-library/react';

import { renderWithUi, testTranslate } from '../__testing__/renderWithUi';

import { ACCESS_ADMIN_I18N } from '../constants';
import { UserManagementPanel } from './UserManagementPanel';
import type { UserManagementApi, UserManagementUser } from './userManagementTypes';

const TID = 'um';
const USER: UserManagementUser = { id: 'u1', email: 'ada@x.test', displayName: 'Ada', roles: [], tenantId: null, active: true, createdAt: '2026-01-02T00:00:00.000Z' };
const LOCKED: UserManagementUser = { id: 'u2', email: 'bo@x.test', displayName: 'Bo', roles: [], tenantId: null, active: true };
const EXTRA_COLUMN = { key: 'billed', header: 'Billed', render: (user: UserManagementUser) => `billed-${user.id}` };

function api(users: UserManagementUser[] = [USER]): UserManagementApi {
  return { listUsers: jest.fn().mockResolvedValue(users), updateUser: jest.fn().mockResolvedValue(undefined), resetPassword: jest.fn().mockResolvedValue(undefined) };
}

const notLocked = (user: UserManagementUser): boolean => user.id !== LOCKED.id;

describe('UserManagementPanel extras', () => {
  it('with extra columns, shows the host cell for each user', async () => {
    renderWithUi(<UserManagementPanel api={api()} assignableRoles={[]} extraColumns={[EXTRA_COLUMN]} isPlatformAdmin={false} t={testTranslate} testID={TID} />);

    const cell = await screen.findByText('billed-u1');

    expect(cell).toBeInTheDocument();
  });

  it('with hideCreated, leaves out the Created column', async () => {
    renderWithUi(<UserManagementPanel hideCreated api={api()} assignableRoles={[]} isPlatformAdmin={false} t={testTranslate} testID={TID} />);
    await screen.findByText('ada@x.test');

    const header = screen.queryByText(testTranslate(ACCESS_ADMIN_I18N.usersColCreated));

    expect(header).toBeNull();
  });

  it('with onInvite and no createUser, the Invite button calls onInvite', async () => {
    const onInvite = jest.fn();
    renderWithUi(<UserManagementPanel api={api()} assignableRoles={[]} isPlatformAdmin={false} t={testTranslate} testID={TID} onInvite={onInvite} />);
    await screen.findByText('ada@x.test');

    fireEvent.click(screen.getByTestId(`${TID}-invite`));

    expect(onInvite).toHaveBeenCalledTimes(1);
    expect(screen.queryByTestId(`${TID}-create`)).toBeNull();
  });

  it('with rowActionsVisible false for a row, leaves out its Edit and Reset buttons and keeps the others', async () => {
    renderWithUi(<UserManagementPanel api={api([USER, LOCKED])} assignableRoles={[]} isPlatformAdmin={false} rowActionsVisible={notLocked} t={testTranslate} testID={TID} />);

    await screen.findByText('bo@x.test');

    expect(screen.queryByTestId(`${TID}-edit-u2`)).toBeNull();
    expect(screen.queryByTestId(`${TID}-reset-u2`)).toBeNull();
    expect(screen.getByTestId(`${TID}-edit-u1`)).toBeInTheDocument();
    expect(screen.getByTestId(`${TID}-reset-u1`)).toBeInTheDocument();
  });

  it('with rowActionsVisible false for a row, pressing that row opens no edit view', async () => {
    renderWithUi(<UserManagementPanel api={api([USER, LOCKED])} assignableRoles={[]} isPlatformAdmin={false} rowActionsVisible={notLocked} t={testTranslate} testID={TID} />);
    await screen.findByText('bo@x.test');

    fireEvent.click(screen.getByTestId(`${TID}-table-row-u2`));

    expect(screen.queryByTestId(`${TID}-edit-modal-display-name`)).toBeNull();
  });

  it('with nameReadOnly, shows the name as text and saves the change without a name', async () => {
    const host = api([{ ...USER, roles: ['viewer'] }]);
    renderWithUi(<UserManagementPanel nameReadOnly api={host} assignableRoles={['viewer']} isPlatformAdmin={false} t={testTranslate} testID={TID} />);
    fireEvent.click(await screen.findByTestId(`${TID}-edit-u1`));
    const shown = screen.getByTestId(`${TID}-edit-modal-display-name-text`).textContent;

    fireEvent.click(screen.getByTestId(`${TID}-edit-modal-submit`));

    await waitFor(() => expect(host.updateUser).toHaveBeenCalledWith('u1', { role: 'viewer', active: true }));
    expect(shown).toBe('Ada');
    expect(screen.queryByTestId(`${TID}-edit-modal-display-name`)).toBeNull();
  });
});
