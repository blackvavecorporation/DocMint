import type { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  const base = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
  return {
    rules: { userAgent: '*', allow: '/', disallow: ['/api/', '/admin/', '/dashboard', '/documents', '/share/', '/reset-password', '/verify-email', '/company', '/settings', '/subscription'] },
    sitemap: new URL('/sitemap.xml', base).href,
  };
}
