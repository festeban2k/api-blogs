import { AwilixContainer, asClass } from 'awilix';

import { RequestProvider, SysTokenProvider, TraceProvider } from '@doorman-soft/lb-domain';
import { DynamoDbCriteriaConverter } from '@doorman-soft/lb-dynamodb';

import { Cradle } from '../cradle';

export const registerProviderModule = (container: AwilixContainer<Cradle>): void => {
  container.register({
    requestProvider: asClass(RequestProvider).singleton(),
    sysTokenProvider: asClass(SysTokenProvider).singleton(),
    traceProvider: asClass(TraceProvider).singleton(),
    dynamoDbCriteriaConverter: asClass(DynamoDbCriteriaConverter).singleton(),
  });
};
