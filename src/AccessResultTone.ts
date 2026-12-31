/**
 * How a settled write should be reported. Its own file per the repo's
 * "one exported enum per file" rule.
 *
 * Two values, not three. There is no "warning" because every branch this package
 * reports is either a thing that worked or a thing the user has to act on — and
 * the one case that tempts a warning is the most important error in the package:
 * a mint that SUCCEEDED but whose URL never reached the clipboard. That is
 * reported as `Error`, loudly, because the URL is readable exactly once and a
 * user who dismisses it without copying by hand has to revoke and re-mint. An
 * amber "heads up" would let that slide past.
 */
export const enum AccessResultTone {
  Success = 'success',
  Error = 'error',
}

/** Reports a settled outcome with an ALREADY-LOCALIZED message. */
export type AccessResultReporter = (message: string, tone: AccessResultTone) => void;
