import { ConfigBase } from '@doorman-soft/lb-domain';

export interface Config extends ConfigBase {
  BUCKET_NAME: string;

  BLOG_EVENT_BUS_NAME: string;
  BLOG_TABLE_NAME: string;

  OPEN_SEARCH_HOST: string;
  OPEN_SEARCH_USERNAME: string;
  OPEN_SEARCH_PASSWORD: string;

  CLOUDFRONT_DOMAIN: string;
  MAX_FILE_SIZE_BYTES: number;

  // Requeridos por SysTokenMiddleware (framework) aunque este servicio no
  // llame a otros microservicios — MiddyMiddleware/EventMiddleware siempre
  // resuelven sysTokenMiddleware vía DI.
  IDENTITIES_API_BASE_URL: string;
  SYS_USER_EMAIL: string;
  SYS_USER_PASSWORD: string;
  SYS_TOKEN_REFRESH_TIME: number;
}
