import React, { useState } from 'react';

import { UiProvider, type UiTheme } from '@dloizides/ui-feedback';
import type { FacetDefinition, FacetValues } from '@dloizides/ui-tables';

import { UsersSearch, type UsersSearchLabels } from '../UsersTable/UsersSearch';

const LABELS: UsersSearchLabels = {
  search: 'showcase.usersSearch.search', searchHint: 'showcase.usersSearch.searchHint', searchPlaceholder: 'showcase.usersSearch.placeholder',
  clear: 'showcase.usersSearch.clear', clearHint: 'showcase.usersSearch.clearHint',
  chipBar: {
    addFilter: 'showcase.chips.add', addFilterHint: 'showcase.chips.addHint', reset: 'showcase.chips.reset', resetHint: 'showcase.chips.resetHint',
    remove: (label) => `showcase.chips.remove ${label}`, removeHint: 'showcase.chips.removeHint', editHint: 'showcase.chips.editHint',
    optionHint: 'showcase.chips.optionHint', allSelected: 'showcase.chips.all', countSelected: (count) => `${count} showcase.chips.picked`,
  },
};
const FACETS: readonly FacetDefinition[] = [
  { key: 'role', label: 'showcase.usersSearch.role', options: [{ value: 'admin', label: 'showcase.roles.admin' }, { value: 'viewer', label: 'showcase.roles.viewer' }] },
  { key: 'status', label: 'showcase.usersSearch.status', options: [{ value: 'active', label: 'showcase.users.active' }, { value: 'disabled', label: 'showcase.users.disabled' }] },
  { key: 'mfa', label: 'showcase.usersSearch.mfa', options: [{ value: 'setUp', label: 'showcase.mfa.setUp' }, { value: 'notSetUp', label: 'showcase.mfa.notSetUp' }, { value: 'exempt', label: 'showcase.mfa.exempt' }] },
];
const showKey = (key: string): string => key;

export interface UsersSearchShowcaseProps {
  theme: UiTheme;
}

/** Showcase story: the users search and filter chips on one line at 1280, chips wrapping under the search at 360. */
export const UsersSearchShowcase = ({ theme }: UsersSearchShowcaseProps): React.ReactElement => {
  const [query, setQuery] = useState('');
  const [values, setValues] = useState<FacetValues>({ status: ['active'] });
  return (
    <UiProvider t={showKey} theme={theme}>
      <UsersSearch countText="2 showcase.usersSearch.countOf 3" facets={FACETS} labels={LABELS} query={query} testID="showcase-users-search" values={values} onQuery={setQuery} onValues={setValues} />
    </UiProvider>
  );
};
