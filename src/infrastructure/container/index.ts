import { createContainer, InjectionMode, AwilixContainer } from 'awilix';

import { Cradle } from './cradle';
import { registerCoreModule } from './modules/core.module';
import { registerMiddlewareModule } from './modules/middleware.module';
import { registerProviderModule } from './modules/provider.module';
import { registerRepositoryModule } from './modules/repository.module';
import { registerAdapterModule } from './modules/adapter.module';
import { registerDomainModule } from './modules/domain.module';
import { registerApplicationModule } from './modules/application.module';
import { registerPresentationModule } from './modules/presentation.module';
import { registerClientModule } from './modules/client.module';

export type { Cradle } from './cradle';

export const loadContainer = async (): Promise<AwilixContainer<Cradle>> => {
  const container = createContainer<Cradle>({
    injectionMode: InjectionMode.CLASSIC,
  });

  // El orden importa: registerClientModule lee container.cradle.config/traceProvider
  // de forma inmediata (no perezosa), así que debe ir después de core/provider.
  registerCoreModule(container);
  registerProviderModule(container);
  registerClientModule(container);
  registerMiddlewareModule(container);
  registerAdapterModule(container);
  registerRepositoryModule(container);
  registerDomainModule(container);
  registerApplicationModule(container);
  registerPresentationModule(container);

  return container;
};
