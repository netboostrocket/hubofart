import OpenAI from 'openai';
import Logger from './logger';
import fs from 'fs';

interface ArtworkMetadata {
  title: string;
  description: string;
  artisticStyle: string;
  suggestedCollection: string;
  keywords: string;
}

/**
 * OpenAI Helper for AI-powered artwork analysis
 */
export default class OpenAIHelper {
  private logger: Logger;
  private openai: OpenAI | null = null;

  constructor(logger: Logger) {
    this.logger = logger;

    // Initialize OpenAI only if API key is available
    const apiKey = process.env.OPENAI_API_KEY;
    if (apiKey) {
      this.openai = new OpenAI({ apiKey });
    } else {
      this.logger.warn('OpenAI API key not found. AI features will use fallback mode.');
    }
  }

  /**
   * Analyze artwork and generate metadata using GPT-4 Vision
   */
  async analyzeArtwork(
    imagePath: string,
    colors: { dominant: string; vibrant: string }
  ): Promise<ArtworkMetadata> {
    try {
      // If OpenAI is not available, return fallback metadata
      if (!this.openai) {
        return this.generateFallbackMetadata(colors);
      }

      // Read image as base64
      const imageBuffer = fs.readFileSync(imagePath);
      const base64Image = imageBuffer.toString('base64');
      const mimeType = this.getMimeType(imagePath);

      const response = await this.openai.chat.completions.create({
        model: 'gpt-4o',
        messages: [
          {
            role: 'user',
            content: [
              {
                type: 'text',
                text: `Analyze this artwork and provide the following information in JSON format:
{
  "title": "A creative, engaging title for this artwork (3-6 words)",
  "description": "A detailed, artistic description (2-3 sentences, 40-60 words)",
  "artisticStyle": "The primary artistic style (e.g., Abstract, Minimalist, Contemporary, etc.)",
  "suggestedCollection": "The best collection category (e.g., Abstract, Nature, Urban, Minimalist, etc.)",
  "keywords": "Comma-separated relevant keywords (8-12 keywords)"
}

Focus on what makes this artwork unique and appealing. Be creative and descriptive.`,
              },
              {
                type: 'image_url',
                image_url: {
                  url: `data:${mimeType};base64,${base64Image}`,
                },
              },
            ],
          },
        ],
        max_tokens: 500,
        temperature: 0.7,
      });

      const content = response.choices[0]?.message?.content;
      if (!content) {
        this.logger.warn('No response from OpenAI, using fallback');
        return this.generateFallbackMetadata(colors);
      }

      // Parse JSON response
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const metadata = JSON.parse(jsonMatch[0]);
        this.logger.success('AI metadata generated successfully');
        return metadata;
      }

      this.logger.warn('Could not parse OpenAI response, using fallback');
      return this.generateFallbackMetadata(colors);
    } catch (error) {
      this.logger.error('Error analyzing artwork with OpenAI:', error);
      return this.generateFallbackMetadata(colors);
    }
  }

  /**
   * Generate fallback metadata when AI is not available
   */
  private generateFallbackMetadata(colors: { dominant: string; vibrant: string }): ArtworkMetadata {
    const timestamp = Date.now();
    const styles = ['Abstract', 'Contemporary', 'Modern', 'Minimalist', 'Vibrant'];
    const collections = ['Abstract Art', 'Contemporary', 'Modern Art', 'Vibrant Colors'];

    const randomStyle = styles[Math.floor(Math.random() * styles.length)];
    const randomCollection = collections[Math.floor(Math.random() * collections.length)];

    return {
      title: `${randomStyle} Artwork ${timestamp}`,
      description: `A beautiful ${randomStyle.toLowerCase()} piece featuring rich colors and dynamic composition. This artwork combines modern aesthetics with timeless appeal, perfect for contemporary spaces.`,
      artisticStyle: randomStyle,
      suggestedCollection: randomCollection,
      keywords: `${randomStyle.toLowerCase()},modern art,contemporary,abstract,wall art,home decor,colorful,artistic,unique,original`,
    };
  }

  /**
   * Get MIME type from file path
   */
  private getMimeType(filePath: string): string {
    const ext = filePath.toLowerCase().split('.').pop();
    const mimeTypes: Record<string, string> = {
      jpg: 'image/jpeg',
      jpeg: 'image/jpeg',
      png: 'image/png',
      webp: 'image/webp',
      gif: 'image/gif',
    };
    return mimeTypes[ext || 'jpeg'] || 'image/jpeg';
  }
}
