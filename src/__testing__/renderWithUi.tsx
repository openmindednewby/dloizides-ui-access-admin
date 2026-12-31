/**
 * Renders a component inside a `UiProvider`, the way every host mounts it.
 *
 * Rendering these panels WITHOUT a provider is not a shortcut — the fallback `t` in
 * `ui-feedback` returns the key and silently DROPS its parameters, so a panel that
 * correctly interpolates a subject name or an expiry date and one that never passes
 * them are indistinguishable. That is the whole class of bug this package's i18n
 * contract exists to prevent, so the harness has to be able to tell them apart.
 *
 * The `t` here joins the key and its parameters with `|`, so an assertion can name the
 * key AND prove the parameter reached it.
 */
import React from 'react';

import { render, type RenderResult } from '@testing-library/react';
import { UiProvider, type UiTheme } from '@dloizides/ui-feedback';

/** A minimal but complete theme — enough for every colour role the panels resolve. */
export const TEST_THEME: UiTheme = {
  colors: {
    background: '#ffffff',
    surface: '#f7f7f7',
    surfaceElevated: '#fdfdfd',
    text: '#111111',
    textSecondary: '#666666',
    border: '#dddddd',
  },
  palette: { primary: { '500': '#3366ff', '700': '#1d4ed8' } },
  semantic: {
    error: { '500': '#dc2626' },
    success: { '50': '#f0fdf4', '500': '#16a34a' },
  },
};

/** Echoes the key plus any parameters, so tests can assert on both. */
export const testTranslate = (key: string, p1?: string, p2?: string, p3?: string): string =>
  [key, p1, p2, p3].filter((part) => part !== undefined).join('|');

export function renderWithUi(ui: React.ReactElement): RenderResult {
  return render(
    <UiProvider navigate={() => undefined} t={testTranslate} theme={TEST_THEME}>
      {ui}
    </UiProvider>,
  );
}
