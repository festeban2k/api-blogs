import { UniqueId } from '@doorman-soft/lb-domain';
import { DateHelper } from '@doorman-soft/lb-utils';

import { BlogPostStatusTypes } from '@domain/aggregate/valueObjects/status.vo';
import { BlogPostDomainService } from '@domain/services/blog-post.domain.service';

export class BlogPostPublishCommandService {
  constructor(private readonly blogPostDomainService: BlogPostDomainService) {}

  async execute(id: UniqueId) {
    const blogPost = await this.blogPostDomainService.getById(id);

    blogPost.update.status(BlogPostStatusTypes.PUBLISHED);

    if (!blogPost.publishedAt) {
      blogPost.update.publishedAt(DateHelper.now.timestamp().toString());
    }

    return this.blogPostDomainService.update(blogPost);
  }
}
