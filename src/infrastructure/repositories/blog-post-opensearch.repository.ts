import { QueryContainer } from '@opensearch-project/opensearch/api/_types/_common.query_dsl';
import { TotalHits } from '@opensearch-project/opensearch/api/_types/_core.search';
import { SortOptions } from '@opensearch-project/opensearch/api/_types/_common';

import { AppError, ErrorTypes } from '@doorman-soft/lb-domain';
import { Logger } from '@doorman-soft/lb-logger';
import {
  OpenSearchClientFactory,
  opensearchNextTokenResolver,
  opensearchPaginationResolver,
} from '@doorman-soft/lb-opensearch';

import {
  BlogPostSearchMatchingFilters,
  BlogPostSearchMatchingInput,
  BlogPostSearchRepository,
  FilterSearchResponse,
} from '@domain/repositories/blog-post-search.repository';
import {
  BlogPostSearchCreateInput,
  BlogPostSearchUpdateInput,
} from '@domain/entities/blogPostSearch.entity';
import { BlogPostMapper } from '@infrastructure/mappers/blog-post.mapper';

export const BLOG_POST_INDEX_VERSION = 'v1';
export const BLOG_POST_INDEX_NAME = `blog-posts-${BLOG_POST_INDEX_VERSION}`;
export const BLOG_POST_ALIAS = 'blog-posts';
export const BLOG_POST_AGGREGATION_MAX_SIZE = 1000;

export enum BlogPostSortField {
  PUBLISHED_AT = 'publishedAt',
}

export class BlogPostOpenSearchRepository implements BlogPostSearchRepository {
  constructor(
    private readonly logger: Logger,
    private readonly openSearchDb: OpenSearchClientFactory
  ) {}

  private getClient() {
    return this.openSearchDb.getClient();
  }

  async setupIndexes(): Promise<void> {
    try {
      const client = await this.getClient();
      const exists = await client.indices.exists({ index: BLOG_POST_INDEX_NAME });

      if (exists.body) {
        this.logger.info(`Index "${BLOG_POST_INDEX_NAME}" already exists`);
        return;
      }

      await client.indices.create({
        index: BLOG_POST_INDEX_NAME,
        body: {
          mappings: {
            properties: {
              id: { type: 'keyword' },
              title: {
                type: 'text',
                fields: {
                  search: { type: 'text', analyzer: 'flexible_search_analyzer' },
                  keyword: { type: 'keyword', normalizer: 'flexible_normalizer' },
                },
              },
              slug: { type: 'keyword' },
              category: { type: 'keyword' },
              author: { type: 'keyword' },
              content: {
                type: 'object',
                properties: {
                  excerpt: { type: 'text', analyzer: 'flexible_search_analyzer' },
                  contentMarkdown: { type: 'text', analyzer: 'flexible_search_analyzer' },
                },
              },
              coverImage: {
                type: 'object',
                properties: {
                  key: { type: 'keyword' },
                  url: { type: 'keyword' },
                  alt: { type: 'text' },
                },
              },
              seo: {
                type: 'object',
                properties: {
                  metaTitle: { type: 'text' },
                  metaDescription: { type: 'text' },
                },
              },
              readTimeMinutes: { type: 'integer' },
              status: { type: 'keyword' },

              publishedAt: { type: 'keyword' },
              createdAtTimestamp: { type: 'date', format: 'epoch_millis' },
              updatedAtTimestamp: { type: 'date', format: 'epoch_millis' },
              deletedAtTimestamp: { type: 'date', format: 'epoch_millis' },
              deleted: { type: 'boolean' },
            },
          },
          settings: {
            analysis: {
              analyzer: {
                flexible_search_analyzer: {
                  type: 'custom',
                  tokenizer: 'standard',
                  filter: ['lowercase', 'asciifolding', 'trim'],
                },
              },
              normalizer: {
                flexible_normalizer: {
                  type: 'custom',
                  filter: ['lowercase', 'asciifolding', 'trim'],
                },
              },
            },
            'index.refresh_interval': '5s',
            'index.number_of_replicas': 1,
          },
        },
      });

      await client.indices.putAlias({ index: BLOG_POST_INDEX_NAME, name: BLOG_POST_ALIAS });
      this.logger.info(
        `Index "${BLOG_POST_INDEX_NAME}" created and aliased to "${BLOG_POST_ALIAS}"`
      );
    } catch (error) {
      this.logger.error({ msg: `Error in BlogPostOpenSearchRepository.setupIndexes`, error });
      throw new AppError(ErrorTypes.BAD_REQUEST, 'Database unavailable', 'ERR_DATABASE');
    }
  }

  async matching({
    filters,
    orders,
    ...pagination
  }: BlogPostSearchMatchingInput): Promise<FilterSearchResponse> {
    const startTime = process.hrtime();

    try {
      const { page, size, from, search_after } = opensearchPaginationResolver(pagination);
      const queryFilters = this.buildFilters(filters);

      const query = queryFilters.length ? { bool: { filter: queryFilters } } : { match_all: {} };

      const client = await this.getClient();
      const { body } = await client.search({
        index: BLOG_POST_INDEX_NAME,
        body: {
          track_total_hits: true,
          size,
          query,
          sort: this.buildSort(orders),
          ...(search_after ? { search_after } : { from }),
          aggs: {
            categories: {
              composite: {
                size: BLOG_POST_AGGREGATION_MAX_SIZE,
                sources: [{ category: { terms: { field: 'category' } } }],
              },
            },
          },
        },
      });

      const { hits, total: totalHits } = body.hits;
      const total = (totalHits as TotalHits)?.value ?? 0;
      const totalPages = Math.ceil(total / size);
      const hasMorePages = page < totalPages;
      const lastSort = (hits.at(-1) as any)?.sort;

      this.logQueryDuration(startTime, query);

      return {
        blogPosts: hits.map(({ _source }) => BlogPostMapper.toDomain(_source)),
        filters: body.aggregations && this.resolverFiltersResponse(body.aggregations),
        page,
        take: size,
        nextToken: hasMorePages && lastSort ? opensearchNextTokenResolver(lastSort) : undefined,
        total,
        totalPages,
      };
    } catch (error) {
      this.logger.error({ msg: `Error in BlogPostOpenSearchRepository.matching`, error });
      throw new AppError(ErrorTypes.BAD_REQUEST, 'Database unavailable', 'ERR_DATABASE');
    }
  }

  private buildFilters(filters: BlogPostSearchMatchingFilters): QueryContainer[] {
    const queryFilters: QueryContainer[] = [];

    if (filters.q) {
      queryFilters.push({
        bool: {
          should: [
            { match: { 'title.search': { query: filters.q, operator: 'and', boost: 5 } } },
            { match: { 'content.excerpt': { query: filters.q, operator: 'and', boost: 3 } } },
            {
              match: { 'content.contentMarkdown': { query: filters.q, operator: 'and', boost: 1 } },
            },
          ],
          minimum_should_match: 1,
        },
      });
    }

    if (filters.category) {
      queryFilters.push({ term: { category: { value: filters.category, boost: 0 } } });
    }

    if (filters.status) {
      queryFilters.push({ term: { status: { value: filters.status, boost: 0 } } });
    }

    if (filters.deleted !== undefined) {
      queryFilters.push({ term: { deleted: { value: filters.deleted, boost: 0 } } });
    }

    return queryFilters;
  }

  private buildSort(orders: string[]): SortOptions[] {
    const sort: SortOptions[] = [];

    if (orders.includes(BlogPostSortField.PUBLISHED_AT)) {
      sort.push({ publishedAt: { order: 'desc', missing: '_last' } });
    }

    sort.push({ _id: 'asc' });
    return sort;
  }

  private resolverFiltersResponse(
    aggregations: Record<string, any>
  ): FilterSearchResponse['filters'] {
    return {
      categories: aggregations.categories?.buckets.map((b: any) => b.key.category) ?? [],
    };
  }

  async create(input: BlogPostSearchCreateInput): Promise<void> {
    try {
      const client = await this.getClient();

      await client.index({
        index: BLOG_POST_INDEX_NAME,
        id: input.id,
        body: BlogPostMapper.toCreateSearchPersistence(input),
      });
    } catch (error) {
      this.logger.error({ msg: `Error in BlogPostOpenSearchRepository.create`, error });
      throw new AppError(ErrorTypes.BAD_REQUEST, 'Database unavailable', 'ERR_DATABASE');
    }
  }

  async update(input: BlogPostSearchUpdateInput): Promise<void> {
    try {
      const client = await this.getClient();

      await client.update({
        index: BLOG_POST_INDEX_NAME,
        id: input.id,
        body: {
          doc: BlogPostMapper.toUpdateSearchPersistence(input),
          doc_as_upsert: true,
        },
        retry_on_conflict: 3,
      });
    } catch (error) {
      this.logger.error({ msg: `Error in BlogPostOpenSearchRepository.update`, error });
      throw new AppError(ErrorTypes.BAD_REQUEST, 'Database unavailable', 'ERR_DATABASE');
    }
  }

  async delete(id: string): Promise<void> {
    try {
      const client = await this.getClient();

      await client.delete({ index: BLOG_POST_INDEX_NAME, id });
    } catch (error: any) {
      if (error?.meta?.statusCode === 404) return;

      this.logger.error({ msg: `Error in BlogPostOpenSearchRepository.delete`, error });
      throw new AppError(ErrorTypes.BAD_REQUEST, 'Database unavailable', 'ERR_DATABASE');
    }
  }

  private logQueryDuration(startTime: [number, number], query: unknown): void {
    const [seconds, nanoseconds] = process.hrtime(startTime);
    const milliseconds = seconds * 1000 + nanoseconds / 1e6;

    this.logger.info({ msg: `Query executed in ${milliseconds.toFixed(2)}ms`, query });
  }
}
