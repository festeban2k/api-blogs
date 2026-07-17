import { DomainEventClass, DomainEventSubscriber } from '@doorman-soft/lb-domain';

import { BlogPostDeletedDomainEvent } from '@domain/events/blogPostDeleted.event';
import { BlogPostSearchRepository } from '@domain/repositories/blog-post-search.repository';

export class BlogPostSearchDeleteEventServiceOnBlogPostDeleted implements DomainEventSubscriber<BlogPostDeletedDomainEvent> {
  constructor(private readonly blogPostSearchRepository: BlogPostSearchRepository) {}

  subscribedTo(): DomainEventClass[] {
    return [BlogPostDeletedDomainEvent];
  }

  on({ aggregateId }: BlogPostDeletedDomainEvent) {
    return this.blogPostSearchRepository.delete(aggregateId);
  }
}
