import { AggregateRoot, AuditEntry, UniqueEntityId, UniqueId } from '@doorman-soft/lb-domain';

import { BlogPostCreatedDomainEvent } from '@domain/events/blogPostCreated.event';

import { BlogPostAuthor } from '@domain/aggregate/valueObjects/author.vo';
import { BlogPostCategory } from '@domain/aggregate/valueObjects/category.vo';
import { BlogPostContent, BlogPostContentProps } from '@domain/aggregate/valueObjects/content.vo';
import {
  BlogPostCoverImage,
  BlogPostCoverImageProps,
} from '@domain/aggregate/valueObjects/coverImage.vo';
import { BlogPostPublishedAt } from '@domain/aggregate/valueObjects/publishedAt.vo';
import { BlogPostReadTime } from '@domain/aggregate/valueObjects/readTime.vo';
import { BlogPostSeo, BlogPostSeoProps } from '@domain/aggregate/valueObjects/seo.vo';
import { BlogPostSlug } from '@domain/aggregate/valueObjects/slug.vo';
import { BlogPostStatus, BlogPostStatusTypes } from '@domain/aggregate/valueObjects/status.vo';
import { BlogPostTitle } from '@domain/aggregate/valueObjects/title.vo';

interface BlogPostProps extends AuditEntry {
  author: BlogPostAuthor;
  category: BlogPostCategory;
  content: BlogPostContent;
  coverImage: BlogPostCoverImage;
  publishedAt?: BlogPostPublishedAt;
  readTimeMinutes: BlogPostReadTime;
  seo: BlogPostSeo;
  slug: BlogPostSlug;
  status: BlogPostStatus;
  title: BlogPostTitle;
}

export interface BlogPostCreateProps extends AuditEntry {
  author?: string;
  category: string;
  content: BlogPostContentProps;
  coverImage?: BlogPostCoverImageProps;
  publishedAt?: string;
  readTimeMinutes: number;
  seo?: BlogPostSeoProps;
  slug: string;
  status?: BlogPostStatusTypes;
  title: string;
}

export interface BlogPostUpdateOperations {
  author(value: string): void;
  category(value: string): void;
  content(value: BlogPostContentProps): void;
  coverImage(value: BlogPostCoverImageProps): void;
  publishedAt(value: string): void;
  readTimeMinutes(value: number): void;
  seo(value: BlogPostSeoProps): void;
  slug(value: string): void;
  status(value: BlogPostStatusTypes): void;
  title(value: string): void;
}

const DEFAULT_AUTHOR = 'Doorman';
const DEFAULT_COVER_IMAGE: BlogPostCoverImageProps = { key: '', url: '', alt: '' };

export class BlogPost extends AggregateRoot<BlogPostProps> {
  private constructor(props: BlogPostProps, id?: UniqueEntityId) {
    super(props, id);
  }

  get author() {
    return this.props.author.value;
  }
  get category() {
    return this.props.category.value;
  }
  get content() {
    return this.props.content.value;
  }
  get coverImage() {
    return this.props.coverImage.value;
  }
  get publishedAt() {
    return this.props.publishedAt?.value;
  }
  get readTimeMinutes() {
    return this.props.readTimeMinutes.value;
  }
  get seo() {
    return this.props.seo.value;
  }
  get slug() {
    return this.props.slug.value;
  }
  get status() {
    return this.props.status.value;
  }
  get title() {
    return this.props.title.value;
  }

  static create(props: BlogPostCreateProps, id?: UniqueId): BlogPost {
    const entity = new BlogPost(this.buildProps(props), new UniqueEntityId(id));

    entity.record(
      BlogPostCreatedDomainEvent.create({
        aggregateId: entity.id,
        data: props,
      })
    );

    return entity;
  }

  static fromPersistence(id: UniqueId, props: BlogPostCreateProps): BlogPost {
    return new BlogPost(this.buildProps(props), new UniqueEntityId(id));
  }

  private static buildProps(props: BlogPostCreateProps): BlogPostProps {
    return {
      author: BlogPostAuthor.create(props.author ?? DEFAULT_AUTHOR),
      category: BlogPostCategory.create(props.category),
      content: BlogPostContent.create(props.content),
      coverImage: BlogPostCoverImage.create(props.coverImage ?? DEFAULT_COVER_IMAGE),
      publishedAt: props.publishedAt ? BlogPostPublishedAt.create(props.publishedAt) : undefined,
      readTimeMinutes: BlogPostReadTime.create(props.readTimeMinutes),
      seo: BlogPostSeo.create(props.seo ?? {}),
      slug: BlogPostSlug.create(props.slug),
      status: BlogPostStatus.create(props.status ?? BlogPostStatusTypes.DRAFT),
      title: BlogPostTitle.create(props.title),

      createdAt: props.createdAt,
      createdBy: props.createdBy,
      updatedAt: props.updatedAt,
      updatedBy: props.updatedBy,
      deletedAt: props.deletedAt,
      deletedBy: props.deletedBy,
      deleted: props.deleted,
    };
  }

  getUpdates(): Partial<BlogPostCreateProps> {
    const updates = {} as Partial<BlogPostCreateProps>;

    for (const [key, prop] of Object.entries(this.props)) {
      if (prop?.isModified === true) {
        updates[key as keyof BlogPostCreateProps] = prop.value;
      }
    }

    return { ...updates, ...this.updateEntryAudit };
  }

  readonly update: BlogPostUpdateOperations = {
    author: (value: string) => {
      this.props.author = this.props.author.update(value);
    },
    category: (value: string) => {
      this.props.category = this.props.category.update(value);
    },
    content: (value: BlogPostContentProps) => {
      const existing = this.props.content?.value;
      const merged: BlogPostContentProps = existing
        ? {
            excerpt: value.excerpt ?? existing.excerpt,
            contentMarkdown: value.contentMarkdown ?? existing.contentMarkdown,
          }
        : value;

      this.props.content = this.props.content.update(merged);
    },
    coverImage: (value: BlogPostCoverImageProps) => {
      const existing = this.props.coverImage?.value;
      const merged: BlogPostCoverImageProps = existing
        ? {
            key: value.key ?? existing.key,
            url: value.url ?? existing.url,
            alt: value.alt ?? existing.alt,
          }
        : value;

      this.props.coverImage = this.props.coverImage.update(merged);
    },
    publishedAt: (value: string) => {
      if (!this.props.publishedAt) {
        this.props.publishedAt = BlogPostPublishedAt.create(value, { isModified: true });
        return;
      }

      this.props.publishedAt = this.props.publishedAt.update(value);
    },
    readTimeMinutes: (value: number) => {
      this.props.readTimeMinutes = this.props.readTimeMinutes.update(value);
    },
    seo: (value: BlogPostSeoProps) => {
      this.props.seo = this.props.seo.update(value);
    },
    slug: (value: string) => {
      this.props.slug = this.props.slug.update(value);
    },
    status: (value: BlogPostStatusTypes) => {
      this.props.status = this.props.status.update(value);
    },
    title: (value: string) => {
      this.props.title = this.props.title.update(value);
    },
  };
}
