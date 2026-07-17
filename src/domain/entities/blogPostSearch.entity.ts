import { AuditEntry } from '@doorman-soft/lb-domain';

import { BlogPostContentProps } from '@domain/aggregate/valueObjects/content.vo';
import { BlogPostCoverImageProps } from '@domain/aggregate/valueObjects/coverImage.vo';
import { BlogPostSeoProps } from '@domain/aggregate/valueObjects/seo.vo';
import { BlogPostStatusTypes } from '@domain/aggregate/valueObjects/status.vo';

export interface BlogPostSearch extends AuditEntry {
  id: string;
  author: string;
  category: string;
  content: BlogPostContentProps;
  coverImage: BlogPostCoverImageProps;
  publishedAt?: string;
  readTimeMinutes: number;
  seo: BlogPostSeoProps;
  slug: string;
  status: BlogPostStatusTypes;
  title: string;

  createdAtTimestamp: number;
  updatedAtTimestamp?: number;
  deletedAtTimestamp?: number;
}

export interface BlogPostSearchCreateInput extends Omit<BlogPostSearch, 'createdAtTimestamp'> {}

export interface BlogPostSearchUpdateInput extends Partial<
  Omit<BlogPostSearch, 'id' | 'updatedAtTimestamp'>
> {
  id: string;
}
