import { Injectable } from '@nestjs/common';
import * as AWS from 'aws-sdk';
import { v4 as uuidv4 } from 'uuid';
import { fromIni } from '@aws-sdk/credential-providers';
import { HttpRequest } from '@smithy/protocol-http';
import {
  getSignedUrl,
  S3RequestPresigner,
} from '@aws-sdk/s3-request-presigner';
import { parseUrl } from '@smithy/url-parser';
import { formatUrl } from '@aws-sdk/util-format-url';
import { Hash } from '@smithy/hash-node';
import { ConfigurationService } from '@shared/configuration/configuration.service';
import { PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { LoggerService } from '@shared/logger/logger';

@Injectable()
export class S3Service {
  private readonly logger = new LoggerService(S3Service.name);
  private s3: AWS.S3;
  private pss3: S3Client;

  constructor(private configurationService: ConfigurationService) {
    this.s3 = new AWS.S3({
      signatureVersion: 'v4',
      region: this.configurationService.s3().region,
    });
    this.pss3 = new S3Client({ region: this.configurationService.s3().region });
  }

  async uploadBase64Image(base64String: string): Promise<string> {
    const base64Data = Buffer.from(base64String, 'base64');

    const params: AWS.S3.PutObjectRequest = {
      Bucket: 'task-comment-images',
      Key: uuidv4(),
      Body: base64Data,
      ACL: 'public-read',
      ContentType: 'image/jpeg',
    };

    try {
      const response = await this.s3.upload(params).promise();
      this.logger.Log('File uploaded successfully:', response.Location);
      return response.Location;
    } catch (error) {
      this.logger.Error('Error uploading file:', error);
      throw error;
    }
  }

  async listBuckets(): Promise<AWS.S3.Bucket[]> {
    const data = await this.s3.listBuckets().promise();
    return data.Buckets as AWS.S3.Bucket[];
  }

  async getPresignedUploadUri(
    bucket: string,
    region: string,
    key: string,
  ): Promise<string> {
    const url = parseUrl(`https://${bucket}.s3.${region}.amazonaws.com/${key}`);

    const presigner = new S3RequestPresigner({
      credentials: fromIni(),
      region,
      sha256: Hash.bind(null, 'sha256'),
    });

    const signedUrlObject = await presigner.presign(
      new HttpRequest({ ...url, method: 'PUT' }),
    );
    return formatUrl(signedUrlObject);
  }

  async getPresignedUploadURLWithMetaData(
    bucket: string,
    key: string,
    expiry: number,
    contentType: string,
    metaData: Record<string, string>,
  ): Promise<string> {
    const cmd = new PutObjectCommand({
      Bucket: bucket,
      Key: key,
      ContentType: contentType,
      Metadata: metaData,
    });

    return await getSignedUrl(this.pss3, cmd, {
      expiresIn: expiry,
    });
  }

  async getPresignedDowanloadUri(
    bucket: string,
    region: string,
    key: string,
  ): Promise<string> {
    const url = parseUrl(`https://${bucket}.s3.${region}.amazonaws.com/${key}`);
    const presigner = new S3RequestPresigner({
      credentials: fromIni(),
      region,
      sha256: Hash.bind(null, 'sha256'),
    });

    const signedUrlObject = await presigner.presign(new HttpRequest(url));
    return formatUrl(signedUrlObject);
  }

  async getObject(bucket: string, key: string) {
    return this.s3
      .getObject({
        Bucket: bucket,
        Key: key,
      })
      .promise();
  }

  async uploadFile(
    filePath: string,
    uploadObject: AWS.S3.PutObjectRequest,
  ): Promise<any> {
    try {
      const upload = this.s3.upload(uploadObject);

      await upload.promise();
      this.logger.Log('file has uploaded to s3');
    } catch (err) {
      throw err;
    }
  }

  async deleteObject(bucket: string, key: string): Promise<any> {
    const cmd = {
      Bucket: bucket,
      Key: key,
    };

    return await this.s3.deleteObject(cmd).promise();
  }

  async getObjectURL(
    bucket: string,
    key: string,
    expires: number = 86400, // seconds in 24 hours
  ): Promise<any> {
    return this.s3.getSignedUrl('getObject', {
      Bucket: bucket,
      Key: key,
      Expires: expires,
    });
  }
}
