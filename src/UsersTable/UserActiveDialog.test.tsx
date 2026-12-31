import { renderWithUi } from '../__testing__/renderWithUi';

import { UserActiveDialog } from './UserActiveDialog';

function renderDialog(error: string | null): ReturnType<typeof renderWithUi> {
  const form = <span data-testid="host-reason-form">form</span>;
  return renderWithUi(<UserActiveDialog error={error} facts={['They cannot sign in.']} form={form} initialFocusTestID="host-reason-form" testID="user-active" title="Disable ana@example.test" onClose={jest.fn()} />);
}

describe('UserActiveDialog', () => {
  it('with a host form slot, mounts the host form inside the dialog', () => {
    const error = null;

    const screen = renderDialog(error);

    expect(screen.queryByTestId('host-reason-form')).not.toBeNull();
    expect(screen.queryByTestId('user-active-error')).toBeNull();
  });

  it('with an error, shows it under the form', () => {
    const error = 'The change failed.';

    const screen = renderDialog(error);

    expect(screen.getByTestId('user-active-error').textContent).toBe(error);
  });
});
