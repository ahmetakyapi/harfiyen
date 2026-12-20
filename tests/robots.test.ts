import { describe, expect, it } from 'vitest';
import robots from '@/app/robots';

// Her force-dynamic sayfa ziyareti Neon compute'unu uyandırır. Sonsuza yakın
// URL üreten yolların (sıralamada gün zinciri, arşiv sayfaları, profiller)
// taranmaması işlem hakkını korur — bkz. lib/guestCache.ts.
describe('robots', () => {
  it('oyun, API, profil ve sorgu dizeli sayfaları taramaya kapatır', () => {
    const rules = robots().rules;
    const rule = Array.isArray(rules) ? rules[0] : rules;
    expect(rule.disallow).toEqual(expect.arrayContaining(['/play/', '/api/', '/profile/', '/*?']));
    expect(rule.allow).toBe('/');
  });
});
