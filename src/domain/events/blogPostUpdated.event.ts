import { DomainEvent, UniqueId } from '@doorman-soft/lb-domain';

import { BlogPostCreateProps } from '@domain/aggregate/blog-post.aggregate';

export type BlogPostUpdatedEventData = Partial<BlogPostCreateProps>;

interface BlogPostUpdatedEventInput {
  aggregateId: UniqueId;
  eventId?: UniqueId;
  occurredOn?: string;
  data: BlogPostUpdatedEventData;
}

export class BlogPostUpdatedDomainEvent extends DomainEvent {
  static readonly ENTITY = 'blogPost';
  static readonly EVENT_NAME = `custom.${BlogPostUpdatedDomainEvent.ENTITY}.updated`;

  readonly data: BlogPostUpdatedEventData;

  private constructor({ aggregateId, eventId, occurredOn, data }: BlogPostUpdatedEventInput) {
    super({
      eventName: BlogPostUpdatedDomainEvent.EVENT_NAME,
      entity: BlogPostUpdatedDomainEvent.ENTITY,
      aggregateId,
      eventId,
      occurredOn,
    });

    this.data = data;
  }

  static create({ aggregateId, eventId, occurredOn, data }: BlogPostUpdatedEventInput) {
    return new BlogPostUpdatedDomainEvent({ aggregateId, eventId, occurredOn, data });
  }
}
