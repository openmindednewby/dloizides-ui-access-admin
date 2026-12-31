/**
 * The capability-link panel for ONE subject.
 *
 * ── SCOPED TO ONE SUBJECT ON PURPOSE ──────────────────────────────────────────
 * These links are CAPABILITIES: whoever holds the URL has the access, with no
 * sign-in in the way. A screen listing every subject's live link would itself be
 * a high-value secret. So this panel shows one subject's links, and only while
 * the user is looking at that subject.
 *
 * The primary action mints AND copies in a single press, because the real
 * workflow is pasting the link into a chat app. Email is a secondary COMPOSE
 * action (see `buildCapabilityLinkMailto`). Revoking any of this subject's live
 * links is reachable here, so a leaked link can be killed without disturbing
 * anyone else's.
 *
 * ── WHAT THE HOST OWNS ────────────────────────────────────────────────────────
 * The mint call, the error wording, and the per-link revoke control (via
 * `renderLinkActions`) — revocation usually needs a confirm step wired to the
 * host's own dialog and mutation, so the package renders the row and lets the
 * host fill the action slot rather than shipping half a revoke flow.
 */
import React, { useMemo } from 'react';

import { Linking, StyleSheet, Text, View } from 'react-native';

import { Button } from '@dloizides/ui-buttons';
import { useUi } from '@dloizides/ui-feedback';

import { AccessResultTone, type AccessResultReporter } from '../AccessResultTone';
import { ACCESS_ADMIN_I18N, ACCESS_ADMIN_TEST_IDS } from '../constants';
import { capabilityExpiryDate, type ExpiryPolicy } from '../expiry/expiryPolicy';
import {
  activeLinksForSubject,
  buildCapabilityLinkMailto,
  formatLinkDate,
} from '../links/capabilityLinkHelpers';
import { useCapabilityLinkMint } from '../links/useCapabilityLinkMint';
import { useAccessAdminPalette, type AccessAdminPalette } from '../theme/useAccessAdminPalette';
import type {
  AccessSubject,
  CapabilityLink,
  DescribeError,
  MintCapabilityLink,
} from '../types';

/** Spacing scale — kept local so the package needs no spacing dependency. */
const SPACE_XS = 4;
const SPACE_SM = 8;
const SPACE_MD = 12;
const SPACE_LG = 16;

const FONT_SM = 12;
const FONT_MD = 13;

export interface AccessLinkPanelProps {
  /** The subject whose links are being managed. */
  readonly subject: AccessSubject;
  /** How long a link minted now should live. */
  readonly policy: ExpiryPolicy;
  /**
   * Every capability link the host knows about, normalized. Filtered to this
   * subject here — the host does not need to pre-filter.
   */
  readonly links: readonly CapabilityLink[];
  /**
   * True when the link list FAILED to load.
   *
   * Distinguished from "loaded, and there are none" deliberately: an empty list
   * caused by a failed fetch reads as "this subject has no live link", which
   * invites minting a SECOND live capability for someone who already has one —
   * and leaves the user believing there is nothing to revoke.
   */
  readonly linksFailed?: boolean;
  readonly mint: MintCapabilityLink;
  readonly describeError: DescribeError;
  readonly onClose: () => void;
  readonly onResult: AccessResultReporter;
  /** Renders the host's revoke control for one live link. */
  readonly renderLinkActions?: (link: CapabilityLink) => React.ReactNode;
  /** Injectable clock, for tests. */
  readonly now?: () => Date;
  /** Optional platform clipboard writer. */
  readonly clipboardWriter?: (text: string) => void | Promise<void>;
  /** Root testID; children derive from it. Defaults to `access-link-panel`. */
  readonly testIDPrefix?: string;
}

export const AccessLinkPanel = ({
  subject,
  policy,
  links,
  linksFailed = false,
  mint,
  describeError,
  onClose,
  onResult,
  renderLinkActions,
  now,
  clipboardWriter,
  testIDPrefix = ACCESS_ADMIN_TEST_IDS.linkPanel,
}: AccessLinkPanelProps): React.ReactElement => {
  const { t } = useUi();
  const palette = useAccessAdminPalette();
  const styles = useMemo(() => buildStyles(palette), [palette]);

  const state = useCapabilityLinkMint({
    subject,
    policy,
    mint,
    describeError,
    onResult,
    t,
    now,
    clipboardWriter,
  });

  const expiryDate = useMemo(
    () => capabilityExpiryDate(policy, now === undefined ? new Date() : now()),
    [policy, now],
  );
  const liveLinks = useMemo(() => activeLinksForSubject(links, subject.id), [links, subject.id]);
  const mintedUrl = state.minted?.url ?? '';

  const handleEmail = (): void => {
    const mailto = buildCapabilityLinkMailto(
      t(ACCESS_ADMIN_I18N.emailSubject, subject.displayName),
      t(ACCESS_ADMIN_I18N.emailBody, subject.displayName, mintedUrl, expiryDate),
      mintedUrl,
    );
    if (mailto === null) return;
    // Single-arg `openURL` is the RN API contract and behaves on native as well as
    // web. react-native-web routes everything but `tel:` through
    // `window.open(url, '_blank')`, so on web this hands off to the mail client in a
    // new tab; some browsers leave an about:blank tab behind. Cosmetic.
    void Linking.openURL(mailto).catch(() => {
      onResult(t(ACCESS_ADMIN_I18N.copyFailed, subject.displayName), AccessResultTone.Error);
    });
  };

  return (
    <View style={styles.panel} testID={testIDPrefix}>
      <Text style={styles.heading}>{t(ACCESS_ADMIN_I18N.panelHeading, subject.displayName)}</Text>
      <Text style={styles.note}>{t(ACCESS_ADMIN_I18N.panelNote)}</Text>
      {/* Shown ALWAYS, not only after a mint: the decision to create a bearer token
          is made before the press, so the warning has to be readable before it. */}
      <Text style={styles.warning} testID={`${testIDPrefix}-capability-warning`}>
        {t(ACCESS_ADMIN_I18N.capabilityWarning)}
      </Text>
      <Text style={styles.note} testID={`${testIDPrefix}-expiry-preview`}>
        {t(ACCESS_ADMIN_I18N.expiryPreview, expiryDate)}
      </Text>

      {state.minted !== null ? (
        <View style={styles.revealBox} testID={`${testIDPrefix}-minted`}>
          <Text style={styles.revealTitle}>
            {t(ACCESS_ADMIN_I18N.mintedTitle, subject.displayName)}
          </Text>
          <Text style={styles.note}>{t(ACCESS_ADMIN_I18N.mintedHint)}</Text>
          <Text selectable style={styles.url} testID={`${testIDPrefix}-minted-url`}>
            {mintedUrl}
          </Text>
          <View style={styles.actions}>
            <Button
              accessibilityHint={t(ACCESS_ADMIN_I18N.recopyHint)}
              accessibilityLabel={state.copied ? t(ACCESS_ADMIN_I18N.copied) : t(ACCESS_ADMIN_I18N.recopy)}
              label={state.copied ? t(ACCESS_ADMIN_I18N.copied) : t(ACCESS_ADMIN_I18N.recopy)}
              onPress={state.recopy}
              testID={`${testIDPrefix}-recopy`}
            />
            <Button
              accessibilityHint={t(ACCESS_ADMIN_I18N.emailHint)}
              accessibilityLabel={t(ACCESS_ADMIN_I18N.email)}
              label={t(ACCESS_ADMIN_I18N.email)}
              onPress={handleEmail}
              testID={`${testIDPrefix}-email`}
              variant="secondary"
            />
            <Button
              accessibilityHint={t(ACCESS_ADMIN_I18N.dismissHint)}
              accessibilityLabel={t(ACCESS_ADMIN_I18N.dismiss)}
              label={t(ACCESS_ADMIN_I18N.dismiss)}
              onPress={state.dismiss}
              testID={`${testIDPrefix}-dismiss`}
              variant="secondary"
            />
          </View>
          <Text style={styles.note}>{t(ACCESS_ADMIN_I18N.emailNote)}</Text>
        </View>
      ) : null}

      {linksFailed ? (
        <Text style={styles.warning} testID={`${testIDPrefix}-load-error`}>
          {t(ACCESS_ADMIN_I18N.liveLoadError)}
        </Text>
      ) : null}

      {!linksFailed && liveLinks.length > 0 ? (
        <View style={styles.liveBox}>
          <Text style={styles.subheading}>
            {t(ACCESS_ADMIN_I18N.liveHeading, String(liveLinks.length))}
          </Text>
          {liveLinks.map((link) => (
            <View key={link.id} style={styles.liveRow}>
              <Text style={styles.liveMeta}>
                {t(
                  ACCESS_ADMIN_I18N.liveMeta,
                  formatLinkDate(link.createdAt, ''),
                  formatLinkDate(link.expiresAt, t(ACCESS_ADMIN_I18N.expiresNever)),
                )}
              </Text>
              {renderLinkActions === undefined ? null : renderLinkActions(link)}
            </View>
          ))}
        </View>
      ) : null}

      {!linksFailed && liveLinks.length === 0 ? (
        <Text style={styles.note} testID={`${testIDPrefix}-no-live`}>
          {t(ACCESS_ADMIN_I18N.noLive)}
        </Text>
      ) : null}

      <View style={styles.actions}>
        <Button
          accessibilityHint={t(ACCESS_ADMIN_I18N.mintHint)}
          accessibilityLabel={t(ACCESS_ADMIN_I18N.mint)}
          disabled={state.isPending}
          label={t(ACCESS_ADMIN_I18N.mint)}
          loading={state.isPending}
          onPress={state.mint}
          testID={`${testIDPrefix}-mint`}
        />
        <Button
          accessibilityHint={t(ACCESS_ADMIN_I18N.closeHint)}
          accessibilityLabel={t(ACCESS_ADMIN_I18N.close)}
          disabled={state.isPending}
          label={t(ACCESS_ADMIN_I18N.close)}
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
    liveBox: { gap: SPACE_SM, marginTop: SPACE_XS },
    liveMeta: { color: c.textSecondary, fontSize: FONT_SM },
    liveRow: {
      borderTopColor: c.border,
      borderTopWidth: 1,
      gap: SPACE_XS,
      paddingTop: SPACE_SM,
    },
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
    revealBox: {
      backgroundColor: c.revealSurface,
      borderColor: c.revealBorder,
      borderRadius: SPACE_SM,
      borderWidth: 1,
      gap: SPACE_XS,
      marginVertical: SPACE_SM,
      padding: SPACE_MD,
    },
    revealTitle: { color: c.revealHeading, fontSize: FONT_MD, fontWeight: '800' },
    subheading: { color: c.textPrimary, fontSize: FONT_SM, fontWeight: '700' },
    url: { color: c.textPrimary, fontSize: FONT_MD, fontWeight: '600' },
    warning: { color: c.danger, fontSize: FONT_SM, fontWeight: '600' },
  });
