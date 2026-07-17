import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';

import { AppError, ErrorTypes } from '@doorman-soft/lb-domain';
import { Logger } from '@doorman-soft/lb-logger';

import { Config } from '@domain/config';
import { ObjectStorage, ConfigBucket } from '@domain/ports/objectStorage.port';

export class ObjectStorageS3 implements ObjectStorage {
  private readonly client: S3Client;

  constructor(
    private readonly config: Config,
    private readonly logger: Logger
  ) {
    this.client = new S3Client();
  }

  async saveBuffer(buffer: Buffer, config: ConfigBucket): Promise<void> {
    try {
      await this.client.send(
        new PutObjectCommand({
          Bucket: this.config.BUCKET_NAME,
          Key: config.key,
          Body: buffer,
          ContentType: config.contentType,
        })
      );
    } catch (error: any) {
      this.logger.error({
        msg: `Error in ObjectStorageS3 of saveBuffer`,
        error,
      });
      throw new AppError(
        ErrorTypes.BAD_REQUEST,
        `Error save buffer in bucket`,
        'ERR_SAVE_BUFFER_IN_BUCKET'
      );
    }
  }
}
