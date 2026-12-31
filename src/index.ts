/**
 * `@dloizides/ui-access-admin` — brand-agnostic user & access administration UI.
 *
 * The FRONTEND half of what `Identity.Abstractions` (`IUserManagementService`,
 * `TenantManagedRoleSet`) already shares on the backend: the screens for handing
 * someone scoped access to a thing, and for binding them to the account they sign
 * in with. Promoted out of kefi-web, with every kefi noun removed — see
 * `types.ts` for what survived and why.
 *
 * Part of the dloizides.com shared UI kit. Colours come from the host's
 * `@dloizides/ui-feedback` `UiProvider` theme; strings come from the host's `t`,
 * against the keys in `ACCESS_ADMIN_I18N`.
 */

export { AccessLinkPanel } from './AccessLinkPanel/AccessLinkPanel';
export type { AccessLinkPanelProps } from './AccessLinkPanel/AccessLinkPanel';

export { AccountLinkPanel } from './AccountLinkPanel/AccountLinkPanel';
export type { AccountLinkPanelProps } from './AccountLinkPanel/AccountLinkPanel';

export { UserManagementPanel } from './UserManagementPanel/UserManagementPanel';
export type {
  UserManagementApi,
  UserManagementPanelProps,
  UserManagementPatch,
  UserManagementTenant,
  UserManagementTranslate,
  UserManagementUser,
} from './UserManagementPanel/userManagementTypes';

export { PermissionMatrix } from './PermissionMatrix/PermissionMatrix';
export { buildPermissionMatrix } from './PermissionMatrix/permissionMatrixModel';
export type {
  PermissionMatrixColumn,
  PermissionMatrixGrants,
  PermissionMatrixPermission,
  PermissionMatrixProps,
  PermissionMatrixRole,
  PermissionMatrixTranslate,
} from './PermissionMatrix/permissionMatrixTypes';

export { useCapabilityLinkMint } from './links/useCapabilityLinkMint';
export type {
  AccessTranslate,
  CapabilityLinkMintState,
  UseCapabilityLinkMintOptions,
} from './links/useCapabilityLinkMint';

export { useSubjectAccountLink } from './accounts/useSubjectAccountLink';
export type {
  SubjectAccountLinkState,
  UseSubjectAccountLinkOptions,
} from './accounts/useSubjectAccountLink';

export {
  activeLinksForSubject,
  buildCapabilityLinkMailto,
  formatLinkDate,
  linksForSubject,
} from './links/capabilityLinkHelpers';

export { accountDisplayLabel, buildAccountOptions } from './accounts/accountOptions';

export {
  capabilityExpiryDate,
  capabilityExpiryDays,
  daysUntilAnchor,
} from './expiry/expiryPolicy';
export type { ExpiryPolicy } from './expiry/expiryPolicy';

export { AccessResultTone } from './AccessResultTone';
export type { AccessResultReporter } from './AccessResultTone';

export { useAccessAdminPalette } from './theme/useAccessAdminPalette';
export type { AccessAdminPalette } from './theme/useAccessAdminPalette';

export { ACCESS_ADMIN_I18N, ACCESS_ADMIN_TEST_IDS } from './constants';
export type { AccessAdminI18n } from './constants';

export type {
  AccessSubject,
  CapabilityLink,
  DescribeError,
  LinkableAccount,
  LinkSubjectAccount,
  MintCapabilityLink,
  MintCapabilityLinkInput,
} from './types';

export * from './UsersTable';
