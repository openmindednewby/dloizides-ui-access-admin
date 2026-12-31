/**
 * A labelled dropdown field — the role picker and the tenant picker are the same
 * shape, so they share this rather than each re-wiring `Field` + `ModalDropdown`.
 *
 * The dropdown is `@dloizides/ui-layout`'s `ModalDropdown`, forced to the `Modal`
 * variant. This picker ALWAYS lives inside a `ModalShell` (the create / edit user
 * modals), and the responsive default would pick the INLINE menu on desktop web —
 * which `createPortal`s to `document.body`, OUTSIDE the ModalShell's RN-`Modal`
 * layer. Inside a focus-trapping modal that popover renders behind the shell and is
 * dismissed the instant it opens, so the trigger appears to "do nothing" (its
 * `aria-expanded` flips straight back to false). The `Modal` variant instead renders
 * the options in their OWN RN-`Modal` layer, which stacks ABOVE the ModalShell and
 * is fully visible + tappable. Its accessible name carries the SELECTION, not just
 * the field name ("Role: editor"), because the trigger's visible text is replaced by
 * that string for a screen reader.
 */
import React from 'react';

import { DropdownVariant, ModalDropdown } from '@dloizides/ui-layout';
import { Field } from '@dloizides/ui-forms';

export interface PickerOption {
  readonly label: string;
  readonly value: string;
}

export interface PickerFieldProps {
  readonly testID: string;
  /** Visible + accessible field label (e.g. "Role"). */
  readonly label: string;
  readonly hint: string;
  /** Shown in the accessible name while nothing is selected. */
  readonly placeholder: string;
  readonly value: string;
  readonly options: readonly PickerOption[];
  readonly onChange: (value: string) => void;
}

export const PickerField = ({
  testID,
  label,
  hint,
  placeholder,
  value,
  options,
  onChange,
}: PickerFieldProps): React.ReactElement => {
  const selected = options.find((option) => option.value === value);
  const selectionLabel = selected !== undefined ? selected.label : placeholder;

  return (
    <Field label={label}>
      <ModalDropdown
        accessibilityHint={hint}
        accessibilityLabel={`${label}: ${selectionLabel}`}
        onChange={onChange}
        options={options}
        testID={testID}
        value={value}
        variant={DropdownVariant.Modal}
      />
    </Field>
  );
};
