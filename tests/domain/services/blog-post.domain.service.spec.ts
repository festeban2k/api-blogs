import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { BlogPost } from '../../../src/domain/aggregate/blog-post.aggregate';
import { BlogPostDomainService } from '../../../src/domain/services/blog-post.domain.service';
import { createEventBusMock } from '../../mocks/event-bus.mock';
import { createBlogPostRepositoryMock } from '../../mocks/repositories.mock';
import { baseBlogPostInput } from '../../helpers/fixtures';

const config = { BLOG_EVENT_BUS_NAME: 'doorman-test-evb-blog' } as any;

describe('BlogPostDomainService.getById', () => {
  it('throws ERR_NOT_FOUND when the post does not exist', async () => {
    const repository = createBlogPostRepositoryMock({ getById: async () => null });
    const service = new BlogPostDomainService(config, repository, createEventBusMock());

    await assert.rejects(() => service.getById('missing-id'), /ERR_NOT_FOUND|not found/i);
  });

  it('returns the post when found and not deleted', async () => {
    const blogPost = BlogPost.fromPersistence('bp-1', baseBlogPostInput);
    const repository = createBlogPostRepositoryMock({ getById: async () => blogPost });
    const service = new BlogPostDomainService(config, repository, createEventBusMock());

    const result = await service.getById('bp-1');
    assert.strictEqual(result.id, 'bp-1');
  });
});

describe('BlogPostDomainService.create', () => {
  it('persists the post and publishes its domain events', async () => {
    const repository = createBlogPostRepositoryMock();
    const eventBus = createEventBusMock();
    const service = new BlogPostDomainService(config, repository, eventBus);

    const blogPost = BlogPost.create(baseBlogPostInput);
    await service.create(blogPost);

    assert.strictEqual(repository.create.mock.calls.length, 1);
    assert.strictEqual(eventBus.publishBatch.mock.calls.length, 1);
  });
});

describe('BlogPostDomainService.update', () => {
  it('returns unchanged when there are no modifications', async () => {
    const repository = createBlogPostRepositoryMock();
    const service = new BlogPostDomainService(config, repository, createEventBusMock());

    const blogPost = BlogPost.fromPersistence('bp-1', baseBlogPostInput);
    const result = await service.update(blogPost);

    assert.strictEqual(result.updated, false);
    assert.strictEqual(repository.update.mock.calls.length, 0);
  });

  it('persists and publishes an update event when something changed', async () => {
    const repository = createBlogPostRepositoryMock();
    const eventBus = createEventBusMock();
    const service = new BlogPostDomainService(config, repository, eventBus);

    const blogPost = BlogPost.fromPersistence('bp-1', baseBlogPostInput);
    blogPost.update.title('Título actualizado');

    const result = await service.update(blogPost);

    assert.strictEqual(result.updated, true);
    assert.strictEqual(repository.update.mock.calls.length, 1);
    assert.strictEqual(eventBus.publishBatch.mock.calls.length, 1);
  });
});
