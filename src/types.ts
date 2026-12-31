/**
 * The neutral vocabulary this package speaks.
 *
 * ── WHY THESE TYPES AND NOT THE HOST'S ────────────────────────────────────────
 * This package was extracted from kefi-web, where the same screens are written in
 * terms of a `PromoterDto` (an act on an event, with a role, a headcount, an
 * Instagram handle and a payout flag). None of that survived the extraction, on
 * purpose: a shared component that still needs a `PromoterDto` has not been
 * shared, it has been MOVED, and the next portal to want it has to either invent
 * a fake promoter or fork the file.
 *
 * So the package knows about exactly three things:
 *  - a SUBJECT: something with an id and a name you can put in a heading;
 *  - a CAPABILITY LINK: a URL that grants access to whoever holds it, until it
 *    expires or is revoked;
 *  - an ACCOUNT: something a subject can be bound to so it can sign in.
 *
 * A survey respondent, a restaurant's menu editor, a wallet-screening reviewer
 * and a party promoter are all subjects. None of them is in this file.
 *
 * ── THE HOST OWNS THE WIRE ────────────────────────────────────────────────────
 * There are no API calls in this package and no react-query dependency. Every
 * write is an injected async callback, so a host wires its own endpoints, its own
 * client, its own cache invalidation. The package supplies the screen, the
 * sequencing and the pure rules — not the transport.
 */

/**
 * A person (or act, or seat) an access link or a sign-in account can be bound to.
 *
 * Deliberately two fields. Anything else a host wants to show belongs in the
 * host's own row, not in the panel — the moment this grows a `role` or an
 * `email` it starts encoding one product's idea of who a subject is.
 */
export interface AccessSubject {
  /** Stable external id. Used to match links back to their subject. */
  readonly id: string;
  /** Display name, already in the user's language. Shown in headings. */
  readonly displayName: string;
}

/**
 * One capability link, normalized by the host from whatever its API returns.
 *
 * "Capability" is the security-relevant word: holding the URL IS the access,
 * with no sign-in in the way. That is why the panel warns about sharing, why it
 * insists on an expiry, and why revocation is always one press away.
 */
export interface CapabilityLink {
  /** Stable id, used as the React key and passed to the host's revoke action. */
  readonly id: string;
  /**
   * The subject this link grants access to.
   *
   * The HOST resolves this. That matters: in kefi the binding is not on the wire
   * at all (the API echoes back a recipient name, not the promoter id), so the
   * kefi adapter matches on name and documents why. Pushing that resolution to
   * the host keeps a product-specific coupling out of the shared filter, and
   * lets a host with a proper foreign key just read it.
   */
  readonly subjectId: string;
  /**
   * The link URL, when it is known.
   *
   * Usually `null` for a listed link: a well-built API returns the URL exactly
   * ONCE, at mint time, and never again. The panel is built around that — it
   * reveals a freshly minted URL and tells the user it cannot be re-read.
   */
  readonly url?: string | null;
  /** ISO timestamp the link was created, or null when unknown. */
  readonly createdAt?: string | null;
  /**
   * ISO timestamp the link stops working, or null when it never expires.
   *
   * Null renders as the host's "never" string. It is representable because some
   * APIs allow it — NOT because this package mints them. See `expiryPolicy`.
   */
  readonly expiresAt?: string | null;
  /** False once revoked or expired — only active links are worth revoking. */
  readonly isActive: boolean;
}

/**
 * A sign-in account a subject can be linked to.
 *
 * `displayName` and `email` are both optional because directories genuinely
 * return entries with neither; the panel falls back to a host-supplied label
 * rather than rendering an empty row.
 */
export interface LinkableAccount {
  /** Stable account id — the value submitted when linking. */
  readonly userId: string;
  readonly displayName?: string | null;
  readonly email?: string | null;
}

/** What the host is asked to mint. Days, not a date, so the host's API decides the clock. */
export interface MintCapabilityLinkInput {
  /** The subject the link is bound to. */
  readonly subject: AccessSubject;
  /** Whole days from now until the link should stop working. Never zero, never absent. */
  readonly expiresInDays: number;
}

/**
 * Mint a capability link.
 *
 * Resolves with the minted link — which MUST carry `url`, because revealing it
 * once is the entire point of the press. Rejects with an `Error`; the host maps
 * that to a message via `describeError`, since only the host knows its own API's
 * status codes and problem bodies.
 */
export type MintCapabilityLink = (input: MintCapabilityLinkInput) => Promise<CapabilityLink>;

/**
 * Link a subject to an account, or unlink it when `accountId` is null.
 *
 * One callback for both directions rather than two, because every host that has
 * built this has backed both with the same endpoint (a nullable id in the body),
 * and splitting it here would push a fake distinction onto them.
 */
export type LinkSubjectAccount = (
  subject: AccessSubject,
  accountId: string | null,
) => Promise<void>;

/**
 * Turn a rejected write into a message for the user.
 *
 * The host supplies this because the interesting failures are the ones only its
 * server can explain — "that account already belongs to someone else on this
 * event", "that account is disabled". A shared component that swallowed those
 * into "something went wrong" would delete the only actionable half.
 *
 * Returns an ALREADY-LOCALIZED string.
 */
export type DescribeError = (error: Error) => string;
