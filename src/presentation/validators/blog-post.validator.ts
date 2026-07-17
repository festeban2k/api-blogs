import { nativeEnum, object, string } from 'zod';

import { ZodValidator } from '@doorman-soft/lb-lambda';

import { BlogPostCreateInput } from '@application/services/commands/blog-post-create.command.service';
import { BlogPostUpdateInput } from '@application/services/commands/blog-post-update.command.service';
import { BlogPostSearchQueryInput } from '@application/services/queries/blog-post.query.service';
import { BlogPostStatusTypes } from '@domain/aggregate/valueObjects/status.vo';
import { REGEX_SLUG } from '@domain/aggregate/valueObjects/slug.vo';

const slugSchema = string().trim().regex(REGEX_SLUG);

export default class BlogPostValidator extends ZodValidator {
  static create(payload: unknown) {
    const schema = object({
      author: string().trim().nonempty().optional(),
      category: string().trim().nonempty(),
      contentMarkdown: string().trim().nonempty(),
      coverImage: string().optional(),
      coverImageAlt: string().trim().optional(),
      excerpt: string().trim().nonempty(),
      metaDescription: string().trim().max(320).optional(),
      metaTitle: string().trim().max(160).optional(),
      slug: slugSchema,
      status: nativeEnum(BlogPostStatusTypes).optional(),
      title: string().trim().nonempty(),
    });

    return this.validateSchema<BlogPostCreateInput>(schema.safeParse(payload));
  }

  static update(payload: unknown) {
    const schema = object({
      author: string().trim().nonempty().optional(),
      category: string().trim().nonempty().optional(),
      contentMarkdown: string().trim().nonempty().optional(),
      coverImage: string().optional(),
      coverImageAlt: string().trim().optional(),
      excerpt: string().trim().nonempty().optional(),
      metaDescription: string().trim().max(320).optional(),
      metaTitle: string().trim().max(160).optional(),
      slug: slugSchema.optional(),
      title: string().trim().nonempty().optional(),
    });

    return this.validateSchema<BlogPostUpdateInput>(schema.safeParse(payload));
  }

  static listAll(payload: unknown) {
    const schema = object({
      page: string().trim().nonempty().optional(),
      take: string().trim().nonempty().optional(),
      nextToken: string().trim().nonempty().optional(),
    });

    return this.validateSchema(schema.safeParse(payload));
  }

  static search(payload: unknown) {
    const schema = object({
      q: string().trim().nonempty().optional(),
      category: string().trim().nonempty().optional(),
      page: string().trim().nonempty().optional(),
      take: string().trim().nonempty().optional(),
      nextToken: string().trim().nonempty().optional(),
    });

    return this.validateSchema<BlogPostSearchQueryInput>(schema.safeParse(payload));
  }
}
