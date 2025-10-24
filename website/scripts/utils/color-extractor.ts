/**
 * Color Extractor Utility
 * Extracts dominant color palettes from artwork images
 * Uses node-vibrant for color extraction
 */

import Vibrant from 'node-vibrant';
import sharp from 'sharp';
import Logger from './logger';

interface ColorPalette {
  dominant: string;
  vibrant: string | null;
  lightVibrant: string | null;
  darkVibrant: string | null;
  muted: string | null;
  lightMuted: string | null;
  darkMuted: string | null;
}

export class ColorExtractor {
  private logger: Logger;

  constructor(logger: Logger) {
    this.logger = logger;
  }

  /**
   * Extract color palette from an image file
   */
  async extractColors(imagePath: string): Promise<ColorPalette> {
    try {
      this.logger.debug(`Extracting colors from ${imagePath}`);

      const palette = await Vibrant.from(imagePath).getPalette();

      // Convert palette to hex strings
      const colorPalette: ColorPalette = {
        dominant: palette.Vibrant?.hex || palette.Muted?.hex || '#000000',
        vibrant: palette.Vibrant?.hex || null,
        lightVibrant: palette.LightVibrant?.hex || null,
        darkVibrant: palette.DarkVibrant?.hex || null,
        muted: palette.Muted?.hex || null,
        lightMuted: palette.LightMuted?.hex || null,
        darkMuted: palette.DarkMuted?.hex || null,
      };

      this.logger.debug('Color palette extracted', colorPalette);

      return colorPalette;
    } catch (error: any) {
      this.logger.error(`Failed to extract colors from ${imagePath}`, error);

      // Return default palette on error
      return {
        dominant: '#000000',
        vibrant: null,
        lightVibrant: null,
        darkVibrant: null,
        muted: null,
        lightMuted: null,
        darkMuted: null,
      };
    }
  }

  /**
   * Get image dimensions
   */
  async getImageDimensions(imagePath: string): Promise<{ width: number; height: number }> {
    try {
      const metadata = await sharp(imagePath).metadata();
      return {
        width: metadata.width || 0,
        height: metadata.height || 0,
      };
    } catch (error: any) {
      this.logger.error(`Failed to get dimensions for ${imagePath}`, error);
      return { width: 0, height: 0 };
    }
  }

  /**
   * Optimize image for web (convert to WebP, resize if needed)
   */
  async optimizeImage(
    inputPath: string,
    outputPath: string,
    maxWidth: number = 2400
  ): Promise<void> {
    try {
      this.logger.debug(`Optimizing image: ${inputPath}`);

      const image = sharp(inputPath);
      const metadata = await image.metadata();

      // Resize if image is too large
      if (metadata.width && metadata.width > maxWidth) {
        await image
          .resize(maxWidth, null, {
            fit: 'inside',
            withoutEnlargement: true,
          })
          .webp({ quality: 90 })
          .toFile(outputPath);
      } else {
        await image
          .webp({ quality: 90 })
          .toFile(outputPath);
      }

      this.logger.debug(`Image optimized: ${outputPath}`);
    } catch (error: any) {
      this.logger.error(`Failed to optimize image ${inputPath}`, error);
      throw error;
    }
  }

  /**
   * Determine if image is portrait or landscape
   */
  async getOrientation(imagePath: string): Promise<'portrait' | 'landscape' | 'square'> {
    try {
      const { width, height } = await this.getImageDimensions(imagePath);

      if (width === height) return 'square';
      return width > height ? 'landscape' : 'portrait';
    } catch (error: any) {
      this.logger.error(`Failed to determine orientation for ${imagePath}`, error);
      return 'square';
    }
  }
}

export default ColorExtractor;
