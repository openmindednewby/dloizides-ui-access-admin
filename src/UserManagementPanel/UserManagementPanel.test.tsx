/**
 * UserManagementPanel — the panel's own responsibilities: it renders the injected
 * users, drives each write through the injected api with the SCOPED inputs the user
 * picked, withholds the tenant control from a tenant admin, and reports failures as a
 * toast. The pure rules (search, tenant/role/label formatting) are covered by
 * `userManagementFormat.test.ts`; this file covers the wiring the component owns.
 */
import React from 'react';

import { fireEvent, screen, waitFor } from '@testing-library/react';

import { renderWithUi, testTranslate } from '../__testing__/renderWithUi';

import { UserManagementPanel } from './UserManagementPanel';
import { ACCESS_ADMIN_I18N } from '../constants';
import type { UserManagementApi, UserManagementUser } from './userManagementTypes';

const TID = 'um';

const USERS: UserManagementUser[] = [
  {
    id: 'u1',
    email: 'ada@x.test',
    displayName: 'Ada Lovelace',
    roles: ['editor'],
    tenantId: 't1',
    active: true,
    createdAt: '2026-01-02T00:00:00.000Z',
  },
  {
    id: 'u2',
    email: 'grace@x.test',
    displayName: 'Grace Hopper',
    roles: [],
    tenantId: null,
    active: false,
  },
];

const ROLES = ['viewer', 'editor'];
const TENANTS = [
  { id: 't1', label: 'Tenant One' },
  { id: 't2', label: 'Tenant Two' },
];

function makeApi(over: Partial<UserManagementApi> = {}): jest.Mocked<UserManagementApi> {
  return {
    listUsers: jest.fn().mockResolvedValue(USERS),
    createUser: jest.fn().mockResolvedValue(undefined),
    updateUser: jest.fn().mockResolvedValue(undefined),
    resetPassword: jest.fn().mockResolvedValue(undefined),
    ...over,
  } as jest.Mocked<UserManagementApi>;
}

type Props = React.ComponentProps<typeof UserManagementPanel>;

function renderPanel(over: Partial<Props> = {}) {
  const api = over.api ?? makeApi();
  const props: Props = {
    api,
    isPlatformAdmin: true,
    assignableRoles: ROLES,
    tenants: TENANTS,
    t: testTranslate,
    testID: TID,
    ...over,
  };
  return { api, ...renderWithUi(<UserManagementPanel {...props} />) };
}

/** Fill a react-native-web TextInput (rendered as an <input>) by its testID. */
function typeInto(testID: string, value: string): void {
  fireEvent.change(screen.getByTestId(testID), { target: { value } });
}

describe('UserManagementPanel — the table', () => {
  it('renders the users the host injected', async () => {
    renderPanel();
    expect(await screen.findByText('ada@x.test')).toBeInTheDocument();
    expect(screen.getByText('grace@x.test')).toBeInTheDocument();
  });

  it('shows the load-error surface (not an empty table) when listing fails', async () => {
    const api = makeApi({ listUsers: jest.fn().mockRejectedValue(new Error('boom')) });
    renderPanel({ api });
    expect(await screen.findByTestId(`${TID}-load-error`)).toBeInTheDocument();
    expect(screen.queryByTestId(`${TID}-table`)).toBeNull();
  });
});

describe('UserManagementPanel — create', () => {
  it('creates a user with the picked role and tenant', async () => {
    const { api } = renderPanel();
    await screen.findByText('ada@x.test');

    fireEvent.click(screen.getByTestId(`${TID}-create`));
    typeInto(`${TID}-create-modal-email`, 'neo@x.test');
    typeInto(`${TID}-create-modal-password`, 'trinity99');
    typeInto(`${TID}-create-modal-display-name`, 'Thomas Anderson');

    fireEvent.click(screen.getByTestId(`${TID}-create-modal-role`));
    fireEvent.click(screen.getByTestId(`${TID}-create-modal-role-option-editor`));

    fireEvent.click(screen.getByTestId(`${TID}-create-modal-tenant`));
    fireEvent.click(screen.getByTestId(`${TID}-create-modal-tenant-option-t2`));

    fireEvent.click(screen.getByTestId(`${TID}-create-modal-submit`));

    await waitFor(() =>
      expect(api.createUser).toHaveBeenCalledWith({
        email: 'neo@x.test',
        password: 'trinity99',
        displayName: 'Thomas Anderson',
        role: 'editor',
        tenantId: 't2',
      }),
    );
  });

  it('offers ONLY the assignable roles in the role picker', async () => {
    renderPanel({ assignableRoles: ['viewer', 'editor'] });
    await screen.findByText('ada@x.test');

    fireEvent.click(screen.getByTestId(`${TID}-create`));
    fireEvent.click(screen.getByTestId(`${TID}-create-modal-role`));

    expect(screen.getByTestId(`${TID}-create-modal-role-option-editor`)).toBeInTheDocument();
    expect(screen.getByTestId(`${TID}-create-modal-role-option-viewer`)).toBeInTheDocument();
    // A role the caller was NOT granted is never offered.
    expect(screen.queryByTestId(`${TID}-create-modal-role-option-admin`)).toBeNull();
  });
});

describe('UserManagementPanel — scope', () => {
  it('hides the tenant control from a tenant admin', async () => {
    renderPanel({ isPlatformAdmin: false });
    await screen.findByText('ada@x.test');

    fireEvent.click(screen.getByTestId(`${TID}-create`));
    expect(screen.getByTestId(`${TID}-create-modal-email`)).toBeInTheDocument();
    expect(screen.queryByTestId(`${TID}-create-modal-tenant`)).toBeNull();
  });

  it('submits tenantId null for a tenant admin regardless of the tenant list', async () => {
    const { api } = renderPanel({ isPlatformAdmin: false });
    await screen.findByText('ada@x.test');

    fireEvent.click(screen.getByTestId(`${TID}-create`));
    typeInto(`${TID}-create-modal-email`, 'trinity@x.test');
    typeInto(`${TID}-create-modal-password`, 'redpill7');
    typeInto(`${TID}-create-modal-display-name`, 'Trinity');
    fireEvent.click(screen.getByTestId(`${TID}-create-modal-role`));
    fireEvent.click(screen.getByTestId(`${TID}-create-modal-role-option-viewer`));
    fireEvent.click(screen.getByTestId(`${TID}-create-modal-submit`));

    await waitFor(() =>
      expect(api.createUser).toHaveBeenCalledWith(
        expect.objectContaining({ role: 'viewer', tenantId: null }),
      ),
    );
  });
});

describe('UserManagementPanel — edit', () => {
  it('saves the edited display name through the api', async () => {
    const { api } = renderPanel();
    await screen.findByText('ada@x.test');

    fireEvent.click(screen.getByTestId(`${TID}-edit-u1`));
    typeInto(`${TID}-edit-modal-display-name`, 'Ada B. Lovelace');
    fireEvent.click(screen.getByTestId(`${TID}-edit-modal-submit`));

    await waitFor(() =>
      expect(api.updateUser).toHaveBeenCalledWith(
        'u1',
        expect.objectContaining({ displayName: 'Ada B. Lovelace' }),
      ),
    );
  });
});

describe('UserManagementPanel — row opens the user', () => {
  it('with a row pressed, opens the edit view for that user', async () => {
    renderPanel();
    await screen.findByText('ada@x.test');

    fireEvent.click(screen.getByTestId(`${TID}-table-row-u1`));

    expect(await screen.findByTestId(`${TID}-edit-modal-display-name`)).toHaveValue('Ada Lovelace');
  });
});

describe('UserManagementPanel — reset password', () => {
  it('resets the password for the chosen row through the api', async () => {
    const { api } = renderPanel();
    await screen.findByText('ada@x.test');

    fireEvent.click(screen.getByTestId(`${TID}-reset-u1`));
    typeInto(`${TID}-reset-modal-password`, 'brandnew1');
    fireEvent.click(screen.getByTestId(`${TID}-reset-modal-submit`));

    await waitFor(() => expect(api.resetPassword).toHaveBeenCalledWith('u1', 'brandnew1'));
  });
});

describe('UserManagementPanel — failure reporting', () => {
  it('shows a failure toast when a write is rejected', async () => {
    const api = makeApi({ createUser: jest.fn().mockRejectedValue(new Error('nope')) });
    renderPanel({ api });
    await screen.findByText('ada@x.test');

    fireEvent.click(screen.getByTestId(`${TID}-create`));
    typeInto(`${TID}-create-modal-email`, 'fail@x.test');
    typeInto(`${TID}-create-modal-password`, 'whatever1');
    typeInto(`${TID}-create-modal-display-name`, 'Will Fail');
    fireEvent.click(screen.getByTestId(`${TID}-create-modal-role`));
    fireEvent.click(screen.getByTestId(`${TID}-create-modal-role-option-editor`));
    fireEvent.click(screen.getByTestId(`${TID}-create-modal-submit`));

    expect(await screen.findByText(ACCESS_ADMIN_I18N.usersCreateFailed)).toBeInTheDocument();
    expect(api.createUser).toHaveBeenCalled();
  });
});

describe('UserManagementPanel — optional writes', () => {
  it('with no createUser in the api, hides the Create button', async () => {
    const api = makeApi({ createUser: undefined });

    renderPanel({ api });

    await screen.findByText('ada@x.test');
    expect(screen.queryByTestId(`${TID}-create`)).toBeNull();
  });

  it('with no resetPassword in the api, hides every row Reset password button', async () => {
    const api = makeApi({ resetPassword: undefined });

    renderPanel({ api });

    await screen.findByText('ada@x.test');
    expect(screen.queryByTestId(`${TID}-reset-u1`)).toBeNull();
    expect(screen.queryByTestId(`${TID}-reset-u2`)).toBeNull();
    expect(screen.getByTestId(`${TID}-edit-u1`)).toBeInTheDocument();
  });

  it('with both writes in the api, shows Create and Reset password', async () => {
    renderPanel();

    await screen.findByText('ada@x.test');
    expect(screen.getByTestId(`${TID}-create`)).toBeInTheDocument();
    expect(screen.getByTestId(`${TID}-reset-u1`)).toBeInTheDocument();
  });
});
