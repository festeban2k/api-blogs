import { ValueObject } from '@doorman-soft/lb-domain';

export interface BlogPostContentProps {
  excerpt: string;
  contentMarkdown: string;
}

export class BlogPostContent extends ValueObject<BlogPostContentProps> {
  private constructor(value: BlogPostContentProps) {
    super(value);
  }

  static create(value: BlogPostContentProps): BlogPostContent {
    return new BlogPostContent(value);
  }

  update(value: BlogPostContentProps): BlogPostContent {
    const updated = BlogPostContent.create(value);
    updated.isModified = true;

    return updated;
  }
}
