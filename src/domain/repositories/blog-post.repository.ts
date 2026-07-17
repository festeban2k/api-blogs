import { Criteria, PaginationResponse } from '@doorman-soft/lb-domain';

import { BlogPost } from '@domain/aggregate/blog-post.aggregate';

export interface FilterResponse extends PaginationResponse {
  blogPosts: BlogPost[];
}

export interface BlogPostRepository {
  getById(id: string): Promise<BlogPost | null>;
  matching(criteria: Criteria): Promise<FilterResponse>;
  create(input: BlogPost): Promise<void>;
  update(input: BlogPost): Promise<void>;
  delete(id: string, deletedBy?: string): Promise<void>;
}
