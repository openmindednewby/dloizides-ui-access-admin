import { ChipBarLayout } from '@dloizides/ui-tables';

import { filterChipLayout, isWideLayout } from './usersLayout';

describe('isWideLayout', () => {
  it.each([
    [360, false],
    [767, false],
    [768, true],
    [1280, true],
  ])('with width %i, returns %s', (width, expected) => {
    const viewport = width;

    const wide = isWideLayout(viewport);

    expect(wide).toBe(expected);
  });
});

describe('filterChipLayout', () => {
  it.each([
    [360, ChipBarLayout.Wrap],
    [1280, ChipBarLayout.Scroll],
  ])('with width %i, returns chip layout %s', (width, expected) => {
    const viewport = width;

    const layout = filterChipLayout(viewport);

    expect(layout).toBe(expected);
  });
});
