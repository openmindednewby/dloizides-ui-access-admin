import { USER_FACET_MFA, USER_FACET_ROLE, USER_FACET_STATUS, facetValueCount, filterByFacets, firstRole, hasFacetFilter, userFacetValue } from './usersFacets';

import type { AdminUserRow } from './types';

const userOf = (id: string, role: string, active: boolean, mfaEnrolled: boolean): AdminUserRow => ({ id, email: `${id}@example.test`, displayName: id, roles: [role], active, mfaEnrolled });

const ADA = userOf('ada', 'admin', true, true);
const BEN = userOf('ben', 'auditor', false, false);
const KIOSK = userOf('kiosk', 'support', true, false);
const USERS = [ADA, BEN, KIOSK];
const RULES = { isExempt: (user: AdminUserRow): boolean => user.id === 'kiosk', primaryRole: firstRole };

describe('userFacetValue', () => {
  it.each([
    [ADA, USER_FACET_STATUS, 'active'],
    [BEN, USER_FACET_STATUS, 'disabled'],
    [ADA, USER_FACET_MFA, 'setUp'],
    [BEN, USER_FACET_MFA, 'notSetUp'],
    [KIOSK, USER_FACET_MFA, 'exempt'],
    [BEN, USER_FACET_ROLE, 'auditor'],
  ])('with user %#, returns the value the filter matches on', (user, key, expected) => {
    const rules = RULES;

    const value = userFacetValue(user, key, rules);

    expect(value).toBe(expected);
  });
});

describe('filterByFacets', () => {
  it.each([
    [{}, USERS],
    [{ [USER_FACET_STATUS]: ['active'], [USER_FACET_MFA]: ['notSetUp', 'exempt'] }, [KIOSK]],
    [{ [USER_FACET_ROLE]: ['admin'], [USER_FACET_STATUS]: ['disabled'] }, []],
  ])('with values %#, keeps only the users matching every picked filter', (values, expected) => {
    const rules = RULES;

    const shown = filterByFacets(USERS, values, rules);

    expect(shown).toEqual(expected);
  });
});

describe('facetValueCount', () => {
  it('with a status value, counts the users holding it', () => {
    const value = 'active';

    const count = facetValueCount(USERS, USER_FACET_STATUS, value, RULES);

    expect(count).toBe(2);
  });
});

describe('hasFacetFilter', () => {
  it.each([
    [{}, false],
    [{ [USER_FACET_ROLE]: [] }, false],
    [{ [USER_FACET_ROLE]: ['admin'] }, true],
  ])('with values %#, says whether any filter is picked', (values, expected) => {
    const filters = values;

    const any = hasFacetFilter(filters);

    expect(any).toBe(expected);
  });
});
