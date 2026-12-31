/**
 * The mint hook's behaviour, exercised through the real hook (via `renderHook`) rather
 * than by re-implementing its branches — the interesting cases are the ones where the
 * mint succeeds and something AFTER it does not.
 */
import { act, renderHook, waitFor } from '@testing-library/react';

import { useCapabilityLinkMint } from './useCapabilityLinkMint';
import { AccessResultTone } from '../AccessResultTone';
import { ACCESS_ADMIN_I18N } from '../constants';
import type { CapabilityLink } from '../types';

const copyTextMock = jest.fn<Promise<boolean>, [string, unknown]>();
jest.mock('@dloizides/ui-layout', () => ({
  copyText: (value: string, writer: unknown) => copyTextMock(value, writer),
}));

const SUBJECT = { id: 's1', displayName: 'Maria' };
const POLICY = { anchorDate: '2026-07-30T00:00:00.000Z', tailDays: 14, minDays: 1, maxDays: 90 };
const NOW = (): Date => new Date('2026-07-22T00:00:00.000Z');

const MINTED: CapabilityLink = {
  id: 'l1',
  subjectId: 's1',
  url: 'https://x.test/l/abc',
  isActive: true,
};

/** Echoes the key so assertions can name the key rather than a copy of the wording. */
const t = (key: string, p1?: string): string => `${key}|${p1 ?? ''}`;

interface Harness {
  mint: jest.Mock;
  onResult: jest.Mock;
  describeError: jest.Mock;
}

function setup(over: Partial<Harness> = {}) {
  const harness: Harness = {
    mint: jest.fn().mockResolvedValue(MINTED),
    onResult: jest.fn(),
    describeError: jest.fn((e: Error) => `described:${e.message}`),
    ...over,
  };
  const view = renderHook(() =>
    useCapabilityLinkMint({
      subject: SUBJECT,
      policy: POLICY,
      mint: harness.mint,
      describeError: harness.describeError,
      onResult: harness.onResult,
      t,
      now: NOW,
    }),
  );
  return { ...harness, view };
}

beforeEach(() => {
  copyTextMock.mockReset();
  copyTextMock.mockResolvedValue(true);
});

describe('useCapabilityLinkMint — minting', () => {
  it('mints with the expiry the policy resolves, in days', async () => {
    const { mint, view } = setup();
    act(() => view.result.current.mint());
    await waitFor(() => expect(mint).toHaveBeenCalled());

    // 8 days to the anchor + a 14-day tail.
    expect(mint).toHaveBeenCalledWith({ subject: SUBJECT, expiresInDays: 22 });
  });

  it('reveals the minted link and copies its URL', async () => {
    const { view } = setup();
    act(() => view.result.current.mint());

    await waitFor(() => expect(view.result.current.minted).toEqual(MINTED));
    expect(copyTextMock).toHaveBeenCalledWith(MINTED.url, undefined);
    expect(view.result.current.copied).toBe(true);
  });

  it('reports SUCCESS when the mint landed and the clipboard accepted it', async () => {
    const { onResult, view } = setup();
    act(() => view.result.current.mint());

    await waitFor(() => expect(onResult).toHaveBeenCalled());
    expect(onResult).toHaveBeenCalledWith(
      `${ACCESS_ADMIN_I18N.copySuccess}|Maria`,
      AccessResultTone.Success,
    );
  });

  it('reports an ERROR when the mint landed but the clipboard REFUSED', async () => {
    // The defining case: the write succeeded server-side, so a naive implementation
    // shows green — while the user holds nothing, and the URL is readable only once.
    copyTextMock.mockResolvedValue(false);
    const { onResult, view } = setup();
    act(() => view.result.current.mint());

    await waitFor(() => expect(onResult).toHaveBeenCalled());
    expect(onResult).toHaveBeenCalledWith(
      `${ACCESS_ADMIN_I18N.mintNotCopied}|Maria`,
      AccessResultTone.Error,
    );
  });

  it('still reveals the URL when the copy was refused, so it can be copied by hand', async () => {
    copyTextMock.mockResolvedValue(false);
    const { view } = setup();
    act(() => view.result.current.mint());

    await waitFor(() => expect(view.result.current.minted).toEqual(MINTED));
    expect(view.result.current.copied).toBe(false);
  });

  it('reports the host\'s description when the mint itself fails', async () => {
    const mint = jest.fn().mockRejectedValue(new Error('boom'));
    const { onResult, describeError, view } = setup({ mint });
    act(() => view.result.current.mint());

    await waitFor(() => expect(onResult).toHaveBeenCalled());
    expect(describeError).toHaveBeenCalledWith(expect.objectContaining({ message: 'boom' }));
    expect(onResult).toHaveBeenCalledWith('described:boom', AccessResultTone.Error);
    expect(view.result.current.minted).toBeNull();
  });

  it('clears the in-flight flag after a failure, so the button is not stuck', async () => {
    const mint = jest.fn().mockRejectedValue(new Error('boom'));
    const { view } = setup({ mint });
    act(() => view.result.current.mint());

    await waitFor(() => expect(view.result.current.isPending).toBe(false));
  });

  it('ignores a second press while a mint is in flight — no double capability', async () => {
    // Two live links for one person is not a cosmetic bug: it is a second bearer
    // token in the wild that the user does not know to revoke.
    let release: (link: CapabilityLink) => void = () => undefined;
    const mint = jest.fn().mockReturnValue(new Promise<CapabilityLink>((r) => { release = r; }));
    const { view } = setup({ mint });

    act(() => view.result.current.mint());
    await waitFor(() => expect(view.result.current.isPending).toBe(true));
    act(() => view.result.current.mint());

    expect(mint).toHaveBeenCalledTimes(1);
    await act(async () => { release(MINTED); });
  });
});

describe('useCapabilityLinkMint — recopy and dismiss', () => {
  it('re-copies the revealed URL and reports success', async () => {
    const { onResult, view } = setup();
    act(() => view.result.current.mint());
    await waitFor(() => expect(view.result.current.minted).not.toBeNull());
    onResult.mockClear();

    act(() => view.result.current.recopy());
    await waitFor(() => expect(onResult).toHaveBeenCalled());
    expect(onResult).toHaveBeenCalledWith(
      `${ACCESS_ADMIN_I18N.copySuccess}|Maria`,
      AccessResultTone.Success,
    );
  });

  it('reports a distinct failure key when a re-copy is refused', async () => {
    const { onResult, view } = setup();
    act(() => view.result.current.mint());
    await waitFor(() => expect(view.result.current.minted).not.toBeNull());

    copyTextMock.mockResolvedValue(false);
    onResult.mockClear();
    act(() => view.result.current.recopy());

    await waitFor(() => expect(onResult).toHaveBeenCalled());
    expect(onResult).toHaveBeenCalledWith(
      `${ACCESS_ADMIN_I18N.copyFailed}|Maria`,
      AccessResultTone.Error,
    );
  });

  it('does nothing on recopy before anything has been minted', () => {
    const { onResult, view } = setup();
    act(() => view.result.current.recopy());
    expect(copyTextMock).not.toHaveBeenCalled();
    expect(onResult).not.toHaveBeenCalled();
  });

  it('forgets the URL on dismiss', async () => {
    const { view } = setup();
    act(() => view.result.current.mint());
    await waitFor(() => expect(view.result.current.minted).not.toBeNull());

    act(() => view.result.current.dismiss());
    expect(view.result.current.minted).toBeNull();
    expect(view.result.current.copied).toBe(false);
  });
});

describe('useCapabilityLinkMint — unmount safety', () => {
  it('does not report or set state when the panel closes mid-mint', async () => {
    let release: (link: CapabilityLink) => void = () => undefined;
    const mint = jest.fn().mockReturnValue(new Promise<CapabilityLink>((r) => { release = r; }));
    const { onResult, view } = setup({ mint });

    act(() => view.result.current.mint());
    await waitFor(() => expect(view.result.current.isPending).toBe(true));
    view.unmount();

    await act(async () => { release(MINTED); });
    expect(onResult).not.toHaveBeenCalled();
  });
});
