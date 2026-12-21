import { describe, it, expect, beforeEach } from 'vitest';
import { clearfeed } from './helpers/clearfeed.js';
import {
  createLegacyPolymerCard,
  createSponsorsBadgeCard,
  createLeafNodeBadgeCard,
  createTitleMentionCard,
  createPublicVideoCard,
} from './helpers/fixtures.js';

describe('Legacy Polymer Badges and Leaf-Node Text', () => {
  beforeEach(() => {
    clearfeed.resetConfig();
  });

  it('detects legacy .badge-style-type-members-only inside ytd-badge-supported-renderer', () => {
    const card = createLegacyPolymerCard({
      badgeStyle: 'badge-style-type-members-only',
      badgeText: 'Members only',
    });
    document.body.appendChild(card);

    const count = clearfeed.scanPage();
    expect(count).toBe(1);
    expect(card.classList.contains('clearfeed-hidden')).toBe(true);
  });

  it('detects legacy .badge-style-type-membership', () => {
    const card = createLegacyPolymerCard({
      badgeStyle: 'badge-style-type-membership',
      badgeText: 'Members only',
    });
    document.body.appendChild(card);

    const count = clearfeed.scanPage();
    expect(count).toBe(1);
    expect(card.classList.contains('clearfeed-hidden')).toBe(true);
  });

  it('detects sponsors-only badge renderer with #sponsors-only-badge id', () => {
    const card = createSponsorsBadgeCard({
      containerTag: 'ytd-video-renderer',
      title: 'Sponsors Only Special',
      badgeText: 'Members only',
    });
    document.body.appendChild(card);

    const count = clearfeed.scanPage();
    expect(count).toBe(1);
    expect(card.classList.contains('clearfeed-hidden')).toBe(true);
  });

  it('detects fallback leaf-node exact text matching when classes are missing', () => {
    const card = createLeafNodeBadgeCard({
      containerTag: 'ytd-rich-item-renderer',
      title: 'Exclusive Talk',
      badgeText: 'members first',
    });
    document.body.appendChild(card);

    const count = clearfeed.scanPage();
    expect(count).toBe(1);
    expect(card.classList.contains('clearfeed-hidden')).toBe(true);
  });

  it('detects leaf-node exact aria-label match', () => {
    const card = document.createElement('ytd-grid-video-renderer');
    card.innerHTML = `
      <div id="content">
        <h3 id="video-title">Grid Video</h3>
        <yt-icon aria-label="Members only"></yt-icon>
      </div>
    `;
    document.body.appendChild(card);

    const count = clearfeed.scanPage();
    expect(count).toBe(1);
    expect(card.classList.contains('clearfeed-hidden')).toBe(true);
  });

  it('detects various Polymer container elements (ytd-compact-video-renderer, ytd-playlist-video-renderer)', () => {
    const compactCard = createLegacyPolymerCard({ containerTag: 'ytd-compact-video-renderer' });
    const playlistCard = createLegacyPolymerCard({ containerTag: 'ytd-playlist-video-renderer' });

    document.body.append(compactCard, playlistCard);

    const count = clearfeed.scanPage();
    expect(count).toBe(2);
    expect(compactCard.classList.contains('clearfeed-hidden')).toBe(true);
    expect(playlistCard.classList.contains('clearfeed-hidden')).toBe(true);
  });

  it('does NOT hide videos that merely mention "members only" in their title or description', () => {
    const titleMentionCard = createTitleMentionCard({
      title: 'Why members-only platforms are the future of creator monetization',
      description: 'We test out different members only features and compare prices.',
    });
    const publicCard = createPublicVideoCard();

    document.body.append(titleMentionCard, publicCard);

    const count = clearfeed.scanPage();
    expect(count).toBe(0);
    expect(titleMentionCard.classList.contains('clearfeed-hidden')).toBe(false);
    expect(publicCard.classList.contains('clearfeed-hidden')).toBe(false);
  });
});
