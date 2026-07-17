import { StringValueObject } from '@doorman-soft/lb-domain';

export class BlogPostCategory extends StringValueObject {
  private constructor(value: string) {
    super(value);
  }

  static create(value: string): BlogPostCategory {
    return new BlogPostCategory(value);
  }

  update(value: string): BlogPostCategory {
    if (this.value === value) {
      return this;
    }

    const updated = BlogPostCategory.create(value);
    updated.isModified = true;

    return updated;
  }
}
