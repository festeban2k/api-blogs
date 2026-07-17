import { ValueObject } from '@doorman-soft/lb-domain';

export class BlogPostReadTime extends ValueObject<number> {
  private constructor(value: number) {
    super(value);
  }

  static create(value: number): BlogPostReadTime {
    return new BlogPostReadTime(value);
  }

  update(value: number): BlogPostReadTime {
    if (this.value === value) {
      return this;
    }

    const updated = BlogPostReadTime.create(value);
    updated.isModified = true;

    return updated;
  }
}
