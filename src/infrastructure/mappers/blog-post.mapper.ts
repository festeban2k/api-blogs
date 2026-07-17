import { UniqueId } from '@doorman-soft/lb-domain';
import { DateHelper } from '@doorman-soft/lb-utils';

import { BlogPost, BlogPostCreateProps } from '@domain/aggregate/blog-post.aggregate';
import { BlogPostContentProps } from '@domain/aggregate/valueObjects/content.vo';
import { BlogPostCoverImageProps } from '@domain/aggregate/valueObjects/coverImage.vo';
import { BlogPostSeoProps } from '@domain/aggregate/valueObjects/seo.vo';
import { BlogPostStatusTypes } from '@domain/aggregate/valueObjects/status.vo';
import {
  BlogPostSearch,
  BlogPostSearchCreateInput,
  BlogPostSearchUpdateInput,
} from '@domain/entities/blogPostSearch.entity';

export type BlogPostCreatePersistence = BlogPostCreateProps & { id: UniqueId };
export type BlogPostUpdatePersistence = Partial<BlogPostCreateProps>;

export type BlogPostCreateSearchPersistence = Omit<BlogPostSearch, 'id'> & { id: UniqueId };
export type BlogPostUpdateSearchPersistence = Partial<Omit<BlogPostSearch, 'id'>>;

export interface BlogPostPresentation {
  id: UniqueId;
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
}

export class BlogPostMapper {
  static toDomain(input: any): BlogPost {
    return BlogPost.fromPersistence(input.id, {
      author: input.author,
      category: input.category,
      content: input.content,
      coverImage: input.coverImage,
      publishedAt: input.publishedAt,
      readTimeMinutes: input.readTimeMinutes,
      seo: input.seo,
      slug: input.slug,
      status: input.status,
      title: input.title,

      createdAt: input.createdAt,
      createdBy: input.createdBy,
      updatedAt: input.updatedAt,
      updatedBy: input.updatedBy,
      deletedAt: input.deletedAt,
      deletedBy: input.deletedBy,
      deleted: input.deleted,
    });
  }

  static toCreatePersistence(blogPost: BlogPost): BlogPostCreatePersistence {
    return {
      id: blogPost.id,
      author: blogPost.author,
      category: blogPost.category,
      content: blogPost.content,
      coverImage: blogPost.coverImage,
      publishedAt: blogPost.publishedAt,
      readTimeMinutes: blogPost.readTimeMinutes,
      seo: blogPost.seo,
      slug: blogPost.slug,
      status: blogPost.status,
      title: blogPost.title,

      ...blogPost.newEntryAudit,
    };
  }

  static toUpdatePersistence(blogPost: BlogPost): BlogPostUpdatePersistence {
    return blogPost.getUpdates();
  }

  static toCreateSearchPersistence(
    input: BlogPostSearchCreateInput
  ): BlogPostCreateSearchPersistence {
    return {
      id: input.id,
      author: input.author,
      category: input.category,
      content: input.content,
      coverImage: input.coverImage,
      publishedAt: input.publishedAt,
      readTimeMinutes: input.readTimeMinutes,
      seo: input.seo,
      slug: input.slug,
      status: input.status,
      title: input.title,

      createdAt: input.createdAt,
      createdAtTimestamp: DateHelper.toTimestamp(input.createdAt),
      createdBy: input.createdBy,
      deleted: false,
    };
  }

  static toUpdateSearchPersistence(
    input: BlogPostSearchUpdateInput
  ): BlogPostUpdateSearchPersistence {
    return {
      author: input.author,
      category: input.category,
      content: input.content,
      coverImage: input.coverImage,
      publishedAt: input.publishedAt,
      readTimeMinutes: input.readTimeMinutes,
      seo: input.seo,
      slug: input.slug,
      status: input.status,
      title: input.title,

      updatedAt: input.updatedAt,
      updatedAtTimestamp: input.updatedAt ? DateHelper.toTimestamp(input.updatedAt) : undefined,
    };
  }

  static toPresentation(blogPost: BlogPost): BlogPostPresentation {
    return {
      id: blogPost.id,
      author: blogPost.author,
      category: blogPost.category,
      content: blogPost.content,
      coverImage: blogPost.coverImage,
      publishedAt: blogPost.publishedAt,
      readTimeMinutes: blogPost.readTimeMinutes,
      seo: blogPost.seo,
      slug: blogPost.slug,
      status: blogPost.status,
      title: blogPost.title,
    };
  }
}
