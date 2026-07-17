import { ValueObject } from '@doorman-soft/lb-domain';

export interface BlogPostSeoProps {
  metaTitle?: string;
  metaDescription?: string;
}

export class BlogPostSeo extends ValueObject<BlogPostSeoProps> {
  private constructor(value: BlogPostSeoProps) {
    super(value);
  }

  static create(value: BlogPostSeoProps): BlogPostSeo {
    return new BlogPostSeo(value);
  }

  update(value: BlogPostSeoProps): BlogPostSeo {
    const existing = this.value;
    const merged: BlogPostSeoProps = {
      metaTitle: value.metaTitle ?? existing.metaTitle,
      metaDescription: value.metaDescription ?? existing.metaDescription,
    };

    const updated = BlogPostSeo.create(merged);
    updated.isModified = true;

    return updated;
  }
}
