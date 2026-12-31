/**
 * The account picker for ONE subject.
 *
 * Binds a subject to the account it signs in with, or removes that binding.
 * Unlinking sits behind its own press rather than being a value in the picker,
 * because a mis-tap in a list must not be able to detach someone from their work.
 *
 * The picker is the shared `SelectControl` from `@dloizides/ui-forms` rather than
 * a local one — the fleet already grew six independent select implementations
 * before that was promoted, and this is not going to be the seventh.
 */
import React, { useMemo } from 'react';

import { StyleSheet, Text, View } from 'react-native';

import { Button } from '@dloizides/ui-buttons';
import { useUi } from '@dloizides/ui-feedback';
import { SelectControl } from '@dloizides/ui-forms';

import type { AccessResultReporter } from '../AccessResultTone';
import { buildAccountOptions } from '../accounts/accountOptions';
import { useSubjectAccountLink } from '../accounts/useSubjectAccountLink';
import { ACCESS_ADMIN_I18N, ACCESS_ADMIN_TEST_IDS } from '../constants';
import { useAccessAdminPalette, type AccessAdminPalette } from '../theme/useAccessAdminPalette';
import type { AccessSubject, DescribeError, LinkableAccount, LinkSubjectAccount } from '../types';

const SPACE_XS = 4;
const SPACE_SM = 8;
const SPACE_MD = 12;
const SPACE_LG = 16;
const FONT_SM = 12;
const FONT_MD = 13;

export interface AccountLinkPanelProps {
  readonly subject: AccessSubject;
  /** The account currently bound to this subject, or null. */
  readonly boundAccountId: string | null;
  /** The directory of accounts that could be bound. */
  readonly accounts: readonly LinkableAccount[];
  /**
   * Which account each subject currently holds, keyed by subject id.
   *
   * The whole map, not just this subject's: accounts already taken by ANOTHER
   * subject are hidden from the picker, because offering them can only produce a
   * uniqueness error the user cannot act on.
   */
  readonly bindings: ReadonlyMap<string, string | null>;
  readonly linkAccount: LinkSubjectAccount;
  readonly describeError: DescribeError;
  readonly onClose: () => void;
  readonly onResult: AccessResultReporter;
  /** Root testID; children derive from it. Defaults to `account-link-panel`. */
  readonly testIDPrefix?: string;
}

export const AccountLinkPanel = ({
  subject,
  boundAccountId,
  accounts,
  bindings,
  linkAccount,
  describeError,
  onClose,
  onResult,
  testIDPrefix = ACCESS_ADMIN_TEST_IDS.accountPanel,
}: AccountLinkPanelProps): React.ReactElement => {
  const { t } = useUi();
  const palette = useAccessAdminPalette();
  const styles = useMemo(() => buildStyles(palette), [palette]);

  const state = useSubjectAccountLink({
    subject,
    boundAccountId,
    linkAccount,
    describeError,
    onResult,
    t,
  });

  const unnamedLabel = t(ACCESS_ADMIN_I18N.accountUnnamed);
  const options = useMemo(
    () => buildAccountOptions(accounts, bindings, subject, unnamedLabel),
    [accounts, bindings, subject, unnamedLabel],
  );

  const selectedLabel =
    options.find((option) => option.value === state.selectedAccountId)?.label ?? '';

  return (
    <View style={styles.panel} testID={testIDPrefix}>
      <Text style={styles.heading}>
        {t(ACCESS_ADMIN_I18N.accountPanelHeading, subject.displayName)}
      </Text>
      <Text style={styles.note}>{t(ACCESS_ADMIN_I18N.accountPanelNote)}</Text>

      {options.length > 0 ? (
        <SelectControl
          // The accessible name carries the SELECTION, not just the field name —
          // "Sign-in account: Maria K" — because the trigger's visible text is
          // replaced by this string for a screen reader.
          accessibilityHint={t(ACCESS_ADMIN_I18N.accountPickerHint)}
          accessibilityLabel={`${t(ACCESS_ADMIN_I18N.accountPickerLabel)}: ${
            selectedLabel === '' ? t(ACCESS_ADMIN_I18N.accountPickerPlaceholder) : selectedLabel
          }`}
          onChange={state.select}
          optionHint={t(ACCESS_ADMIN_I18N.accountOptionHint)}
          options={options}
          placeholder={t(ACCESS_ADMIN_I18N.accountPickerPlaceholder)}
          testID={`${testIDPrefix}-picker`}
          value={state.selectedAccountId ?? ''}
        />
      ) : (
        <Text style={styles.note} testID={`${testIDPrefix}-no-accounts`}>
          {t(ACCESS_ADMIN_I18N.accountNone)}
        </Text>
      )}

      <View style={styles.actions}>
        <Button
          accessibilityHint={t(ACCESS_ADMIN_I18N.accountLinkHint)}
          accessibilityLabel={t(ACCESS_ADMIN_I18N.accountLink)}
          disabled={!state.canLink}
          label={t(ACCESS_ADMIN_I18N.accountLink)}
          loading={state.isPending}
          onPress={state.link}
          testID={`${testIDPrefix}-link`}
        />
        {state.canUnlink ? (
          <Button
            accessibilityHint={t(ACCESS_ADMIN_I18N.accountUnlinkHint)}
            accessibilityLabel={t(ACCESS_ADMIN_I18N.accountUnlink)}
            disabled={state.isPending}
            label={t(ACCESS_ADMIN_I18N.accountUnlink)}
            onPress={state.unlink}
            testID={`${testIDPrefix}-unlink`}
            variant="danger"
          />
        ) : null}
        <Button
          accessibilityHint={t(ACCESS_ADMIN_I18N.accountCloseHint)}
          accessibilityLabel={t(ACCESS_ADMIN_I18N.accountClose)}
          disabled={state.isPending}
          label={t(ACCESS_ADMIN_I18N.accountClose)}
          onPress={onClose}
          testID={`${testIDPrefix}-close`}
          variant="secondary"
        />
      </View>
    </View>
  );
};

/** Builds the panel styles from the live palette (re-run when the theme changes). */
const buildStyles = (c: AccessAdminPalette) =>
  StyleSheet.create({
    actions: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACE_SM },
    heading: { color: c.textPrimary, fontSize: FONT_MD, fontWeight: '700' },
    note: { color: c.textSecondary, fontSize: FONT_SM },
    panel: {
      backgroundColor: c.panelSurface,
      borderColor: c.border,
      borderRadius: SPACE_SM,
      borderWidth: 1,
      gap: SPACE_XS,
      marginBottom: SPACE_LG,
      padding: SPACE_MD,
    },
  });
