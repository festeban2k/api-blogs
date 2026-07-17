import { AwilixContainer, asClass } from 'awilix';

import { EventBusEVB } from '@doorman-soft/lb-event-bus';
import { IdentityProxyAxios } from '@doorman-soft/lb-identity';
import { withDependencies } from '@doorman-soft/lb-utils';

import { Cradle } from '../cradle';
import { ObjectStorageS3 } from '@infrastructure/adapters/objectStorage-s3.adapter';

export const registerAdapterModule = (container: AwilixContainer<Cradle>): void => {
  container.register({
    objectStorageS3: asClass(ObjectStorageS3).singleton(),

    // Requerido por SysTokenMiddleware — ver nota en cradle.ts
    identityProxyAxios: asClass(IdentityProxyAxios)
      .inject(
        withDependencies<Cradle>(({ identityHttpClient }) => ({
          httpClient: identityHttpClient,
        }))
      )
      .singleton(),

    // Event Buses
    eventBusEVB: asClass(EventBusEVB)
      .inject(
        withDependencies<Cradle>(({ config }) => ({
          config: { EVENT_BUS_NAME: config.BLOG_EVENT_BUS_NAME },
        }))
      )
      .singleton(),
  });
};
