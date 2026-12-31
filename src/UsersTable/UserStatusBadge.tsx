import React from 'react';

import { useUi } from '@dloizides/ui-feedback';
import { StatusBadge } from '@dloizides/ui-layout';

import { userStatusColor, userStatusTone } from './userStatus';

interface UserStatusBadgeProps {
  active: boolean;
  activeLabel: string;
  disabledLabel: string;
  hint: string;
  testID: string;
}

/** Active in the success colour, disabled in the warning colour, on the theme background. */
export const UserStatusBadge = ({ active, activeLabel, disabledLabel, hint, testID }: UserStatusBadgeProps): React.ReactElement => {
  const { theme } = useUi();
  const label = active ? activeLabel : disabledLabel;
  const color = userStatusColor(userStatusTone(active), theme);
  return <StatusBadge accessibilityHint={hint} accessibilityLabel={label} backgroundColor={theme.colors.background} color={color} label={label} testID={testID} />;
};
