import { BlogPostSearchRepository } from '@domain/repositories/blog-post-search.repository';

export class BlogPostIndexesConfigureSetupService {
  constructor(private readonly blogPostSearchRepository: BlogPostSearchRepository) {}

  execute() {
    return this.blogPostSearchRepository.setupIndexes();
  }
}
