/**
 * How long a freshly minted capability link should live.
 *
 * ── THE GENERALIZATION ────────────────────────────────────────────────────────
 * kefi computed this as "the event date, plus a two-week payout-reconciliation
 * tail, clamped to what the API accepts". Every noun there is kefi's, but the
 * SHAPE is not: a capability is nearly always anchored to some real-world moment
 * (an event, a deadline, a booking, a review window) and needs to outlive that
 * moment by however long the follow-up work takes. So the policy is expressed as
 * an anchor plus a tail, and the host names them.
 *
 * ── THE ONE RULE THAT DOES NOT BEND ───────────────────────────────────────────
 * There is NO code path here that returns "never". Not for a missing anchor, not
 * for an unparseable one, not for an anchor in the past. A capability link is a
 * bearer token pasted into a chat app; the expiry is the only thing that limits
 * the blast radius of it being forwarded. A fallback to "never" would turn the
 * least-informed case — we could not read the date — into the most dangerous
 * outcome, which is exactly backwards. A missing anchor yields the bare tail: a
 * link that still dies on a clock.
 */

/** Milliseconds in one day. */
const MS_PER_DAY = 86_400_000;

/** Number of leading ISO characters that make up `yyyy-mm-dd`. */
const ISO_DATE_LENGTH = 10;

/**
 * The host's expiry rule.
 *
 * `minDays`/`maxDays` are REQUIRED rather than defaulted, because they encode
 * what a specific API will accept. A default here would be a guess that fails
 * server-side at mint time, which is the worst place to find out.
 */
export interface ExpiryPolicy {
  /**
   * ISO date/timestamp the capability is anchored to, or null/undefined when
   * there is no anchor. Unparseable values are treated as absent.
   */
  readonly anchorDate?: string | null;
  /** Whole days the link survives PAST the anchor (or from now, when unanchored). */
  readonly tailDays: number;
  /** Smallest expiry the host's API accepts. */
  readonly minDays: number;
  /** Largest expiry the host's API accepts. Anchors beyond this clamp, never unbound. */
  readonly maxDays: number;
}

/**
 * Whole days from `now` until `anchorDate`, or null when the date is unusable.
 *
 * Both sides are floored to UTC midnight before subtracting, so the answer does
 * not flip by one depending on what time of day the button happens to be pressed.
 * Negative when the anchor is in the past — the caller decides what that means.
 */
export function daysUntilAnchor(anchorDate: string | null | undefined, now: Date): number | null {
  if (typeof anchorDate !== 'string' || anchorDate.trim() === '') return null;
  const anchor = Date.parse(anchorDate);
  if (Number.isNaN(anchor)) return null;
  return Math.floor(anchor / MS_PER_DAY) - Math.floor(now.getTime() / MS_PER_DAY);
}

/**
 * The expiry, in whole days from now, for a link minted under this policy.
 *
 * Three cases, all of which still expire:
 *  - no usable anchor  → the bare tail;
 *  - anchor in the past → tail minus however long ago it was, floored at `minDays`,
 *    so a link minted while settling up afterwards still dies soon;
 *  - anchor beyond the ceiling → clamped to `maxDays`.
 */
export function capabilityExpiryDays(policy: ExpiryPolicy, now: Date): number {
  const untilAnchor = daysUntilAnchor(policy.anchorDate, now);
  const raw = untilAnchor === null ? policy.tailDays : untilAnchor + policy.tailDays;
  if (raw < policy.minDays) return policy.minDays;
  if (raw > policy.maxDays) return policy.maxDays;
  return raw;
}

/** The `yyyy-mm-dd` date a link minted now under this policy would stop working on. */
export function capabilityExpiryDate(policy: ExpiryPolicy, now: Date): string {
  const days = capabilityExpiryDays(policy, now);
  return new Date(now.getTime() + days * MS_PER_DAY).toISOString().slice(0, ISO_DATE_LENGTH);
}
