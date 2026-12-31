/**
 * The pure presentation + selection rules — no DOM. These decide what an empty
 * tenant/roles cell reads as, which users a search matches, and how a picker's
 * string value maps back to the API's `string | null`.
 */
import { ACCESS_ADMIN_I18N } from '../constants';
import {
  NO_TENANT_VALUE,
  activeLabel,
  buildEditPatch,
  createdLabel,
  filterUsers,
  isBlockReasonMissing,
  roleOptions,
  rolesLabel,
  tenantLabel,
  tenantOptions,
  tenantValueToId,
} from './userManagementFormat';
import type { UserManagementUser } from './userManagementTypes';

const t = (key: string): string => key;

const user = (over: Partial<UserManagementUser> = {}): UserManagementUser => ({
  id: 'u1',
  email: 'ada@x.test',
  displayName: 'Ada',
  roles: ['editor'],
  tenantId: 't1',
  active: true,
  ...over,
});

const TENANTS = [
  { id: 't1', label: 'Tenant One' },
  { id: 't2', label: 'Tenant Two' },
];

describe('rolesLabel', () => {
  it('joins multiple roles', () => {
    expect(rolesLabel(['viewer', 'editor'], t)).toBe('viewer, editor');
  });
  it('falls back to the "no roles" key when empty', () => {
    expect(rolesLabel([], t)).toBe(ACCESS_ADMIN_I18N.usersNoRoles);
  });
});

describe('tenantLabel', () => {
  it('resolves a known tenant to its label', () => {
    expect(tenantLabel('t2', TENANTS, t)).toBe('Tenant Two');
  });
  it('reads a null tenant as the "no tenant" key (platform-level)', () => {
    expect(tenantLabel(null, TENANTS, t)).toBe(ACCESS_ADMIN_I18N.usersTenantNone);
  });
  it('falls back to the raw id for an unknown tenant rather than blank', () => {
    expect(tenantLabel('t9', TENANTS, t)).toBe('t9');
  });
});

describe('activeLabel', () => {
  it('maps the boolean to the right key', () => {
    expect(activeLabel(true, t)).toBe(ACCESS_ADMIN_I18N.usersActiveYes);
    expect(activeLabel(false, t)).toBe(ACCESS_ADMIN_I18N.usersActiveNo);
  });
});

describe('createdLabel', () => {
  it('formats an ISO timestamp to a plain date', () => {
    expect(createdLabel('2026-01-02T10:00:00.000Z', t)).toBe('2026-01-02');
  });
  it('reads a missing timestamp as the "unknown" key', () => {
    expect(createdLabel(undefined, t)).toBe(ACCESS_ADMIN_I18N.usersCreatedUnknown);
  });
  it('reads an unparseable timestamp as the "unknown" key', () => {
    expect(createdLabel('not-a-date', t)).toBe(ACCESS_ADMIN_I18N.usersCreatedUnknown);
  });
});

describe('filterUsers', () => {
  const users = [
    user({ id: 'u1', email: 'ada@x.test', displayName: 'Ada', roles: ['editor'] }),
    user({ id: 'u2', email: 'grace@x.test', displayName: 'Grace Hopper', roles: ['viewer'] }),
  ];

  it('returns everything for an empty query', () => {
    expect(filterUsers(users, '   ')).toHaveLength(2);
  });
  it('matches on email', () => {
    expect(filterUsers(users, 'grace@').map((u) => u.id)).toEqual(['u2']);
  });
  it('matches on display name, case-insensitively', () => {
    expect(filterUsers(users, 'hopper').map((u) => u.id)).toEqual(['u2']);
  });
  it('matches on a role name', () => {
    expect(filterUsers(users, 'editor').map((u) => u.id)).toEqual(['u1']);
  });
});

describe('tenantOptions', () => {
  it('leads with the "no tenant" sentinel then every tenant', () => {
    const options = tenantOptions(TENANTS, t);
    expect(options[0]).toEqual({ label: ACCESS_ADMIN_I18N.usersTenantNone, value: NO_TENANT_VALUE });
    expect(options.map((o) => o.value)).toEqual([NO_TENANT_VALUE, 't1', 't2']);
  });
});

describe('roleOptions', () => {
  it('maps each assignable role to a label/value pair and nothing else', () => {
    expect(roleOptions(['viewer', 'editor'])).toEqual([
      { label: 'viewer', value: 'viewer' },
      { label: 'editor', value: 'editor' },
    ]);
  });
});

describe('tenantValueToId', () => {
  it('maps the sentinel to null and a real id to itself', () => {
    expect(tenantValueToId(NO_TENANT_VALUE)).toBeNull();
    expect(tenantValueToId('t2')).toBe('t2');
  });
});

describe('isBlockReasonMissing', () => {
  it('when an active user is blocked with a blank reason, returns true', () => {
    const reason = '   ';

    const missing = isBlockReasonMissing(true, false, reason);

    expect(missing).toBe(true);
  });

  it('when an already blocked user stays blocked with no reason, returns false', () => {
    const reason = '';

    const missing = isBlockReasonMissing(false, false, reason);

    expect(missing).toBe(false);
  });

  it('with an active user and no reason, returns false', () => {
    const reason = '';

    const missing = isBlockReasonMissing(true, true, reason);

    expect(missing).toBe(false);
  });
});

describe('buildEditPatch', () => {
  it('when an active user is blocked, sends the trimmed reason', () => {
    const input = { displayName: ' Ada ', role: 'editor', wasActive: true, active: false, blockedReason: ' fraud check ', tenantId: undefined };

    const patch = buildEditPatch(input);

    expect(patch).toEqual({ displayName: 'Ada', role: 'editor', active: false, blockedReason: 'fraud check' });
  });

  it('when an already blocked user is edited, omits the reason', () => {
    const input = { displayName: 'Ada', role: 'editor', wasActive: false, active: false, blockedReason: 'old', tenantId: undefined };

    const patch = buildEditPatch(input);

    expect(patch).toEqual({ displayName: 'Ada', role: 'editor', active: false });
  });

  it('with an active user and a platform tenant, omits the reason and keeps the tenant', () => {
    const input = { displayName: 'Ada', role: 'editor', wasActive: true, active: true, blockedReason: 'old', tenantId: null };

    const patch = buildEditPatch(input);

    expect(patch).toEqual({ displayName: 'Ada', role: 'editor', active: true, tenantId: null });
  });
});
