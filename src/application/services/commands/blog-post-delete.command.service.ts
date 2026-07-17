import { UniqueId } from '@doorman-soft/lb-domain';

import { BlogPostDomainService } from '@domain/services/blog-post.domain.service';

export class BlogPostDeleteCommandService {
  constructor(private readonly blogPostDomainService: BlogPostDomainService) {}

  execute(id: UniqueId, deletedBy?: string): Promise<void> {
    return this.blogPostDomainService.delete(id, deletedBy);
  }
}
