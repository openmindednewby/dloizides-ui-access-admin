/**
 * The injected-API contract for {@link UserManagementPanel}.
 *
 * ── BACKEND-AGNOSTIC BY DESIGN ────────────────────────────────────────────────
 * Every portal manages users, but no two agree on the wire: one app speaks to
 * OpenIddict, other apps speak to Keycloak, and each has its own tenant model.
 * So this panel knows about exactly one shape — a `UserManagementUser` — and takes
 * its four writes as injected async callbacks. A host maps its own API (endpoints,
 * client, cache invalidation) to `UserManagementApi`; the package supplies the
 * screen, the modals and the scope rules, never the transport.
 *
 * ── THE SCOPE IS PROPS, NOT POLICY ────────────────────────────────────────────
 * The panel is scope-aware purely from `isPlatformAdmin` + `assignableRoles` +
 * `tenants`: it NEVER offers a role outside `assignableRoles`, and NEVER shows a
 * tenant control to a non-platform admin. That is a UI guardrail, not the
 * enforcement — the backend still authorizes every write. Hiding the control just
 * stops a tenant admin being offered a lever they cannot pull.
 */

import type { DataTableColumn } from '@dloizides/ui-tables';

/** Translate a package i18n key to already-localized display text. */
export type UserManagementTranslate = (key: string) => string;

/**
 * One user, normalized by the host from whatever its directory returns.
 *
 * Deliberately flat and provider-neutral: no Keycloak `attributes`, no OpenIddict
 * claims, no product role enum — just the columns every portal's user table shows.
 */
export interface UserManagementUser {
  /** Stable id, used as the React key and passed to every write. */
  id: string;
  email: string;
  displayName: string;
  /** The roles this user currently holds. Names are data — rendered verbatim. */
  roles: string[];
  /** The tenant this user belongs to, or null for a platform-level account. */
  tenantId: string | null;
  active: boolean;
  blockedReason?: string | null;
  /** ISO timestamp the user was created, when the directory reports it. */
  createdAt?: string;
}

export interface UserManagementPatch {
  displayName?: string;
  role?: string;
  tenantId?: string | null;
  active?: boolean;
  blockedReason?: string;
}

/** What the host is asked to do. Each rejects with an `Error` on failure. */
export interface UserManagementApi {
  listUsers(): Promise<UserManagementUser[]>;
  createUser?(input: {
    email: string;
    password: string;
    displayName: string;
    role: string;
    tenantId: string | null;
  }): Promise<void>;
  updateUser(
    id: string,
    patch: UserManagementPatch,
  ): Promise<void>;
  resetPassword?(id: string, password: string): Promise<void>;
}

/** One selectable tenant for the platform-admin tenant picker. */
export interface UserManagementTenant {
  id: string;
  label: string;
}

export interface UserManagementPanelProps {
  /** The host's user-management API, by injection. */
  api: UserManagementApi;
  /**
   * True → this admin may assign platform-level roles and pick any tenant.
   * False (a tenant admin) → no tenant control at all; writes land in their tenant.
   */
  isPlatformAdmin: boolean;
  /**
   * The roles this caller is allowed to assign (the product supplies these from its
   * own `TenantManagedRoleSet.Assignable`). The pickers NEVER offer anything else.
   */
  assignableRoles: string[];
  /** Tenants for the picker. Only meaningful — and only shown — for a platform admin. */
  tenants?: UserManagementTenant[];
  /** Host translate against the `accessAdmin.users.*` keys in `ACCESS_ADMIN_I18N`. */
  t: UserManagementTranslate;
  /** Root testID; children derive from it. Defaults to `user-management-panel`. */
  testID?: string;
  /** Host columns shown after the built-in ones, before the row actions. */
  extraColumns?: ReadonlyArray<DataTableColumn<UserManagementUser>>;
  /** True drops the Created column. */
  hideCreated?: boolean;
  /** When set, an Invite button beside Create calls it; the host owns the invite form. */
  onInvite?: () => void;
  /** False for a user hides that row's Edit and Reset password and stops its row press opening edit. Default: every row. */
  rowActionsVisible?: (user: UserManagementUser) => boolean;
  /** True when the host cannot store a changed name: the edit view shows it as text and leaves it out of the patch. */
  nameReadOnly?: boolean;
}
