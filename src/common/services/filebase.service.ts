import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import EnvVariableService from './env-variable.service';

@Injectable()
export default class FilebaseService {
  private s3: S3Client;
  private bucket: string;
  private gateawayUrl: string;
  private region: string;

  constructor(private readonly env: EnvVariableService) {
    this.bucket = this.env.getFilebaseBucket();
    this.gateawayUrl = this.env.getFilebaseGatewayBaseurl();
    this.region = this.env.getFilebaseRegion();
    this.s3 = new S3Client({
      endpoint: 'https://s3.filebase.com',
      region: this.region,
      credentials: {
        accessKeyId: this.env.getFilebaseAccessKey(),
        secretAccessKey: this.env.getFilebaseSecretKey(),
      },
    });
  }

  async uploadFile(Key: string, Body: any) {
    const putObjectCommand = new PutObjectCommand({
      Body,
      Bucket: this.bucket,
      Key,
    });

    let cid = '';
    putObjectCommand.middlewareStack.add(
      (next) => async (args) => {
        const data: any = await next(args);
        if (data.response.statusCode) {
          cid = data.response.headers['x-amz-meta-cid'];
        }
        return data;
      },
      {
        step: 'build',
        name: 'addCidToOutput',
      },
    );

    await this.s3.send(putObjectCommand);
    return cid;
  }

  async getText(src: string) {
    const cid = this.getCidFromUrl(src);
    const rapidSrc = this.getFilebaseGatewayURL(cid);

    let response = await fetch(rapidSrc);
    if (response.status !== 200) {
      response = await fetch(src);
      if (response.status !== 200) throw new Error('Unable to get file');
    }
    return await response.text();
  }

  async getFile(src: string) {
    const cid = this.getCidFromUrl(src);
    const rapidSrc = this.getFilebaseGatewayURL(cid);

    let response = await fetch(rapidSrc);
    if (response.status !== 200) {
      response = await fetch(src);
      if (response.status !== 200) throw new Error('Unable to get file');
    }
    const arrayBuffer = await response.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    return buffer;
  }

  getCidFromUrl(url: string) {
    const cid = url.split('/');
    return cid[cid.length - 1];
  }

  getFilebaseGatewayURL(cid: string) {
    return `${this.gateawayUrl}/${cid}`;
  }
}
