import React from 'react';
import { StyleSheet, Text, View, useWindowDimensions } from 'react-native';

import { useUi } from '@dloizides/ui-feedback';
import { FormField } from '@dloizides/ui-forms';
import { FilterChipBar, TextButton, type FacetDefinition, type FacetValues, type FilterChipBarLabels } from '@dloizides/ui-tables';

import { hasFacetFilter } from './usersFacets';
import { filterChipLayout, isWideLayout } from './usersLayout';

const NO_VALUES: FacetValues = {};

/** Already-translated text for the users search line. */
export interface UsersSearchLabels {
  search: string;
  searchHint: string;
  searchPlaceholder: string;
  clear: string;
  clearHint: string;
  chipBar: FilterChipBarLabels;
}

export interface UsersSearchProps {
  query: string;
  onQuery: (query: string) => void;
  countText: string | null;
  facets: readonly FacetDefinition[];
  values: FacetValues;
  onValues: (values: FacetValues) => void;
  labels: UsersSearchLabels;
  testID: string;
}

const s = StyleSheet.create({
  line: { alignItems: 'flex-end', columnGap: 16, flexDirection: 'row', rowGap: 8 },
  stack: { gap: 8 },
  search: { flexBasis: 280, flexGrow: 1, flexShrink: 1, minWidth: 0 },
  chips: { flexGrow: 2, flexShrink: 1, minWidth: 0 },
  count: { fontSize: 13 },
});

/** The users search with its count and the filter chips: one line when wide, chips wrapping under the search when narrow. */
export const UsersSearch = ({ query, onQuery, countText, facets, values, onValues, labels, testID }: UsersSearchProps): React.ReactElement => {
  const { colors } = useUi().theme;
  const width = useWindowDimensions().width;
  const clear = hasFacetFilter(values) ? <TextButton hint={labels.clearHint} label={labels.clear} testID={`${testID}-clear`} onPress={() => onValues(NO_VALUES)} /> : null;
  return (
    <View style={isWideLayout(width) ? s.line : s.stack} testID={testID}>
      <View style={s.search}>
        <FormField accessibilityHint={labels.searchHint} label={labels.search} placeholder={labels.searchPlaceholder} testID={`${testID}-search`} value={query} onChangeText={onQuery} />
      </View>
      <View style={s.chips}>
        <FilterChipBar facets={facets} labels={labels.chipBar} layout={filterChipLayout(width)} pinnedKeys={facets.map((facet) => facet.key)} testID={`${testID}-bar`} testIDPrefix={testID} trailing={clear} values={values} onChange={onValues} />
      </View>
      {countText !== null ? <Text style={[s.count, { color: colors.textSecondary }]} testID={`${testID}-count`}>{countText}</Text> : null}
    </View>
  );
};
