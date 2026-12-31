import type { MetadataRoute } from 'next';

export default function sitemap(): MetadataRoute.Sitemap {
  const origin = 'https://www.aliguliyev.com';
  return ['/', '/projects', '/projects/rescuecodec', '/labs/retail', '/labs/sumformer', '/labs/lyrics', '/certificates', '/honors-awards', '/contact', '/cv'].map(
    (path) => ({ url: origin + path }),
  );
}
