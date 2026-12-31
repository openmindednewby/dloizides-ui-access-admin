/**
 * Pure presentation + selection helpers for {@link UserManagementPanel}.
 *
 * Kept out of the component so the "what does an empty tenant read as", "which
 * users match this search" decisions are unit-testable without a DOM, the way the
 * package already isolates `capabilityLinkHelpers` and `accountOptions`.
 */
import { ACCESS_ADMIN_I18N } from '../constants';
import type {
  UserManagementPatch,
  UserManagementTenant,
  UserManagementTranslate,
  UserManagementUser,
} from './userManagementTypes';

const ROLE_SEPARATOR = ', ';
/** Sentinel value the tenant picker uses for "no tenant / platform-level". */
export const NO_TENANT_VALUE = '';

/** Roles joined for the cell, or the host's "no roles" string when empty. */
export function rolesLabel(roles: readonly string[], t: UserManagementTranslate): string {
  return roles.length > 0 ? roles.join(ROLE_SEPARATOR) : t(ACCESS_ADMIN_I18N.usersNoRoles);
}

/**
 * The tenant cell: the tenant's own label when it can be resolved, the host's
 * "no tenant" string when the user is platform-level, and the raw id as a last
 * resort so an unknown tenant is never rendered as blank.
 */
export function tenantLabel(
  tenantId: string | null,
  tenants: readonly UserManagementTenant[],
  t: UserManagementTranslate,
): string {
  if (tenantId === null) return t(ACCESS_ADMIN_I18N.usersTenantNone);
  const match = tenants.find((tenant) => tenant.id === tenantId);
  return match !== undefined ? match.label : tenantId;
}

/** Active flag as a word. */
export function activeLabel(active: boolean, t: UserManagementTranslate): string {
  return active ? t(ACCESS_ADMIN_I18N.usersActiveYes) : t(ACCESS_ADMIN_I18N.usersActiveNo);
}

/** Created timestamp as `YYYY-MM-DD`, or the host's "unknown" string. */
export function createdLabel(createdAt: string | undefined, t: UserManagementTranslate): string {
  if (createdAt === undefined || createdAt === '') return t(ACCESS_ADMIN_I18N.usersCreatedUnknown);
  const parsed = new Date(createdAt);
  if (Number.isNaN(parsed.getTime())) return t(ACCESS_ADMIN_I18N.usersCreatedUnknown);
  return parsed.toISOString().slice(0, 'YYYY-MM-DD'.length);
}

/**
 * Filter users by a free-text query across email, display name and roles.
 *
 * Case-insensitive; an empty/whitespace query returns every user. Matching in the
 * package (not just the host's endpoint) keeps the search responsive on an
 * already-loaded page without a round trip.
 */
export function filterUsers(
  users: readonly UserManagementUser[],
  query: string,
): readonly UserManagementUser[] {
  const needle = query.trim().toLowerCase();
  if (needle === '') return users;
  return users.filter((user) => {
    const haystack = `${user.email} ${user.displayName} ${user.roles.join(' ')}`.toLowerCase();
    return haystack.includes(needle);
  });
}

/**
 * Tenant picker options for a platform admin: a leading "no tenant" option (value
 * {@link NO_TENANT_VALUE}) followed by every tenant. The empty-string sentinel maps
 * back to a `null` tenantId at submit time.
 */
export function tenantOptions(
  tenants: readonly UserManagementTenant[],
  t: UserManagementTranslate,
): ReadonlyArray<{ label: string; value: string }> {
  const platform = { label: t(ACCESS_ADMIN_I18N.usersTenantNone), value: NO_TENANT_VALUE };
  return [platform, ...tenants.map((tenant) => ({ label: tenant.label, value: tenant.id }))];
}

/** Role picker options — only the caller-allowed roles, never anything else. */
export function roleOptions(
  assignableRoles: readonly string[],
): ReadonlyArray<{ label: string; value: string }> {
  return assignableRoles.map((role) => ({ label: role, value: role }));
}

/** Turn a picker's string tenant value back into the API's `string | null`. */
export function tenantValueToId(value: string): string | null {
  return value === NO_TENANT_VALUE ? null : value;
}

export interface EditPatchInput {
  readonly displayName?: string;
  readonly role: string;
  readonly wasActive: boolean;
  readonly active: boolean;
  readonly blockedReason: string;
  readonly tenantId: string | null | undefined;
}

export function isBlocking(wasActive: boolean, active: boolean): boolean {
  return wasActive && !active;
}

export function isBlockReasonMissing(wasActive: boolean, active: boolean, blockedReason: string): boolean {
  return isBlocking(wasActive, active) && blockedReason.trim() === '';
}

export function buildEditPatch(input: EditPatchInput): UserManagementPatch {
  const patch: UserManagementPatch = { role: input.role, active: input.active };
  if (input.displayName !== undefined) patch.displayName = input.displayName.trim();
  if (isBlocking(input.wasActive, input.active)) patch.blockedReason = input.blockedReason.trim();
  if (input.tenantId !== undefined) patch.tenantId = input.tenantId;
  return patch;
}
