import { AppError, EnumValueObject, ErrorTypes } from '@doorman-soft/lb-domain';

export enum BlogPostStatusTypes {
  DRAFT = 'DRAFT',
  PUBLISHED = 'PUBLISHED',
}

export class BlogPostStatus extends EnumValueObject<BlogPostStatusTypes> {
  private constructor(value: BlogPostStatusTypes) {
    super(value, Object.values(BlogPostStatusTypes));
  }

  static create(value: BlogPostStatusTypes): BlogPostStatus {
    return new BlogPostStatus(value);
  }

  update(value: BlogPostStatusTypes): BlogPostStatus {
    if (this.value === value) {
      return this;
    }

    const updated = BlogPostStatus.create(value);
    updated.isModified = true;

    return updated;
  }

  protected throwErrorForInvalidValue(value: BlogPostStatusTypes): void {
    throw new AppError(
      ErrorTypes.BAD_REQUEST,
      `The status type ${value} is invalid`,
      'ERR_INVALID_BLOG_POST_STATUS'
    );
  }
}
