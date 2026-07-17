import { mock } from 'node:test';

export function createBlogPostRepositoryMock(overrides: Record<string, any> = {}) {
  return {
    getById: mock.fn(async () => null),
    matching: mock.fn(async () => ({ blogPosts: [], take: 10 })),
    create: mock.fn(async () => {}),
    update: mock.fn(async () => {}),
    delete: mock.fn(async () => {}),
    ...overrides,
  } as any;
}

export function createBlogPostSearchRepositoryMock(overrides: Record<string, any> = {}) {
  return {
    setupIndexes: mock.fn(async () => {}),
    matching: mock.fn(async () => ({
      blogPosts: [],
      page: 1,
      take: 10,
      total: 0,
      totalPages: 0,
      nextToken: undefined,
    })),
    create: mock.fn(async () => {}),
    update: mock.fn(async () => {}),
    delete: mock.fn(async () => {}),
    ...overrides,
  } as any;
}

export function createObjectStorageMock(overrides: Record<string, any> = {}) {
  return {
    saveBuffer: mock.fn(async () => {}),
    ...overrides,
  } as any;
}
