import { APIGatewayProxyEvent } from 'aws-lambda';

import { AppSuccess } from '@doorman-soft/lb-lambda';
import { sanitize } from '@doorman-soft/lb-utils';

import { BlogPostCreateCommandService } from '@application/services/commands/blog-post-create.command.service';
import { BlogPostDeleteCommandService } from '@application/services/commands/blog-post-delete.command.service';
import { BlogPostPublishCommandService } from '@application/services/commands/blog-post-publish.command.service';
import { BlogPostUnpublishCommandService } from '@application/services/commands/blog-post-unpublish.command.service';
import { BlogPostUpdateCommandService } from '@application/services/commands/blog-post-update.command.service';
import { BlogPostQueriesService } from '@application/services/queries/blog-post.query.service';
import { BlogPost } from '@domain/aggregate/blog-post.aggregate';
import { BlogPostMapper } from '@infrastructure/mappers/blog-post.mapper';
import BlogPostValidator from '@presentation/validators/blog-post.validator';

export default class BlogPostController {
  constructor(
    private readonly blogPostQueriesService: BlogPostQueriesService,
    private readonly blogPostCreateCommandService: BlogPostCreateCommandService,
    private readonly blogPostUpdateCommandService: BlogPostUpdateCommandService,
    private readonly blogPostPublishCommandService: BlogPostPublishCommandService,
    private readonly blogPostUnpublishCommandService: BlogPostUnpublishCommandService,
    private readonly blogPostDeleteCommandService: BlogPostDeleteCommandService
  ) {}

  // ─── Público ────────────────────────────────────────────────────────────
  async search(event: APIGatewayProxyEvent) {
    const { blogPosts, ...pagination } = await this.blogPostQueriesService.search(
      BlogPostValidator.search(event.queryStringParameters)
    );
    return AppSuccess.status(200).json({
      message: 'Blog posts obtained successfully',
      data: {
        blogPosts: blogPosts.map((blogPost: BlogPost) => BlogPostMapper.toPresentation(blogPost)),
        ...pagination,
      },
    });
  }

  async getBySlug(event: APIGatewayProxyEvent) {
    const data = await this.blogPostQueriesService.getBySlug(sanitize(event.pathParameters?.slug));
    return AppSuccess.status(200).json({
      message: 'Blog post obtained successfully',
      data: BlogPostMapper.toPresentation(data),
    });
  }

  // ─── Admin ──────────────────────────────────────────────────────────────
  async listAll(event: APIGatewayProxyEvent) {
    const { blogPosts, ...pagination } = await this.blogPostQueriesService.listAll(
      BlogPostValidator.listAll(event.queryStringParameters)
    );
    return AppSuccess.status(200).json({
      message: 'Blog posts obtained successfully',
      data: {
        blogPosts: blogPosts.map((blogPost: BlogPost) => BlogPostMapper.toPresentation(blogPost)),
        ...pagination,
      },
    });
  }

  async getById(event: APIGatewayProxyEvent) {
    const data = await this.blogPostQueriesService.getById(sanitize(event.pathParameters?.id));
    return AppSuccess.status(200).json({
      message: 'Blog post obtained successfully',
      data: BlogPostMapper.toPresentation(data),
    });
  }

  async create(event: APIGatewayProxyEvent) {
    const data = await this.blogPostCreateCommandService.execute(
      BlogPostValidator.create(event.body)
    );
    return AppSuccess.status(200).json({
      message: 'Blog post created successfully',
      data: BlogPostMapper.toPresentation(data),
    });
  }

  async update(event: APIGatewayProxyEvent) {
    const result = await this.blogPostUpdateCommandService.execute(
      sanitize(event.pathParameters?.id),
      BlogPostValidator.update(event.body)
    );
    return AppSuccess.status(200).json({
      message: result.updated ? 'Blog post updated successfully' : 'Blog post without changes',
      updated: result.updated,
    });
  }

  async publish(event: APIGatewayProxyEvent) {
    const result = await this.blogPostPublishCommandService.execute(
      sanitize(event.pathParameters?.id)
    );
    return AppSuccess.status(200).json({
      message: 'Blog post published successfully',
      updated: result.updated,
    });
  }

  async unpublish(event: APIGatewayProxyEvent) {
    const result = await this.blogPostUnpublishCommandService.execute(
      sanitize(event.pathParameters?.id)
    );
    return AppSuccess.status(200).json({
      message: 'Blog post unpublished successfully',
      updated: result.updated,
    });
  }

  async delete(event: APIGatewayProxyEvent) {
    await this.blogPostDeleteCommandService.execute(sanitize(event.pathParameters?.id));
    return AppSuccess.status(200).json({
      message: 'Blog post deleted successfully',
    });
  }
}
