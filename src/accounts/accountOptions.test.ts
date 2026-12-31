import { accountDisplayLabel, buildAccountOptions } from './accountOptions';
import type { LinkableAccount } from '../types';

const SUBJECT = { id: 's1', displayName: 'Maria' };
const UNNAMED = 'Unnamed account';

const account = (userId: string, over: Partial<LinkableAccount> = {}): LinkableAccount => ({
  userId,
  displayName: `User ${userId}`,
  ...over,
});

describe('accountDisplayLabel', () => {
  it('prefers the display name', () => {
    expect(accountDisplayLabel(account('u1', { displayName: 'Maria K', email: 'm@x.test' }), UNNAMED))
      .toBe('Maria K');
  });

  it('falls back to the email when there is no display name', () => {
    expect(accountDisplayLabel(account('u1', { displayName: null, email: 'm@x.test' }), UNNAMED))
      .toBe('m@x.test');
  });

  it('falls back to the caller\'s label when the directory gives neither', () => {
    // An invited-but-unfinished account. A blank row here is an unpickable option
    // that reads as a rendering fault.
    expect(accountDisplayLabel(account('u1', { displayName: null, email: null }), UNNAMED))
      .toBe(UNNAMED);
  });

  it('treats whitespace-only fields as absent', () => {
    expect(accountDisplayLabel(account('u1', { displayName: '   ', email: '  ' }), UNNAMED))
      .toBe(UNNAMED);
  });

  it('trims the label it returns', () => {
    expect(accountDisplayLabel(account('u1', { displayName: '  Maria  ' }), UNNAMED)).toBe('Maria');
  });
});

describe('buildAccountOptions', () => {
  const accounts = [account('u1'), account('u2'), account('u3')];

  it('offers every account when nothing is bound', () => {
    const options = buildAccountOptions(accounts, new Map(), SUBJECT, UNNAMED);
    expect(options.map((o) => o.value)).toEqual(['u1', 'u2', 'u3']);
  });

  it('hides accounts already bound to a DIFFERENT subject', () => {
    // Offering these can only produce a 409 the user cannot act on.
    const bindings = new Map([['s2', 'u2']]);
    const options = buildAccountOptions(accounts, bindings, SUBJECT, UNNAMED);
    expect(options.map((o) => o.value)).toEqual(['u1', 'u3']);
  });

  it('KEEPS the subject\'s own bound account, so the picker shows the current selection', () => {
    // Dropping it would render an empty picker on a subject that IS linked — which
    // reads as "not linked" and invites a pointless re-link.
    const bindings = new Map([['s1', 'u2']]);
    const options = buildAccountOptions(accounts, bindings, SUBJECT, UNNAMED);
    expect(options.map((o) => o.value)).toEqual(['u1', 'u2', 'u3']);
  });

  it('ignores bindings that carry no account id', () => {
    const bindings = new Map([['s2', null], ['s3', '']]);
    const options = buildAccountOptions(accounts, bindings, SUBJECT, UNNAMED);
    expect(options.map((o) => o.value)).toEqual(['u1', 'u2', 'u3']);
  });

  it('preserves directory order', () => {
    const reversed = [account('u3'), account('u1'), account('u2')];
    const options = buildAccountOptions(reversed, new Map(), SUBJECT, UNNAMED);
    expect(options.map((o) => o.value)).toEqual(['u3', 'u1', 'u2']);
  });

  it('labels each option through accountDisplayLabel', () => {
    const options = buildAccountOptions(
      [account('u1', { displayName: null, email: null })],
      new Map(),
      SUBJECT,
      UNNAMED,
    );
    expect(options).toEqual([{ value: 'u1', label: UNNAMED }]);
  });

  it('can return an empty list when every account is taken', () => {
    const bindings = new Map([['s2', 'u1'], ['s3', 'u2'], ['s4', 'u3']]);
    expect(buildAccountOptions(accounts, bindings, SUBJECT, UNNAMED)).toEqual([]);
  });
});
