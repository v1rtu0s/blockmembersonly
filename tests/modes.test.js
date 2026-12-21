import { describe, it, expect, beforeEach } from 'vitest';
import { clearfeed } from './helpers/clearfeed.js';
import {
  createModernLockupCard,
  createLegacyPolymerCard,
  createShortsCard,
  createShelfContainer,
} from './helpers/fixtures.js';

describe('Hide Mode vs Dim Mode', () => {
  beforeEach(() => {
    clearfeed.resetConfig();
    window.history.replaceState({}, '', '/');
  });

  it('applies clearfeed-hidden and data-clearfeed-state="hidden" in hide mode', () => {
    clearfeed.setConfig({ mode: 'hide' });

    const card = createModernLockupCard();
    document.body.appendChild(card);

    const count = clearfeed.scanPage();
    expect(count).toBe(1);
    expect(card.classList.contains('clearfeed-hidden')).toBe(true);
    expect(card.classList.contains('clearfeed-dimmed')).toBe(false);
    expect(card.dataset.clearfeedState).toBe('hidden');
  });

  it('applies clearfeed-dimmed and data-clearfeed-state="dimmed" in dim mode', () => {
    clearfeed.setConfig({ mode: 'dim' });

    const card = createModernLockupCard();
    document.body.appendChild(card);

    const count = clearfeed.scanPage();
    expect(count).toBe(1);
    expect(card.classList.contains('clearfeed-dimmed')).toBe(true);
    expect(card.classList.contains('clearfeed-hidden')).toBe(false);
    expect(card.dataset.clearfeedState).toBe('dimmed');
  });

  it('dynamically transitions from hide mode to dim mode on re-scan', () => {
    clearfeed.setConfig({ mode: 'hide' });

    const card = createModernLockupCard();
    document.body.appendChild(card);

    clearfeed.scanPage();
    expect(card.dataset.clearfeedState).toBe('hidden');

    // Switch mode to 'dim'
    clearfeed.setConfig({ mode: 'dim' });
    clearfeed.scanPage();

    expect(card.classList.contains('clearfeed-dimmed')).toBe(true);
    expect(card.classList.contains('clearfeed-hidden')).toBe(false);
    expect(card.dataset.clearfeedState).toBe('dimmed');
  });

  it('dynamically transitions from dim mode to hide mode on re-scan', () => {
    clearfeed.setConfig({ mode: 'dim' });

    const card = createModernLockupCard();
    document.body.appendChild(card);

    clearfeed.scanPage();
    expect(card.dataset.clearfeedState).toBe('dimmed');

    // Switch mode to 'hide'
    clearfeed.setConfig({ mode: 'hide' });
    clearfeed.scanPage();

    expect(card.classList.contains('clearfeed-hidden')).toBe(true);
    expect(card.classList.contains('clearfeed-dimmed')).toBe(false);
    expect(card.dataset.clearfeedState).toBe('hidden');
  });

  it('clears all filtering states and restores elements when enabled is set to false', () => {
    clearfeed.setConfig({ enabled: true, mode: 'hide', hideJoinButtonsAndShelves: true });

    const card = createModernLockupCard();
    const shelf = createShelfContainer();
    document.body.append(card, shelf);

    clearfeed.scanPage();
    expect(card.classList.contains('clearfeed-hidden')).toBe(true);
    expect(shelf.classList.contains('clearfeed-hidden')).toBe(true);
    expect(document.documentElement.classList.contains('clearfeed-hide-join')).toBe(true);

    // Disable ClearFeed
    clearfeed.setConfig({ enabled: false });
    const count = clearfeed.scanPage();

    expect(count).toBe(0);
    expect(card.classList.contains('clearfeed-hidden')).toBe(false);
    expect(card.classList.contains('clearfeed-dimmed')).toBe(false);
    expect(card.dataset.clearfeedState).toBeUndefined();

    expect(shelf.classList.contains('clearfeed-hidden')).toBe(false);
    expect(shelf.classList.contains('clearfeed-dimmed')).toBe(false);
    expect(shelf.dataset.clearfeedState).toBeUndefined();

    expect(document.documentElement.classList.contains('clearfeed-hide-join')).toBe(false);
  });

  it('applies dim mode to shelves as well', () => {
    clearfeed.setConfig({ mode: 'dim', hideJoinButtonsAndShelves: true });

    const shelf = createShelfContainer({
      title: 'Members-only videos',
    });
    document.body.appendChild(shelf);

    const count = clearfeed.scanPage();
    expect(count).toBe(1);
    expect(shelf.classList.contains('clearfeed-dimmed')).toBe(true);
    expect(shelf.classList.contains('clearfeed-hidden')).toBe(false);
    expect(shelf.dataset.clearfeedState).toBe('dimmed');
  });

  it('applies dim mode to Shorts as well', () => {
    clearfeed.setConfig({ mode: 'dim', hideShortsAndPosts: true });

    const short = createShortsCard();
    document.body.appendChild(short);

    const count = clearfeed.scanPage();
    expect(count).toBe(1);
    expect(short.classList.contains('clearfeed-dimmed')).toBe(true);
    expect(short.classList.contains('clearfeed-hidden')).toBe(false);
    expect(short.dataset.clearfeedState).toBe('dimmed');
  });
});
