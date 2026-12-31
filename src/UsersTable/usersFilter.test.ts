import { filterUsers } from './usersFilter';

import type { AdminUserRow } from './types';

const userOf = (email: string, displayName: string, role: string): AdminUserRow => ({ id: email, email, displayName, roles: [role], active: true, mfaEnrolled: false });

const ADA = userOf('ada@one.example', 'Ada Admin', 'admin');
const BEN = userOf('ben@one.example', 'Ben Viewer', 'viewer');
const roleLabel = (user: AdminUserRow): string => (user.roles[0] === 'admin' ? 'Tenant admin' : 'Viewer');

describe('filterUsers', () => {
  it.each([
    ['  ', [ADA, BEN]],
    ['BEN@', [BEN]],
    ['ada adm', [ADA]],
    ['viewer', [BEN]],
    ['zzz', []],
  ])('with the query "%s", returns the users whose email, name or role label holds it', (query, expected) => {
    const users = [ADA, BEN];

    const shown = filterUsers(users, query, roleLabel);

    expect(shown).toEqual(expected);
  });
});
