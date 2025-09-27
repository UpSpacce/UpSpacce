import { MetadataRoute } from 'next';
import categories from '../../cms/categories.json';
import { getAllContent } from '../lib/cms';

// Use an environment variable for the base URL, with a fallback for development.
const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.qspace.com';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Static pages
  const staticRoutes = [
    '', // Home page
    '/contact',
    '/privacy',
    '/terms',
    '/help',
    '/search',
    '/dashboard',
  ];

  const staticPages = staticRoutes.map(route => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: 'weekly' as const,
    priority: route === '' ? 1 : 0.8,
  }));

  // Category pages from the CMS
  const categoryPages = categories.map(category => ({
    url: `${baseUrl}/${category.slug}`,
    lastModified: new Date(),
    changeFrequency: 'weekly' as const,
    priority: 0.9,
  }));

  // Content pages from all categories
  const contentPagesArr = await Promise.all(categories.map(async (category) => {
    try {
      // Use content directory path and category slug
      const dir = `content/${category.slug}`;
      const categoryContent = await getAllContent(dir, category.slug);
      return categoryContent.map((post: any) => {
        const fm = post.frontMatter || {};
        return {
          url: `${baseUrl}/${category.slug}/${post.slug}`,
          lastModified: fm.date ? new Date(fm.date) : new Date(),
          changeFrequency: 'monthly' as const,
          priority: 0.7,
        };
      });
    } catch (error) {
      console.error(`Error fetching content for category: ${category.slug}`, error);
      return [];
    }
  }));
  const contentPages = contentPagesArr.flat();

  return [...staticPages, ...categoryPages, ...contentPages];
}
