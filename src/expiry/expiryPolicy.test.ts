import { capabilityExpiryDate, capabilityExpiryDays, daysUntilAnchor } from './expiryPolicy';
import type { ExpiryPolicy } from './expiryPolicy';

const NOW = new Date('2026-07-22T13:45:00.000Z');

/** A representative host policy: a two-week tail, clamped to a 1..90 day API range. */
const policy = (anchorDate?: string | null): ExpiryPolicy => ({
  anchorDate,
  tailDays: 14,
  minDays: 1,
  maxDays: 90,
});

describe('daysUntilAnchor', () => {
  it('counts whole days to a future anchor', () => {
    expect(daysUntilAnchor('2026-07-30T00:00:00.000Z', NOW)).toBe(8);
  });

  it('returns a negative count for a past anchor', () => {
    expect(daysUntilAnchor('2026-07-20T00:00:00.000Z', NOW)).toBe(-2);
  });

  it('is independent of the time of day the question is asked', () => {
    // The whole reason both sides are floored to UTC midnight: an organizer pressing
    // the button at 09:00 and at 23:00 must be told the same expiry date.
    const morning = new Date('2026-07-22T09:00:00.000Z');
    const night = new Date('2026-07-22T23:30:00.000Z');
    const anchor = '2026-07-30T18:00:00.000Z';
    expect(daysUntilAnchor(anchor, morning)).toBe(daysUntilAnchor(anchor, night));
  });

  it.each([
    ['null', null],
    ['undefined', undefined],
    ['empty', ''],
    ['blank', '   '],
    ['unparseable', 'not-a-date'],
  ])('returns null for an unusable anchor (%s)', (_label, value) => {
    expect(daysUntilAnchor(value, NOW)).toBeNull();
  });
});

describe('capabilityExpiryDays', () => {
  it('is the days to the anchor plus the tail', () => {
    expect(capabilityExpiryDays(policy('2026-07-30T00:00:00.000Z'), NOW)).toBe(8 + 14);
  });

  it('falls back to the bare tail when there is no anchor — NOT to "never"', () => {
    // The security property of the whole package: the least-informed case must still
    // produce a link that dies on a clock.
    expect(capabilityExpiryDays(policy(null), NOW)).toBe(14);
  });

  it('falls back to the bare tail when the anchor cannot be parsed', () => {
    expect(capabilityExpiryDays(policy('garbage'), NOW)).toBe(14);
  });

  it('shortens, rather than lengthens, for an anchor already in the past', () => {
    // Anchor was 2 days ago, so only 12 of the 14 tail days remain.
    expect(capabilityExpiryDays(policy('2026-07-20T00:00:00.000Z'), NOW)).toBe(12);
  });

  it('clamps to minDays when the anchor is long past — never zero or negative', () => {
    // 200 days past + a 14-day tail is deeply negative. A link that never worked
    // would be a bug; a link the API rejects for a <1 expiry would be worse.
    expect(capabilityExpiryDays(policy('2026-01-01T00:00:00.000Z'), NOW)).toBe(1);
  });

  it('clamps to maxDays for a far-future anchor instead of minting an unbounded link', () => {
    expect(capabilityExpiryDays(policy('2030-01-01T00:00:00.000Z'), NOW)).toBe(90);
  });

  it('never returns an expiry outside the policy range, for any anchor', () => {
    const anchors = [
      null,
      'nonsense',
      '2020-01-01T00:00:00.000Z',
      '2026-07-22T00:00:00.000Z',
      '2026-08-30T00:00:00.000Z',
      '2099-12-31T00:00:00.000Z',
    ];
    anchors.forEach((anchor) => {
      const days = capabilityExpiryDays(policy(anchor), NOW);
      expect(days).toBeGreaterThanOrEqual(1);
      expect(days).toBeLessThanOrEqual(90);
    });
  });
});

describe('capabilityExpiryDate', () => {
  it('renders the resolved expiry as a yyyy-mm-dd date', () => {
    // 8 days to the anchor + 14 tail = 22 days after 2026-07-22.
    expect(capabilityExpiryDate(policy('2026-07-30T00:00:00.000Z'), NOW)).toBe('2026-08-13');
  });

  it('renders the clamped date for a far-future anchor', () => {
    expect(capabilityExpiryDate(policy('2030-01-01T00:00:00.000Z'), NOW)).toBe('2026-10-20');
  });

  it('agrees with capabilityExpiryDays — the preview cannot promise a different date', () => {
    // The panel shows this date BEFORE minting and sends the days to the API when
    // minting. If these two ever disagree, the user is told one expiry and given another.
    const p = policy('2026-09-01T00:00:00.000Z');
    const days = capabilityExpiryDays(p, NOW);
    const expected = new Date(NOW.getTime() + days * 86_400_000).toISOString().slice(0, 10);
    expect(capabilityExpiryDate(p, NOW)).toBe(expected);
  });
});
