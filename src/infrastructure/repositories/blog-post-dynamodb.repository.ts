import {
  DynamoDBClient,
  GetItemCommand,
  PutItemCommand,
  UpdateItemCommand,
} from '@aws-sdk/client-dynamodb';
import { marshall, unmarshall } from '@aws-sdk/util-dynamodb';

import { AppError, Criteria, ErrorTypes, RequestProvider } from '@doorman-soft/lb-domain';
import {
  DynamoDbCriteriaConverter,
  dynamodbFilterDeleted,
  dynamodbNextTokenResolver,
} from '@doorman-soft/lb-dynamodb';
import { Logger } from '@doorman-soft/lb-logger';

import { BlogPost } from '@domain/aggregate/blog-post.aggregate';
import { Config } from '@domain/config';
import { BlogPostRepository, FilterResponse } from '@domain/repositories/blog-post.repository';
import { BlogPostMapper } from '@infrastructure/mappers/blog-post.mapper';

export class BlogPostDynamoDbRepository implements BlogPostRepository {
  private readonly tableName: string;

  constructor(
    private readonly config: Config,
    private readonly logger: Logger,
    private readonly dynamoDbCriteriaConverter: DynamoDbCriteriaConverter,
    private readonly requestProvider: RequestProvider,
    private readonly dynamoDb: DynamoDBClient
  ) {
    this.tableName = this.config.BLOG_TABLE_NAME;
  }

  async getById(id: string): Promise<BlogPost | null> {
    try {
      const params = {
        TableName: this.tableName,
        Key: marshall({ id }, { removeUndefinedValues: true }),
      };

      const { Item } = await this.dynamoDb.send(new GetItemCommand(params));
      return Item ? BlogPostMapper.toDomain(unmarshall(Item)) : null;
    } catch (error: any) {
      this.logger.error({ msg: 'Error in BlogPostRepository of getById', error });
      throw new AppError(ErrorTypes.BAD_REQUEST, 'Database unavailable', 'ERR_DATABASE');
    }
  }

  async matching(criteria: Criteria): Promise<FilterResponse> {
    try {
      !criteria.includeDeleted && criteria.filters.filters.push(dynamodbFilterDeleted());

      const { command, limit } = this.dynamoDbCriteriaConverter.convert({
        tableName: this.tableName,
        criteria,
        partitionKey: 'id',
        secondaryIndexes: [
          {
            name: 'GSI-BlogPost-Slug',
            partitionKey: 'slug',
          },
          {
            name: 'GSI-BlogPost-Status',
            partitionKey: 'status',
            sortKey: 'publishedAt',
          },
        ],
      });

      const { Items = [], LastEvaluatedKey } = await this.dynamoDb.send(command);

      return {
        blogPosts: Items.map((item) => BlogPostMapper.toDomain(unmarshall(item))),
        nextToken: dynamodbNextTokenResolver(LastEvaluatedKey),
        take: limit,
      };
    } catch (error: any) {
      this.logger.error({ msg: 'Error in BlogPostRepository of matching', error });
      throw new AppError(ErrorTypes.BAD_REQUEST, 'Database unavailable', 'ERR_DATABASE');
    }
  }

  async create(input: BlogPost): Promise<void> {
    try {
      input.createNewEntryAudit(this.requestProvider.get()?.user?.name);

      await this.dynamoDb.send(
        new PutItemCommand({
          TableName: this.tableName,
          Item: marshall(BlogPostMapper.toCreatePersistence(input), {
            removeUndefinedValues: true,
          }),
        })
      );
    } catch (error: any) {
      this.logger.error({ msg: `Error in BlogPostRepository of create`, error });
      throw new AppError(ErrorTypes.BAD_REQUEST, 'Database unavailable', 'ERR_DATABASE');
    }
  }

  async update(input: BlogPost): Promise<void> {
    try {
      input.createUpdateEntryAudit(this.requestProvider.get()?.user?.name);

      const fields = [],
        names: Record<string, string> = {},
        values: Record<string, unknown> = {};

      for (const [key, value] of Object.entries(BlogPostMapper.toUpdatePersistence(input))) {
        fields.push(`#${key} = :${key}`);
        names[`#${key}`] = key;
        values[`:${key}`] = value;
      }

      await this.dynamoDb.send(
        new UpdateItemCommand({
          TableName: this.tableName,
          Key: marshall({ id: input.id }, { removeUndefinedValues: true }),
          UpdateExpression: `set ${fields.join(', ')}`,
          ExpressionAttributeNames: names,
          ExpressionAttributeValues: marshall(values, { removeUndefinedValues: true }),
        })
      );
    } catch (error: any) {
      this.logger.error({ msg: `Error in BlogPostRepository of update`, error });
      throw new AppError(ErrorTypes.BAD_REQUEST, 'Database unavailable', 'ERR_DATABASE');
    }
  }

  async delete(id: string, deletedBy?: string): Promise<void> {
    try {
      await this.dynamoDb.send(
        new UpdateItemCommand({
          TableName: this.tableName,
          Key: marshall({ id }, { removeUndefinedValues: true }),
          UpdateExpression:
            'set #deleted = :deleted, #deletedAt = :deletedAt, #deletedBy = :deletedBy',
          ExpressionAttributeNames: {
            '#deleted': 'deleted',
            '#deletedAt': 'deletedAt',
            '#deletedBy': 'deletedBy',
          },
          ExpressionAttributeValues: marshall(
            { deleted: true, deletedAt: new Date().toISOString(), deletedBy },
            { removeUndefinedValues: true }
          ),
        })
      );
    } catch (error: any) {
      this.logger.error({ msg: `Error in BlogPostRepository of delete`, error });
      throw new AppError(ErrorTypes.BAD_REQUEST, 'Database unavailable', 'ERR_DATABASE');
    }
  }
}
