import type { BlogPostCreateProps } from '../../src/domain/aggregate/blog-post.aggregate';
import { BlogPostStatusTypes } from '../../src/domain/aggregate/valueObjects/status.vo';

export const baseBlogPostInput: BlogPostCreateProps = {
  author: 'Doorman',
  category: 'seguridad',
  content: {
    excerpt: 'Resumen de prueba para el post.',
    contentMarkdown: '## Sección\n\nContenido de prueba para el post.',
  },
  coverImage: { key: 'services/blog/covers/test.jpg', url: 'https://res.dev.doormanlatam.com/services/blog/covers/test.jpg', alt: 'Portada de prueba' },
  publishedAt: undefined,
  readTimeMinutes: 1,
  seo: {},
  slug: 'post-de-prueba',
  status: BlogPostStatusTypes.DRAFT,
  title: 'Post de prueba',
  createdAt: '2026-01-01 00:00:00',
  createdBy: 'user-id',
  updatedAt: '2026-01-01 00:00:00',
  updatedBy: 'user-id',
  deleted: false,
};

export function noopLogger() {
  return {
    info: () => {},
    warn: () => {},
    error: () => {},
    debug: () => {},
  };
}
