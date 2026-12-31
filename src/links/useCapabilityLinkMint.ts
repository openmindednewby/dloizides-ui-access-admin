/**
 * Mint-and-copy state for ONE subject's capability link.
 *
 * ── WHY THE COPY RESULT IS THREADED THROUGH INSTEAD OF IGNORED ────────────────
 * The clipboard write happens AFTER the network round-trip, in the mint's
 * continuation — not synchronously inside the press. Chrome accepts that from a
 * focused document with recent user activation; WebKit is stricter about tying
 * the write to the gesture task, and these panels get used from phones. So the
 * write is treated as one that MAY be refused rather than one that is assumed to
 * land.
 *
 * That matters more here than it would anywhere else, because the URL is
 * revealed exactly ONCE. If the copy silently failed and the user dismissed the
 * panel, the link would be unrecoverable — they would have to revoke and
 * re-mint, having already told someone it was on the way. So a refused copy is
 * reported as an ERROR even though the mint itself succeeded, and the URL stays
 * on screen to be copied by hand.
 *
 * ── NO REACT-QUERY ────────────────────────────────────────────────────────────
 * The mint is an injected promise, so this hook owns its own in-flight flag. A
 * host wires its mutation (and its cache invalidation) inside the callback.
 */
import { useCallback, useEffect, useRef, useState } from 'react';

import { copyText } from '@dloizides/ui-layout';

import { AccessResultTone, type AccessResultReporter } from '../AccessResultTone';
import { ACCESS_ADMIN_I18N } from '../constants';
import { capabilityExpiryDays, type ExpiryPolicy } from '../expiry/expiryPolicy';
import type {
  AccessSubject,
  CapabilityLink,
  DescribeError,
  MintCapabilityLink,
} from '../types';

/** Translate function — mirrors the fleet's `FM(key, p1?, p2?, p3?)` shape. */
export type AccessTranslate = (key: string, p1?: string, p2?: string, p3?: string) => string;

export interface UseCapabilityLinkMintOptions {
  readonly subject: AccessSubject;
  readonly policy: ExpiryPolicy;
  readonly mint: MintCapabilityLink;
  readonly describeError: DescribeError;
  readonly onResult: AccessResultReporter;
  readonly t: AccessTranslate;
  /** Injectable clock, so the expiry maths is testable. Defaults to the real one. */
  readonly now?: () => Date;
  /** Optional platform clipboard writer (React Native's `Clipboard.setString`, say). */
  readonly clipboardWriter?: (text: string) => void | Promise<void>;
}

export interface CapabilityLinkMintState {
  /** The just-minted link, revealed once, or null before any mint. */
  readonly minted: CapabilityLink | null;
  /** True while a mint is in flight. */
  readonly isPending: boolean;
  /** True when the last mint's URL actually reached the clipboard. */
  readonly copied: boolean;
  /** Mint a fresh link for this subject and copy it. */
  readonly mint: () => void;
  /** Re-copy the revealed URL, after a refused write. */
  readonly recopy: () => void;
  /** Forget the revealed URL — it cannot be read again afterwards. */
  readonly dismiss: () => void;
}

export function useCapabilityLinkMint(
  options: UseCapabilityLinkMintOptions,
): CapabilityLinkMintState {
  const { subject, policy, mint, describeError, onResult, t, now, clipboardWriter } = options;

  const [minted, setMinted] = useState<CapabilityLink | null>(null);
  const [copied, setCopied] = useState<boolean>(false);
  const [isPending, setIsPending] = useState<boolean>(false);

  // The mint is async and these panels close (a row collapses, a drawer dismisses)
  // while it is in flight, so every post-await setState is guarded.
  const mountedRef = useRef<boolean>(true);
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const copyUrl = useCallback(
    async (url: string): Promise<boolean> => {
      const ok = await copyText(url, clipboardWriter);
      if (mountedRef.current) setCopied(ok);
      return ok;
    },
    [clipboardWriter],
  );

  const runMint = useCallback((): void => {
    if (isPending) return;
    setIsPending(true);

    void (async () => {
      try {
        const expiresInDays = capabilityExpiryDays(policy, now === undefined ? new Date() : now());
        const link = await mint({ subject, expiresInDays });
        if (!mountedRef.current) return;

        setMinted(link);
        const ok = await copyUrl(link.url ?? '');
        if (!mountedRef.current) return;

        onResult(
          t(
            ok ? ACCESS_ADMIN_I18N.copySuccess : ACCESS_ADMIN_I18N.mintNotCopied,
            subject.displayName,
          ),
          ok ? AccessResultTone.Success : AccessResultTone.Error,
        );
      } catch (error) {
        if (!mountedRef.current) return;
        onResult(describeError(error as Error), AccessResultTone.Error);
      } finally {
        if (mountedRef.current) setIsPending(false);
      }
    })();
  }, [isPending, policy, now, mint, subject, copyUrl, onResult, t, describeError]);

  const recopy = useCallback((): void => {
    const url = minted?.url ?? '';
    if (url === '') return;

    void (async () => {
      const ok = await copyUrl(url);
      if (!mountedRef.current) return;
      onResult(
        t(ok ? ACCESS_ADMIN_I18N.copySuccess : ACCESS_ADMIN_I18N.copyFailed, subject.displayName),
        ok ? AccessResultTone.Success : AccessResultTone.Error,
      );
    })();
  }, [minted, copyUrl, onResult, t, subject.displayName]);

  const dismiss = useCallback((): void => {
    setMinted(null);
    setCopied(false);
  }, []);

  return { minted, isPending, copied, mint: runMint, recopy, dismiss };
}
