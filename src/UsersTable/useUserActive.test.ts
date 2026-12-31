import { act, renderHook } from '@testing-library/react';

import { useUserActive } from './useUserActive';

import type { AdminUserRow } from './types';
import type { UseUserActiveOptions } from './userActiveTypes';

const ANA: AdminUserRow = { id: 'u-2', email: 'ana@example.test', displayName: 'Ana', roles: ['viewer'], active: true, mfaEnrolled: true };

function optionsWith(setActive: jest.Mock, selfId = 'me'): UseUserActiveOptions<AdminUserRow> {
  return {
    setActive,
    selfId,
    notify: jest.fn(),
    onChanged: jest.fn(),
    messages: { reasonLength: 'too long', done: (user, disabling) => `done ${user.email} ${String(disabling)}`, failed: (_user, disabling) => `failed ${String(disabling)}` },
  };
}

function openFor(user: AdminUserRow, options: UseUserActiveOptions<AdminUserRow>): { current: ReturnType<typeof useUserActive<AdminUserRow>> } {
  const { result } = renderHook(() => useUserActive(options));
  act(() => result.current.toggle.onToggle(user));
  return result;
}

describe('useUserActive', () => {
  it('with an active user and a reason, disables them with the trimmed reason and closes', async () => {
    const options = optionsWith(jest.fn().mockResolvedValue(undefined));
    const result = openFor(ANA, options);

    await act(async () => result.current.save('  left the company  '));

    expect(options.setActive).toHaveBeenCalledWith(ANA, false, 'left the company');
    expect(options.notify).toHaveBeenCalledWith('done ana@example.test true');
    expect(options.onChanged).toHaveBeenCalledTimes(1);
    expect(result.current.target).toBeNull();
  });

  it('with a disabled user, enables them', async () => {
    const options = optionsWith(jest.fn().mockResolvedValue(undefined));
    const result = openFor({ ...ANA, active: false }, options);

    await act(async () => result.current.save('back from leave'));

    expect(options.setActive).toHaveBeenCalledWith({ ...ANA, active: false }, true, 'back from leave');
  });

  it('with a reason over 500 characters, calls nothing and shows the length error', async () => {
    const options = optionsWith(jest.fn());
    const result = openFor(ANA, options);

    await act(async () => result.current.save('a'.repeat(501)));

    expect(options.setActive).not.toHaveBeenCalled();
    expect(result.current.error).toBe('too long');
  });

  it('with the call refusing, keeps the dialog open with the failure text and no notice', async () => {
    const options = optionsWith(jest.fn().mockRejectedValue(new Error('403')));
    const result = openFor(ANA, options);

    await act(async () => result.current.save('left the company'));

    expect(result.current.error).toBe('failed true');
    expect(result.current.target).toEqual(ANA);
    expect(options.notify).not.toHaveBeenCalled();
  });

  it('with the signed-in admin own row, offers no toggle', () => {
    const { result } = renderHook(() => useUserActive(optionsWith(jest.fn(), 'u-2')));

    const allowed = result.current.toggle.canToggle(ANA);

    expect(allowed).toBe(false);
  });
});
