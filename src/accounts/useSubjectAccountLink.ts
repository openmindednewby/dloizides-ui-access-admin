/**
 * Selection state and submit orchestration for the account picker.
 *
 * Holds no JSX so the selection transitions — and, more importantly, the rules
 * about WHEN a link or unlink is allowed — are testable without a renderer.
 * Those rules are the guard rails around a destructive action: unlinking is what
 * stops a real person's work being attributed to them.
 */
import { useCallback, useEffect, useRef, useState } from 'react';

import { AccessResultTone, type AccessResultReporter } from '../AccessResultTone';
import { ACCESS_ADMIN_I18N } from '../constants';
import type { AccessTranslate } from '../links/useCapabilityLinkMint';
import type { AccessSubject, DescribeError, LinkSubjectAccount } from '../types';

export interface UseSubjectAccountLinkOptions {
  readonly subject: AccessSubject;
  /** The account currently bound to this subject, or null when it has none. */
  readonly boundAccountId: string | null;
  readonly linkAccount: LinkSubjectAccount;
  readonly describeError: DescribeError;
  readonly onResult: AccessResultReporter;
  readonly t: AccessTranslate;
}

export interface SubjectAccountLinkState {
  /** The account chosen in the picker, or null when none is. */
  readonly selectedAccountId: string | null;
  readonly select: (accountId: string) => void;
  readonly isPending: boolean;
  /** True when the chosen account differs from the one already bound. */
  readonly canLink: boolean;
  /** True when there is a binding to remove. */
  readonly canUnlink: boolean;
  readonly link: () => void;
  readonly unlink: () => void;
}

export function useSubjectAccountLink(
  options: UseSubjectAccountLinkOptions,
): SubjectAccountLinkState {
  const { subject, boundAccountId, linkAccount, describeError, onResult, t } = options;

  const [selectedAccountId, setSelectedAccountId] = useState<string | null>(boundAccountId);
  const [isPending, setIsPending] = useState<boolean>(false);

  const mountedRef = useRef<boolean>(true);
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  // Re-seed when the user switches to another subject, and after a write lands (the
  // host re-renders with a refreshed binding). Without this the picker would keep
  // showing the PREVIOUS subject's selection against the new subject's name.
  useEffect(() => {
    setSelectedAccountId(boundAccountId);
  }, [subject.id, boundAccountId]);

  const canLink = !isPending && selectedAccountId !== null && selectedAccountId !== boundAccountId;
  const canUnlink = !isPending && boundAccountId !== null;

  const submit = useCallback(
    (accountId: string | null, successKey: string): void => {
      setIsPending(true);
      void (async () => {
        try {
          await linkAccount(subject, accountId);
          if (!mountedRef.current) return;
          onResult(t(successKey, subject.displayName), AccessResultTone.Success);
        } catch (error) {
          if (!mountedRef.current) return;
          onResult(describeError(error as Error), AccessResultTone.Error);
        } finally {
          if (mountedRef.current) setIsPending(false);
        }
      })();
    },
    [linkAccount, subject, onResult, t, describeError],
  );

  const link = useCallback((): void => {
    if (!canLink || selectedAccountId === null) return;
    submit(selectedAccountId, ACCESS_ADMIN_I18N.accountLinkSuccess);
  }, [canLink, selectedAccountId, submit]);

  const unlink = useCallback((): void => {
    if (!canUnlink) return;
    submit(null, ACCESS_ADMIN_I18N.accountUnlinkSuccess);
  }, [canUnlink, submit]);

  return { selectedAccountId, select: setSelectedAccountId, isPending, canLink, canUnlink, link, unlink };
}
