import React from 'react';

import { View } from 'react-native';

import { Button } from '@dloizides/ui-buttons';

import { ACCESS_ADMIN_I18N } from '../constants';
import type { UserManagementTranslate } from './userManagementTypes';

const ACTIONS_GAP = 8;

export interface UserPanelActionsProps {
  t: UserManagementTranslate;
  testID: string;
  onCreate?: () => void;
  onInvite?: () => void;
}

/** The panel's header actions: Invite (host form) and Create, each only when the host offers it. */
export const UserPanelActions = ({ t, testID, onCreate, onInvite }: UserPanelActionsProps): React.ReactElement => (
  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: ACTIONS_GAP }}>
    {onInvite !== undefined ? (
      <Button
        accessibilityHint={t(ACCESS_ADMIN_I18N.usersInviteHint)}
        accessibilityLabel={t(ACCESS_ADMIN_I18N.usersInvite)}
        label={t(ACCESS_ADMIN_I18N.usersInvite)}
        onPress={onInvite}
        testID={`${testID}-invite`}
        variant="secondary"
      />
    ) : null}
    {onCreate !== undefined ? (
      <Button
        accessibilityHint={t(ACCESS_ADMIN_I18N.usersCreateHint)}
        accessibilityLabel={t(ACCESS_ADMIN_I18N.usersCreate)}
        label={t(ACCESS_ADMIN_I18N.usersCreate)}
        onPress={onCreate}
        testID={`${testID}-create`}
      />
    ) : null}
  </View>
);
