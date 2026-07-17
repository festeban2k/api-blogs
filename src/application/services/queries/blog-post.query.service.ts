import { QueryPage, UniqueId } from '@doorman-soft/lb-domain';

import { BlogPostStatusTypes } from '@domain/aggregate/valueObjects/status.vo';
import {
  BlogPostSearchMatchingInput,
  BlogPostSearchRepository,
} from '@domain/repositories/blog-post-search.repository';
import { BlogPostDomainService } from '@domain/services/blog-post.domain.service';

export interface BlogPostSearchQueryInput extends QueryPage {
  q?: string;
  category?: string;
}

export class BlogPostQueriesService {
  constructor(
    private readonly blogPostSearchRepository: BlogPostSearchRepository,
    private readonly blogPostDomainService: BlogPostDomainService
  ) {}

  getById(id: UniqueId) {
    return this.blogPostDomainService.getById(id);
  }

  getBySlug(slug: string) {
    return this.blogPostDomainService.getBySlug(slug);
  }

  /** Listado para el panel de admin — incluye drafts, sin pasar por OpenSearch. */
  listAll(input: QueryPage) {
    return this.blogPostDomainService.matching({
      filters: [],
      page: input.page,
      take: input.take,
      nextToken: input.nextToken,
      orderBy: 'createdAt',
      orderType: 'DESC',
      includeDeleted: false,
    });
  }

  /** Listado público / búsqueda full-text — solo posts publicados, vía OpenSearch. */
  search(input: BlogPostSearchQueryInput) {
    const query: BlogPostSearchMatchingInput = {
      filters: {
        q: input.q,
        category: input.category,
        status: BlogPostStatusTypes.PUBLISHED,
        deleted: false,
      },
      orders: ['publishedAt'],
      page: input.page,
      take: input.take,
      nextToken: input.nextToken,
    };

    return this.blogPostSearchRepository.matching(query);
  }
}
