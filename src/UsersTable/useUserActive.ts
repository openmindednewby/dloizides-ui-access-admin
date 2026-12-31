import { useMemo, useState } from 'react';

import { canToggleActive, isActiveReasonValid } from './userActive';

import type { AdminUserRow } from './types';
import type { UseUserActiveOptions, UserActiveState, UserActiveToggle } from './userActiveTypes';

/** Disable user / Enable user: opens for a row, requires a 1-500 character reason, saves through the host call. */
export function useUserActive<T extends AdminUserRow>(options: UseUserActiveOptions<T>): UserActiveState<T> {
  const { setActive, selfId, notify, onChanged, messages } = options;
  const [target, setTarget] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);
  const toggle = useMemo<UserActiveToggle<T>>(() => ({
    canToggle: (user) => canToggleActive(user, selfId),
    onToggle: (user) => { setError(null); setTarget(user); },
  }), [selfId]);
  const close = (): void => setTarget(null);
  const save = async (reason: string): Promise<void> => {
    if (target === null) return;
    if (!isActiveReasonValid(reason)) {
      setError(messages.reasonLength);
      return;
    }
    const disabling = target.active;
    try {
      await setActive(target, !disabling, reason.trim());
    } catch {
      setError(messages.failed(target, disabling));
      return;
    }
    close();
    notify(messages.done(target, disabling));
    onChanged();
  };
  return { toggle, target, error, save, close };
}
