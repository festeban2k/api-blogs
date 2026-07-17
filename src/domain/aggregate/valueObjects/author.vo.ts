import { StringValueObject } from '@doorman-soft/lb-domain';

export class BlogPostAuthor extends StringValueObject {
  private constructor(value: string) {
    super(value);
  }

  static create(value: string): BlogPostAuthor {
    return new BlogPostAuthor(value);
  }

  update(value: string): BlogPostAuthor {
    if (this.value === value) {
      return this;
    }

    const updated = BlogPostAuthor.create(value);
    updated.isModified = true;

    return updated;
  }
}
