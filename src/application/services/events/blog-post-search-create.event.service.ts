import { DomainEventClass, DomainEventSubscriber } from '@doorman-soft/lb-domain';

import { BlogPostStatusTypes } from '@domain/aggregate/valueObjects/status.vo';
import { BlogPostCreatedDomainEvent } from '@domain/events/blogPostCreated.event';
import { BlogPostSearchRepository } from '@domain/repositories/blog-post-search.repository';
import { BlogPostDomainService } from '@domain/services/blog-post.domain.service';

export class BlogPostSearchCreateEventServiceOnBlogPostCreated implements DomainEventSubscriber<BlogPostCreatedDomainEvent> {
  constructor(
    private readonly blogPostSearchRepository: BlogPostSearchRepository,
    private readonly blogPostDomainService: BlogPostDomainService
  ) {}

  subscribedTo(): DomainEventClass[] {
    return [BlogPostCreatedDomainEvent];
  }

  async on({ aggregateId }: BlogPostCreatedDomainEvent) {
    const blogPost = await this.blogPostDomainService.getById(aggregateId);

    if (blogPost.status !== BlogPostStatusTypes.PUBLISHED) return;

    return this.blogPostSearchRepository.create({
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
    });
  }
}
