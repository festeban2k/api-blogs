import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert/strict';

import { BlogPost, type BlogPostCreateProps } from '../../../src/domain/aggregate/blog-post.aggregate';
import { BlogPostStatusTypes } from '../../../src/domain/aggregate/valueObjects/status.vo';
import { baseBlogPostInput } from '../../helpers/fixtures';

function makeBlogPost(overrides: Partial<BlogPostCreateProps> = {}): BlogPost {
  return BlogPost.fromPersistence('bp-1', { ...baseBlogPostInput, ...overrides });
}

describe('BlogPost.create', () => {
  it('creates aggregate with a generated id', () => {
    const blogPost = BlogPost.create(baseBlogPostInput);
    assert.ok(blogPost.id);
  });

  it('emits BlogPostCreatedDomainEvent on creation', () => {
    const blogPost = BlogPost.create(baseBlogPostInput);
    const events = blogPost.pullDomainEvents();
    assert.strictEqual(events.length, 1);
    assert.ok(events[0].eventName.includes('created'));
  });

  it('fromPersistence does not emit domain events', () => {
    const blogPost = BlogPost.fromPersistence('bp-1', baseBlogPostInput);
    assert.strictEqual(blogPost.pullDomainEvents().length, 0);
  });

  it('defaults status to DRAFT when not provided', () => {
    const blogPost = makeBlogPost({ status: undefined });
    assert.strictEqual(blogPost.status, BlogPostStatusTypes.DRAFT);
  });

  it('defaults author to Doorman when not provided', () => {
    const blogPost = makeBlogPost({ author: undefined });
    assert.strictEqual(blogPost.author, 'Doorman');
  });
});

describe('BlogPost getters', () => {
  let blogPost: BlogPost;

  beforeEach(() => {
    blogPost = makeBlogPost();
  });

  it('returns title', () => assert.strictEqual(blogPost.title, baseBlogPostInput.title));
  it('returns slug', () => assert.strictEqual(blogPost.slug, baseBlogPostInput.slug));
  it('returns category', () => assert.strictEqual(blogPost.category, baseBlogPostInput.category));
  it('returns content', () => assert.deepStrictEqual(blogPost.content, baseBlogPostInput.content));
  it('returns status', () => assert.strictEqual(blogPost.status, baseBlogPostInput.status));
});

describe('BlogPost.update', () => {
  it('marks title as modified only when the value changes', () => {
    const blogPost = makeBlogPost();

    blogPost.update.title(blogPost.title);
    assert.deepStrictEqual(blogPost.getUpdates().title, undefined);

    blogPost.update.title('Nuevo título');
    assert.strictEqual(blogPost.getUpdates().title, 'Nuevo título');
  });

  it('sets publishedAt when publishing for the first time', () => {
    const blogPost = makeBlogPost({ publishedAt: undefined });

    assert.strictEqual(blogPost.publishedAt, undefined);
    blogPost.update.publishedAt('2026-02-01 00:00:00');
    assert.strictEqual(blogPost.publishedAt, '2026-02-01 00:00:00');
  });

  it('merges partial seo updates without dropping existing fields', () => {
    const blogPost = makeBlogPost({ seo: { metaTitle: 'Original title' } });

    blogPost.update.seo({ metaDescription: 'Nueva descripción' });

    assert.strictEqual(blogPost.seo.metaTitle, 'Original title');
    assert.strictEqual(blogPost.seo.metaDescription, 'Nueva descripción');
  });
});
