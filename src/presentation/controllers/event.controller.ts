import { ScheduledEvent } from 'aws-lambda';

import { BlogPostSearchCreateEventServiceOnBlogPostCreated } from '@application/services/events/blog-post-search-create.event.service';
import { BlogPostSearchDeleteEventServiceOnBlogPostDeleted } from '@application/services/events/blog-post-search-delete.event.service';
import { BlogPostSearchUpdateEventServiceOnBlogPostUpdated } from '@application/services/events/blog-post-search-update.event.service';
import { BlogPostCreatedDomainEvent } from '@domain/events/blogPostCreated.event';
import { BlogPostDeletedDomainEvent } from '@domain/events/blogPostDeleted.event';
import { BlogPostUpdatedDomainEvent } from '@domain/events/blogPostUpdated.event';

export default class EventController {
  constructor(
    private readonly blogPostSearchCreateEventServiceOnBlogPostCreated: BlogPostSearchCreateEventServiceOnBlogPostCreated,
    private readonly blogPostSearchUpdateEventServiceOnBlogPostUpdated: BlogPostSearchUpdateEventServiceOnBlogPostUpdated,
    private readonly blogPostSearchDeleteEventServiceOnBlogPostDeleted: BlogPostSearchDeleteEventServiceOnBlogPostDeleted
  ) {}

  createSearch(event: ScheduledEvent<BlogPostCreatedDomainEvent>) {
    return this.blogPostSearchCreateEventServiceOnBlogPostCreated.on(event.detail);
  }

  updateSearch(event: ScheduledEvent<BlogPostUpdatedDomainEvent>) {
    return this.blogPostSearchUpdateEventServiceOnBlogPostUpdated.on(event.detail);
  }

  deleteSearch(event: ScheduledEvent<BlogPostDeletedDomainEvent>) {
    return this.blogPostSearchDeleteEventServiceOnBlogPostDeleted.on(event.detail);
  }
}
