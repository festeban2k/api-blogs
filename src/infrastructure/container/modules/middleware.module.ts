import { AwilixContainer, asClass } from 'awilix';

import {
  ContextMiddleware,
  ErrorInterceptor,
  EventMiddleware,
  MiddyMiddleware,
  SysTokenMiddleware,
  TraceMiddleware,
} from '@doorman-soft/lb-lambda';
import { withDependencies } from '@doorman-soft/lb-utils';

import { Cradle } from '../cradle';

export const registerMiddlewareModule = (container: AwilixContainer<Cradle>): void => {
  container.register({
    middyMiddleware: asClass(MiddyMiddleware).singleton(),
    contextMiddleware: asClass(ContextMiddleware).singleton(),
    errorInterceptor: asClass(ErrorInterceptor).singleton(),
    eventMiddleware: asClass(EventMiddleware).singleton(),
    traceMiddleware: asClass(TraceMiddleware).singleton(),
    // Ninguna ruta de blog usa middlewaresWithSysToken hoy, pero
    // MiddyMiddleware/EventMiddleware lo resuelven vía DI de todas formas.
    sysTokenMiddleware: asClass(SysTokenMiddleware)
      .inject(
        withDependencies<Cradle>(({ secretsManagerAWS, identityProxyAxios }) => ({
          secretsManager: secretsManagerAWS,
          identityProxy: identityProxyAxios,
        }))
      )
      .singleton(),
  });
};
