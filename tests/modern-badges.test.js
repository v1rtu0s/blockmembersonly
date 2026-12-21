import { describe, it, expect, beforeEach } from 'vitest';
import { clearfeed } from './helpers/clearfeed.js';
import { createModernLockupCard, createModernWizBadgeCard, createPublicVideoCard } from './helpers/fixtures.js';

describe('Modern 2025/2026 YouTube Badge Lockups', () => {
  beforeEach(() => {
    clearfeed.resetConfig();
  });

  it('detects and hides modern yt-badge-shape with yt-badge-shape--membership class', () => {
    const card = createModernLockupCard({
      badgeClass: 'yt-badge-shape--membership',
      badgeText: 'Members only',
    });
    document.body.appendChild(card);

    const count = clearfeed.scanPage();
    expect(count).toBe(1);
    expect(card.classList.contains('clearfeed-hidden')).toBe(true);
    expect(card.dataset.clearfeedState).toBe('hidden');
  });

  it('detects and hides modern ytBadgeShapeMembership camelCase class', () => {
    const card = createModernLockupCard({
      badgeClass: 'ytBadgeShapeMembership',
      badgeText: 'Members only',
    });
    document.body.appendChild(card);

    const count = clearfeed.scanPage();
    expect(count).toBe(1);
    expect(card.classList.contains('clearfeed-hidden')).toBe(true);
  });

  it('detects and hides yt-badge-shape--members-only variant', () => {
    const card = createModernLockupCard({
      badgeClass: 'yt-badge-shape--members-only',
      badgeText: 'Members-only',
    });
    document.body.appendChild(card);

    const count = clearfeed.scanPage();
    expect(count).toBe(1);
    expect(card.classList.contains('clearfeed-hidden')).toBe(true);
  });

  it('detects and hides modern badge-shape-wiz--membership elements', () => {
    const card = createModernWizBadgeCard({
      badgeClass: 'badge-shape-wiz badge-shape-wiz--membership',
      badgeText: 'Members only',
    });
    document.body.appendChild(card);

    const count = clearfeed.scanPage();
    expect(count).toBe(1);
    expect(card.classList.contains('clearfeed-hidden')).toBe(true);
  });

  it('detects badges nested inside yt-thumbnail-overlay-badge-view-model', () => {
    const card = document.createElement('yt-lockup-view-model');
    card.className = 'yt-lockup-view-model--wrapper';
    card.innerHTML = `
      <yt-thumbnail-overlay-badge-view-model>
        <div class="ytBadgeShapeMembership">
          <span>Members only</span>
        </div>
      </yt-thumbnail-overlay-badge-view-model>
      <h3><a id="video-title-link">Stream Title</a></h3>
    `;
    document.body.appendChild(card);

    const count = clearfeed.scanPage();
    expect(count).toBe(1);
    expect(card.classList.contains('clearfeed-hidden')).toBe(true);
  });

  it('does not flag public lockup cards without membership badges', () => {
    const publicCard = createModernLockupCard({ hasBadge: false, title: 'Standard Public Video' });
    document.body.appendChild(publicCard);

    const count = clearfeed.scanPage();
    expect(count).toBe(0);
    expect(publicCard.classList.contains('clearfeed-hidden')).toBe(false);
    expect(publicCard.dataset.clearfeedState).toBeUndefined();
  });

  it('correctly handles a mix of multiple modern lockups and public videos', () => {
    const memberCard1 = createModernLockupCard({ badgeClass: 'ytBadgeShapeMembership' });
    const memberCard2 = createModernWizBadgeCard();
    const publicCard1 = createModernLockupCard({ hasBadge: false, title: 'Public 1' });
    const publicCard2 = createPublicVideoCard({ title: 'Public 2' });

    document.body.append(memberCard1, publicCard1, memberCard2, publicCard2);

    const count = clearfeed.scanPage();
    expect(count).toBe(2);
    expect(memberCard1.classList.contains('clearfeed-hidden')).toBe(true);
    expect(memberCard2.classList.contains('clearfeed-hidden')).toBe(true);
    expect(publicCard1.classList.contains('clearfeed-hidden')).toBe(false);
    expect(publicCard2.classList.contains('clearfeed-hidden')).toBe(false);
  });
});
