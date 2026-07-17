import { DynamoDBClient } from '@aws-sdk/client-dynamodb';

import { RequestProvider, SysTokenProvider, TraceProvider } from '@doorman-soft/lb-domain';
import { DynamoDbCriteriaConverter } from '@doorman-soft/lb-dynamodb';
import {
  ContextMiddleware,
  ErrorInterceptor,
  EventMiddleware,
  MiddyMiddleware,
  SysTokenMiddleware,
  TraceMiddleware,
} from '@doorman-soft/lb-lambda';
import { Logger } from '@doorman-soft/lb-logger';
import { OpenSearchClientFactory } from '@doorman-soft/lb-opensearch';
import { Retry } from '@doorman-soft/lb-retry';
import { SecretsManagerAWS } from '@doorman-soft/lb-secrets';
import { EventBusEVB } from '@doorman-soft/lb-event-bus';
import { IdentityProxyAxios } from '@doorman-soft/lb-identity';
import { AxiosInstance } from 'axios';

import { Config } from '@domain/config';
import { BlogPostDomainService } from '@domain/services/blog-post.domain.service';

import { ObjectStorageS3 } from '@infrastructure/adapters/objectStorage-s3.adapter';
import { BlogPostDynamoDbRepository } from '@infrastructure/repositories/blog-post-dynamodb.repository';
import { BlogPostOpenSearchRepository } from '@infrastructure/repositories/blog-post-opensearch.repository';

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

import BlogPostController from '@presentation/controllers/blog-post.controller';
import EventController from '@presentation/controllers/event.controller';
import SetupController from '@presentation/controllers/setup.controller';

export interface Cradle {
  // Core
  config: Config;
  dynamoDb: DynamoDBClient;
  openSearchDb: OpenSearchClientFactory;
  logger: Logger;
  retry: Retry;

  // HTTP Clients
  identityHttpClient: AxiosInstance;

  // Middlewares
  middyMiddleware: MiddyMiddleware;
  contextMiddleware: ContextMiddleware;
  errorInterceptor: ErrorInterceptor;
  eventMiddleware: EventMiddleware;
  sysTokenMiddleware: SysTokenMiddleware;
  traceMiddleware: TraceMiddleware;

  // Providers
  requestProvider: RequestProvider;
  sysTokenProvider: SysTokenProvider;
  traceProvider: TraceProvider;
  dynamoDbCriteriaConverter: DynamoDbCriteriaConverter;

  // Repositories
  blogPostDynamoDbRepository: BlogPostDynamoDbRepository;
  blogPostOpenSearchRepository: BlogPostOpenSearchRepository;

  // Domain Services
  blogPostDomainService: BlogPostDomainService;

  // Application - Queries
  blogPostQueriesService: BlogPostQueriesService;

  // Application - Commands
  blogPostCreateCommandService: BlogPostCreateCommandService;
  blogPostUpdateCommandService: BlogPostUpdateCommandService;
  blogPostPublishCommandService: BlogPostPublishCommandService;
  blogPostUnpublishCommandService: BlogPostUnpublishCommandService;
  blogPostDeleteCommandService: BlogPostDeleteCommandService;

  // Application - Events
  blogPostSearchCreateEventServiceOnBlogPostCreated: BlogPostSearchCreateEventServiceOnBlogPostCreated;
  blogPostSearchUpdateEventServiceOnBlogPostUpdated: BlogPostSearchUpdateEventServiceOnBlogPostUpdated;
  blogPostSearchDeleteEventServiceOnBlogPostDeleted: BlogPostSearchDeleteEventServiceOnBlogPostDeleted;

  // Application - Setup
  blogPostIndexesConfigureSetupService: BlogPostIndexesConfigureSetupService;

  // Adapters
  objectStorageS3: ObjectStorageS3;
  secretsManagerAWS: SecretsManagerAWS;
  identityProxyAxios: IdentityProxyAxios;

  // Event Buses
  eventBusEVB: EventBusEVB;

  // Controllers
  blogPostController: BlogPostController;
  eventController: EventController;
  setupController: SetupController;
}
