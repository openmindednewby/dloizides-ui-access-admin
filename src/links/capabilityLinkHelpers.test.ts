import {
  activeLinksForSubject,
  buildCapabilityLinkMailto,
  formatLinkDate,
  linksForSubject,
} from './capabilityLinkHelpers';
import type { CapabilityLink } from '../types';

const link = (over: Partial<CapabilityLink> & Pick<CapabilityLink, 'id'>): CapabilityLink => ({
  subjectId: 's1',
  isActive: true,
  createdAt: '2026-07-01T00:00:00.000Z',
  ...over,
});

describe('linksForSubject', () => {
  it('keeps only the links belonging to the subject', () => {
    const links = [link({ id: 'a' }), link({ id: 'b', subjectId: 's2' }), link({ id: 'c' })];
    expect(linksForSubject(links, 's1').map((l) => l.id)).toEqual(['a', 'c']);
  });

  it('sorts newest first, so the most recent link is the one on top', () => {
    const links = [
      link({ id: 'old', createdAt: '2026-01-01T00:00:00.000Z' }),
      link({ id: 'new', createdAt: '2026-07-01T00:00:00.000Z' }),
      link({ id: 'mid', createdAt: '2026-04-01T00:00:00.000Z' }),
    ];
    expect(linksForSubject(links, 's1').map((l) => l.id)).toEqual(['new', 'mid', 'old']);
  });

  it('tolerates links with no createdAt rather than dropping or throwing on them', () => {
    const links = [link({ id: 'undated', createdAt: null }), link({ id: 'dated' })];
    expect(linksForSubject(links, 's1').map((l) => l.id)).toEqual(['dated', 'undated']);
  });

  it('returns an empty list for a subject with no links', () => {
    expect(linksForSubject([link({ id: 'a' })], 'nobody')).toEqual([]);
  });

  it('does not mutate the caller\'s array', () => {
    // The panel passes the query cache's array straight in; sorting in place would
    // reorder React Query's cached data underneath every other consumer.
    const links = [
      link({ id: 'old', createdAt: '2026-01-01T00:00:00.000Z' }),
      link({ id: 'new', createdAt: '2026-07-01T00:00:00.000Z' }),
    ];
    linksForSubject(links, 's1');
    expect(links.map((l) => l.id)).toEqual(['old', 'new']);
  });
});

describe('activeLinksForSubject', () => {
  it('drops revoked and expired links — only live ones are worth revoking', () => {
    const links = [
      link({ id: 'live' }),
      link({ id: 'dead', isActive: false }),
      link({ id: 'other', subjectId: 's2' }),
    ];
    expect(activeLinksForSubject(links, 's1').map((l) => l.id)).toEqual(['live']);
  });

  it('keeps the newest-first ordering', () => {
    const links = [
      link({ id: 'old', createdAt: '2026-01-01T00:00:00.000Z' }),
      link({ id: 'new', createdAt: '2026-07-01T00:00:00.000Z' }),
    ];
    expect(activeLinksForSubject(links, 's1').map((l) => l.id)).toEqual(['new', 'old']);
  });
});

describe('formatLinkDate', () => {
  it('trims an ISO timestamp to its date part', () => {
    expect(formatLinkDate('2026-07-22T13:45:00.000Z', 'never')).toBe('2026-07-22');
  });

  it.each([
    ['null', null],
    ['undefined', undefined],
    ['empty', ''],
    ['blank', '  '],
  ])('uses the caller\'s fallback for an absent value (%s)', (_label, value) => {
    // A link with no expiry must read as the host's "never" wording, not as a blank
    // gap that looks like a rendering bug.
    expect(formatLinkDate(value, 'never')).toBe('never');
  });
});

describe('buildCapabilityLinkMailto', () => {
  it('builds a compose URL with no recipient', () => {
    const mailto = buildCapabilityLinkMailto('Subject', 'Body', 'https://x.test/l/abc');
    expect(mailto).toBe('mailto:?subject=Subject&body=Body');
  });

  it('percent-encodes subject and body so newlines and & survive', () => {
    // The body is a multi-line message containing the URL; an unencoded newline or
    // ampersand truncates the mail at that character in most clients.
    const mailto = buildCapabilityLinkMailto('a&b', 'line1\nline2', 'https://x.test/l');
    expect(mailto).toBe('mailto:?subject=a%26b&body=line1%0Aline2');
  });

  it('returns null when there is no URL to send', () => {
    expect(buildCapabilityLinkMailto('s', 'b', '')).toBeNull();
    expect(buildCapabilityLinkMailto('s', 'b', '   ')).toBeNull();
  });
});
