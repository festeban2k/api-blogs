import { AwilixContainer, asClass } from 'awilix';

import { Cradle } from '../cradle';
import { BlogPostDynamoDbRepository } from '@infrastructure/repositories/blog-post-dynamodb.repository';
import { BlogPostOpenSearchRepository } from '@infrastructure/repositories/blog-post-opensearch.repository';

export const registerRepositoryModule = (container: AwilixContainer<Cradle>): void => {
  container.register({
    blogPostDynamoDbRepository: asClass(BlogPostDynamoDbRepository).singleton(),
    blogPostOpenSearchRepository: asClass(BlogPostOpenSearchRepository).singleton(),
  });
};
