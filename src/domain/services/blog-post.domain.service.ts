import {
  AppError,
  Criteria,
  ErrorTypes,
  Filters,
  Operator,
  Order,
  Query,
  QueryInput,
  UniqueId,
  UpdateResult,
} from '@doorman-soft/lb-domain';
import { EventBus } from '@doorman-soft/lb-event-bus';

import { BlogPost } from '@domain/aggregate/blog-post.aggregate';
import { Config } from '@domain/config';
import { BlogPostDeletedDomainEvent } from '@domain/events/blogPostDeleted.event';
import { BlogPostUpdatedDomainEvent } from '@domain/events/blogPostUpdated.event';
import { BlogPostRepository } from '@domain/repositories/blog-post.repository';

export interface BlogPostOperationOptions {
  publishEvents?: boolean; // default: true
}

export class BlogPostDomainService {
  constructor(
    private readonly config: Config,
    private readonly blogPostRepository: BlogPostRepository,
    private readonly eventBus: EventBus
  ) {}

  async getById(id: UniqueId): Promise<BlogPost> {
    const blogPost = await this.blogPostRepository.getById(id);
    if (!blogPost || blogPost.deleteEntryAudit.deleted) {
      throw new AppError(ErrorTypes.NOT_FOUND, 'Blog post not found', 'ERR_NOT_FOUND');
    }

    return blogPost;
  }

  async getBySlug(slug: string): Promise<BlogPost> {
    const {
      blogPosts: [blogPost],
    } = await this.matching({
      filters: [
        new Map([
          ['field', 'slug'],
          ['operator', Operator.EQUAL],
          ['value', slug],
        ]),
      ],
    });
    if (!blogPost || blogPost.deleteEntryAudit.deleted) {
      throw new AppError(ErrorTypes.NOT_FOUND, 'Blog post not found', 'ERR_NOT_FOUND');
    }

    return blogPost;
  }

  async validateUniqueSlug(slug: string) {
    const {
      blogPosts: [blogPost],
    } = await this.matching({
      filters: [
        new Map([
          ['field', 'slug'],
          ['operator', Operator.EQUAL],
          ['value', slug],
        ]),
      ],
    });
    if (blogPost) {
      throw new AppError(
        ErrorTypes.BAD_REQUEST,
        'Slug already registered',
        'ERR_ALREADY_REGISTERED'
      );
    }
  }

  matching(input: QueryInput) {
    const query = new Query({
        filters: input.filters,
        orderBy: input.orderBy,
        orderType: input.orderType,
        page: input.page,
        take: input.take,
        nextToken: input.nextToken,
        isTotal: input.isTotal,
        includeDeleted: input.includeDeleted,
      }),
      criteria = new Criteria({
        filters: Filters.fromValues(query.filters),
        order: Order.fromValues(query.orderBy, query.orderType),
        page: query.page,
        take: query.take,
        nextToken: query.nextToken,
        isTotal: query.isTotal,
        includeDeleted: query.includeDeleted,
      });

    return this.blogPostRepository.matching(criteria);
  }

  async create(blogPost: BlogPost, options: BlogPostOperationOptions = {}): Promise<void> {
    await this.blogPostRepository.create(blogPost);

    if (options.publishEvents ?? true) {
      await this.eventBus.publishBatch({
        eventBusName: this.config.BLOG_EVENT_BUS_NAME,
        events: blogPost.pullDomainEvents(),
      });
    }
  }

  async update(blogPost: BlogPost, options: BlogPostOperationOptions = {}): Promise<UpdateResult> {
    if (!blogPost.hasUpdates()) {
      return UpdateResult.unchanged();
    }

    const updates = blogPost.getUpdates();

    blogPost.record(
      BlogPostUpdatedDomainEvent.create({
        aggregateId: blogPost.id,
        data: updates,
      })
    );

    await this.blogPostRepository.update(blogPost);

    if (options.publishEvents ?? true) {
      await this.eventBus.publishBatch({
        eventBusName: this.config.BLOG_EVENT_BUS_NAME,
        events: blogPost.pullDomainEvents(),
      });
    }

    return UpdateResult.changed();
  }

  async delete(id: UniqueId, deletedBy?: string): Promise<void> {
    const blogPost = await this.getById(id);
    const deletedAt = new Date().toISOString();

    await this.blogPostRepository.delete(id, deletedBy);

    await this.eventBus.publishBatch({
      eventBusName: this.config.BLOG_EVENT_BUS_NAME,
      events: [
        BlogPostDeletedDomainEvent.create({
          aggregateId: blogPost.id,
          data: { deletedAt, deletedBy },
        }),
      ],
    });
  }
}
