import { StringValueObject } from '@doorman-soft/lb-domain';

export class BlogPostPublishedAt extends StringValueObject {
  private constructor(value: string) {
    super(value);
  }

  static create(value: string, options?: { isModified?: boolean }): BlogPostPublishedAt {
    const instance = new BlogPostPublishedAt(value);
    if (options?.isModified) {
      instance.isModified = true;
    }
    return instance;
  }

  update(value: string): BlogPostPublishedAt {
    if (this.value === value) {
      return this;
    }

    const updated = BlogPostPublishedAt.create(value);
    updated.isModified = true;

    return updated;
  }
}
