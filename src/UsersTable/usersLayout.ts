import { ChipBarLayout } from '@dloizides/ui-tables';
import { LAYOUT_COLLAPSE_BREAKPOINT } from '@dloizides/ui-layout';

/** True at widths that keep the wide layout: filters on one line, dialogs as a centred modal. */
export function isWideLayout(width: number): boolean {
  return width >= LAYOUT_COLLAPSE_BREAKPOINT;
}

/** The filter chips scroll sideways on the one wide line and wrap under the search when narrow. */
export function filterChipLayout(width: number): ChipBarLayout {
  return isWideLayout(width) ? ChipBarLayout.Scroll : ChipBarLayout.Wrap;
}
