/**
 * Pure rules for presenting a subject's capability links.
 *
 * Logic-only (no JSX) so the parts that are quietly easy to get wrong — which
 * links belong to whom, which are still worth revoking, and what goes into a
 * mail compose window — are unit-tested without a renderer.
 */
import type { CapabilityLink } from '../types';

/** Number of leading ISO characters that make up `yyyy-mm-dd`. */
const ISO_DATE_LENGTH = 10;

/**
 * A subject's links, newest first.
 *
 * Matching is on `subjectId` and nothing else. The messy part — working out
 * WHICH subject an API's link row belongs to when the wire format does not say —
 * is the host's job, done once when it normalizes its DTOs. That keeps a
 * product's data-model compromise out of the shared filter.
 */
export function linksForSubject(
  links: readonly CapabilityLink[],
  subjectId: string,
): CapabilityLink[] {
  return links
    .filter((link) => link.subjectId === subjectId)
    .sort((a, b) => String(b.createdAt ?? '').localeCompare(String(a.createdAt ?? '')));
}

/** The still-usable links belonging to a subject — the ones worth revoking. */
export function activeLinksForSubject(
  links: readonly CapabilityLink[],
  subjectId: string,
): CapabilityLink[] {
  return linksForSubject(links, subjectId).filter((link) => link.isActive);
}

/** An ISO timestamp as a bare `yyyy-mm-dd`, or the supplied fallback when absent. */
export function formatLinkDate(value: string | null | undefined, fallback: string): string {
  if (typeof value !== 'string' || value.trim() === '') return fallback;
  return value.slice(0, ISO_DATE_LENGTH);
}

/**
 * A `mailto:` compose URL carrying the link, or null when there is nothing to send.
 *
 * NO recipient address is filled in, and that is deliberate rather than an
 * omission: an `AccessSubject` has no email field (see `types.ts` for why it
 * stays that small), so the sender picks the address in their own mail client.
 * It is also why the panel calls this "open in email" and warns that nothing is
 * sent on the user's behalf — a compose window they abandon looks identical to
 * one they send.
 */
export function buildCapabilityLinkMailto(
  subject: string,
  body: string,
  url: string,
): string | null {
  if (url.trim() === '') return null;
  return `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
