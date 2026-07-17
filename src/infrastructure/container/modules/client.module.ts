import { AwilixContainer, asFunction } from 'awilix';

import { HttpClientFactory } from '@doorman-soft/lb-http';

import { Cradle } from '../cradle';

export const registerClientModule = (container: AwilixContainer<Cradle>): void => {
  const { config, traceProvider } = container.cradle;

  container.register({
    identityHttpClient: asFunction(() =>
      HttpClientFactory.createClient({ baseUrl: config.IDENTITIES_API_BASE_URL }, traceProvider)
    ).singleton(),
  });
};
