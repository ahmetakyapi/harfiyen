import type { MetadataRoute } from 'next';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://harfiyen.vercel.app';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      // Oyun ekranı üyeliğe kapalı ve tarih başına ayrı bir URL üretiyor —
      // arama motorunun tarayacağı bir içerik değil.
      // Profiller ve sorgu dizeli sayfalar (sıralamada "önceki gün" zinciri,
      // arşiv sayfaları) sonsuza yakın URL üretiyor; her biri force-dynamic
      // olduğu için tarayıcılar Neon'u gün boyu uyanık tutuyordu.
      disallow: ['/play/', '/api/', '/profile/', '/*?'],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
