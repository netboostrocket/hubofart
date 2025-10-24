/**
 * AWS S3 Helper Utility
 * Handles uploading images to S3 bucket
 */

import { S3Client, PutObjectCommand, HeadObjectCommand } from '@aws-sdk/client-s3';
import fs from 'fs';
import path from 'path';
import Logger from './logger';

export class S3Helper {
  private s3Client: S3Client;
  private bucketName: string;
  private logger: Logger;
  private region: string;

  constructor(logger: Logger) {
    this.logger = logger;
    this.region = process.env.AWS_REGION || 'us-east-1';
    this.bucketName = process.env.AWS_S3_BUCKET || 'hubofart-assets';

    // Initialize S3 client
    this.s3Client = new S3Client({
      region: this.region,
      credentials: {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID || '',
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || '',
      },
    });

    this.logger.info(`S3Helper initialized for bucket: ${this.bucketName}`);
  }

  /**
   * Upload a file to S3
   */
  async uploadFile(
    localFilePath: string,
    s3Key: string,
    contentType: string = 'image/webp'
  ): Promise<string> {
    try {
      this.logger.debug(`Uploading ${localFilePath} to S3 as ${s3Key}`);

      // Read file
      const fileContent = fs.readFileSync(localFilePath);

      // Upload to S3
      const command = new PutObjectCommand({
        Bucket: this.bucketName,
        Key: s3Key,
        Body: fileContent,
        ContentType: contentType,
        ACL: 'public-read',
        CacheControl: 'max-age=31536000', // 1 year cache
      });

      await this.s3Client.send(command);

      // Construct public URL
      const publicUrl = `https://${this.bucketName}.s3.${this.region}.amazonaws.com/${s3Key}`;

      this.logger.debug(`File uploaded successfully: ${publicUrl}`);

      return publicUrl;
    } catch (error: any) {
      this.logger.error(`Failed to upload file ${localFilePath} to S3`, error);
      throw error;
    }
  }

  /**
   * Check if a file exists in S3
   */
  async fileExists(s3Key: string): Promise<boolean> {
    try {
      const command = new HeadObjectCommand({
        Bucket: this.bucketName,
        Key: s3Key,
      });

      await this.s3Client.send(command);
      return true;
    } catch (error: any) {
      if (error.name === 'NotFound') {
        return false;
      }
      throw error;
    }
  }

  /**
   * Generate S3 key for artwork image
   */
  generateArtworkKey(filename: string, type: 'original' | 'optimized' = 'optimized'): string {
    const timestamp = Date.now();
    const cleanFilename = path.basename(filename).toLowerCase().replace(/\s+/g, '-');
    return `artwork/${type}/${timestamp}-${cleanFilename}`;
  }

  /**
   * Generate S3 key for mockup image
   */
  generateMockupKey(artworkSlug: string, mockupType: string): string {
    const timestamp = Date.now();
    return `mockups/${artworkSlug}/${mockupType}-${timestamp}.webp`;
  }

  /**
   * Get public URL for an S3 key
   */
  getPublicUrl(s3Key: string): string {
    return `https://${this.bucketName}.s3.${this.region}.amazonaws.com/${s3Key}`;
  }

  /**
   * Upload multiple files concurrently
   */
  async uploadMultiple(
    files: Array<{ localPath: string; s3Key: string; contentType?: string }>
  ): Promise<string[]> {
    try {
      this.logger.info(`Uploading ${files.length} files to S3...`);

      const uploadPromises = files.map((file) =>
        this.uploadFile(file.localPath, file.s3Key, file.contentType)
      );

      const urls = await Promise.all(uploadPromises);

      this.logger.success(`Successfully uploaded ${urls.length} files`);

      return urls;
    } catch (error: any) {
      this.logger.error('Failed to upload multiple files', error);
      throw error;
    }
  }
}

export default S3Helper;
