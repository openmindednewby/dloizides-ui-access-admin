/**
 * Create-user modal.
 *
 * The tenant picker is shown ONLY to a platform admin. A tenant admin creates into
 * their own tenant, so they are never offered a tenant control — the panel submits
 * `tenantId: null` and the backend resolves it. The role picker offers only the
 * caller-allowed `assignableRoles`, never anything else.
 */
import React, { useEffect, useState } from 'react';

import { View } from 'react-native';

import { Button } from '@dloizides/ui-buttons';
import { FormField } from '@dloizides/ui-forms';
import { ModalShell } from '@dloizides/ui-layout';

import { ACCESS_ADMIN_I18N } from '../constants';
import { PickerField } from './PickerField';
import { modalFormStyles } from './userManagementStyles';
import {
  NO_TENANT_VALUE,
  roleOptions,
  tenantOptions,
  tenantValueToId,
} from './userManagementFormat';
import type {
  UserManagementTenant,
  UserManagementTranslate,
} from './userManagementTypes';

export interface CreateUserModalProps {
  readonly visible: boolean;
  readonly isPlatformAdmin: boolean;
  readonly assignableRoles: readonly string[];
  readonly tenants: readonly UserManagementTenant[];
  readonly t: UserManagementTranslate;
  readonly testIDPrefix: string;
  readonly onSubmit: (input: {
    email: string;
    password: string;
    displayName: string;
    role: string;
    tenantId: string | null;
  }) => Promise<boolean>;
  readonly onCancel: () => void;
}

export const CreateUserModal = ({
  visible,
  isPlatformAdmin,
  assignableRoles,
  tenants,
  t,
  testIDPrefix,
  onSubmit,
  onCancel,
}: CreateUserModalProps): React.ReactElement => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [role, setRole] = useState('');
  const [tenantValue, setTenantValue] = useState(NO_TENANT_VALUE);
  const [submitting, setSubmitting] = useState(false);

  // Reset the form each time the modal is opened, so a cancelled draft never
  // reappears in the next create.
  useEffect(() => {
    if (!visible) return;
    setEmail('');
    setPassword('');
    setDisplayName('');
    setRole('');
    setTenantValue(NO_TENANT_VALUE);
    setSubmitting(false);
  }, [visible]);

  const canSubmit =
    !submitting &&
    email.trim() !== '' &&
    password !== '' &&
    displayName.trim() !== '' &&
    role !== '';

  const handleSubmit = async (): Promise<void> => {
    setSubmitting(true);
    const tenantId = isPlatformAdmin ? tenantValueToId(tenantValue) : null;
    const ok = await onSubmit({ email: email.trim(), password, displayName: displayName.trim(), role, tenantId });
    setSubmitting(false);
    if (ok) onCancel();
  };

  return (
    <ModalShell onCancel={onCancel} title={t(ACCESS_ADMIN_I18N.usersCreateTitle)} visible={visible}>
      <View style={modalFormStyles.body} testID={testIDPrefix}>
        <FormField
          autoCapitalize="none"
          keyboardType="email-address"
          label={t(ACCESS_ADMIN_I18N.usersFieldEmail)}
          onChangeText={setEmail}
          placeholder={t(ACCESS_ADMIN_I18N.usersEmailPlaceholder)}
          required
          testID={`${testIDPrefix}-email`}
          value={email}
        />
        <FormField
          label={t(ACCESS_ADMIN_I18N.usersFieldPassword)}
          onChangeText={setPassword}
          placeholder={t(ACCESS_ADMIN_I18N.usersPasswordPlaceholder)}
          required
          secureTextEntry
          testID={`${testIDPrefix}-password`}
          value={password}
        />
        <FormField
          label={t(ACCESS_ADMIN_I18N.usersFieldDisplayName)}
          onChangeText={setDisplayName}
          placeholder={t(ACCESS_ADMIN_I18N.usersDisplayNamePlaceholder)}
          required
          testID={`${testIDPrefix}-display-name`}
          value={displayName}
        />
        <PickerField
          hint={t(ACCESS_ADMIN_I18N.usersRolePickerHint)}
          label={t(ACCESS_ADMIN_I18N.usersFieldRole)}
          onChange={setRole}
          options={roleOptions(assignableRoles)}
          placeholder={t(ACCESS_ADMIN_I18N.usersRolePlaceholder)}
          testID={`${testIDPrefix}-role`}
          value={role}
        />
        {isPlatformAdmin ? (
          <PickerField
            hint={t(ACCESS_ADMIN_I18N.usersTenantPickerHint)}
            label={t(ACCESS_ADMIN_I18N.usersFieldTenant)}
            onChange={setTenantValue}
            options={tenantOptions(tenants, t)}
            placeholder={t(ACCESS_ADMIN_I18N.usersTenantPlaceholder)}
            testID={`${testIDPrefix}-tenant`}
            value={tenantValue}
          />
        ) : null}
        <View style={modalFormStyles.actions}>
          <Button
            accessibilityHint={t(ACCESS_ADMIN_I18N.usersSubmitCreateHint)}
            accessibilityLabel={t(ACCESS_ADMIN_I18N.usersSubmitCreate)}
            disabled={!canSubmit}
            label={t(ACCESS_ADMIN_I18N.usersSubmitCreate)}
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
