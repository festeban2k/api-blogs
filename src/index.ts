import {
  APIGatewayProxyEventWithRawHeaders,
  MiddyHandlerConfig,
  MiddyLambdaContext,
  extractPathParameters,
  resolveRoute,
} from '@doorman-soft/lb-lambda';

import { loadContainer } from '@infrastructure/container';
import { ScheduledEvent } from 'aws-lambda';

const start = process.hrtime.bigint();

export const container = (await loadContainer()).cradle;
export const {
  middyMiddleware: MiddyMiddleware,
  eventMiddleware: EventMiddleware,

  blogPostController: controller,
  eventController,
  setupController,
} = container;

container.logger.info(
  `Container loaded in: ${(process.hrtime.bigint() - start) / BigInt(1000000)}ms`
);

// Middlewares
export const baseMiddlewares = [
  container.contextMiddleware.use(),
  container.traceMiddleware.use(),
  container.errorInterceptor.use(),
];

// Base path
export const prefix = 'blog';

// Route mapping — la distinción público/admin se aplica a nivel de API Gateway
// (use_authorizer por resource en Terraform), no acá: todas las rutas usan
// baseMiddlewares por igual, ninguna llama a otro microservicio (sin sys token).
export const routeMap: Record<string, MiddyHandlerConfig> = {
  // SETUP
  [`POST ${prefix}/indexes`]: {
    handler: setupController.configureIndexes.bind(setupController),
    middlewares: baseMiddlewares,
  },

  // PÚBLICO
  [`GET ${prefix}/`]: {
    handler: controller.search.bind(controller),
    middlewares: baseMiddlewares,
  },
  [`GET ${prefix}/{slug}`]: {
    handler: controller.getBySlug.bind(controller),
    middlewares: baseMiddlewares,
  },

  // ADMIN
  [`GET ${prefix}/admin`]: {
    handler: controller.listAll.bind(controller),
    middlewares: baseMiddlewares,
  },
  [`GET ${prefix}/admin/{id}`]: {
    handler: controller.getById.bind(controller),
    middlewares: baseMiddlewares,
  },
  [`POST ${prefix}/admin`]: {
    handler: controller.create.bind(controller),
    middlewares: baseMiddlewares,
  },
  [`PUT ${prefix}/admin/{id}`]: {
    handler: controller.update.bind(controller),
    middlewares: baseMiddlewares,
  },
  [`POST ${prefix}/admin/{id}/publish`]: {
    handler: controller.publish.bind(controller),
    middlewares: baseMiddlewares,
  },
  [`POST ${prefix}/admin/{id}/unpublish`]: {
    handler: controller.unpublish.bind(controller),
    middlewares: baseMiddlewares,
  },
  [`DELETE ${prefix}/admin/{id}`]: {
    handler: controller.delete.bind(controller),
    middlewares: baseMiddlewares,
  },
} as const;

// ─── ENDPOINTS ───────────────────────────────────────────────────────────────
export const handler = (event: APIGatewayProxyEventWithRawHeaders, context: MiddyLambdaContext) => {
  const { key, route } = resolveRoute(event, routeMap);
  if (!key || !route) {
    return {
      statusCode: 400,
      isBase64Encoded: false,
      body: JSON.stringify({
        success: false,
        message: 'Route not found',
        code: 'ERR_ROUTE_NOT_FOUND',
      }),
    };
  }

  const { handler, middlewares, config } = route;

  event.pathParameters = {
    proxy: event.path,
    ...extractPathParameters(key.split(' ')[1] || '', event.path),
  };

  return MiddyMiddleware.use({ handler, middlewares, config })(event, context);
};

// ─── EVENTS ─────────────────────────────────────────────────────────────────
export const onBlogPostCreated = EventMiddleware.use<ScheduledEvent>({
  handler: eventController.createSearch.bind(eventController),
});
export const onBlogPostUpdated = EventMiddleware.use<ScheduledEvent>({
  handler: eventController.updateSearch.bind(eventController),
});
export const onBlogPostDeleted = EventMiddleware.use<ScheduledEvent>({
  handler: eventController.deleteSearch.bind(eventController),
});
