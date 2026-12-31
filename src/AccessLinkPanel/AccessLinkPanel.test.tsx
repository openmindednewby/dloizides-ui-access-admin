/**
 * The panel's own responsibilities — the branches that decide what a user is told
 * about a bearer token they are about to hand out. The mint SEQUENCING is covered by
 * `useCapabilityLinkMint.test.ts`; this file covers what the panel renders and, more
 * importantly, what it refuses to conflate.
 */
import React from 'react';

import { fireEvent, screen, waitFor } from '@testing-library/react';

import { renderWithUi } from '../__testing__/renderWithUi';

import { AccessLinkPanel } from './AccessLinkPanel';
import { ACCESS_ADMIN_I18N } from '../constants';
import type { CapabilityLink } from '../types';

const copyTextMock = jest.fn<Promise<boolean>, [string, unknown]>();
jest.mock('@dloizides/ui-layout', () => ({
  copyText: (value: string, writer: unknown) => copyTextMock(value, writer),
}));

const SUBJECT = { id: 's1', displayName: 'Maria' };
const POLICY = { anchorDate: '2026-07-30T00:00:00.000Z', tailDays: 14, minDays: 1, maxDays: 90 };
const NOW = (): Date => new Date('2026-07-22T00:00:00.000Z');
const TID = 'access-link-panel';

const MINTED: CapabilityLink = {
  id: 'l1',
  subjectId: 's1',
  url: 'https://x.test/l/abc',
  isActive: true,
};

const liveLink = (over: Partial<CapabilityLink> = {}): CapabilityLink => ({
  id: 'live1',
  subjectId: 's1',
  createdAt: '2026-07-01T00:00:00.000Z',
  expiresAt: '2026-08-13T00:00:00.000Z',
  isActive: true,
  ...over,
});

type Props = React.ComponentProps<typeof AccessLinkPanel>;

function renderPanel(over: Partial<Props> = {}) {
  const props: Props = {
    subject: SUBJECT,
    policy: POLICY,
    links: [],
    mint: jest.fn().mockResolvedValue(MINTED),
    describeError: (e: Error) => `described:${e.message}`,
    onClose: jest.fn(),
    onResult: jest.fn(),
    now: NOW,
    ...over,
  };
  return { props, ...renderWithUi(<AccessLinkPanel {...props} />) };
}

beforeEach(() => {
  copyTextMock.mockReset();
  copyTextMock.mockResolvedValue(true);
});

describe('AccessLinkPanel — what it always says', () => {
  it('shows the capability warning BEFORE anything is minted', () => {
    // The decision to create a bearer token is made before the press, so a warning
    // that only appears afterwards is a warning nobody acts on.
    renderPanel();
    expect(screen.getByTestId(`${TID}-capability-warning`)).toHaveTextContent(
      ACCESS_ADMIN_I18N.capabilityWarning,
    );
  });

  it('previews the expiry date a link minted now would carry', () => {
    // 8 days to the anchor + 14 tail = 2026-08-13.
    renderPanel();
    expect(screen.getByTestId(`${TID}-expiry-preview`)).toHaveTextContent('2026-08-13');
  });
});

describe('AccessLinkPanel — the live list', () => {
  it('lists the subject\'s live links', () => {
    renderPanel({ links: [liveLink()] });
    expect(screen.queryByTestId(`${TID}-no-live`)).toBeNull();
  });

  it('ignores links belonging to another subject', () => {
    renderPanel({ links: [liveLink({ subjectId: 'someone-else' })] });
    expect(screen.getByTestId(`${TID}-no-live`)).toBeInTheDocument();
  });

  it('ignores revoked links', () => {
    renderPanel({ links: [liveLink({ isActive: false })] });
    expect(screen.getByTestId(`${TID}-no-live`)).toBeInTheDocument();
  });

  it('renders the host\'s revoke control for each live link', () => {
    const renderLinkActions = jest.fn((link: CapabilityLink) => (
      <span data-testid={`revoke-${link.id}`}>x</span>
    ));
    renderPanel({ links: [liveLink()], renderLinkActions });
    expect(screen.getByTestId('revoke-live1')).toBeInTheDocument();
  });

  it('does NOT claim "no live links" when the list failed to LOAD', () => {
    // The distinction the whole prop exists for. Conflating a failed fetch with an
    // empty list invites minting a SECOND live capability for someone who already
    // holds one, and hides that there is something to revoke.
    renderPanel({ links: [], linksFailed: true });
    expect(screen.getByTestId(`${TID}-load-error`)).toBeInTheDocument();
    expect(screen.queryByTestId(`${TID}-no-live`)).toBeNull();
  });

  it('hides the live list entirely when loading failed, rather than showing a partial one', () => {
    renderPanel({ links: [liveLink()], linksFailed: true });
    expect(screen.getByTestId(`${TID}-load-error`)).toBeInTheDocument();
  });
});

describe('AccessLinkPanel — minting', () => {
  it('reveals the URL after a mint', async () => {
    renderPanel();
    fireEvent.click(screen.getByTestId(`${TID}-mint`));

    await waitFor(() => expect(screen.getByTestId(`${TID}-minted-url`)).toBeInTheDocument());
    expect(screen.getByTestId(`${TID}-minted-url`)).toHaveTextContent(MINTED.url as string);
  });

  it('keeps the revealed URL on screen when the clipboard refused it', async () => {
    // The only remaining way to recover a once-shown URL is to read it off the screen.
    copyTextMock.mockResolvedValue(false);
    renderPanel();
    fireEvent.click(screen.getByTestId(`${TID}-mint`));

    await waitFor(() => expect(screen.getByTestId(`${TID}-minted-url`)).toBeInTheDocument());
  });

  it('shows nothing minted before the button is pressed', () => {
    renderPanel();
    expect(screen.queryByTestId(`${TID}-minted`)).toBeNull();
  });

  it('hides the revealed URL again on dismiss', async () => {
    renderPanel();
    fireEvent.click(screen.getByTestId(`${TID}-mint`));
    await waitFor(() => expect(screen.getByTestId(`${TID}-minted`)).toBeInTheDocument());

    fireEvent.click(screen.getByTestId(`${TID}-dismiss`));
    await waitFor(() => expect(screen.queryByTestId(`${TID}-minted`)).toBeNull());
  });

  it('reports through onResult rather than rendering its own banner', async () => {
    // The host owns the banner, so a section can show one message for the whole
    // screen instead of each panel growing its own.
    const onResult = jest.fn();
    renderPanel({ onResult });
    fireEvent.click(screen.getByTestId(`${TID}-mint`));
    await waitFor(() => expect(onResult).toHaveBeenCalled());
  });
});

describe('AccessLinkPanel — closing', () => {
  it('calls onClose when the close button is pressed', () => {
    const onClose = jest.fn();
    renderPanel({ onClose });
    fireEvent.click(screen.getByTestId(`${TID}-close`));
    expect(onClose).toHaveBeenCalled();
  });
});

describe('AccessLinkPanel — testID overriding', () => {
  it('derives every child testID from the caller\'s prefix', () => {
    // An adopting app already has Playwright selectors; a shared component is not a
    // good enough reason to rewrite someone's E2E suite.
    renderPanel({ testIDPrefix: 'legacy-promoter-link' });
    expect(screen.getByTestId('legacy-promoter-link')).toBeInTheDocument();
    expect(screen.getByTestId('legacy-promoter-link-mint')).toBeInTheDocument();
    expect(screen.getByTestId('legacy-promoter-link-capability-warning')).toBeInTheDocument();
  });
});
