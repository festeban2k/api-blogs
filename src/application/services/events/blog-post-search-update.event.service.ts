import { DomainEventClass, DomainEventSubscriber } from '@doorman-soft/lb-domain';

import { BlogPostStatusTypes } from '@domain/aggregate/valueObjects/status.vo';
import { BlogPostUpdatedDomainEvent } from '@domain/events/blogPostUpdated.event';
import { BlogPostSearchRepository } from '@domain/repositories/blog-post-search.repository';
import { BlogPostDomainService } from '@domain/services/blog-post.domain.service';

export class BlogPostSearchUpdateEventServiceOnBlogPostUpdated implements DomainEventSubscriber<BlogPostUpdatedDomainEvent> {
  constructor(
    private readonly blogPostSearchRepository: BlogPostSearchRepository,
    private readonly blogPostDomainService: BlogPostDomainService
  ) {}

  subscribedTo(): DomainEventClass[] {
    return [BlogPostUpdatedDomainEvent];
  }

  async on({ aggregateId }: BlogPostUpdatedDomainEvent) {
    const blogPost = await this.blogPostDomainService.getById(aggregateId);

    if (blogPost.status !== BlogPostStatusTypes.PUBLISHED) {
      await this.blogPostSearchRepository.delete(aggregateId).catch(() => undefined);
      return;
    }

    return this.blogPostSearchRepository.update({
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

      ...blogPost.updateEntryAudit,
    });
  }
}
