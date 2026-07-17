import { AwilixContainer, asClass } from 'awilix';

import { withDependencies } from '@doorman-soft/lb-utils';
import { Cradle } from '../cradle';
import { BlogPostDomainService } from '@domain/services/blog-post.domain.service';

export const registerDomainModule = (container: AwilixContainer<Cradle>): void => {
  container.register({
    blogPostDomainService: asClass(BlogPostDomainService)
      .inject(
        withDependencies<Cradle>(({ blogPostDynamoDbRepository, eventBusEVB }) => ({
          blogPostRepository: blogPostDynamoDbRepository,
          eventBus: eventBusEVB,
        }))
      )
      .singleton(),
  });
};
