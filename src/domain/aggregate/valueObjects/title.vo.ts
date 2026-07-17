import { StringValueObject } from '@doorman-soft/lb-domain';

export class BlogPostTitle extends StringValueObject {
  private constructor(value: string) {
    super(value);
  }

  static create(value: string): BlogPostTitle {
    return new BlogPostTitle(value);
  }

  update(value: string): BlogPostTitle {
    if (this.value === value) {
      return this;
    }

    const updated = BlogPostTitle.create(value);
    updated.isModified = true;

    return updated;
  }
}
