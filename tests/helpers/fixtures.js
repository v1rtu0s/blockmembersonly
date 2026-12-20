/**
 * YouTube DOM Fixture Generators
 * Mirrors real YouTube DOM structures across 2024-2026 and legacy Polymer versions.
 */

/**
 * Creates a modern 2025/2026 YouTube lockup view model video card.
 */
export function createModernLockupCard({
  title = 'Members-only Stream',
  channelHandle = '@CreatorStudio',
  channelName = 'Creator Studio',
  badgeClass = 'yt-badge-shape--membership ytBadgeShapeMembership',
  badgeText = 'Members only',
  badgeAria,
  hasBadge = true,
  href = '/watch?v=modern123',
} = {}) {
  const card = document.createElement('yt-lockup-view-model');
  card.className = 'yt-lockup-view-model--wrapper yt-lockup-view-model';

  const resolvedAria = badgeAria ?? badgeText;

  let badgeHtml = '';
  if (hasBadge) {
    badgeHtml = `
      <yt-thumbnail-overlay-badge-view-model>
        <yt-badge-shape class="yt-badge-shape ${badgeClass}" aria-label="${resolvedAria}" title="${resolvedAria}">
          <div class="yt-badge-shape__badge-icon"></div>
          <div class="yt-badge-shape__badge-text">${badgeText}</div>
        </yt-badge-shape>
      </yt-thumbnail-overlay-badge-view-model>
    `;
  }

  card.innerHTML = `
    <div class="yt-lockup-view-model__content-image">
      <a href="${href}">
        <img src="https://i.ytimg.com/vi/placeholder/hqdefault.jpg" />
        ${badgeHtml}
      </a>
    </div>
    <div class="yt-lockup-view-model__metadata">
      <h3 class="yt-lockup-metadata-view-model__title">
        <a id="video-title-link" href="${href}" title="${title}">${title}</a>
      </h3>
      <div class="yt-content-metadata-view-model__metadata-text">
        <a href="/${channelHandle.startsWith('@') ? channelHandle : '@' + channelHandle}">${channelName}</a>
      </div>
    </div>
  `;

  return card;
}

/**
 * Creates a modern Wiz Badge Shape card (badge-shape-wiz / badge-shape-wiz--membership).
 */
export function createModernWizBadgeCard({
  title = 'Exclusive Behind The Scenes',
  channelHandle = '@WizChannel',
  channelName = 'Wiz Channel',
  badgeClass = 'badge-shape-wiz badge-shape-wiz--membership',
  badgeText = 'Members only',
  hasBadge = true,
  href = '/watch?v=wiz456',
} = {}) {
  const card = document.createElement('ytd-rich-item-renderer');
  card.className = 'style-scope ytd-rich-grid-row';

  let badgeHtml = '';
  if (hasBadge) {
    badgeHtml = `
      <badge-shape class="${badgeClass}" aria-label="${badgeText}">
        <span class="badge-shape-wiz__text">${badgeText}</span>
      </badge-shape>
    `;
  }

  card.innerHTML = `
    <div id="content" class="style-scope ytd-rich-item-renderer">
      <div id="thumbnail">
        <a id="thumbnail" href="${href}">
          <div id="overlays">${badgeHtml}</div>
        </a>
      </div>
      <div id="details">
        <div id="meta">
          <h3>
            <a id="video-title" href="${href}" title="${title}">${title}</a>
          </h3>
          <ytd-channel-name id="channel-name">
            <a href="/${channelHandle.startsWith('@') ? channelHandle : '@' + channelHandle}">${channelName}</a>
          </ytd-channel-name>
        </div>
      </div>
    </div>
  `;

  return card;
}

/**
 * Creates a legacy Polymer desktop grid/item renderer card (ytd-rich-item-renderer).
 */
export function createLegacyPolymerCard({
  containerTag = 'ytd-rich-item-renderer',
  title = 'Supporters Early Access Video',
  channelHandle = '@PolymerDev',
  channelName = 'Polymer Dev',
  badgeStyle = 'badge-style-type-members-only',
  badgeText = 'Members only',
  hasBadge = true,
  href = '/watch?v=poly789',
} = {}) {
  const card = document.createElement(containerTag);

  let badgeHtml = '';
  if (hasBadge) {
    badgeHtml = `
      <ytd-badge-supported-renderer class="style-scope ytd-rich-grid-media">
        <div class="badge ${badgeStyle} style-scope ytd-badge-supported-renderer" aria-label="${badgeText}">
          <span class="badge-text style-scope ytd-badge-supported-renderer">${badgeText}</span>
        </div>
      </ytd-badge-supported-renderer>
    `;
  }

  card.innerHTML = `
    <div id="content">
      <div id="dismissible">
        <div id="thumbnail">
          <a id="thumbnail" href="${href}">
            <div id="overlays"></div>
          </a>
        </div>
        <div id="details">
          <div id="meta">
            <h3>
              <a id="video-title" href="${href}" title="${title}">${title}</a>
            </h3>
            ${badgeHtml}
            <ytd-channel-name id="channel-name">
              <a href="/${channelHandle.startsWith('@') ? channelHandle : '@' + channelHandle}">${channelName}</a>
            </ytd-channel-name>
          </div>
        </div>
      </div>
    </div>
  `;

  return card;
}

/**
 * Creates a Polymer sponsors-only badge card with sponsors-only-badge ID or renderer.
 */
export function createSponsorsBadgeCard({
  containerTag = 'ytd-video-renderer',
  title = 'Sponsors Only Episode',
  channelHandle = '@SponsorPro',
  channelName = 'Sponsor Pro',
  badgeText = 'Members only',
  href = '/watch?v=spons123',
} = {}) {
  const card = document.createElement(containerTag);
  card.innerHTML = `
    <div id="dismissible">
      <div id="thumbnail">
        <a href="${href}"></a>
      </div>
      <div class="text-wrapper">
        <h3 id="title-wrapper">
          <a id="video-title" href="${href}">${title}</a>
        </h3>
        <ytd-sponsors-only-badge-renderer id="sponsors-only-badge" aria-label="${badgeText}">
          <yt-icon></yt-icon>
          <span class="badge-text">${badgeText}</span>
        </ytd-sponsors-only-badge-renderer>
        <div id="channel-name">
          <a href="/${channelHandle.startsWith('@') ? channelHandle : '@' + channelHandle}">${channelName}</a>
        </div>
      </div>
    </div>
  `;
  return card;
}

/**
 * Creates a card with leaf-node text match (no explicit membership class).
 */
export function createLeafNodeBadgeCard({
  containerTag = 'ytd-rich-item-renderer',
  title = 'Early Look Video',
  channelHandle = '@LeafCreator',
  channelName = 'Leaf Creator',
  badgeText = 'Members first',
  href = '/watch?v=leaf123',
} = {}) {
  const card = document.createElement(containerTag);
  card.innerHTML = `
    <div id="content">
      <a id="video-title" href="${href}">${title}</a>
      <div class="custom-badge-wrapper">
        <yt-formatted-string class="custom-badge-item" aria-label="${badgeText}">${badgeText}</yt-formatted-string>
      </div>
      <ytd-channel-name>
        <a href="/${channelHandle.startsWith('@') ? channelHandle : '@' + channelHandle}">${channelName}</a>
      </ytd-channel-name>
    </div>
  `;
  return card;
}

/**
 * Creates a regular (non-member) YouTube video card.
 */
export function createPublicVideoCard({
  containerTag = 'ytd-rich-item-renderer',
  title = 'Public Free Video for Everyone',
  channelHandle = '@FreeContent',
  channelName = 'Free Content',
  href = '/watch?v=free123',
} = {}) {
  const card = document.createElement(containerTag);
  card.innerHTML = `
    <div id="content">
      <a id="video-title" href="${href}">${title}</a>
      <ytd-badge-supported-renderer>
        <div class="badge badge-style-type-simple">
          <span>4K</span>
        </div>
      </ytd-badge-supported-renderer>
      <ytd-channel-name>
        <a href="/${channelHandle.startsWith('@') ? channelHandle : '@' + channelHandle}">${channelName}</a>
      </ytd-channel-name>
    </div>
  `;
  return card;
}

/**
 * Creates a video card where title or description contains member words, but is NOT a member badge.
 * (Crucial for false-positive prevention).
 */
export function createTitleMentionCard({
  containerTag = 'ytd-rich-item-renderer',
  title = 'Why members-only content and members only clubs are trending in 2026',
  channelHandle = '@Journalist',
  channelName = 'Tech Journalist',
  description = 'In this video we explore members only platforms and member-exclusive perks.',
  href = '/watch?v=trend123',
} = {}) {
  const card = document.createElement(containerTag);
  card.innerHTML = `
    <div id="content">
      <h3 class="title">
        <a id="video-title" href="${href}" title="${title}">${title}</a>
      </h3>
      <div id="description-text">${description}</div>
      <ytd-channel-name>
        <a href="/${channelHandle.startsWith('@') ? channelHandle : '@' + channelHandle}">${channelName}</a>
      </ytd-channel-name>
    </div>
  `;
  return card;
}

/**
 * Creates a YouTube Shorts card (ytd-reel-item-renderer or ytm-shorts-lockup-view-model).
 */
export function createShortsCard({
  containerTag = 'ytd-reel-item-renderer',
  title = 'Member Exclusive Short Clip',
  channelHandle = '@ShortsKing',
  badgeText = 'Members only',
  isMember = true,
  href = '/shorts/short123',
} = {}) {
  const card = document.createElement(containerTag);
  let badgeHtml = '';
  if (isMember) {
    badgeHtml = `
      <yt-badge-shape class="yt-badge-shape yt-badge-shape--membership ytBadgeShapeMembership">
        <div class="yt-badge-shape__badge-text">${badgeText}</div>
      </yt-badge-shape>
    `;
  }

  card.innerHTML = `
    <div class="reel-item-endpoint">
      <a href="${href}">
        <span id="video-title">${title}</span>
        ${badgeHtml}
      </a>
      <div class="metadata">
        <a href="/${channelHandle.startsWith('@') ? channelHandle : '@' + channelHandle}">${channelHandle}</a>
      </div>
    </div>
  `;
  return card;
}

/**
 * Creates a YouTube Community Post card (ytd-backstage-post-thread-renderer).
 */
export function createCommunityPostCard({
  containerTag = 'ytd-backstage-post-thread-renderer',
  title = 'Members-only Community Update',
  channelHandle = '@CommunityLeader',
  badgeText = 'Members only',
  isMember = true,
} = {}) {
  const card = document.createElement(containerTag);
  let badgeHtml = '';
  if (isMember) {
    badgeHtml = `
      <div class="badge badge-style-type-members-only">
        <span>${badgeText}</span>
      </div>
    `;
  }

  card.innerHTML = `
    <div id="post">
      <div id="header">
        <a id="author-text" href="/${channelHandle.startsWith('@') ? channelHandle : '@' + channelHandle}">${channelHandle}</a>
        ${badgeHtml}
      </div>
      <div id="content-text">${title}</div>
    </div>
  `;
  return card;
}

/**
 * Creates a YouTube shelf container (e.g. Members-only videos shelf).
 */
export function createShelfContainer({
  shelfTag = 'ytd-rich-shelf-renderer',
  title = 'Members-only videos',
  channelHandle = '@ChannelHost',
} = {}) {
  const shelf = document.createElement(shelfTag);
  shelf.innerHTML = `
    <div id="dismissible">
      <h2 id="title">${title}</h2>
      <div id="contents">
        <div class="shelf-header-channel">
          <a href="/${channelHandle.startsWith('@') ? channelHandle : '@' + channelHandle}">Channel</a>
        </div>
      </div>
    </div>
  `;
  return shelf;
}
