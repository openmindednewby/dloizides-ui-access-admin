import { TEST_THEME } from '../__testing__/renderWithUi';

import { UserStatusTone } from './UserStatusTone';
import { userStatusColor, userStatusTone } from './userStatus';

import type { UiTheme } from '@dloizides/ui-feedback';

const THEME: UiTheme = { ...TEST_THEME, semantic: { ...TEST_THEME.semantic, success: { '500': '#00aa00' }, warning: { '500': '#cc8800' } } };

describe('userStatusTone', () => {
  it.each([
    [true, UserStatusTone.Success],
    [false, UserStatusTone.Warning],
  ])('with active %s, returns tone %s', (active, expected) => {
    const flag = active;

    const tone = userStatusTone(flag);

    expect(tone).toBe(expected);
  });
});

describe('userStatusColor', () => {
  it.each([
    [UserStatusTone.Success, '#00aa00'],
    [UserStatusTone.Warning, '#cc8800'],
  ])('with tone %s, returns that scale step 500', (tone, expected) => {
    const theme = THEME;

    const color = userStatusColor(tone, theme);

    expect(color).toBe(expected);
  });

  it('with a theme lacking the warning scale, returns the text colour', () => {
    const theme: UiTheme = { ...THEME, semantic: { error: THEME.semantic.error } };

    const color = userStatusColor(UserStatusTone.Warning, theme);

    expect(color).toBe(THEME.colors.text);
  });
});
