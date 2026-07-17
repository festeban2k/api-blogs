export interface ConfigBucket {
  key: string;
  contentType: string;
}

export interface ObjectStorage {
  saveBuffer(buffer: Buffer, config: ConfigBucket): Promise<void>;
}
