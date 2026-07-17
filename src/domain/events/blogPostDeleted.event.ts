import { DomainEvent, UniqueId } from '@doorman-soft/lb-domain';

export interface BlogPostDeletedEventData {
  deletedAt: string;
  deletedBy?: string;
}

interface BlogPostDeletedEventInput {
  aggregateId: UniqueId;
  eventId?: UniqueId;
  occurredOn?: string;
  data: BlogPostDeletedEventData;
}

export class BlogPostDeletedDomainEvent extends DomainEvent {
  static readonly ENTITY = 'blogPost';
  static readonly EVENT_NAME = `custom.${BlogPostDeletedDomainEvent.ENTITY}.deleted`;

  readonly data: BlogPostDeletedEventData;

  private constructor({ aggregateId, eventId, occurredOn, data }: BlogPostDeletedEventInput) {
    super({
      eventName: BlogPostDeletedDomainEvent.EVENT_NAME,
      entity: BlogPostDeletedDomainEvent.ENTITY,
      aggregateId,
      eventId,
      occurredOn,
    });

    this.data = data;
  }

  static create({ aggregateId, eventId, occurredOn, data }: BlogPostDeletedEventInput) {
    return new BlogPostDeletedDomainEvent({ aggregateId, eventId, occurredOn, data });
  }
}
