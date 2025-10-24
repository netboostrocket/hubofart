/**
 * Mockup Generator Utility
 * Composites artwork images onto room backgrounds to create realistic mockups
 */

import { createCanvas, loadImage, Image, Canvas } from 'canvas';
import sharp from 'sharp';
import fs from 'fs';
import path from 'path';
import Logger from './logger';
import { RoomTemplate } from './room-templates';

export interface MockupOptions {
  artworkPath: string;
  template: RoomTemplate;
  outputPath: string;
  outputWidth?: number;
  outputHeight?: number;
  quality?: number;
}

export interface MockupResult {
  outputPath: string;
  width: number;
  height: number;
  fileSize: number;
  template: string;
}

export class MockupGenerator {
  private logger: Logger;
  private defaultWidth: number = 1920;
  private defaultHeight: number = 1080;

  constructor(logger: Logger) {
    this.logger = logger;
  }

  /**
   * Generate a single mockup
   */
  async generateMockup(options: MockupOptions): Promise<MockupResult> {
    try {
      this.logger.debug(`Generating mockup for ${options.artworkPath}`);

      const width = options.outputWidth || this.defaultWidth;
      const height = options.outputHeight || this.defaultHeight;

      // Create canvas
      const canvas = createCanvas(width, height);
      const ctx = canvas.getContext('2d');

      // Load or generate background
      const background = await this.getBackground(options.template, width, height);
      ctx.drawImage(background, 0, 0, width, height);

      // Load artwork
      const artworkImage = await loadImage(options.artworkPath);

      // Calculate artwork dimensions and position
      const placement = this.calculatePlacement(
        artworkImage,
        options.template,
        width,
        height
      );

      // Draw artwork with perspective (simplified - draw as rectangle for now)
      ctx.save();

      // Apply lighting adjustments
      ctx.filter = this.getLightingFilter(options.template.lighting);

      // Draw artwork
      ctx.drawImage(
        artworkImage,
        placement.x,
        placement.y,
        placement.width,
        placement.height
      );

      // Add shadow if enabled
      if (options.template.lighting.shadows) {
        this.addShadow(ctx, placement);
      }

      ctx.restore();

      // Add subtle frame/mat
      this.addFrame(ctx, placement);

      // Convert canvas to buffer
      const buffer = canvas.toBuffer('image/png');

      // Optimize with sharp and save as WebP
      await sharp(buffer)
        .webp({ quality: options.quality || 85 })
        .toFile(options.outputPath);

      // Get file stats
      const stats = fs.statSync(options.outputPath);

      this.logger.debug(`Mockup generated: ${options.outputPath}`);

      return {
        outputPath: options.outputPath,
        width,
        height,
        fileSize: stats.size,
        template: options.template.id,
      };
    } catch (error: any) {
      this.logger.error(`Failed to generate mockup`, error);
      throw error;
    }
  }

  /**
   * Generate multiple mockups for one artwork
   */
  async generateMultipleMockups(
    artworkPath: string,
    templates: RoomTemplate[],
    outputDir: string,
    baseFilename: string
  ): Promise<MockupResult[]> {
    this.logger.info(`Generating ${templates.length} mockups for ${baseFilename}`);

    const results: MockupResult[] = [];

    for (let i = 0; i < templates.length; i++) {
      const template = templates[i];
      const outputFilename = `${baseFilename}-${template.id}.webp`;
      const outputPath = path.join(outputDir, outputFilename);

      try {
        const result = await this.generateMockup({
          artworkPath,
          template,
          outputPath,
        });

        results.push(result);
        this.logger.debug(`  ✓ ${template.name}`);
      } catch (error: any) {
        this.logger.error(`  ✗ Failed to generate ${template.name}:`, error.message);
      }
    }

    return results;
  }

  /**
   * Get or generate background image
   */
  private async getBackground(
    template: RoomTemplate,
    width: number,
    height: number
  ): Promise<Image | Canvas> {
    try {
      // Try to load actual room photo
      const imagePath = path.join(process.cwd(), 'public', template.baseImageUrl);

      if (fs.existsSync(imagePath)) {
        return await loadImage(imagePath);
      }

      // Fallback: generate gradient background based on room style
      return this.generateGradientBackground(template, width, height);
    } catch (error) {
      // Fallback to generated background
      return this.generateGradientBackground(template, width, height);
    }
  }

  /**
   * Generate gradient background as fallback
   */
  private generateGradientBackground(
    template: RoomTemplate,
    width: number,
    height: number
  ): Canvas {
    const canvas = createCanvas(width, height);
    const ctx = canvas.getContext('2d');

    // Define color schemes based on room style
    const colorSchemes = {
      modern: ['#f5f5f5', '#e8e8e8'],
      contemporary: ['#f0f0f0', '#d5d5d5'],
      minimal: ['#ffffff', '#f8f8f8'],
      industrial: ['#4a4a4a', '#2a2a2a'],
      bohemian: ['#f4e8d8', '#e8d5c0'],
      traditional: ['#e8e0d5', '#d5c8b8'],
    };

    const colors = colorSchemes[template.style] || ['#f5f5f5', '#e0e0e0'];

    // Create gradient
    const gradient = ctx.createLinearGradient(0, 0, 0, height);
    gradient.addColorStop(0, colors[0]);
    gradient.addColorStop(1, colors[1]);

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);

    // Add subtle texture
    this.addTexture(ctx, width, height);

    return canvas;
  }

  /**
   * Add subtle texture to background
   */
  private addTexture(ctx: any, width: number, height: number) {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.02)';

    for (let i = 0; i < 500; i++) {
      const x = Math.random() * width;
      const y = Math.random() * height;
      const size = Math.random() * 2;

      ctx.fillRect(x, y, size, size);
    }
  }

  /**
   * Calculate artwork placement
   */
  private calculatePlacement(
    artworkImage: Image,
    template: RoomTemplate,
    canvasWidth: number,
    canvasHeight: number
  ): { x: number; y: number; width: number; height: number } {
    const placement = template.artworkPlacement;

    // Calculate maximum dimensions
    const maxWidth = canvasWidth * placement.width;
    const maxHeight = canvasHeight * placement.maxHeight;

    // Calculate artwork aspect ratio
    const artworkRatio = artworkImage.width / artworkImage.height;

    // Determine final dimensions maintaining aspect ratio
    let finalWidth = maxWidth;
    let finalHeight = finalWidth / artworkRatio;

    if (finalHeight > maxHeight) {
      finalHeight = maxHeight;
      finalWidth = finalHeight * artworkRatio;
    }

    // Calculate position (centered on placement point)
    const x = canvasWidth * placement.x - finalWidth / 2;
    const y = canvasHeight * placement.y - finalHeight / 2;

    return {
      x: Math.round(x),
      y: Math.round(y),
      width: Math.round(finalWidth),
      height: Math.round(finalHeight),
    };
  }

  /**
   * Get CSS filter string for lighting adjustments
   */
  private getLightingFilter(lighting: RoomTemplate['lighting']): string {
    const brightness = Math.round(lighting.brightness * 100);
    const contrast = Math.round(lighting.contrast * 100);

    return `brightness(${brightness}%) contrast(${contrast}%)`;
  }

  /**
   * Add shadow to artwork
   */
  private addShadow(
    ctx: any,
    placement: { x: number; y: number; width: number; height: number }
  ) {
    ctx.save();

    // Draw subtle shadow behind artwork
    ctx.shadowColor = 'rgba(0, 0, 0, 0.3)';
    ctx.shadowBlur = 20;
    ctx.shadowOffsetX = 5;
    ctx.shadowOffsetY = 5;

    ctx.fillStyle = 'transparent';
    ctx.fillRect(placement.x, placement.y, placement.width, placement.height);

    ctx.restore();
  }

  /**
   * Add frame/mat around artwork
   */
  private addFrame(
    ctx: any,
    placement: { x: number; y: number; width: number; height: number }
  ) {
    const frameWidth = 8;
    const matWidth = 30;

    // Draw mat (white border)
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(
      placement.x - matWidth,
      placement.y - matWidth,
      placement.width + matWidth * 2,
      placement.height + matWidth * 2
    );

    // Draw frame
    ctx.strokeStyle = '#333333';
    ctx.lineWidth = frameWidth;
    ctx.strokeRect(
      placement.x - matWidth - frameWidth / 2,
      placement.y - matWidth - frameWidth / 2,
      placement.width + matWidth * 2 + frameWidth,
      placement.height + matWidth * 2 + frameWidth
    );

    // Add subtle inner shadow on mat
    ctx.save();
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.1)';
    ctx.lineWidth = 1;
    ctx.strokeRect(
      placement.x - matWidth,
      placement.y - matWidth,
      placement.width + matWidth * 2,
      placement.height + matWidth * 2
    );
    ctx.restore();
  }

  /**
   * Generate batch of mockups
   */
  async generateBatch(
    items: Array<{
      artworkPath: string;
      templates: RoomTemplate[];
      baseFilename: string;
    }>,
    outputDir: string
  ): Promise<MockupResult[]> {
    this.logger.info(`Generating batch of mockups for ${items.length} artworks`);

    const allResults: MockupResult[] = [];

    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      this.logger.info(`\n[${i + 1}/${items.length}] ${item.baseFilename}`);

      const results = await this.generateMultipleMockups(
        item.artworkPath,
        item.templates,
        outputDir,
        item.baseFilename
      );

      allResults.push(...results);
    }

    this.logger.success(`Generated ${allResults.length} mockups total`);

    return allResults;
  }
}

export default MockupGenerator;
