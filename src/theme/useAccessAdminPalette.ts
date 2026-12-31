/**
 * The handful of colour roles these panels need, resolved from the host's
 * `UiProvider` theme.
 *
 * ── WHY A MAPPING LAYER AT ALL ────────────────────────────────────────────────
 * The kefi original read a `KefiColors` object with slots named for kefi's brand
 * (`brandDeep`, `positiveBg`, `surfaceMuted`). Carrying those names into a shared
 * package would have made every other portal invent a kefi palette to use it. So
 * the panels ask for ROLES — "the surface a panel sits on", "the colour of a
 * security warning" — and this module answers them from the theme every portal
 * already broadcasts.
 *
 * Not a single literal colour is defined here. Every value traces back to the
 * host's `@dloizides/design-tokens` theme, so a rebrand reaches these panels for
 * free and the `no-raw-color-literal` gate has nothing to catch.
 */
import { useMemo } from 'react';

import { useUi } from '@dloizides/ui-feedback';

export interface AccessAdminPalette {
  /** Background of the panel itself — a recessed surface inside a section. */
  readonly panelSurface: string;
  /** Hairline borders. */
  readonly border: string;
  readonly textPrimary: string;
  readonly textSecondary: string;
  /** The security warning, and the destructive action. */
  readonly danger: string;
  /** Fill and edge of the "here is your new link" box. */
  readonly revealSurface: string;
  readonly revealBorder: string;
  /** Heading inside the reveal box — the strongest brand tone available. */
  readonly revealHeading: string;
}

export function useAccessAdminPalette(): AccessAdminPalette {
  const { theme } = useUi();
  const { colors, palette, semantic } = theme;

  return useMemo<AccessAdminPalette>(() => {
    const success = semantic.success ?? semantic.error;
    return {
      panelSurface: colors.surface,
      border: colors.border,
      textPrimary: colors.text,
      textSecondary: colors.textSecondary,
      danger: semantic.error['500'],
      // A tinted step when the host's scale has one, else the elevated surface —
      // never a hardcoded pastel, which would be wrong in dark mode.
      revealSurface: success['50'] ?? success['100'] ?? colors.surfaceElevated,
      revealBorder: success['500'],
      revealHeading: palette.primary['700'] ?? palette.primary['500'],
    };
  }, [colors, palette, semantic]);
}
