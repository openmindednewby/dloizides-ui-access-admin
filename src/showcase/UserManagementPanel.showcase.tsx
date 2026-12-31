import React from 'react';

import { UiProvider, type UiTheme } from '@dloizides/ui-feedback';

import { EditUserModal } from '../UserManagementPanel/EditUserModal';
import { UserManagementPanel } from '../UserManagementPanel/UserManagementPanel';
import type { UserManagementApi, UserManagementUser } from '../UserManagementPanel/userManagementTypes';

const USERS: UserManagementUser[] = [
  { id: 'u1', email: 'first@example.test', displayName: 'First User', roles: ['admin'], tenantId: null, active: true },
  { id: 'u2', email: 'second@example.test', displayName: 'Second User', roles: ['viewer'], tenantId: null, active: false },
  { id: 'u3', email: 'locked@example.test', displayName: 'Locked User', roles: ['owner'], tenantId: null, active: true },
];
const LOCKED_ID = 'u3';
const rowActionsVisible = (user: UserManagementUser): boolean => user.id !== LOCKED_ID;
const SHOWCASE_API: UserManagementApi = {
  listUsers: () => Promise.resolve(USERS),
  createUser: () => Promise.resolve(),
  updateUser: () => Promise.resolve(),
};
const EXTRA_COLUMNS = [{ key: 'extra', header: 'showcase.users.extraColumn', render: (user: UserManagementUser) => `showcase.users.extra.${user.id}` }];
const ROLES = ['admin', 'viewer'];
const showKey = (key: string): string => key;
const noop = (): void => undefined;
const saved = (): Promise<boolean> => Promise.resolve(true);

export interface UserManagementPanelShowcaseProps {
  theme: UiTheme;
}

/** Showcase story: UserManagementPanel with a host extra column, the Created column hidden, an Invite action, a name that cannot be edited and one row without actions. */
export const UserManagementPanelShowcase = ({ theme }: UserManagementPanelShowcaseProps): React.ReactElement => (
  <UiProvider t={showKey} theme={theme}>
    <UserManagementPanel hideCreated nameReadOnly api={SHOWCASE_API} assignableRoles={ROLES} extraColumns={EXTRA_COLUMNS} isPlatformAdmin={false} t={showKey} testID="showcase-user-management" onInvite={noop} rowActionsVisible={rowActionsVisible} />
  </UiProvider>
);

/** Showcase story: the edit form open on a user whose name the host cannot store, so the name is text. */
export const UserManagementEditShowcase = ({ theme }: UserManagementPanelShowcaseProps): React.ReactElement => (
  <UiProvider t={showKey} theme={theme}>
    <EditUserModal nameReadOnly visible assignableRoles={ROLES} isPlatformAdmin={false} t={showKey} tenants={[]} testIDPrefix="showcase-user-edit" user={USERS[0] ?? null} onCancel={noop} onSubmit={saved} />
  </UiProvider>
);
