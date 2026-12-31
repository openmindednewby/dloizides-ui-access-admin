/**
 * The package's two host contracts: the translation keys it resolves, and the
 * testIDs it renders.
 */

/**
 * Every translation key this package resolves through `t(...)` — the host's i18n contract.
 *
 * ── WHY A MACHINE-READABLE MAP AND NOT A README TABLE ─────────────────────────
 * The kit is deliberately fallback-free: `t` is the host's own resolver (kefi passes
 * `FM`), and a missing key renders the RAW DOTTED NAME to the user — a panel warning
 * `accessAdmin.capabilityWarning` instead of explaining that anyone holding the URL
 * has the access. Because every `t(...)` call site in this package lives inside
 * `node_modules` once published, a host grepping its own source for untranslated
 * strings cannot see them. Hand-maintained key lists rot on exactly this path: one
 * portal in this fleet was found missing 26 kit keys, rendering raw names to users.
 *
 * So: bind a missing-key guard to this map, the way kefi-web's
 * `kitTranslationKeys.ts` already binds `LAYOUT_I18N` / `TABLE_I18N`. Then a kit
 * upgrade that adds a string FAILS the host's test suite instead of shipping raw
 * key text. `accessAdminI18n.test.ts` asserts this map stays complete and unused-free,
 * so the map cannot drift from the call sites either.
 *
 * The KEY NAMES are the package's; the WORDING is entirely the host's. That split is
 * what lets kefi keep its warm, specific copy ("This link lets them see their own
 * guests and what they are owed") under a key a survey tool can reuse with its own.
 */
export const ACCESS_ADMIN_I18N = {
  // ── AccessLinkPanel: framing ────────────────────────────────────────────────
  /** Panel heading. `{{p1}}` = subject display name. */
  panelHeading: 'accessAdmin.link.panelHeading',
  /** Supporting line explaining what the link grants. */
  panelNote: 'accessAdmin.link.panelNote',
  /** The security warning. Shown always, not only after a mint — see AccessLinkPanel. */
  capabilityWarning: 'accessAdmin.link.capabilityWarning',
  /** "A link created now stops working on {{p1}}." `{{p1}}` = yyyy-mm-dd. */
  expiryPreview: 'accessAdmin.link.expiryPreview',

  // ── AccessLinkPanel: minting ────────────────────────────────────────────────
  mint: 'accessAdmin.link.mint',
  mintHint: 'accessAdmin.link.mintHint',
  /** Heading over the revealed URL. `{{p1}}` = subject display name. */
  mintedTitle: 'accessAdmin.link.mintedTitle',
  /** "Shown once — copy it now." The honesty that makes the one-shot reveal safe. */
  mintedHint: 'accessAdmin.link.mintedHint',
  /** Reported when the mint landed AND the clipboard write succeeded. `{{p1}}` = name. */
  copySuccess: 'accessAdmin.link.copySuccess',
  /** Reported when the mint landed but the clipboard REFUSED. `{{p1}}` = name. */
  mintNotCopied: 'accessAdmin.link.mintNotCopied',
  /** Reported when a re-copy of an already-revealed URL failed. `{{p1}}` = name. */
  copyFailed: 'accessAdmin.link.copyFailed',

  // ── AccessLinkPanel: acting on a revealed URL ───────────────────────────────
  recopy: 'accessAdmin.link.recopy',
  recopyHint: 'accessAdmin.link.recopyHint',
  copied: 'accessAdmin.link.copied',
  dismiss: 'accessAdmin.link.dismiss',
  dismissHint: 'accessAdmin.link.dismissHint',
  email: 'accessAdmin.link.email',
  emailHint: 'accessAdmin.link.emailHint',
  /** "This opens YOUR mail app — we do not send it for you." */
  emailNote: 'accessAdmin.link.emailNote',
  /** Mail subject. `{{p1}}` = subject display name. */
  emailSubject: 'accessAdmin.link.emailSubject',
  /** Mail body. `{{p1}}` = name, `{{p2}}` = url, `{{p3}}` = expiry date. */
  emailBody: 'accessAdmin.link.emailBody',

  // ── AccessLinkPanel: the live list ──────────────────────────────────────────
  /** "Live links ({{p1}})". `{{p1}}` = count. */
  liveHeading: 'accessAdmin.link.liveHeading',
  /** "Created {{p1}} · stops working {{p2}}". */
  liveMeta: 'accessAdmin.link.liveMeta',
  /** Shown in `liveMeta`'s `{{p2}}` slot when a link has no expiry at all. */
  expiresNever: 'accessAdmin.link.expiresNever',
  noLive: 'accessAdmin.link.noLive',
  /** Shown when the link list FAILED to load — never conflated with "there are none". */
  liveLoadError: 'accessAdmin.link.liveLoadError',
  close: 'accessAdmin.link.close',
  closeHint: 'accessAdmin.link.closeHint',

  // ── AccountLinkPanel ────────────────────────────────────────────────────────
  /** Panel heading. `{{p1}}` = subject display name. */
  accountPanelHeading: 'accessAdmin.account.panelHeading',
  accountPanelNote: 'accessAdmin.account.panelNote',
  accountPickerLabel: 'accessAdmin.account.pickerLabel',
  accountPickerHint: 'accessAdmin.account.pickerHint',
  accountPickerPlaceholder: 'accessAdmin.account.pickerPlaceholder',
  accountOptionHint: 'accessAdmin.account.optionHint',
  /** Label for a directory entry carrying neither a display name nor an email. */
  accountUnnamed: 'accessAdmin.account.unnamed',
  /** Shown when the directory is empty (or every entry is taken by another subject). */
  accountNone: 'accessAdmin.account.none',
  accountLink: 'accessAdmin.account.link',
  accountLinkHint: 'accessAdmin.account.linkHint',
  /** `{{p1}}` = subject display name. */
  accountLinkSuccess: 'accessAdmin.account.linkSuccess',
  accountUnlink: 'accessAdmin.account.unlink',
  accountUnlinkHint: 'accessAdmin.account.unlinkHint',
  /** `{{p1}}` = subject display name. */
  accountUnlinkSuccess: 'accessAdmin.account.unlinkSuccess',
  accountClose: 'accessAdmin.account.close',
  accountCloseHint: 'accessAdmin.account.closeHint',

  // ── UserManagementPanel: framing + toolbar ──────────────────────────────────
  /** Panel heading. */
  usersHeading: 'accessAdmin.users.heading',
  /** Supporting line under the heading. */
  usersNote: 'accessAdmin.users.note',
  /** Placeholder in the search box. */
  usersSearchPlaceholder: 'accessAdmin.users.searchPlaceholder',
  /** Accessible name of the search box. */
  usersSearchLabel: 'accessAdmin.users.searchLabel',
  usersSearchHint: 'accessAdmin.users.searchHint',
  /** Word shown next to the live result count in the FilterBar. */
  usersResultsLabel: 'accessAdmin.users.resultsLabel',
  usersCreate: 'accessAdmin.users.create',
  usersCreateHint: 'accessAdmin.users.createHint',
  usersInvite: 'accessAdmin.users.invite',
  usersInviteHint: 'accessAdmin.users.inviteHint',

  // ── UserManagementPanel: table columns ──────────────────────────────────────
  usersColEmail: 'accessAdmin.users.colEmail',
  usersColDisplayName: 'accessAdmin.users.colDisplayName',
  usersColRoles: 'accessAdmin.users.colRoles',
  usersColTenant: 'accessAdmin.users.colTenant',
  usersColActive: 'accessAdmin.users.colActive',
  usersColCreated: 'accessAdmin.users.colCreated',
  usersColActions: 'accessAdmin.users.colActions',

  // ── UserManagementPanel: cell values ────────────────────────────────────────
  usersActiveYes: 'accessAdmin.users.activeYes',
  usersActiveNo: 'accessAdmin.users.activeNo',
  /** Tenant cell for a user bound to no tenant (a platform-level account). */
  usersTenantNone: 'accessAdmin.users.tenantNone',
  /** Roles cell for a user with no roles yet. */
  usersNoRoles: 'accessAdmin.users.noRoles',
  /** Created cell when the API did not return a timestamp. */
  usersCreatedUnknown: 'accessAdmin.users.createdUnknown',

  // ── UserManagementPanel: per-row actions ────────────────────────────────────
  usersEdit: 'accessAdmin.users.edit',
  usersEditHint: 'accessAdmin.users.editHint',
  usersReset: 'accessAdmin.users.reset',
  usersResetHint: 'accessAdmin.users.resetHint',

  // ── UserManagementPanel: load states ────────────────────────────────────────
  usersLoading: 'accessAdmin.users.loading',
  usersEmpty: 'accessAdmin.users.empty',
  /** Shown when the user list FAILED to load — never conflated with "there are none". */
  usersLoadError: 'accessAdmin.users.loadError',
  usersRetry: 'accessAdmin.users.retry',
  usersRetryHint: 'accessAdmin.users.retryHint',

  // ── UserManagementPanel: modals — titles ────────────────────────────────────
  usersCreateTitle: 'accessAdmin.users.createTitle',
  usersEditTitle: 'accessAdmin.users.editTitle',
  usersResetTitle: 'accessAdmin.users.resetTitle',

  // ── UserManagementPanel: modals — fields (shared across modals) ──────────────
  usersFieldEmail: 'accessAdmin.users.fieldEmail',
  usersEmailPlaceholder: 'accessAdmin.users.emailPlaceholder',
  usersFieldPassword: 'accessAdmin.users.fieldPassword',
  usersPasswordPlaceholder: 'accessAdmin.users.passwordPlaceholder',
  usersFieldDisplayName: 'accessAdmin.users.fieldDisplayName',
  usersDisplayNamePlaceholder: 'accessAdmin.users.displayNamePlaceholder',
  usersFieldRole: 'accessAdmin.users.fieldRole',
  usersRolePlaceholder: 'accessAdmin.users.rolePlaceholder',
  usersRolePickerHint: 'accessAdmin.users.rolePickerHint',
  usersFieldTenant: 'accessAdmin.users.fieldTenant',
  usersTenantPlaceholder: 'accessAdmin.users.tenantPlaceholder',
  usersTenantPickerHint: 'accessAdmin.users.tenantPickerHint',
  usersFieldActive: 'accessAdmin.users.fieldActive',
  usersActiveToggleHint: 'accessAdmin.users.activeToggleHint',
  usersFieldNewPassword: 'accessAdmin.users.fieldNewPassword',
  usersNewPasswordPlaceholder: 'accessAdmin.users.newPasswordPlaceholder',

  // ── UserManagementPanel: modals — actions ───────────────────────────────────
  usersSubmitCreate: 'accessAdmin.users.submitCreate',
  usersSubmitCreateHint: 'accessAdmin.users.submitCreateHint',
  usersSubmitSave: 'accessAdmin.users.submitSave',
  usersSubmitSaveHint: 'accessAdmin.users.submitSaveHint',
  usersSubmitReset: 'accessAdmin.users.submitReset',
  usersSubmitResetHint: 'accessAdmin.users.submitResetHint',
  usersCancel: 'accessAdmin.users.cancel',
  usersCancelHint: 'accessAdmin.users.cancelHint',

  // ── UserManagementPanel: outcome toasts ─────────────────────────────────────
  usersCreateSuccess: 'accessAdmin.users.createSuccess',
  usersCreateFailed: 'accessAdmin.users.createFailed',
  usersUpdateSuccess: 'accessAdmin.users.updateSuccess',
  usersUpdateFailed: 'accessAdmin.users.updateFailed',
  usersResetSuccess: 'accessAdmin.users.resetSuccess',
  usersResetFailed: 'accessAdmin.users.resetFailed',
  usersFieldBlockedReason: 'accessAdmin.users.fieldBlockedReason',
  usersBlockedReasonPlaceholder: 'accessAdmin.users.blockedReasonPlaceholder',
  usersBlockedReasonHint: 'accessAdmin.users.blockedReasonHint',
  permissionsHeading: 'accessAdmin.permissions.heading',
  permissionsNote: 'accessAdmin.permissions.note',
  permissionsColPermission: 'accessAdmin.permissions.colPermission',
  permissionsGranted: 'accessAdmin.permissions.granted',
  permissionsNotGranted: 'accessAdmin.permissions.notGranted',
  permissionsCellLabel: 'accessAdmin.permissions.cellLabel',
  permissionsReadOnlyHint: 'accessAdmin.permissions.readOnlyHint',
  permissionsRoleCount: 'accessAdmin.permissions.roleCount',
  permissionsEmpty: 'accessAdmin.permissions.empty',
} as const;

/** The shape of {@link ACCESS_ADMIN_I18N} — useful for typing an override map. */
export type AccessAdminI18n = typeof ACCESS_ADMIN_I18N;

/**
 * Default testIDs. Every one is overridable via each panel's `testIDPrefix`, because
 * Playwright selectors in an adopting app already exist and a shared component is not
 * a good enough reason to rewrite someone's E2E suite.
 */
export const ACCESS_ADMIN_TEST_IDS = {
  linkPanel: 'access-link-panel',
  accountPanel: 'account-link-panel',
  usersPanel: 'user-management-panel',
  permissionMatrix: 'permission-matrix',
} as const;
