import { StringValueObject } from '@doorman-soft/lb-domain';

// eslint-disable-next-line security/detect-unsafe-regex
export const REGEX_SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export class BlogPostSlug extends StringValueObject {
  private constructor(value: string) {
    super(value);
  }

  static create(value: string): BlogPostSlug {
    return new BlogPostSlug(value);
  }

  update(value: string): BlogPostSlug {
    if (this.value === value) {
      return this;
    }

    const updated = BlogPostSlug.create(value);
    updated.isModified = true;

    return updated;
  }
}
