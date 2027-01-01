import type { MetadataRoute } from 'next';

export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
  return ['/', '/templates', '/instant', '/pricing', '/contact', '/privacy', '/terms']
    .map(path => ({ url: new URL(path, base).href }));
}
