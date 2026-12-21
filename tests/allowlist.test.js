import { describe, it, expect, beforeEach } from 'vitest';
import { clearfeed } from './helpers/clearfeed.js';
import {
  createModernLockupCard,
  createLegacyPolymerCard,
  createShelfContainer,
} from './helpers/fixtures.js';

describe('Channel Allowlist Matching', () => {
  beforeEach(() => {
    clearfeed.resetConfig();
    window.history.replaceState({}, '', '/');
  });

  it('spares members card when channel handle with @ is in allowlist', () => {
    clearfeed.setConfig({
      allowlistedChannels: ['@FavoriteCreator'],
    });

    const allowedCard = createModernLockupCard({
      channelHandle: '@FavoriteCreator',
      channelName: 'Favorite Creator',
    });
    const blockedCard = createModernLockupCard({
      channelHandle: '@BlockedCreator',
      channelName: 'Blocked Creator',
    });

    document.body.append(allowedCard, blockedCard);

    const count = clearfeed.scanPage();
    expect(count).toBe(1);
    expect(allowedCard.classList.contains('clearfeed-hidden')).toBe(false);
    expect(blockedCard.classList.contains('clearfeed-hidden')).toBe(true);
  });

  it('matches allowlisted channel without @ prefix against DOM links with @', () => {
    clearfeed.setConfig({
      allowlistedChannels: ['techmaster'],
    });

    const card = createModernLockupCard({
      channelHandle: '@TechMaster',
      channelName: 'Tech Master',
    });
    document.body.appendChild(card);

    const count = clearfeed.scanPage();
    expect(count).toBe(0);
    expect(card.classList.contains('clearfeed-hidden')).toBe(false);
  });

  it('matches case-insensitively', () => {
    clearfeed.setConfig({
      allowlistedChannels: ['@UPPERCASECREATOR'],
    });

    const card = createModernLockupCard({
      channelHandle: '@uppercasecreator',
      channelName: 'Uppercase Creator',
    });
    document.body.appendChild(card);

    const count = clearfeed.scanPage();
    expect(count).toBe(0);
    expect(card.classList.contains('clearfeed-hidden')).toBe(false);
  });

  it('extracts channel name from Polymer ytd-channel-name / #channel-name', () => {
    clearfeed.setConfig({
      allowlistedChannels: ['PolymerHero'],
    });

    const card = createLegacyPolymerCard({
      channelHandle: '@PolymerHero',
      channelName: 'Polymer Hero',
    });
    document.body.appendChild(card);

    const count = clearfeed.scanPage();
    expect(count).toBe(0);
    expect(card.classList.contains('clearfeed-hidden')).toBe(false);
  });

  it('extracts channel name from modern .yt-content-metadata-view-model__metadata-text', () => {
    clearfeed.setConfig({
      allowlistedChannels: ['ModernVlogger'],
    });

    const card = document.createElement('yt-lockup-view-model');
    card.className = 'yt-lockup-view-model--wrapper';
    card.innerHTML = `
      <yt-badge-shape class="ytBadgeShapeMembership">
        <div class="yt-badge-shape__badge-text">Members only</div>
      </yt-badge-shape>
      <div class="yt-content-metadata-view-model__metadata-text">
        <a href="/@ModernVlogger">Modern Vlogger</a>
      </div>
    `;
    document.body.appendChild(card);

    const count = clearfeed.scanPage();
    expect(count).toBe(0);
    expect(card.classList.contains('clearfeed-hidden')).toBe(false);
  });

  it('spares cards on a channel page when the page handle matches allowlist', () => {
    window.history.replaceState({}, '', '/@WhitelistedChannel/featured');
    clearfeed.setConfig({
      allowlistedChannels: ['@WhitelistedChannel'],
    });

    // A card on this channel's page that might not have an explicit channel link
    const card = document.createElement('ytd-grid-video-renderer');
    card.innerHTML = `
      <div class="badge badge-style-type-members-only"><span>Members only</span></div>
      <h3><a id="video-title">Special Stream</a></h3>
    `;
    document.body.appendChild(card);

    const count = clearfeed.scanPage();
    expect(count).toBe(0);
    expect(card.classList.contains('clearfeed-hidden')).toBe(false);
  });

  it('filters cards on a channel page when that channel is NOT in the allowlist', () => {
    window.history.replaceState({}, '', '/@NonWhitelistedChannel/videos');
    clearfeed.setConfig({
      allowlistedChannels: ['@SomeoneElse'],
    });

    const card = document.createElement('ytd-grid-video-renderer');
    card.innerHTML = `
      <div class="badge badge-style-type-members-only"><span>Members only</span></div>
      <h3><a id="video-title">Special Stream</a></h3>
    `;
    document.body.appendChild(card);

    const count = clearfeed.scanPage();
    expect(count).toBe(1);
    expect(card.classList.contains('clearfeed-hidden')).toBe(true);
  });

  it('spares entire members shelf if shelf channel is allowlisted', () => {
    clearfeed.setConfig({
      hideJoinButtonsAndShelves: true,
      allowlistedChannels: ['@AllowedHost'],
    });

    const shelf = createShelfContainer({
      shelfTag: 'ytd-rich-shelf-renderer',
      title: 'Members-only videos',
      channelHandle: '@AllowedHost',
    });
    document.body.appendChild(shelf);

    const count = clearfeed.scanPage();
    expect(count).toBe(0);
    expect(shelf.classList.contains('clearfeed-hidden')).toBe(false);
  });
});
