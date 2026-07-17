import { AwilixContainer, asValue, asClass, asFunction } from 'awilix';

import { DynamoDbClientFactory } from '@doorman-soft/lb-dynamodb';
import { LoggerPino } from '@doorman-soft/lb-logger';
import { OpenSearchClientFactory } from '@doorman-soft/lb-opensearch';
import { Retry } from '@doorman-soft/lb-retry';
import { SecretsManagerAWS } from '@doorman-soft/lb-secrets';
import { withDependencies } from '@doorman-soft/lb-utils';

import { ConfigResolver } from '@infrastructure/config';
import { Cradle } from '../cradle';

export const registerCoreModule = (container: AwilixContainer<Cradle>): void => {
  container.register({
    config: asValue(ConfigResolver.getConfig()),
    dynamoDb: asFunction(() => DynamoDbClientFactory.createClient()).singleton(),
    logger: asClass(LoggerPino).singleton(),
    retry: asClass(Retry).singleton(),
    secretsManagerAWS: asClass(SecretsManagerAWS)
      .inject((_: AwilixContainer) => ({
        config: SecretsManagerAWS.getDefaultConfig(),
      }))
      .singleton(),
  });

  container.register({
    openSearchDb: asClass(OpenSearchClientFactory)
      .inject(
        withDependencies<Cradle>(({ config, secretsManagerAWS }) => ({
          config: {
            HOST: config.OPEN_SEARCH_HOST,
            USERNAME: config.OPEN_SEARCH_USERNAME,
            PASSWORD: config.OPEN_SEARCH_PASSWORD,
          },
          secretsManager: secretsManagerAWS,
        }))
      )
      .singleton(),
  });
};
