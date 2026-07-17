import { AppError, ErrorTypes, UniqueEntityId, getBufferMimeType } from '@doorman-soft/lb-domain';
import { DateHelper } from '@doorman-soft/lb-utils';

import { BlogPost } from '@domain/aggregate/blog-post.aggregate';
import { BlogPostStatusTypes } from '@domain/aggregate/valueObjects/status.vo';
import { Config } from '@domain/config';
import { ObjectStorage } from '@domain/ports/objectStorage.port';
import { BlogPostDomainService } from '@domain/services/blog-post.domain.service';

const WORDS_PER_MINUTE = 200;

export interface BlogPostCreateInput {
  author?: string;
  category: string;
  contentMarkdown: string;
  coverImage?: string; // base64
  coverImageAlt?: string;
  excerpt: string;
  metaDescription?: string;
  metaTitle?: string;
  slug: string;
  status?: BlogPostStatusTypes;
  title: string;
}

interface CoverImageUploadResult {
  key: string;
  url: string;
}

export class BlogPostCreateCommandService {
  private static readonly ALLOWED_IMAGE_TYPES = ['jpeg', 'png', 'webp'] as const;

  constructor(
    private readonly config: Config,
    private readonly blogPostDomainService: BlogPostDomainService,
    private readonly objectStorage: ObjectStorage
  ) {}

  async execute(input: BlogPostCreateInput): Promise<BlogPost> {
    const blogPostId = UniqueEntityId.random();

    await this.blogPostDomainService.validateUniqueSlug(input.slug);

    const coverImage = await this.processCoverImage(input.slug, input.coverImage);
    const status = input.status ?? BlogPostStatusTypes.DRAFT;

    const blogPost = BlogPost.create(
      {
        author: input.author,
        category: input.category,
        content: { excerpt: input.excerpt, contentMarkdown: input.contentMarkdown },
        coverImage: coverImage && {
          key: coverImage.key,
          url: coverImage.url,
          alt: input.coverImageAlt ?? '',
        },
        publishedAt:
          status === BlogPostStatusTypes.PUBLISHED
            ? DateHelper.now.timestamp().toString()
            : undefined,
        readTimeMinutes: this.calculateReadTime(input.contentMarkdown),
        seo: { metaTitle: input.metaTitle, metaDescription: input.metaDescription },
        slug: input.slug,
        status,
        title: input.title,
      },
      blogPostId
    );

    await this.blogPostDomainService.create(blogPost);

    return blogPost;
  }

  private calculateReadTime(contentMarkdown: string): number {
    const words = contentMarkdown.trim().split(/\s+/).filter(Boolean).length;
    return Math.max(1, Math.ceil(words / WORDS_PER_MINUTE));
  }

  private async processCoverImage(
    slug: string,
    base64Image?: string
  ): Promise<CoverImageUploadResult | undefined> {
    if (!base64Image) return undefined;

    const { buffer, contentType } = this.validateImage(base64Image);
    const bucketKey = `services/blog/covers/${slug}_${DateHelper.now.timestamp()}.${contentType}`;

    await this.objectStorage.saveBuffer(buffer, {
      key: bucketKey,
      contentType: `image/${contentType}`,
    });

    return { key: bucketKey, url: `${this.config.CLOUDFRONT_DOMAIN}/${bucketKey}` };
  }

  private validateImage(base64Image: string): { buffer: Buffer; contentType: string } {
    const buffer = Buffer.from(base64Image, 'base64');
    const contentType = getBufferMimeType(buffer);

    if (buffer.length > this.config.MAX_FILE_SIZE_BYTES) {
      throw new AppError(ErrorTypes.BAD_REQUEST, 'Invalid image size', 'ERR_INVALID_IMAGE_SIZE');
    }

    if (!BlogPostCreateCommandService.ALLOWED_IMAGE_TYPES.includes(contentType as any)) {
      throw new AppError(ErrorTypes.BAD_REQUEST, 'Invalid image type', 'ERR_INVALID_IMAGE_TYPE');
    }

    return { buffer, contentType };
  }
}
