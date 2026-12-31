import { render, screen } from '@testing-library/react';

import { UserManagementEditShowcase } from './UserManagementPanel.showcase';
import { TEST_THEME } from '../__testing__/renderWithUi';

describe('UserManagementEditShowcase', () => {
  it('with the form open, shows the name as text and offers no name field', () => {
    render(<UserManagementEditShowcase theme={TEST_THEME} />);

    const name = screen.getByTestId('showcase-user-edit-display-name-text');

    expect(name.textContent).toBe('First User');
    expect(screen.queryByTestId('showcase-user-edit-display-name')).toBeNull();
  });
});
