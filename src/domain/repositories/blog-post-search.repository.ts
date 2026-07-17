import { PaginationSearchResponse, QueryPage } from '@doorman-soft/lb-domain';

import { BlogPost } from '@domain/aggregate/blog-post.aggregate';
import { BlogPostStatusTypes } from '@domain/aggregate/valueObjects/status.vo';
import {
  BlogPostSearchCreateInput,
  BlogPostSearchUpdateInput,
} from '@domain/entities/blogPostSearch.entity';

export interface BlogPostSearchMatchingFilters {
  q?: string;
  category?: string;
  status?: BlogPostStatusTypes;
  deleted?: boolean;
}

export interface BlogPostSearchMatchingInput extends QueryPage {
  filters: BlogPostSearchMatchingFilters;
  orders: string[];
}

export interface FilterSearchResponse extends PaginationSearchResponse {
  blogPosts: BlogPost[];
  filters?: {
    categories: string[];
  };
}

export interface BlogPostSearchRepository {
  setupIndexes(): Promise<void>;
  matching(input: BlogPostSearchMatchingInput): Promise<FilterSearchResponse>;
  create(input: BlogPostSearchCreateInput): Promise<void>;
  update(input: BlogPostSearchUpdateInput): Promise<void>;
  delete(id: string): Promise<void>;
}
