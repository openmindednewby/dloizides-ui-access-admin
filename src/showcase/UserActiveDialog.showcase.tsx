import React, { useState } from 'react';
import { Text } from 'react-native';

import { UiProvider, type UiTheme } from '@dloizides/ui-feedback';
import { TextButton } from '@dloizides/ui-tables';

import { UserActiveDialog } from '../UsersTable/UserActiveDialog';
import { useUserActive } from '../UsersTable/useUserActive';
import type { AdminUserRow } from '../UsersTable/types';

const USER: AdminUserRow = { id: 'u2', email: 'second@example.test', displayName: 'Second User', roles: ['viewer'], active: true, mfaEnrolled: false };
const FACTS = ['showcase.userActive.fact1', 'showcase.userActive.fact2'];
const showKey = (key: string): string => key;
const refuse = (): Promise<void> => Promise.reject(new Error('showcase'));
const MESSAGES = { reasonLength: 'showcase.userActive.reasonLength', done: (): string => 'showcase.userActive.done', failed: (): string => 'showcase.userActive.failed' };

export interface UserActiveDialogShowcaseProps {
  theme: UiTheme;
}

/** Showcase story: Disable user opens the dialog with a stand-in host form; saving shows the failure state. */
export const UserActiveDialogShowcase = ({ theme }: UserActiveDialogShowcaseProps): React.ReactElement => {
  const [notice, setNotice] = useState('');
  const active = useUserActive({ setActive: refuse, selfId: 'u1', notify: setNotice, onChanged: () => undefined, messages: MESSAGES });
  const form = <TextButton hint="showcase.userActive.saveHint" label="showcase.userActive.save" testID="showcase-user-active-save" onPress={() => void active.save('showcase reason')} />;
  return (
    <UiProvider t={showKey} theme={theme}>
      <TextButton hint="showcase.userActive.openHint" label="showcase.userActive.open" testID="showcase-user-active-open" onPress={() => active.toggle.onToggle(USER)} />
      <Text testID="showcase-user-active-notice">{notice}</Text>
      {active.target !== null ? <UserActiveDialog error={active.error} facts={FACTS} form={form} initialFocusTestID="showcase-user-active-save" testID="showcase-user-active" title="showcase.userActive.title" onClose={active.close} /> : null}
    </UiProvider>
  );
};
