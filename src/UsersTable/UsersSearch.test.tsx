import { fireEvent } from '@testing-library/react';

import { renderWithUi } from '../__testing__/renderWithUi';

import { UsersSearch, type UsersSearchLabels } from './UsersSearch';

import type { FacetDefinition, FacetValues } from '@dloizides/ui-tables';

const LABELS: UsersSearchLabels = {
  search: 'Search', searchHint: 'search hint', searchPlaceholder: 'email or name', clear: 'Clear filters', clearHint: 'clear hint',
  chipBar: { addFilter: 'Add', addFilterHint: 'add', reset: 'Reset', resetHint: 'reset', remove: (label) => `remove ${label}`, removeHint: 'remove', editHint: 'edit', optionHint: 'option', allSelected: 'All', countSelected: (count) => `${count} picked` },
};
const FACETS: readonly FacetDefinition[] = [{ key: 'status', label: 'Status', options: [{ value: 'active', label: 'Active' }, { value: 'disabled', label: 'Disabled' }] }];

function renderSearch(values: FacetValues, onValues = jest.fn(), onQuery = jest.fn()): ReturnType<typeof renderWithUi> {
  return renderWithUi(<UsersSearch countText="2 of 3 users" facets={FACETS} labels={LABELS} query="" testID="users-filter" values={values} onQuery={onQuery} onValues={onValues} />);
}

describe('UsersSearch', () => {
  it('with a picked filter, Clear filters resets every filter', () => {
    const onValues = jest.fn();
    const screen = renderSearch({ status: ['active'] }, onValues);

    fireEvent.click(screen.getAllByTestId('users-filter-clear')[0]);

    expect(onValues).toHaveBeenCalledWith({});
  });

  it('with nothing picked, offers no Clear filters', () => {
    const values = {};

    const screen = renderSearch(values);

    expect(screen.queryByTestId('users-filter-clear')).toBeNull();
  });

  it('with text typed in the search, passes the query to the host', () => {
    const onQuery = jest.fn();
    const screen = renderSearch({}, jest.fn(), onQuery);

    fireEvent.change(screen.getByTestId('users-filter-search'), { target: { value: 'ana' } });

    expect(onQuery).toHaveBeenCalledWith('ana');
  });
});
