import { mock } from 'node:test';

export function createEventBusMock(overrides: Record<string, any> = {}) {
  return {
    publishBatch: mock.fn(async () => {}),
    ...overrides,
  } as any;
}
