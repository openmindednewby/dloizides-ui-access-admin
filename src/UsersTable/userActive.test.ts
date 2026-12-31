import { USER_ACTIVE_REASON_MAX, canToggleActive, isActiveReasonValid } from './userActive';

describe('isActiveReasonValid', () => {
  it.each([
    ['   ', false],
    ['a'.repeat(USER_ACTIVE_REASON_MAX), true],
    ['a'.repeat(USER_ACTIVE_REASON_MAX + 1), false],
    ['  left  ', true],
  ])('with reason %#, returns %s', (reason, expected) => {
    const text = reason;

    const valid = isActiveReasonValid(text);

    expect(valid).toBe(expected);
  });
});

describe('canToggleActive', () => {
  it.each([
    ['me', false],
    ['u-2', true],
  ])('with target %s and the admin me, returns %s', (id, expected) => {
    const target = { id };

    const allowed = canToggleActive(target, 'me');

    expect(allowed).toBe(expected);
  });
});
