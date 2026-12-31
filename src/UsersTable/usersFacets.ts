import type { FacetValues } from '@dloizides/ui-tables';

import type { AdminUserRow } from './types';

export const USER_FACET_ROLE = 'role';
export const USER_FACET_STATUS = 'status';
export const USER_FACET_MFA = 'mfa';
export const USER_STATUS_VALUES = ['active', 'disabled'] as const;
export const USER_MFA_VALUES = ['setUp', 'notSetUp', 'exempt'] as const;
const USER_FACET_KEYS = [USER_FACET_ROLE, USER_FACET_STATUS, USER_FACET_MFA];

/** The host rules a users filter matches with: who is exempt from the second factor, and a user's primary role. */
export interface UserFacetRules<T extends AdminUserRow> {
  isExempt: (user: T) => boolean;
  primaryRole: (user: T) => string;
}

/** The first role a user holds, or an empty string. */
export const firstRole = (user: AdminUserRow): string => user.roles[0] ?? '';

function mfaValue<T extends AdminUserRow>(user: T, rules: UserFacetRules<T>): string {
  if (rules.isExempt(user)) return 'exempt';
  return user.mfaEnrolled === true ? 'setUp' : 'notSetUp';
}

/** The value a users filter matches on: the primary role, active / disabled, or setUp / notSetUp / exempt. */
export function userFacetValue<T extends AdminUserRow>(user: T, key: string, rules: UserFacetRules<T>): string {
  if (key === USER_FACET_STATUS) return user.active ? 'active' : 'disabled';
  if (key === USER_FACET_MFA) return mfaValue(user, rules);
  return rules.primaryRole(user);
}

/** True when any users filter has a value picked. */
export function hasFacetFilter(values: FacetValues): boolean {
  return Object.values(values).some((picked) => (picked?.length ?? 0) > 0);
}

/** The users matching every picked filter; a filter with nothing picked keeps every user. */
export function filterByFacets<T extends AdminUserRow>(users: readonly T[], values: FacetValues, rules: UserFacetRules<T>): T[] {
  return users.filter((user) => USER_FACET_KEYS.every((key) => {
    const picked = values[key] ?? [];
    return picked.length === 0 || picked.includes(userFacetValue(user, key, rules));
  }));
}

/** How many of the users hold the value for that filter. */
export function facetValueCount<T extends AdminUserRow>(users: readonly T[], key: string, value: string, rules: UserFacetRules<T>): number {
  return users.filter((user) => userFacetValue(user, key, rules) === value).length;
}
