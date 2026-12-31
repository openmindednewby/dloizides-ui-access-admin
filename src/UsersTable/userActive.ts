/** The longest audit reason the disable / enable dialog accepts. */
export const USER_ACTIVE_REASON_MAX = 500;

/** True when the trimmed reason has 1 to 500 characters. */
export function isActiveReasonValid(reason: string): boolean {
  const length = reason.trim().length;
  return length >= 1 && length <= USER_ACTIVE_REASON_MAX;
}

/** An administrator may disable or enable any reachable user except their own row. */
export function canToggleActive(target: { id: string }, selfId: string | null): boolean {
  return target.id !== selfId;
}
