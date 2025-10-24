import sharp from 'sharp';
import Logger from './logger';

interface ColorPalette {
  dominant: string;
  vibrant: string;
  lightVibrant: string;
  darkVibrant: string;
  muted: string;
}

interface ImageDimensions {
  width: number;
  height: number;
}

/**
 * ColorExtractor utility for extracting colors and processing images
 */
export default class ColorExtractor {
  private logger: Logger;

  constructor(logger: Logger) {
    this.logger = logger;
  }

  /**
   * Extract color palette from an image
   */
  async extractColors(imagePath: string): Promise<ColorPalette> {
    try {
      const image = sharp(imagePath);
      const { dominant } = await image.stats();

      // Generate a simple color palette based on the dominant color
      // In a real implementation, you might use a library like node-vibrant
      const dominantHex = this.rgbToHex(dominant.r, dominant.g, dominant.b);

      return {
        dominant: dominantHex,
        vibrant: dominantHex,
        lightVibrant: this.lighten(dominantHex, 20),
        darkVibrant: this.darken(dominantHex, 20),
        muted: this.desaturate(dominantHex, 30),
      };
    } catch (error) {
      this.logger.error('Error extracting colors:', error);
      throw error;
    }
  }

  /**
   * Get image dimensions
   */
  async getImageDimensions(imagePath: string): Promise<ImageDimensions> {
    try {
      const metadata = await sharp(imagePath).metadata();
      return {
        width: metadata.width || 0,
        height: metadata.height || 0,
      };
    } catch (error) {
      this.logger.error('Error getting image dimensions:', error);
      throw error;
    }
  }

  /**
   * Get image orientation based on aspect ratio
   */
  async getOrientation(imagePath: string): Promise<'PORTRAIT' | 'LANDSCAPE' | 'SQUARE'> {
    try {
      const { width, height } = await this.getImageDimensions(imagePath);

      if (width === height) return 'SQUARE';
      if (height > width) return 'PORTRAIT';
      return 'LANDSCAPE';
    } catch (error) {
      this.logger.error('Error determining orientation:', error);
      throw error;
    }
  }

  /**
   * Optimize image by resizing and converting to WebP
   */
  async optimizeImage(
    inputPath: string,
    outputPath: string,
    maxWidth: number = 2400
  ): Promise<void> {
    try {
      await sharp(inputPath)
        .resize(maxWidth, null, {
          fit: 'inside',
          withoutEnlargement: true,
        })
        .webp({ quality: 85 })
        .toFile(outputPath);

      this.logger.info(`Image optimized: ${outputPath}`);
    } catch (error) {
      this.logger.error('Error optimizing image:', error);
      throw error;
    }
  }

  // Helper methods for color manipulation
  private rgbToHex(r: number, g: number, b: number): string {
    return '#' + [r, g, b].map(x => {
      const hex = Math.round(x).toString(16);
      return hex.length === 1 ? '0' + hex : hex;
    }).join('');
  }

  private lighten(hex: string, percent: number): string {
    const rgb = this.hexToRgb(hex);
    if (!rgb) return hex;

    const factor = 1 + (percent / 100);
    return this.rgbToHex(
      Math.min(255, rgb.r * factor),
      Math.min(255, rgb.g * factor),
      Math.min(255, rgb.b * factor)
    );
  }

  private darken(hex: string, percent: number): string {
    const rgb = this.hexToRgb(hex);
    if (!rgb) return hex;

    const factor = 1 - (percent / 100);
    return this.rgbToHex(
      Math.max(0, rgb.r * factor),
      Math.max(0, rgb.g * factor),
      Math.max(0, rgb.b * factor)
    );
  }

  private desaturate(hex: string, percent: number): string {
    const rgb = this.hexToRgb(hex);
    if (!rgb) return hex;

    const gray = (rgb.r + rgb.g + rgb.b) / 3;
    const factor = percent / 100;

    return this.rgbToHex(
      rgb.r + (gray - rgb.r) * factor,
      rgb.g + (gray - rgb.g) * factor,
      rgb.b + (gray - rgb.b) * factor
    );
  }

  private hexToRgb(hex: string): { r: number; g: number; b: number } | null {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? {
      r: parseInt(result[1], 16),
      g: parseInt(result[2], 16),
      b: parseInt(result[3], 16)
    } : null;
  }
}
