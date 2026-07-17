import { DomainEvent, UniqueId } from '@doorman-soft/lb-domain';

import { BlogPostCreateProps } from '@domain/aggregate/blog-post.aggregate';

export type BlogPostCreatedEventData = BlogPostCreateProps;

interface BlogPostCreatedEventInput {
  aggregateId: UniqueId;
  eventId?: UniqueId;
  occurredOn?: string;
  data: BlogPostCreatedEventData;
}

export class BlogPostCreatedDomainEvent extends DomainEvent {
  static readonly ENTITY = 'blogPost';
  static readonly EVENT_NAME = `custom.${BlogPostCreatedDomainEvent.ENTITY}.created`;

  readonly data: BlogPostCreatedEventData;

  private constructor({ aggregateId, eventId, occurredOn, data }: BlogPostCreatedEventInput) {
    super({
      eventName: BlogPostCreatedDomainEvent.EVENT_NAME,
      entity: BlogPostCreatedDomainEvent.ENTITY,
      aggregateId,
      eventId,
      occurredOn,
    });

    this.data = data;
  }

  static create({ aggregateId, eventId, occurredOn, data }: BlogPostCreatedEventInput) {
    return new BlogPostCreatedDomainEvent({ aggregateId, eventId, occurredOn, data });
  }
}
