import React from 'react';

import { StyleSheet } from 'react-native';

import { buildUsersColumns } from './userColumns';

import type { AdminUserRow, UsersTableLabels } from './types';

const LABELS: UsersTableLabels = { email: 'Email', name: 'Name', role: 'Role', status: 'Status', active: 'Active', disabled: 'Disabled', statusHint: 'status', empty: 'none', noMatch: 'no match', roleHint: (email) => `role of ${email}` };
const LONG_EMAIL = `${'a'.repeat(48)}@example-long-domain.test`;
const USER: AdminUserRow = { id: 'u-1', email: LONG_EMAIL, displayName: 'Ana', roles: ['viewer'], active: true };

describe('users table email cell', () => {
  it('with a 60 character email, lets it wrap at any character so a 360 px row card does not widen', () => {
    const email = buildUsersColumns({ labels: LABELS, roleLabel: (role) => role, primaryRole: (user) => user.roles[0] ?? '', testID: 'users' }).find((column) => column.key === 'email');

    const text = (email?.render(USER) as React.ReactElement<{ children: React.ReactElement<{ style: unknown }> }>).props.children;
    const style = StyleSheet.flatten(text.props.style as never) as { overflowWrap?: string; wordBreak?: string } | undefined;

    expect({ overflowWrap: style?.overflowWrap, wordBreak: style?.wordBreak }).toEqual({ overflowWrap: 'anywhere', wordBreak: 'break-word' });
  });
});
