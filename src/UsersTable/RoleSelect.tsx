import React from 'react';

import { SelectControl } from '@dloizides/ui-forms';
import { RowControl } from '@dloizides/ui-tables';

export interface RoleSelectProps {
  roles: readonly string[];
  value: string;
  label: string;
  roleLabel: (role: string) => string;
  testID: string;
  onChange: (role: string) => void;
}

/** The shared select for a user's role; using it never presses the row it sits in. */
export const RoleSelect = ({ roles, value, label, roleLabel, testID, onChange }: RoleSelectProps): React.ReactElement => {
  const options = roles.map((role) => ({ value: role, label: roleLabel(role) }));
  return (
    <RowControl>
      <SelectControl accessibilityHint={label} accessibilityLabel={label} options={options} testID={testID} value={value} onChange={onChange} />
    </RowControl>
  );
};
