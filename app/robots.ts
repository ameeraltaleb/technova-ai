import type { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  const baseUrl = 'https://www.technova-ai.online';

  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/api/', '/admin/', '/admin'],
      },
      {
        userAgent: [
          'Mediapartners-Google',
          'AdsBot-Google',
          'AdsBot-Google-Mobile',
          'Googlebot',
          'Googlebot-Image',
          'Googlebot-News',
          'Google-Extended',
          'Bingbot',
          'Applebot',
        ],
        allow: '/',
        disallow: ['/api/', '/admin/', '/admin'],
      },
      {
        userAgent: [
          'GPTBot',
          'PerplexityBot',
          'ClaudeBot',
          'anthropic-ai',
          'Bytespider',
        ],
        allow: '/',
        disallow: ['/api/', '/admin/', '/admin'],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
    host: baseUrl,
  };
}
