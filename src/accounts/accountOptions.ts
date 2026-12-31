/**
 * Pure rules for the account picker.
 *
 * Logic-only so the two decisions that actually matter — what an account is
 * CALLED when the directory gives you almost nothing, and which accounts must
 * not be offered at all — are tested without a renderer.
 */
import type { ControlOption } from '@dloizides/ui-forms';

import type { AccessSubject, LinkableAccount } from '../types';

/** True when a value is a non-blank string. */
function isFilled(value: string | null | undefined): value is string {
  return typeof value === 'string' && value.trim() !== '';
}

/**
 * What to call an account: its display name, else its email, else the caller's
 * already-localized fallback.
 *
 * Directories genuinely return entries with neither — a freshly invited user who
 * has not completed a profile is the common one. Rendering those as a blank row
 * gives an unpickable option that looks like a rendering fault.
 */
export function accountDisplayLabel(account: LinkableAccount, unnamedLabel: string): string {
  if (isFilled(account.displayName)) return account.displayName.trim();
  if (isFilled(account.email)) return account.email.trim();
  return unnamedLabel;
}

/**
 * Build the picker's options for one subject.
 *
 * Accounts already bound to a DIFFERENT subject are dropped. That is not tidying:
 * every host that has built this backs it with a uniqueness constraint and
 * answers a duplicate binding with a 409, so offering such an account can only
 * ever produce an error the user cannot act on.
 *
 * The subject's OWN currently-bound account is KEPT, so the picker can show it as
 * the current selection instead of looking empty on a subject that is in fact
 * linked — which would read as "not linked" and invite a pointless re-link.
 *
 * Directory order is preserved; hosts return these sorted.
 */
export function buildAccountOptions(
  accounts: readonly LinkableAccount[],
  bindings: ReadonlyMap<string, string | null>,
  subject: AccessSubject,
  unnamedLabel: string,
): ControlOption[] {
  const takenByOthers = new Set<string>();
  bindings.forEach((accountId, subjectId) => {
    if (subjectId !== subject.id && isFilled(accountId)) takenByOthers.add(accountId);
  });

  return accounts
    .filter((account) => !takenByOthers.has(account.userId))
    .map((account) => ({
      value: account.userId,
      label: accountDisplayLabel(account, unnamedLabel),
    }));
}
