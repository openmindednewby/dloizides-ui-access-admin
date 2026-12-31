import type { UiTheme } from '@dloizides/ui-feedback';

import { UserStatusTone } from './UserStatusTone';

/** The status tone of an active or disabled user. */
export function userStatusTone(active: boolean): UserStatusTone {
  return active ? UserStatusTone.Success : UserStatusTone.Warning;
}

/** The theme colour of a status tone, or the text colour when the theme has no such scale. */
export function userStatusColor(tone: UserStatusTone, theme: UiTheme): string {
  const scale = tone === UserStatusTone.Success ? theme.semantic.success : theme.semantic.warning;
  return scale?.['500'] ?? theme.colors.text;
}
