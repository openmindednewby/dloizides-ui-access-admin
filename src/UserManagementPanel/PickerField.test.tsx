/**
 * Regression guard for the create/edit user pickers (#226).
 *
 * The Role + Tenant pickers live inside a `ModalShell` (an RN `Modal`). The responsive
 * `ModalDropdown` default picks the INLINE menu on desktop web, which `createPortal`s to
 * `document.body` — OUTSIDE the shell's focus-trapping modal layer — so it rendered behind the
 * modal and closed the instant it opened: the trigger "did nothing". This asserts the picker forces
 * the `Modal` variant, which renders the options in their own RN-`Modal` layer above the shell.
 *
 * The component uses no hooks, so it is inspected as a plain element tree (no renderer, no jsdom).
 */
import type React from 'react';

import { DropdownVariant } from '@dloizides/ui-layout';

import { PickerField } from './PickerField';

describe('PickerField', () => {
  it('forces the Modal dropdown variant (the inline menu portals outside the ModalShell and dies)', () => {
    const field = PickerField({
      testID: 'role',
      label: 'Role',
      hint: 'Choose the role',
      placeholder: 'Select…',
      value: '',
      options: [{ label: 'Admin', value: 'admin' }],
      onChange: () => undefined,
    });

    // <Field>{ <ModalDropdown variant={Modal} … /> }</Field>
    const dropdown = (field.props as { children: React.ReactElement }).children;
    expect((dropdown.props as { variant: DropdownVariant }).variant).toBe(DropdownVariant.Modal);
    expect((dropdown.props as { variant: string }).variant).toBe('modal');
  });
});
