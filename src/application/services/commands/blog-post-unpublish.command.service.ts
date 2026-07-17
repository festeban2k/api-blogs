import { UniqueId } from '@doorman-soft/lb-domain';

import { BlogPostStatusTypes } from '@domain/aggregate/valueObjects/status.vo';
import { BlogPostDomainService } from '@domain/services/blog-post.domain.service';

export class BlogPostUnpublishCommandService {
  constructor(private readonly blogPostDomainService: BlogPostDomainService) {}

  async execute(id: UniqueId) {
    const blogPost = await this.blogPostDomainService.getById(id);

    blogPost.update.status(BlogPostStatusTypes.DRAFT);

    return this.blogPostDomainService.update(blogPost);
  }
}
