import http from 'node:http';
import { URL } from 'node:url';
import { jwtDecode } from 'jwt-decode';

import type { AppResponse } from '@doorman-soft/lb-domain';
import type {
  APIGatewayProxyEventWithRawHeaders,
  MiddyLambdaContext,
  MiddyHandlerConfig,
} from '@doorman-soft/lb-lambda';
import { extractPathParameters, resolveRoute } from '@doorman-soft/lb-lambda';
import { DateHelper } from '@doorman-soft/lb-utils';
import { MiddyMiddleware, routeMap, container } from 'src';

// ─── Types ────────────────────────────────────────────────────────────────────

interface ParsedBody {
  body: string | null;
  isBase64Encoded: boolean;
}

interface AuthorizerContext {
  accessToken?: string;
  jwtPayload?: string;
}

// ─── Constants ────────────────────────────────────────────────────────────────

const logger = container.logger;
const PORT = parseInt(process.env.LOCAL_PORT || '3000', 10);
const REMAINING_TIME_MS = 300_000;
const BEARER_PREFIX = 'Bearer ';
const BODYLESS_METHODS = new Set(['GET', 'HEAD', 'DELETE', 'OPTIONS']);

const BINARY_CONTENT_PREFIXES = [
  'application/octet-stream',
  'image/',
  'audio/',
  'video/',
  'application/pdf',
] as const;

const EMPTY_BODY: Readonly<ParsedBody> = Object.freeze({ body: null, isBase64Encoded: false });

const NOT_FOUND_RESPONSE = {
  statusCode: 404,
  isBase64Encoded: false,
  body: JSON.stringify({
    success: false,
    message: 'Route not found',
    code: 'ERR_ROUTE_NOT_FOUND',
  }),
} as const;

// ─── Helpers ──────────────────────────────────────────────────────────────────

function elapsedMs(start: bigint): string {
  return (Number(process.hrtime.bigint() - start) / 1_000_000).toFixed(1);
}

function buildGatewayHeaders(raw: http.IncomingHttpHeaders) {
  const headers: Record<string, string> = {};
  const multiValueHeaders: Record<string, string[]> = {};

  for (const [key, value] of Object.entries(raw)) {
    if (!value) continue;
    const values = Array.isArray(value) ? value : [value];
    Object.assign(headers, { [key]: values[0] });
    Object.assign(multiValueHeaders, { [key]: values });
  }

  return { headers, multiValueHeaders };
}

function buildRawHeaders(nodeRawHeaders: string[]): Record<string, string> {
  const result: Record<string, string> = {};

  for (let i = 0; i < nodeRawHeaders.length; i += 2) {
    const name = nodeRawHeaders.at(i);
    const value = nodeRawHeaders.at(i + 1);
    if (name !== undefined && value !== undefined) {
      Object.assign(result, { [name]: value });
    }
  }

  return result;
}

function stripContentType(
  headers: Record<string, string>,
  multiValueHeaders: Record<string, string[]>
): void {
  delete headers['content-type'];
  delete multiValueHeaders['content-type'];
}

function buildQueryParams(url: URL) {
  const queryStringParameters: Record<string, string> = {};
  const multiValueQueryStringParameters: Record<string, string[]> = {};

  url.searchParams.forEach((value, key) => {
    Object.assign(queryStringParameters, { [key]: value });
    Object.assign(multiValueQueryStringParameters, { [key]: url.searchParams.getAll(key) });
  });

  return { queryStringParameters, multiValueQueryStringParameters };
}

function buildAuthorizer(headers: Record<string, string>): AuthorizerContext {
  const authHeader = headers['authorization'];
  if (!authHeader?.startsWith(BEARER_PREFIX)) return {};

  const accessToken = authHeader.slice(BEARER_PREFIX.length);

  try {
    return { accessToken, jwtPayload: JSON.stringify(jwtDecode(accessToken)) };
  } catch {
    return { accessToken };
  }
}

// ─── Body Parser ──────────────────────────────────────────────────────────────

function readBody(req: http.IncomingMessage): Promise<ParsedBody> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];

    req.on('data', (chunk: Buffer) => chunks.push(chunk));
    req.on('error', reject);

    req.on('end', () => {
      if (chunks.length === 0 || req.headers['content-length'] === '0') {
        return resolve(EMPTY_BODY);
      }

      const buffer = Buffer.concat(chunks);
      const text = buffer.toString('utf8');

      if (!text.trim()) return resolve(EMPTY_BODY);

      const isBinary = BINARY_CONTENT_PREFIXES.some((p) =>
        req.headers['content-type']?.includes(p)
      );

      resolve({
        body: isBinary ? buffer.toString('base64') : text,
        isBase64Encoded: isBinary,
      });
    });
  });
}

// ─── Event Builder ────────────────────────────────────────────────────────────

function buildEvent(
  req: http.IncomingMessage,
  parsed: ParsedBody
): APIGatewayProxyEventWithRawHeaders {
  const url = new URL(req.url || '/', `http://localhost:${PORT}`);
  const path = url.pathname.replace(/^\//, '');
  const method = req.method || 'GET';

  const { headers, multiValueHeaders } = buildGatewayHeaders(req.headers);

  const body = BODYLESS_METHODS.has(method) ? null : parsed.body || null;
  if (!body) stripContentType(headers, multiValueHeaders);

  return {
    httpMethod: method,
    path,
    body,
    isBase64Encoded: parsed.isBase64Encoded,
    headers,
    multiValueHeaders,
    rawHeaders: buildRawHeaders(req.rawHeaders),
    ...buildQueryParams(url),
    pathParameters: {},
    stageVariables: null,
    resource: `/${path}`,
    requestContext: {
      accountId: 'local',
      apiId: 'local',
      authorizer: buildAuthorizer(headers),
      httpMethod: method,
      identity: {
        sourceIp: '127.0.0.1',
        userAgent: headers['user-agent'] || '',
      } as any,
      path: `/${path}`,
      protocol: 'HTTP/1.1',
      requestId: `local-${DateHelper.now.timestamp()}`,
      requestTimeEpoch: DateHelper.now.timestamp(),
      resourceId: 'local',
      resourcePath: `/${path}`,
      stage: 'local',
    },
  } as APIGatewayProxyEventWithRawHeaders;
}

// ─── Context Builder ──────────────────────────────────────────────────────────

function buildContext(): MiddyLambdaContext {
  return {
    callbackWaitsForEmptyEventLoop: true,
    functionName: 'local-debug',
    functionVersion: '$LATEST',
    invokedFunctionArn: 'arn:aws:lambda:local:000000000000:function:local-debug',
    memoryLimitInMB: '512',
    awsRequestId: `local-${DateHelper.now.timestamp()}`,
    logGroupName: '/aws/lambda/local-debug',
    logStreamName: 'local',
    getRemainingTimeInMillis: () => REMAINING_TIME_MS,
    done: () => {},
    fail: () => {},
    succeed: () => {},
    requestAsyncContext: {} as any,
    sysTokenAsyncContext: {} as any,
  } as unknown as MiddyLambdaContext;
}

// ─── Lambda Handler ───────────────────────────────────────────────────────────

function createHandler(routes: Record<string, MiddyHandlerConfig>) {
  return async (event: APIGatewayProxyEventWithRawHeaders, context: MiddyLambdaContext) => {
    const { key, route } = resolveRoute(event, routes);

    if (!key || !route) return NOT_FOUND_RESPONSE;

    event.pathParameters = {
      proxy: event.path,
      ...extractPathParameters(key.split(' ')[1], event.path),
    };

    return MiddyMiddleware.use(route)(event, context);
  };
}

// ─── Response Writer ──────────────────────────────────────────────────────────

function writeResponse(res: http.ServerResponse, response: AppResponse): void {
  if (!res.getHeader('content-type')) {
    res.setHeader('content-type', 'application/json');
  }

  res.writeHead(response.statusCode || 200);

  if (response.isBase64Encoded && response.body) {
    res.end(Buffer.from(response.body, 'base64'));
  } else {
    res.end(response.body || '');
  }
}

function writeErrorResponse(res: http.ServerResponse): void {
  res.writeHead(500, { 'content-type': 'application/json' });
  res.end(JSON.stringify({ error: 'Internal server error' }));
}

// ─── Banner ───────────────────────────────────────────────────────────────────

function printBanner(routes: Record<string, MiddyHandlerConfig>): void {
  const lines = Object.keys(routes).map((key) => {
    const [method, path] = key.split(' ');
    return `   ${method.padEnd(7)} http://localhost:${PORT}/${path}`;
  });

  logger.debug(
    ['', '🚀 Lambda LOCAL DEBUG', `📍 http://localhost:${PORT}`, '📋 Routes:', ...lines, ''].join(
      '\n'
    )
  );
}

// ─── Server ───────────────────────────────────────────────────────────────────

async function main() {
  const handler = createHandler(routeMap);

  const server = http.createServer(async (req, res) => {
    const start = process.hrtime.bigint();
    const label = `${req.method} ${req.url}`;

    try {
      const parsed = await readBody(req);
      const event = buildEvent(req, parsed);
      const context = buildContext();

      logger.debug(`➡️  ${label}`);

      const response = await handler(event, context);

      logger.debug(`⬅️  ${response.statusCode} ${label} (${elapsedMs(start)}ms)`);
      writeResponse(res, response);
    } catch (err) {
      logger.error({ msg: `❌ ${label} (${elapsedMs(start)}ms)`, error: err });
      writeErrorResponse(res);
    }
  });

  printBanner(routeMap);
  server.listen(PORT, () => logger.debug(`✅ Listening on port ${PORT}\n`));
}

main().catch((err) => {
  logger.error({ msg: '❌ Failed to start server', error: err });
  process.exit(1);
});
