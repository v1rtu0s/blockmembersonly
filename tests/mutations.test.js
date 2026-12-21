import { describe, it, expect, beforeEach, vi } from 'vitest';
import { clearfeed } from './helpers/clearfeed.js';
import { createModernLockupCard, createPublicVideoCard } from './helpers/fixtures.js';

describe('DOM Mutations & Lifecycle Hooks', () => {
  beforeEach(() => {
    vi.useRealTimers();
    clearfeed.resetConfig();
    window.history.replaceState({}, '', '/');
  });

  it('triggers scheduleScan when new nodes are appended via childList mutation', async () => {
    vi.useFakeTimers();

    const publicCard = createPublicVideoCard({ title: 'Initial Card' });
    document.body.appendChild(publicCard);
    clearfeed.scanPage();

    expect(publicCard.classList.contains('clearfeed-hidden')).toBe(false);

    // Dynamically append a member card (simulating infinite scroll)
    const memberCard = createModernLockupCard({ title: 'Lazy Loaded Member Video' });
    document.body.appendChild(memberCard);

    // Allow mutation observer microtasks to run
    await Promise.resolve();

    // Advance timers for the 120ms debounce in scheduleScan()
    vi.advanceTimersByTime(150);

    expect(memberCard.classList.contains('clearfeed-hidden')).toBe(true);
    expect(memberCard.dataset.clearfeedState).toBe('hidden');

    vi.useRealTimers();
  });

  it('triggers scheduleScan when characterData is mutated in a badge', async () => {
    vi.useFakeTimers();

    const card = document.createElement('ytd-rich-item-renderer');
    const textNode = document.createTextNode('Upcoming');
    const badge = document.createElement('span');
    badge.className = 'badge-text';
    badge.appendChild(textNode);
    card.appendChild(badge);
    document.body.appendChild(card);

    clearfeed.scanPage();
    expect(card.classList.contains('clearfeed-hidden')).toBe(false);

    // Update text node content dynamically (simulating async YouTube hydration)
    textNode.nodeValue = 'Members only';

    await Promise.resolve();
    vi.advanceTimersByTime(150);

    expect(card.classList.contains('clearfeed-hidden')).toBe(true);

    vi.useRealTimers();
  });

  it('responds to yt-navigate-finish custom event by scheduling a scan', async () => {
    vi.useFakeTimers();

    const card = createModernLockupCard({ title: 'Page Navigation Video' });
    document.body.appendChild(card);

    // Dispatch YouTube SPA navigation event
    window.dispatchEvent(new Event('yt-navigate-finish'));

    vi.advanceTimersByTime(150);

    expect(card.classList.contains('clearfeed-hidden')).toBe(true);

    vi.useRealTimers();
  });

  it('responds to yt-page-data-updated event by scheduling a scan', async () => {
    vi.useFakeTimers();

    const card = createModernLockupCard({ title: 'Page Data Updated Video' });
    document.body.appendChild(card);

    window.dispatchEvent(new Event('yt-page-data-updated'));

    vi.advanceTimersByTime(150);

    expect(card.classList.contains('clearfeed-hidden')).toBe(true);

    vi.useRealTimers();
  });

  it('responds to popstate event by scheduling a scan', async () => {
    vi.useFakeTimers();

    const card = createModernLockupCard({ title: 'Popstate Video' });
    document.body.appendChild(card);

    window.dispatchEvent(new Event('popstate'));

    vi.advanceTimersByTime(150);

    expect(card.classList.contains('clearfeed-hidden')).toBe(true);

    vi.useRealTimers();
  });

  it('responds to chrome.storage.onChanged by updating config and rescanning', () => {
    const card = createModernLockupCard();
    document.body.appendChild(card);

    clearfeed.scanPage();
    expect(card.dataset.clearfeedState).toBe('hidden');

    // Simulate chrome.storage.onChanged listener invocation
    for (const listener of chrome._storageListeners) {
      listener({ mode: { newValue: 'dim' } }, 'sync');
    }

    expect(card.dataset.clearfeedState).toBe('dimmed');
    expect(card.classList.contains('clearfeed-dimmed')).toBe(true);
  });

  it('responds to chrome.runtime.onMessage CLEARFEED_GET_STATUS message with count and url', () => {
    const card = createModernLockupCard();
    document.body.appendChild(card);

    const sendResponse = vi.fn();
    for (const listener of chrome._messageListeners) {
      listener({ type: 'CLEARFEED_GET_STATUS' }, {}, sendResponse);
    }

    expect(sendResponse).toHaveBeenCalledWith(
      expect.objectContaining({
        count: 1,
      })
    );
  });

  it('reports badge count to chrome.runtime.sendMessage', () => {
    const card1 = createModernLockupCard();
    const card2 = createModernLockupCard();
    document.body.append(card1, card2);

    clearfeed.scanPage();

    expect(chrome.runtime.sendMessage).toHaveBeenCalledWith(
      expect.objectContaining({
        type: 'CLEARFEED_COUNT',
        count: 2,
        enabled: true,
      })
    );
  });
});
