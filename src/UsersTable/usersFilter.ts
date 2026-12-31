import type { AdminUserRow } from './types';

/** The users whose email, name or role label holds the query in any case; a blank query keeps every user. */
export function filterUsers<T extends AdminUserRow>(users: readonly T[], query: string, roleLabel: (user: T) => string): T[] {
  const needle = query.trim().toLowerCase();
  if (needle === '') return [...users];
  return users.filter((user) => [user.email, user.displayName, roleLabel(user)].some((text) => String(text).toLowerCase().includes(needle)));
}
