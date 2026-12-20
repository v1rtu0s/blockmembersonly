import { describe, it, expect, beforeEach } from 'vitest';
import { clearfeed } from './helpers/clearfeed.js';
import {
  createModernLockupCard,
  createLegacyPolymerCard,
  createShortsCard,
  createCommunityPostCard,
  createShelfContainer,
} from './helpers/fixtures.js';

describe('Per-Section Filtering', () => {
  beforeEach(() => {
    clearfeed.resetConfig();
    window.history.replaceState({}, '', '/');
  });

  describe('Home & Channel Feed (hideHomeAndFeed)', () => {
    it('filters members card on Home feed (/) when hideHomeAndFeed is true', () => {
      window.history.replaceState({}, '', '/');
      clearfeed.setConfig({ hideHomeAndFeed: true });

      const card = createModernLockupCard();
      document.body.appendChild(card);

      const count = clearfeed.scanPage();
      expect(count).toBe(1);
      expect(card.classList.contains('clearfeed-hidden')).toBe(true);
    });

    it('filters members card on Channel page (/@Channel) when hideHomeAndFeed is true', () => {
      window.history.replaceState({}, '', '/@TechReviewer/videos');
      clearfeed.setConfig({ hideHomeAndFeed: true });

      const card = createModernLockupCard();
      document.body.appendChild(card);

      const count = clearfeed.scanPage();
      expect(count).toBe(1);
      expect(card.classList.contains('clearfeed-hidden')).toBe(true);
    });

    it('spares members card on Home feed when hideHomeAndFeed is false', () => {
      window.history.replaceState({}, '', '/');
      clearfeed.setConfig({ hideHomeAndFeed: false });

      const card = createModernLockupCard();
      document.body.appendChild(card);

      const count = clearfeed.scanPage();
      expect(count).toBe(0);
      expect(card.classList.contains('clearfeed-hidden')).toBe(false);
    });
  });

  describe('Subscriptions Feed (hideSubscriptions)', () => {
    beforeEach(() => {
      window.history.replaceState({}, '', '/feed/subscriptions');
    });

    it('filters members card when hideSubscriptions is true', () => {
      clearfeed.setConfig({ hideSubscriptions: true });

      const card = createModernLockupCard();
      document.body.appendChild(card);

      const count = clearfeed.scanPage();
      expect(count).toBe(1);
      expect(card.classList.contains('clearfeed-hidden')).toBe(true);
    });

    it('spares members card on subscriptions page when hideSubscriptions is false', () => {
      clearfeed.setConfig({ hideSubscriptions: false });

      const card = createModernLockupCard();
      document.body.appendChild(card);

      const count = clearfeed.scanPage();
      expect(count).toBe(0);
      expect(card.classList.contains('clearfeed-hidden')).toBe(false);
    });
  });

  describe('Search & Watch Sidebar (hideSearchAndSidebar)', () => {
    it('filters members card on search results (/results) when hideSearchAndSidebar is true', () => {
      window.history.replaceState({}, '', '/results?search_query=programming');
      clearfeed.setConfig({ hideSearchAndSidebar: true });

      const searchCard = createLegacyPolymerCard({ containerTag: 'ytd-video-renderer' });
      document.body.appendChild(searchCard);

      const count = clearfeed.scanPage();
      expect(count).toBe(1);
      expect(searchCard.classList.contains('clearfeed-hidden')).toBe(true);
    });

    it('filters members card in watch sidebar (/watch) when hideSearchAndSidebar is true', () => {
      window.history.replaceState({}, '', '/watch?v=123456');
      clearfeed.setConfig({ hideSearchAndSidebar: true });

      const sidebarCard = createLegacyPolymerCard({ containerTag: 'ytd-compact-video-renderer' });
      document.body.appendChild(sidebarCard);

      const count = clearfeed.scanPage();
      expect(count).toBe(1);
      expect(sidebarCard.classList.contains('clearfeed-hidden')).toBe(true);
    });

    it('spares search and sidebar members cards when hideSearchAndSidebar is false', () => {
      window.history.replaceState({}, '', '/results?search_query=gaming');
      clearfeed.setConfig({ hideSearchAndSidebar: false });

      const searchCard = createLegacyPolymerCard({ containerTag: 'ytd-video-renderer' });
      document.body.appendChild(searchCard);

      const count = clearfeed.scanPage();
      expect(count).toBe(0);
      expect(searchCard.classList.contains('clearfeed-hidden')).toBe(false);
    });
  });

  describe('Shorts & Community Posts (hideShortsAndPosts)', () => {
    it('filters members Shorts (ytd-reel-item-renderer) when hideShortsAndPosts is true', () => {
      window.history.replaceState({}, '', '/');
      clearfeed.setConfig({ hideShortsAndPosts: true });

      const short = createShortsCard({ containerTag: 'ytd-reel-item-renderer' });
      document.body.appendChild(short);

      const count = clearfeed.scanPage();
      expect(count).toBe(1);
      expect(short.classList.contains('clearfeed-hidden')).toBe(true);
    });

    it('filters mobile/modern Shorts lockup (ytm-shorts-lockup-view-model)', () => {
      clearfeed.setConfig({ hideShortsAndPosts: true });

      const short = createShortsCard({ containerTag: 'ytm-shorts-lockup-view-model' });
      document.body.appendChild(short);

      const count = clearfeed.scanPage();
      expect(count).toBe(1);
      expect(short.classList.contains('clearfeed-hidden')).toBe(true);
    });

    it('filters community posts (ytd-backstage-post-thread-renderer) when hideShortsAndPosts is true', () => {
      window.history.replaceState({}, '', '/@Creator/community');
      clearfeed.setConfig({ hideShortsAndPosts: true });

      const post = createCommunityPostCard({ containerTag: 'ytd-backstage-post-thread-renderer' });
      document.body.appendChild(post);

      const count = clearfeed.scanPage();
      expect(count).toBe(1);
      expect(post.classList.contains('clearfeed-hidden')).toBe(true);
    });

    it('spares Shorts and Community posts when hideShortsAndPosts is false', () => {
      clearfeed.setConfig({ hideShortsAndPosts: false });

      const short = createShortsCard();
      const post = createCommunityPostCard();
      document.body.append(short, post);

      const count = clearfeed.scanPage();
      expect(count).toBe(0);
      expect(short.classList.contains('clearfeed-hidden')).toBe(false);
      expect(post.classList.contains('clearfeed-hidden')).toBe(false);
    });
  });

  describe('Join Buttons and Shelves (hideJoinButtonsAndShelves)', () => {
    it('adds clearfeed-hide-join class to document.documentElement when true and enabled', () => {
      clearfeed.setConfig({ enabled: true, hideJoinButtonsAndShelves: true });
      clearfeed.scanPage();
      expect(document.documentElement.classList.contains('clearfeed-hide-join')).toBe(true);
    });

    it('removes clearfeed-hide-join class when hideJoinButtonsAndShelves is false', () => {
      clearfeed.setConfig({ enabled: true, hideJoinButtonsAndShelves: false });
      clearfeed.scanPage();
      expect(document.documentElement.classList.contains('clearfeed-hide-join')).toBe(false);
    });

    it('filters entire members-only shelf and avoids double counting nested cards', () => {
      clearfeed.setConfig({ hideJoinButtonsAndShelves: true });

      const shelf = createShelfContainer({
        shelfTag: 'ytd-rich-shelf-renderer',
        title: 'Members-only videos',
      });

      // Add nested member cards inside shelf contents
      const nestedCard1 = createModernLockupCard({ title: 'Shelf Video 1' });
      const nestedCard2 = createModernLockupCard({ title: 'Shelf Video 2' });
      shelf.querySelector('#contents').append(nestedCard1, nestedCard2);

      document.body.appendChild(shelf);

      const count = clearfeed.scanPage();
      // Count should be 1 (the shelf itself), NOT 3
      expect(count).toBe(1);
      expect(shelf.classList.contains('clearfeed-hidden')).toBe(true);
      expect(nestedCard1.classList.contains('clearfeed-hidden')).toBe(false);
      expect(nestedCard2.classList.contains('clearfeed-hidden')).toBe(false);
    });

    it('does NOT filter regular shelves that are not members-only', () => {
      clearfeed.setConfig({ hideJoinButtonsAndShelves: true });

      const publicShelf = createShelfContainer({
        shelfTag: 'ytd-shelf-renderer',
        title: 'Trending tech videos',
      });
      document.body.appendChild(publicShelf);

      const count = clearfeed.scanPage();
      expect(count).toBe(0);
      expect(publicShelf.classList.contains('clearfeed-hidden')).toBe(false);
    });
  });
});
