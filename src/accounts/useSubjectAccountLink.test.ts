import { act, renderHook, waitFor } from '@testing-library/react';

import { useSubjectAccountLink } from './useSubjectAccountLink';
import type { UseSubjectAccountLinkOptions } from './useSubjectAccountLink';
import { AccessResultTone } from '../AccessResultTone';
import { ACCESS_ADMIN_I18N } from '../constants';

const SUBJECT = { id: 's1', displayName: 'Maria' };
const t = (key: string, p1?: string): string => `${key}|${p1 ?? ''}`;

function setup(over: Partial<UseSubjectAccountLinkOptions> = {}) {
  const linkAccount = jest.fn().mockResolvedValue(undefined);
  const onResult = jest.fn();
  const describeError = jest.fn((e: Error) => `described:${e.message}`);

  const initial: UseSubjectAccountLinkOptions = {
    subject: SUBJECT,
    boundAccountId: null,
    linkAccount,
    describeError,
    onResult,
    t,
    ...over,
  };

  const view = renderHook((props: UseSubjectAccountLinkOptions) => useSubjectAccountLink(props), {
    initialProps: initial,
  });
  return { linkAccount, onResult, describeError, view, initial };
}

describe('useSubjectAccountLink — what is allowed', () => {
  it('cannot link before anything is chosen', () => {
    const { view } = setup();
    expect(view.result.current.canLink).toBe(false);
  });

  it('can link once a different account is chosen', () => {
    const { view } = setup();
    act(() => view.result.current.select('u1'));
    expect(view.result.current.canLink).toBe(true);
  });

  it('cannot link the account that is ALREADY bound — a no-op write', () => {
    const { view } = setup({ boundAccountId: 'u1' });
    expect(view.result.current.selectedAccountId).toBe('u1');
    expect(view.result.current.canLink).toBe(false);
  });

  it('cannot unlink a subject that has no binding', () => {
    const { view } = setup();
    expect(view.result.current.canUnlink).toBe(false);
  });

  it('can unlink a subject that has one', () => {
    const { view } = setup({ boundAccountId: 'u1' });
    expect(view.result.current.canUnlink).toBe(true);
  });

  it('seeds the picker from the existing binding', () => {
    const { view } = setup({ boundAccountId: 'u2' });
    expect(view.result.current.selectedAccountId).toBe('u2');
  });

  it('re-seeds when the user switches to another subject', () => {
    // Without this the picker keeps the PREVIOUS subject's selection while showing
    // the new subject's name — one press from binding the wrong person.
    const { view, initial } = setup({ boundAccountId: 'u1' });
    view.rerender({ ...initial, subject: { id: 's2', displayName: 'Nikos' }, boundAccountId: 'u9' });
    expect(view.result.current.selectedAccountId).toBe('u9');
  });
});

describe('useSubjectAccountLink — linking', () => {
  it('submits the chosen account and reports success', async () => {
    const { linkAccount, onResult, view } = setup();
    act(() => view.result.current.select('u1'));
    act(() => view.result.current.link());

    await waitFor(() => expect(onResult).toHaveBeenCalled());
    expect(linkAccount).toHaveBeenCalledWith(SUBJECT, 'u1');
    expect(onResult).toHaveBeenCalledWith(
      `${ACCESS_ADMIN_I18N.accountLinkSuccess}|Maria`,
      AccessResultTone.Success,
    );
  });

  it('does nothing when link is called while not linkable', () => {
    const { linkAccount, view } = setup();
    act(() => view.result.current.link());
    expect(linkAccount).not.toHaveBeenCalled();
  });

  it('reports the host\'s description when the write fails', async () => {
    const linkAccount = jest.fn().mockRejectedValue(new Error('already taken'));
    const { onResult, describeError, view } = setup({ linkAccount });
    act(() => view.result.current.select('u1'));
    act(() => view.result.current.link());

    await waitFor(() => expect(onResult).toHaveBeenCalled());
    // The server's wording is the only actionable half of a 409 — it names the other
    // holder. Swallowing it into "something went wrong" deletes that.
    expect(describeError).toHaveBeenCalledWith(expect.objectContaining({ message: 'already taken' }));
    expect(onResult).toHaveBeenCalledWith('described:already taken', AccessResultTone.Error);
  });

  it('clears the in-flight flag after a failure', async () => {
    const linkAccount = jest.fn().mockRejectedValue(new Error('x'));
    const { view } = setup({ linkAccount });
    act(() => view.result.current.select('u1'));
    act(() => view.result.current.link());
    await waitFor(() => expect(view.result.current.isPending).toBe(false));
  });

  it('blocks link and unlink while a write is in flight', async () => {
    let release: () => void = () => undefined;
    const linkAccount = jest.fn().mockReturnValue(new Promise<void>((r) => { release = () => r(); }));
    const { view } = setup({ boundAccountId: 'u1', linkAccount });

    act(() => view.result.current.select('u2'));
    act(() => view.result.current.link());
    await waitFor(() => expect(view.result.current.isPending).toBe(true));

    expect(view.result.current.canLink).toBe(false);
    expect(view.result.current.canUnlink).toBe(false);
    await act(async () => { release(); });
  });
});

describe('useSubjectAccountLink — unlinking', () => {
  it('submits a null account and reports the unlink wording', async () => {
    const { linkAccount, onResult, view } = setup({ boundAccountId: 'u1' });
    act(() => view.result.current.unlink());

    await waitFor(() => expect(onResult).toHaveBeenCalled());
    expect(linkAccount).toHaveBeenCalledWith(SUBJECT, null);
    expect(onResult).toHaveBeenCalledWith(
      `${ACCESS_ADMIN_I18N.accountUnlinkSuccess}|Maria`,
      AccessResultTone.Success,
    );
  });

  it('does nothing when there is no binding to remove', () => {
    const { linkAccount, view } = setup();
    act(() => view.result.current.unlink());
    expect(linkAccount).not.toHaveBeenCalled();
  });
});

describe('useSubjectAccountLink — unmount safety', () => {
  it('does not report after the panel closes mid-write', async () => {
    let release: () => void = () => undefined;
    const linkAccount = jest.fn().mockReturnValue(new Promise<void>((r) => { release = () => r(); }));
    const { onResult, view } = setup({ linkAccount });

    act(() => view.result.current.select('u1'));
    act(() => view.result.current.link());
    await waitFor(() => expect(view.result.current.isPending).toBe(true));
    view.unmount();

    await act(async () => { release(); });
    expect(onResult).not.toHaveBeenCalled();
  });
});
