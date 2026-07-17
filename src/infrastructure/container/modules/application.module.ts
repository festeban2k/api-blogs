import { AwilixContainer, asClass } from 'awilix';

import { withDependencies } from '@doorman-soft/lb-utils';
import { Cradle } from '../cradle';

import { BlogPostCreateCommandService } from '@application/services/commands/blog-post-create.command.service';
import { BlogPostDeleteCommandService } from '@application/services/commands/blog-post-delete.command.service';
import { BlogPostPublishCommandService } from '@application/services/commands/blog-post-publish.command.service';
import { BlogPostUnpublishCommandService } from '@application/services/commands/blog-post-unpublish.command.service';
import { BlogPostUpdateCommandService } from '@application/services/commands/blog-post-update.command.service';
import { BlogPostSearchCreateEventServiceOnBlogPostCreated } from '@application/services/events/blog-post-search-create.event.service';
import { BlogPostSearchDeleteEventServiceOnBlogPostDeleted } from '@application/services/events/blog-post-search-delete.event.service';
import { BlogPostSearchUpdateEventServiceOnBlogPostUpdated } from '@application/services/events/blog-post-search-update.event.service';
import { BlogPostQueriesService } from '@application/services/queries/blog-post.query.service';
import { BlogPostIndexesConfigureSetupService } from '@application/services/setup/blog-post-indexes-configure.setup.service';

export const registerApplicationModule = (container: AwilixContainer<Cradle>): void => {
  container.register({
    // Queries
    blogPostQueriesService: asClass(BlogPostQueriesService)
      .inject(
        withDependencies<Cradle>(({ blogPostOpenSearchRepository, blogPostDomainService }) => ({
          blogPostSearchRepository: blogPostOpenSearchRepository,
          blogPostDomainService,
        }))
      )
      .singleton(),

    // Commands
    blogPostCreateCommandService: asClass(BlogPostCreateCommandService)
      .inject(
        withDependencies<Cradle>(({ config, blogPostDomainService, objectStorageS3 }) => ({
          config,
          blogPostDomainService,
          objectStorage: objectStorageS3,
        }))
      )
      .singleton(),
    blogPostUpdateCommandService: asClass(BlogPostUpdateCommandService)
      .inject(
        withDependencies<Cradle>(({ config, blogPostDomainService, objectStorageS3 }) => ({
          config,
          blogPostDomainService,
          objectStorage: objectStorageS3,
        }))
      )
      .singleton(),
    blogPostPublishCommandService: asClass(BlogPostPublishCommandService).singleton(),
    blogPostUnpublishCommandService: asClass(BlogPostUnpublishCommandService).singleton(),
    blogPostDeleteCommandService: asClass(BlogPostDeleteCommandService).singleton(),

    // Events
    blogPostSearchCreateEventServiceOnBlogPostCreated: asClass(
      BlogPostSearchCreateEventServiceOnBlogPostCreated
    )
      .inject(
        withDependencies<Cradle>(({ blogPostOpenSearchRepository, blogPostDomainService }) => ({
          blogPostSearchRepository: blogPostOpenSearchRepository,
          blogPostDomainService,
        }))
      )
      .singleton(),
    blogPostSearchUpdateEventServiceOnBlogPostUpdated: asClass(
      BlogPostSearchUpdateEventServiceOnBlogPostUpdated
    )
      .inject(
        withDependencies<Cradle>(({ blogPostOpenSearchRepository, blogPostDomainService }) => ({
          blogPostSearchRepository: blogPostOpenSearchRepository,
          blogPostDomainService,
        }))
      )
      .singleton(),
    blogPostSearchDeleteEventServiceOnBlogPostDeleted: asClass(
      BlogPostSearchDeleteEventServiceOnBlogPostDeleted
    )
      .inject(
        withDependencies<Cradle>(({ blogPostOpenSearchRepository }) => ({
          blogPostSearchRepository: blogPostOpenSearchRepository,
        }))
      )
      .singleton(),

    // Setup
    blogPostIndexesConfigureSetupService: asClass(BlogPostIndexesConfigureSetupService)
      .inject(
        withDependencies<Cradle>(({ blogPostOpenSearchRepository }) => ({
          blogPostSearchRepository: blogPostOpenSearchRepository,
        }))
      )
      .singleton(),
  });
};
