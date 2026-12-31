/**
 * Reset-password modal — a single new-password field for one user.
 *
 * Scoped to the row it was opened from; the panel owns which user that is. The
 * field is cleared on every open so a password never lingers in component state
 * across two different users.
 */
import React, { useEffect, useState } from 'react';

import { View } from 'react-native';

import { Button } from '@dloizides/ui-buttons';
import { FormField } from '@dloizides/ui-forms';
import { ModalShell } from '@dloizides/ui-layout';

import { ACCESS_ADMIN_I18N } from '../constants';
import { modalFormStyles } from './userManagementStyles';
import type { UserManagementTranslate, UserManagementUser } from './userManagementTypes';

export interface ResetPasswordModalProps {
  readonly visible: boolean;
  readonly user: UserManagementUser | null;
  readonly t: UserManagementTranslate;
  readonly testIDPrefix: string;
  readonly onSubmit: (id: string, password: string) => Promise<boolean>;
  readonly onCancel: () => void;
}

export const ResetPasswordModal = ({
  visible,
  user,
  t,
  testIDPrefix,
  onSubmit,
  onCancel,
}: ResetPasswordModalProps): React.ReactElement => {
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!visible) return;
    setPassword('');
    setSubmitting(false);
  }, [visible]);

  const canSubmit = !submitting && password !== '';

  const handleSubmit = async (): Promise<void> => {
    if (user === null) return;
    setSubmitting(true);
    const ok = await onSubmit(user.id, password);
    setSubmitting(false);
    if (ok) onCancel();
  };

  return (
    <ModalShell onCancel={onCancel} title={t(ACCESS_ADMIN_I18N.usersResetTitle)} visible={visible}>
      <View style={modalFormStyles.body} testID={testIDPrefix}>
        <FormField
          label={t(ACCESS_ADMIN_I18N.usersFieldNewPassword)}
          onChangeText={setPassword}
          placeholder={t(ACCESS_ADMIN_I18N.usersNewPasswordPlaceholder)}
          required
          secureTextEntry
          testID={`${testIDPrefix}-password`}
          value={password}
        />
        <View style={modalFormStyles.actions}>
          <Button
            accessibilityHint={t(ACCESS_ADMIN_I18N.usersSubmitResetHint)}
            accessibilityLabel={t(ACCESS_ADMIN_I18N.usersSubmitReset)}
            disabled={!canSubmit}
            label={t(ACCESS_ADMIN_I18N.usersSubmitReset)}
            loading={submitting}
            onPress={handleSubmit}
            testID={`${testIDPrefix}-submit`}
          />
          <Button
            accessibilityHint={t(ACCESS_ADMIN_I18N.usersCancelHint)}
            accessibilityLabel={t(ACCESS_ADMIN_I18N.usersCancel)}
            disabled={submitting}
            label={t(ACCESS_ADMIN_I18N.usersCancel)}
            onPress={onCancel}
            testID={`${testIDPrefix}-cancel`}
            variant="secondary"
          />
        </View>
      </View>
    </ModalShell>
  );
};
