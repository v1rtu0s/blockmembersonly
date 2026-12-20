import { describe, it, expect, beforeEach } from 'vitest';
import { clearfeed } from './helpers/clearfeed.js';
import { createModernLockupCard, createLeafNodeBadgeCard } from './helpers/fixtures.js';

describe('Localized Badge Phrases', () => {
  beforeEach(() => {
    clearfeed.resetConfig();
  });

  const languageSamples = [
    { lang: 'German', phrase: 'Nur für Mitglieder' },
    { lang: 'German (First)', phrase: 'Zuerst für Mitglieder' },
    { lang: 'Spanish', phrase: 'Solo para miembros' },
    { lang: 'Spanish (Exclusive)', phrase: 'Exclusivo para miembros' },
    { lang: 'French', phrase: 'Réservé aux membres' },
    { lang: 'French (Early Access)', phrase: 'Accès anticipé pour les membres' },
    { lang: 'Portuguese', phrase: 'Somente para membros' },
    { lang: 'Portuguese (Early Access)', phrase: 'Acesso antecipado para membros' },
    { lang: 'Italian', phrase: 'Solo per gli abbonati' },
    { lang: 'Dutch', phrase: 'Alleen voor leden' },
    { lang: 'Polish', phrase: 'Tylko dla wspierających' },
    { lang: 'Japanese', phrase: 'メンバー限定' },
    { lang: 'Japanese (Early)', phrase: 'メンバー先行' },
    { lang: 'Korean', phrase: '회원 전용' },
    { lang: 'Chinese (Simplified)', phrase: '会员专享' },
    { lang: 'Chinese (Traditional)', phrase: '會員專屬' },
    { lang: 'Russian', phrase: 'Только для спонсоров' },
    { lang: 'Turkish', phrase: 'Üyelere özel' },
    { lang: 'Indonesian', phrase: 'Khusus pelanggan' },
  ];

  for (const { lang, phrase } of languageSamples) {
    it(`detects and hides badge in ${lang} ("${phrase}")`, () => {
      const card = createModernLockupCard({
        badgeClass: 'yt-badge-shape',
        badgeText: phrase,
        badgeAria: phrase,
      });
      document.body.appendChild(card);

      const count = clearfeed.scanPage();
      expect(count).toBe(1);
      expect(card.classList.contains('clearfeed-hidden')).toBe(true);
    });
  }

  it('normalizes uppercase and multi-space localized badge text', () => {
    const card = createModernLockupCard({
      badgeClass: 'yt-badge-shape',
      badgeText: '  NUR   FÜR   MITGLIEDER  ',
      badgeAria: 'Nur für Mitglieder',
    });
    document.body.appendChild(card);

    const count = clearfeed.scanPage();
    expect(count).toBe(1);
    expect(card.classList.contains('clearfeed-hidden')).toBe(true);
  });

  it('detects localized phrases in leaf nodes without badge classes', () => {
    const card = createLeafNodeBadgeCard({
      badgeText: 'solo para miembros',
    });
    document.body.appendChild(card);

    const count = clearfeed.scanPage();
    expect(count).toBe(1);
    expect(card.classList.contains('clearfeed-hidden')).toBe(true);
  });

  describe('multiLanguage setting toggle', () => {
    it('filters both English and localized badges when multiLanguage is true', () => {
      clearfeed.setConfig({ multiLanguage: true });

      const enCard = createModernLockupCard({ badgeText: 'Members only' });
      const deCard = createModernLockupCard({ badgeText: 'Nur für Mitglieder' });
      const jaCard = createModernLockupCard({ badgeText: 'メンバー限定' });

      document.body.append(enCard, deCard, jaCard);

      const count = clearfeed.scanPage();
      expect(count).toBe(3);
      expect(enCard.classList.contains('clearfeed-hidden')).toBe(true);
      expect(deCard.classList.contains('clearfeed-hidden')).toBe(true);
      expect(jaCard.classList.contains('clearfeed-hidden')).toBe(true);
    });

    it('filters ONLY English badges when multiLanguage is false', () => {
      clearfeed.setConfig({ multiLanguage: false });

      const enCard = createModernLockupCard({
        badgeClass: 'badge-text',
        badgeText: 'Members only',
      });
      const deCard = createModernLockupCard({
        badgeClass: 'badge-text',
        badgeText: 'Nur für Mitglieder',
      });
      const esCard = createModernLockupCard({
        badgeClass: 'badge-text',
        badgeText: 'Solo para miembros',
      });

      document.body.append(enCard, deCard, esCard);

      const count = clearfeed.scanPage();
      expect(count).toBe(1);
      expect(enCard.classList.contains('clearfeed-hidden')).toBe(true);
      expect(deCard.classList.contains('clearfeed-hidden')).toBe(false);
      expect(esCard.classList.contains('clearfeed-hidden')).toBe(false);
    });
  });
});
