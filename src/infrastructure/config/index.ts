import { Environment, buildEnvironmentFlags, envNumber, envString } from '@doorman-soft/lb-domain';

import { Config } from '@domain/config';

export class ConfigResolver {
  static getConfig(): Config {
    const NODE_ENV = envString('NODE_ENV', Environment.DEVELOPMENT);

    return {
      NODE_ENV,
      ...buildEnvironmentFlags(NODE_ENV),

      AWS_REGION_NAME: envString('AWS_REGION', ''),

      BUCKET_NAME: envString('BUCKET_NAME', ''),

      BLOG_EVENT_BUS_NAME: envString('BLOG_EVENT_BUS_NAME', ''),
      BLOG_TABLE_NAME: envString('BLOG_TABLE_NAME', ''),

      OPEN_SEARCH_HOST: envString('OPEN_SEARCH_HOST', ''),
      OPEN_SEARCH_USERNAME: envString('OPEN_SEARCH_USERNAME', ''),
      OPEN_SEARCH_PASSWORD: envString('OPEN_SEARCH_PASSWORD', ''),

      CLOUDFRONT_DOMAIN: envString('CLOUDFRONT_DOMAIN', ''),
      MAX_FILE_SIZE_BYTES: envNumber('MAX_FILE_SIZE_BYTES', 1048576),

      IDENTITIES_API_BASE_URL: envString('IDENTITIES_API_BASE_URL', ''),
      SYS_USER_EMAIL: envString('SYS_USER_EMAIL', ''),
      SYS_USER_PASSWORD: envString('SYS_USER_PASSWORD', ''),
      SYS_TOKEN_REFRESH_TIME: envNumber('SYS_TOKEN_REFRESH_TIME', 300000),
    };
  }
}
