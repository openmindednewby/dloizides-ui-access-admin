import type { AdminUserRow } from './types';

/** The row action that disables or enables a user; never offered on the admin's own row. */
export interface UserActiveToggle<T extends AdminUserRow> {
  canToggle: (user: T) => boolean;
  onToggle: (user: T) => void;
}

/** Already-translated messages; `disabling` is true when the user was active. */
export interface UserActiveMessages<T extends AdminUserRow> {
  reasonLength: string;
  done: (user: T, disabling: boolean) => string;
  failed: (user: T, disabling: boolean) => string;
}

export interface UseUserActiveOptions<T extends AdminUserRow> {
  setActive: (user: T, active: boolean, reason: string) => Promise<void>;
  selfId: string | null;
  notify: (message: string) => void;
  onChanged: () => void;
  messages: UserActiveMessages<T>;
}

/** The user the dialog is open for, its error, and the save and close the host form calls. */
export interface UserActiveState<T extends AdminUserRow> {
  toggle: UserActiveToggle<T>;
  target: T | null;
  error: string | null;
  save: (reason: string) => Promise<void>;
  close: () => void;
}
