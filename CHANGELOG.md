# Changelog

All notable changes to `@dloizides/ui-access-admin` are documented here.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the
project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.10.0]

### Added

- `UserManagementPanel`: opt-in `nameReadOnly` (default false) for a host whose API cannot store a changed name. The edit view shows the name as text (`<testID>-edit-modal-display-name-text`) and the patch has no `displayName`. Stories: `UserManagementPanelShowcase`, and `UserManagementEditShowcase` with the form open.

## [1.9.0]

### Added

- `UsersTable`: opt-in `cellMarks` (`UsersTableCellMarkers`) with `identity` and `role`, each `(user) => { testID?, dataSet? }`. The identity (email) cell is wrapped in a view carrying the testID and `data-*` attributes; on an editable role the testID names the role select (replacing `<testID>-role-<id>`) and the data attributes go on its cell; on a read-only role both go on the cell. Unset keeps today's output. Showcase story `UsersTableCellMarksShowcase`.

## [1.7.0]

- `UserManagementPanel`: `rowActionsVisible?: (user) => boolean` (default every row). False for a user hides that row's Edit and Reset password and stops its row press opening edit (so role and block are not offered); showcase story shows one such row.

## [1.6.0]

- `UserManagementPanel`: `extraColumns` (host columns after the built-in ones, before the row actions), `hideCreated` (drops the Created column) and `onInvite` (an Invite button beside Create; the host owns the form; new keys `accessAdmin.users.invite`, `accessAdmin.users.inviteHint`); showcase story `UserManagementPanelShowcase`.

## [1.5.0]

### Fixed

- `UserManagementPanel`: pressing a user row opens the same edit view as Edit (ROW-OPEN-1 "Every list row opens its record"). Pointer, hover/pressed tint, focus ring and Enter come from the consumer's `DataTable` (`@dloizides/ui-tables` >= 3.3.0); peer ranges unchanged.

## [1.4.0]

### Changed

- `UserManagementApi.createUser` and `resetPassword` are optional. Without `createUser` the panel hides Create; without `resetPassword` it hides each row's Reset password. Non-breaking.

## [1.3.0]

### Added

- `PermissionMatrix`: read-only roles x permissions view. Data injected; one card per role below `LAYOUT_COLLAPSE_BREAKPOINT`, a table above it.
- `UserManagementPanel` edit modal: a required block reason when Active is off, sent as `blockedReason` (AC-B1). New `UserManagementPatch` type; `UserManagementUser.blockedReason`.

### Changed

- Peer `@dloizides/ui-layout` raised to `>=1.27.0` (needs `LAYOUT_COLLAPSE_BREAKPOINT`).

## [1.2.2]

### Fixed

- **`UserManagementPanel` — the create/edit Role & Tenant pickers did nothing on click.** They use
  `ModalDropdown`, whose responsive default renders the INLINE menu on desktop web — a popover that
  `createPortal`s to `document.body`. Inside the panel's `ModalShell` (an RN `Modal`) that portal
  lands OUTSIDE the shell's focus-trapping layer, so it rendered behind the modal and was dismissed
  the instant it opened (the trigger's `aria-expanded` flipped straight back to `false`). `PickerField`
  now forces `variant={DropdownVariant.Modal}`, which renders the options in their own RN-`Modal`
  layer that stacks ABOVE the shell — visible and tappable. Added `PickerField.test.tsx` to pin it.

## [1.2.0]

### Added

- **`UserManagementPanel`** — a brand-agnostic, cross-portal in-app user-management screen:
  a users table (search + roles/tenant/active columns) with create / edit-role-&-tenant /
  reset-password modals. Backend-agnostic by design — it takes an injected `UserManagementApi`
  (`listUsers` / `createUser` / `updateUser` / `resetPassword`) plus caller capabilities
  (`isPlatformAdmin`, `assignableRoles`, `tenants`), so any product plugs in its own identity
  backend (OpenIddict, Keycloak or another provider). Scope-aware in the UI: the role picker offers
  only `assignableRoles`, and the tenant picker is shown only to a platform admin (a tenant admin
  submits `tenantId: null` and the backend resolves it). Colours from the host `UiProvider` theme,
  strings via the host `t` against new `accessAdmin.users.*` keys in `ACCESS_ADMIN_I18N`. Reuses
  the kit primitives (`ui-tables`, `ui-forms`, `ui-layout` `ModalDropdown`/`ModalShell`,
  `ui-buttons`, `ui-feedback`) — no new primitives.

## [1.0.0] - 2026-07-22

Initial release. Promoted out of `kefi-web`'s organizer promoter roster, which had the
only working implementation of scoped capability links in the fleet — and had it welded
to a `PromoterDto`.

### Added

- **`AccessLinkPanel`** — mint / copy / share / revoke a scoped capability link for one
  subject. Scoped to a single subject on purpose: these links are bearer tokens, so a
  screen listing every subject's live link would itself be a high-value secret.
- **`AccountLinkPanel`** — bind a subject to its sign-in account, or unbind it. Unlinking
  is a separate press from the picker so a mis-tap cannot detach someone from their work.
- **`useCapabilityLinkMint`** / **`useSubjectAccountLink`** — the headless halves, for
  hosts that want their own chrome.
- **Expiry policy** (`capabilityExpiryDays`, `capabilityExpiryDate`, `daysUntilAnchor`) —
  `anchorDate + tailDays`, clamped to the host API's accepted range. No code path returns
  "never".
- **`ACCESS_ADMIN_I18N`** — the machine-readable i18n manifest hosts bind a missing-key
  guard to, following the `LAYOUT_I18N` / `TABLE_I18N` precedent. `accessAdminI18n.test.ts`
  fails the build if a component resolves a raw key literal, or if the map carries an
  unused entry.
- **`ACCESS_ADMIN_TEST_IDS`** plus a `testIDPrefix` on both panels, so an adopting app
  keeps its existing Playwright selectors.
- **`useAccessAdminPalette`** — maps the host's `UiProvider` theme onto the colour roles
  the panels need. No colour literals in the package.

### Notes on the extraction

- **No host domain types cross the boundary.** `AccessSubject` is `{ id, displayName }`.
  Resolving WHICH subject an API's link row belongs to is the host's job, done once when
  it normalizes its DTOs — which keeps a product's data-model compromise (kefi matches on
  recipient name, because its wire format omits the binding) out of the shared filter.
- **No API calls, no react-query.** Mint, link and unlink are injected async callbacks.
- **A failed link-list load is never conflated with an empty one.** `linksFailed` exists
  because "we could not load this" rendered as "this person has no live link" invites
  minting a second live capability and hides that there is something to revoke.
- **A refused clipboard write after a successful mint is reported as an ERROR**, not a
  warning: the URL is readable exactly once, so a green toast over an empty clipboard
  costs a revoke-and-re-mint.
- `CheckboxField` was considered for extraction and deliberately **not** taken — the kit
  already ships `FormCheckbox` in `@dloizides/ui-forms`, carrying both the `aria-checked`
  fix and a keyboard-activation fix. Adding a third copy here would have been the bug this
  package exists to avoid.
