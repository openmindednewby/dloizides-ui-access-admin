/**
 * The account panel's own responsibilities. The selection RULES live in
 * `useSubjectAccountLink.test.ts` and the option filtering in `accountOptions.test.ts`;
 * this file covers what the panel puts on screen and which controls it offers.
 */
import React from 'react';

import { fireEvent, screen, waitFor } from '@testing-library/react';

import { AccountLinkPanel } from './AccountLinkPanel';
import { renderWithUi } from '../__testing__/renderWithUi';
import { ACCESS_ADMIN_I18N } from '../constants';
import type { LinkableAccount } from '../types';

const SUBJECT = { id: 's1', displayName: 'Maria' };
const TID = 'account-link-panel';

const ACCOUNTS: LinkableAccount[] = [
  { userId: 'u1', displayName: 'Maria K' },
  { userId: 'u2', displayName: 'Nikos P' },
];

type Props = React.ComponentProps<typeof AccountLinkPanel>;

function renderPanel(over: Partial<Props> = {}) {
  const props: Props = {
    subject: SUBJECT,
    boundAccountId: null,
    accounts: ACCOUNTS,
    bindings: new Map(),
    linkAccount: jest.fn().mockResolvedValue(undefined),
    describeError: (e: Error) => `described:${e.message}`,
    onClose: jest.fn(),
    onResult: jest.fn(),
    ...over,
  };
  return { props, ...renderWithUi(<AccountLinkPanel {...props} />) };
}

describe('AccountLinkPanel — the picker', () => {
  it('renders a picker when there are accounts to choose from', () => {
    renderPanel();
    expect(screen.queryByTestId(`${TID}-no-accounts`)).toBeNull();
  });

  it('explains the empty case instead of rendering an empty picker', () => {
    renderPanel({ accounts: [] });
    expect(screen.getByTestId(`${TID}-no-accounts`)).toHaveTextContent(
      ACCESS_ADMIN_I18N.accountNone,
    );
  });

  it('falls back to the empty message when every account is taken by another subject', () => {
    // Filtered to nothing is indistinguishable from an empty directory FOR THE USER,
    // and both need the same explanation rather than a dead control.
    const bindings = new Map([['s2', 'u1'], ['s3', 'u2']]);
    renderPanel({ bindings });
    expect(screen.getByTestId(`${TID}-no-accounts`)).toBeInTheDocument();
  });
});

describe('AccountLinkPanel — the actions', () => {
  it('offers no unlink control for a subject with no binding', () => {
    // Unlink is destructive; it must not be present when there is nothing to remove.
    renderPanel();
    expect(screen.queryByTestId(`${TID}-unlink`)).toBeNull();
  });

  it('offers the unlink control for a bound subject', () => {
    renderPanel({ boundAccountId: 'u1' });
    expect(screen.getByTestId(`${TID}-unlink`)).toBeInTheDocument();
  });

  it('unlinks through the injected callback', async () => {
    const linkAccount = jest.fn().mockResolvedValue(undefined);
    renderPanel({ boundAccountId: 'u1', linkAccount });

    fireEvent.click(screen.getByTestId(`${TID}-unlink`));
    await waitFor(() => expect(linkAccount).toHaveBeenCalledWith(SUBJECT, null));
  });

  it('calls onClose when the close button is pressed', () => {
    const onClose = jest.fn();
    renderPanel({ onClose });
    fireEvent.click(screen.getByTestId(`${TID}-close`));
    expect(onClose).toHaveBeenCalled();
  });

  it('reports through onResult rather than rendering its own banner', async () => {
    const onResult = jest.fn();
    renderPanel({ boundAccountId: 'u1', onResult });

    fireEvent.click(screen.getByTestId(`${TID}-unlink`));
    await waitFor(() => expect(onResult).toHaveBeenCalled());
  });
});

describe('AccountLinkPanel — testID overriding', () => {
  it('derives every child testID from the caller\'s prefix', () => {
    renderPanel({ boundAccountId: 'u1', testIDPrefix: 'legacy-promoter-account' });
    expect(screen.getByTestId('legacy-promoter-account')).toBeInTheDocument();
    expect(screen.getByTestId('legacy-promoter-account-link')).toBeInTheDocument();
    expect(screen.getByTestId('legacy-promoter-account-unlink')).toBeInTheDocument();
  });
});
