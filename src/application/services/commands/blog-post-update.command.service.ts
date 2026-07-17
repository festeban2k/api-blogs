import { AppError, ErrorTypes, UniqueId, getBufferMimeType } from '@doorman-soft/lb-domain';
import { DateHelper } from '@doorman-soft/lb-utils';

import { BlogPost } from '@domain/aggregate/blog-post.aggregate';
import { Config } from '@domain/config';
import { ObjectStorage } from '@domain/ports/objectStorage.port';
import { BlogPostDomainService } from '@domain/services/blog-post.domain.service';

const WORDS_PER_MINUTE = 200;

export interface BlogPostUpdateInput {
  author?: string;
  category?: string;
  contentMarkdown?: string;
  coverImage?: string; // base64
  coverImageAlt?: string;
  excerpt?: string;
  metaDescription?: string;
  metaTitle?: string;
  slug?: string;
  title?: string;
}

export class BlogPostUpdateCommandService {
  private static readonly ALLOWED_IMAGE_TYPES = ['jpeg', 'png', 'webp'] as const;

  constructor(
    private readonly config: Config,
    private readonly blogPostDomainService: BlogPostDomainService,
    private readonly objectStorage: ObjectStorage
  ) {}

  async execute(id: UniqueId, input: BlogPostUpdateInput) {
    const blogPost = await this.blogPostDomainService.getById(id);

    if (input.slug && input.slug !== blogPost.slug) {
      await this.blogPostDomainService.validateUniqueSlug(input.slug);
      blogPost.update.slug(input.slug);
    }

    if (input.title) {
      blogPost.update.title(input.title);
    }

    if (input.category) {
      blogPost.update.category(input.category);
    }

    if (input.author) {
      blogPost.update.author(input.author);
    }

    if (input.excerpt !== undefined || input.contentMarkdown !== undefined) {
      blogPost.update.content({
        excerpt: input.excerpt ?? blogPost.content.excerpt,
        contentMarkdown: input.contentMarkdown ?? blogPost.content.contentMarkdown,
      });

      if (input.contentMarkdown !== undefined) {
        blogPost.update.readTimeMinutes(this.calculateReadTime(input.contentMarkdown));
      }
    }

    if (input.metaTitle !== undefined || input.metaDescription !== undefined) {
      blogPost.update.seo({ metaTitle: input.metaTitle, metaDescription: input.metaDescription });
    }

    if (input.coverImage) {
      await this.updateCoverImage(blogPost, input.coverImage, input.coverImageAlt);
    } else if (input.coverImageAlt !== undefined) {
      blogPost.update.coverImage({ ...blogPost.coverImage, alt: input.coverImageAlt });
    }

    return this.blogPostDomainService.update(blogPost);
  }

  private calculateReadTime(contentMarkdown: string): number {
    const words = contentMarkdown.trim().split(/\s+/).filter(Boolean).length;
    return Math.max(1, Math.ceil(words / WORDS_PER_MINUTE));
  }

  private async updateCoverImage(
    blogPost: BlogPost,
    base64Image: string,
    alt?: string
  ): Promise<void> {
    const { buffer, contentType } = this.validateImage(base64Image);
    const bucketKey = `services/blog/covers/${blogPost.slug}_${DateHelper.now.timestamp()}.${contentType}`;

    await this.objectStorage.saveBuffer(buffer, {
      key: bucketKey,
      contentType: `image/${contentType}`,
    });

    blogPost.update.coverImage({
      key: bucketKey,
      url: `${this.config.CLOUDFRONT_DOMAIN}/${bucketKey}`,
      alt: alt ?? blogPost.coverImage.alt,
    });
  }

  private validateImage(base64Image: string): { buffer: Buffer; contentType: string } {
    const buffer = Buffer.from(base64Image, 'base64');
    const contentType = getBufferMimeType(buffer);

    if (buffer.length > this.config.MAX_FILE_SIZE_BYTES) {
      throw new AppError(ErrorTypes.BAD_REQUEST, 'Invalid image size', 'ERR_INVALID_IMAGE_SIZE');
    }

    if (!BlogPostUpdateCommandService.ALLOWED_IMAGE_TYPES.includes(contentType as any)) {
      throw new AppError(ErrorTypes.BAD_REQUEST, 'Invalid image type', 'ERR_INVALID_IMAGE_TYPE');
    }

    return { buffer, contentType };
  }
}
