import {
  S3Client,
  PutObjectCommand,
  PutObjectCommandOutput,
  GetObjectCommand,
  DeleteObjectCommand,
} from '@aws-sdk/client-s3';
import { Injectable } from '@nestjs/common';
import { v4 as uuid } from 'uuid';
import { ConfigService } from '@nestjs/config';
import { Readable } from 'stream';
import { getFileExtension } from 'src/utils/helper.utils';
import { getS3ObjectPublicUrl } from 'src/utils/s3.utils';
import { S3Bucket } from '../enums/s3_bucket.enum';
import { InternalErrorException } from '../exceptions/http/internal-error.exception';
import { WinstonLoggerService } from './winston-logger.service';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

@Injectable()
export default class S3Service {
  private s3: S3Client;
  private region: string;
  constructor(
    private readonly configService: ConfigService,
    private readonly logger: WinstonLoggerService,
  ) {
    this.region = this.configService.get<string>('AWS_REGION') as string;
    this.s3 = new S3Client({
      region: this.region,
      useAccelerateEndpoint: true,
    });
  }

  async getSingleFileUrlAsync(
    Body: Buffer,
    Bucket: S3Bucket,
    Key: string,
  ): Promise<string> {
    const putObjectCommand = new PutObjectCommand({
      Body,
      Bucket,
      Key,
    });

    const { $metadata } = await this.s3.send(putObjectCommand);

    if ($metadata.httpStatusCode !== 200) {
      const message = `file: ${Key} uploading failed`;
      this.logger.error(message);
      throw new InternalErrorException(message);
    }

    const imageUrl = getS3ObjectPublicUrl(Bucket, Key, this.region);

    return imageUrl;
  }

  async uploadSingle(
    Key: string,
    Body: Buffer,
    Bucket: S3Bucket,
  ): Promise<PutObjectCommandOutput> {
    const putObjectCommand = new PutObjectCommand({
      Body,
      Bucket,
      Key,
    });

    const result = await this.s3.send(putObjectCommand);

    if (result.$metadata.httpStatusCode !== 200) {
      const message = `${Key} upload failed: PutObjectCommand with Request ID "${result.$metadata.requestId}" did not return a successful response.`;
      this.logger.error(message);
      throw new Error(message);
    }

    return result;
  }

  getSingleFileUrl(file: Express.Multer.File, Bucket: S3Bucket): string {
    const sessionId = uuid();
    const Key = `${sessionId}_${file.originalname}`;
    const putObjectCommand = new PutObjectCommand({
      Body: file.buffer,
      Bucket,
      Key,
    });
    this.s3.send(putObjectCommand).then((v) => {
      if (v.$metadata.httpStatusCode !== 200) {
        const message = `file: ${Key} retrieving failed`;
        this.logger.error(message);
        throw new Error(message);
      }
    });
    return getS3ObjectPublicUrl(Bucket, Key, this.region);
  }

  async getFileBuffer(Key: string, Bucket: S3Bucket): Promise<Buffer> {
    try {
      const getObjectParams = {
        Bucket,
        Key,
      };

      const command = new GetObjectCommand(getObjectParams);
      const { Body } = await this.s3.send(command);

      if (Body instanceof Readable) {
        const uInt8Array = await Body.transformToByteArray();
        return Buffer.from(uInt8Array);
      } else {
        const message = 'Unexpected response body from S3';
        this.logger.error(message);
        throw new Error(message);
      }
    } catch (error) {
      const message = `Error retrieving file from S3: ${error?.message}`;
      this.logger.error(message);
      throw new Error(message);
    }
  }

  getUrlFromBuffer(Body: Buffer, Key: string, Bucket: S3Bucket) {
    const putObjectCommand = new PutObjectCommand({
      Body,
      Bucket,
      Key,
    });

    this.s3.send(putObjectCommand).then((v) => {
      if (v.$metadata.httpStatusCode !== 200) {
        const message = `file: ${Key} uploading failed`;
        this.logger.error(message);
      }
    });

    const imageUrl = getS3ObjectPublicUrl(Bucket, Key, this.region);

    return imageUrl;
  }

  async getUrlFromBufferAsync(Body: Buffer, Key: string, Bucket: S3Bucket) {
    const putObjectCommand = new PutObjectCommand({
      Body,
      Bucket,
      Key,
    });

    const { $metadata } = await this.s3.send(putObjectCommand);

    if ($metadata.httpStatusCode !== 200) {
      const message = `file: ${Key} uploading failed`;
      this.logger.error(message);
      throw new Error(message);
    }

    const imageUrl = getS3ObjectPublicUrl(Bucket, Key, this.region);

    return imageUrl;
  }

  async deleteObject(Key: string, Bucket: S3Bucket): Promise<void> {
    const deleteObjectCmd = new DeleteObjectCommand({
      Bucket,
      Key,
    });
    const result = await this.s3.send(deleteObjectCmd);

    if (result.$metadata.httpStatusCode !== 204) {
      const message = `file: ${Key} deleting failed`;
      this.logger.error(message);
      throw new Error(message);
    }

    this.logger.log(`file: ${Key} deleted successfully`);
  }

  async uploadMutiple(
    files: {
      key: string;
      body: Buffer | Buffer<ArrayBufferLike>;
      bucket: S3Bucket;
    }[],
  ): Promise<PutObjectCommandOutput[]> {
    const uploadPromises = files.map((e) =>
      this.uploadSingle(e.key, e.body, e.bucket),
    );

    const results = await Promise.all(uploadPromises);

    return results;
  }

  async deleteSingleFile(Key: string, Bucket: S3Bucket) {
    const command = new DeleteObjectCommand({
      Bucket,
      Key,
    });

    const response = await this.s3.send(command);

    if (response.$metadata.httpStatusCode !== 204) {
      const message = `S3Service: ${Key} deletion failed`;
      this.logger.error(message);
      throw new Error(message);
    }

    return response;
  }

  async getSignedUrlFromKey(key: string, bucket: S3Bucket, expiresIn: number = 300) {
    const cmd = new GetObjectCommand({
      Bucket: bucket,
      Key: key
    });
    return getSignedUrl(this.s3, cmd, { expiresIn })
  }
}
