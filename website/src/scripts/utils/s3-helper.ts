import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import fs from 'fs';
import path from 'path';
import Logger from './logger';

/**
 * S3 Helper for uploading files to AWS S3
 */
export default class S3Helper {
  private logger: Logger;
  private s3Client: S3Client | null = null;
  private bucketName: string | null = null;
  private region: string | null = null;

  constructor(logger: Logger) {
    this.logger = logger;

    // Initialize S3 client only if credentials are available
    const accessKeyId = process.env.AWS_ACCESS_KEY_ID;
    const secretAccessKey = process.env.AWS_SECRET_ACCESS_KEY;
    const region = process.env.AWS_REGION || 'us-east-1';
    const bucketName = process.env.AWS_S3_BUCKET_NAME;

    if (accessKeyId && secretAccessKey && bucketName) {
      this.s3Client = new S3Client({
        region,
        credentials: {
          accessKeyId,
          secretAccessKey,
        },
      });
      this.bucketName = bucketName;
      this.region = region;
      this.logger.info('S3Helper initialized with AWS credentials');
    } else {
      this.logger.warn('AWS credentials not found. S3 uploads will use local storage fallback.');
    }
  }

  /**
   * Generate S3 key for artwork
   */
  generateArtworkKey(filename: string, folder: string = 'artwork'): string {
    const timestamp = Date.now();
    const extension = path.extname(filename);
    const baseName = path.basename(filename, extension);
    const sanitizedName = baseName.replace(/[^a-zA-Z0-9-_]/g, '_');

    return `${folder}/${timestamp}-${sanitizedName}${extension}`;
  }

  /**
   * Upload file to S3 or fallback to local storage
   */
  async uploadFile(
    filePath: string,
    s3Key: string,
    contentType: string = 'application/octet-stream'
  ): Promise<string> {
    try {
      // If S3 is configured, upload to S3
      if (this.s3Client && this.bucketName) {
        return await this.uploadToS3(filePath, s3Key, contentType);
      }

      // Fallback: Use local public directory
      return await this.uploadToLocalStorage(filePath, s3Key);
    } catch (error) {
      this.logger.error('Error uploading file:', error);
      throw error;
    }
  }

  /**
   * Upload file to AWS S3
   */
  private async uploadToS3(
    filePath: string,
    s3Key: string,
    contentType: string
  ): Promise<string> {
    if (!this.s3Client || !this.bucketName) {
      throw new Error('S3 client not initialized');
    }

    const fileContent = fs.readFileSync(filePath);

    const command = new PutObjectCommand({
      Bucket: this.bucketName,
      Key: s3Key,
      Body: fileContent,
      ContentType: contentType,
      ACL: 'public-read',
    });

    await this.s3Client.send(command);

    const url = `https://${this.bucketName}.s3.${this.region}.amazonaws.com/${s3Key}`;
    this.logger.success(`File uploaded to S3: ${url}`);
    return url;
  }

  /**
   * Fallback: Copy file to public directory
   */
  private async uploadToLocalStorage(filePath: string, s3Key: string): Promise<string> {
    const publicDir = path.join(process.cwd(), 'public', 'uploads');
    const relativePath = s3Key.replace(/^artwork\//, '');
    const targetPath = path.join(publicDir, relativePath);

    // Ensure directory exists
    const targetDir = path.dirname(targetPath);
    if (!fs.existsSync(targetDir)) {
      fs.mkdirSync(targetDir, { recursive: true });
    }

    // Copy file
    fs.copyFileSync(filePath, targetPath);

    const url = `/uploads/${relativePath}`;
    this.logger.info(`File copied to local storage: ${url}`);
    return url;
  }

  /**
   * Generate public URL for S3 object
   */
  getPublicUrl(s3Key: string): string {
    if (this.bucketName && this.region) {
      return `https://${this.bucketName}.s3.${this.region}.amazonaws.com/${s3Key}`;
    }

    // Fallback to local URL
    const relativePath = s3Key.replace(/^artwork\//, '');
    return `/uploads/${relativePath}`;
  }
}
