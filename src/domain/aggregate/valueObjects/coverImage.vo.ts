import { ValueObject } from '@doorman-soft/lb-domain';

export interface BlogPostCoverImageProps {
  key: string;
  url: string;
  alt: string;
}

export class BlogPostCoverImage extends ValueObject<BlogPostCoverImageProps> {
  private constructor(value: BlogPostCoverImageProps) {
    super(value);
  }

  static create(value: BlogPostCoverImageProps): BlogPostCoverImage {
    return new BlogPostCoverImage(value);
  }

  update(value: BlogPostCoverImageProps): BlogPostCoverImage {
    const updated = BlogPostCoverImage.create(value);
    updated.isModified = true;

    return updated;
  }
}
