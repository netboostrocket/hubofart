/**
 * OpenAI Helper Utility
 * Uses GPT-4 to generate artistic names and descriptions for artwork
 */

import OpenAI from 'openai';
import fs from 'fs';
import Logger from './logger';

interface ArtworkMetadata {
  title: string;
  description: string;
  keywords: string[];
  suggestedCollection: string;
  artisticStyle: string;
  mood: string;
}

export class OpenAIHelper {
  private openai: OpenAI;
  private logger: Logger;
  private model: string;

  constructor(logger: Logger) {
    this.logger = logger;
    this.model = process.env.OPENAI_MODEL || 'gpt-4-turbo-preview';

    // Initialize OpenAI client
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      throw new Error('OPENAI_API_KEY environment variable is required');
    }

    this.openai = new OpenAI({ apiKey });
    this.logger.info(`OpenAI Helper initialized with model: ${this.model}`);
  }

  /**
   * Analyze image and generate metadata using GPT-4 Vision
   */
  async analyzeArtwork(
    imagePath: string,
    colorPalette: { dominant: string; vibrant: string | null }
  ): Promise<ArtworkMetadata> {
    try {
      this.logger.debug(`Analyzing artwork: ${imagePath}`);

      // Read image and convert to base64
      const imageBuffer = fs.readFileSync(imagePath);
      const base64Image = imageBuffer.toString('base64');
      const mimeType = this.getMimeType(imagePath);

      // Create prompt for GPT-4 Vision
      const prompt = `You are an expert art curator analyzing artwork for an online art gallery called HubOfArt.

Analyze this artwork and provide:

1. **Title**: Create a unique, artistic title (2-4 words). Be creative and evocative. Consider the visual elements, colors, mood, and style.

2. **Description**: Write a compelling 2-3 sentence description that captures the essence of the artwork. Focus on:
   - Visual elements and composition
   - Mood and emotional impact
   - Artistic style and technique
   - What makes it unique

3. **Keywords**: List 5-8 relevant keywords/tags for search and categorization (comma-separated)

4. **Collection**: Suggest which collection this belongs to. Choose from:
   - Abstract Dreams
   - Nature's Palette
   - Urban Rhythms
   - Minimal Zen
   - Bold & Vibrant
   - Ethereal Landscapes
   - Pop Culture
   - Vintage Nostalgia
   - Modern Geometry
   - Organic Forms

5. **Style**: Identify the artistic style (e.g., abstract, surreal, minimalist, impressionist, contemporary, etc.)

6. **Mood**: Describe the mood/feeling (e.g., calm, energetic, mysterious, joyful, contemplative, etc.)

The dominant color in this artwork is ${colorPalette.dominant}${
        colorPalette.vibrant ? ` with vibrant accents of ${colorPalette.vibrant}` : ''
      }.

Return your response in valid JSON format:
{
  "title": "...",
  "description": "...",
  "keywords": ["...", "...", ...],
  "suggestedCollection": "...",
  "artisticStyle": "...",
  "mood": "..."
}`;

      // Call GPT-4 Vision API
      const response = await this.openai.chat.completions.create({
        model: 'gpt-4-vision-preview',
        messages: [
          {
            role: 'user',
            content: [
              { type: 'text', text: prompt },
              {
                type: 'image_url',
                image_url: {
                  url: `data:${mimeType};base64,${base64Image}`,
                  detail: 'high',
                },
              },
            ],
          },
        ],
        max_tokens: 1000,
        temperature: 0.8, // Slightly creative
      });

      const content = response.choices[0]?.message?.content;
      if (!content) {
        throw new Error('No response from OpenAI');
      }

      // Parse JSON response
      const metadata = this.parseMetadataResponse(content);

      this.logger.debug('Artwork metadata generated', metadata);

      return metadata;
    } catch (error: any) {
      this.logger.error(`Failed to analyze artwork ${imagePath}`, error);

      // Return fallback metadata
      return this.generateFallbackMetadata(imagePath);
    }
  }

  /**
   * Generate metadata without vision (text-only fallback)
   */
  async generateMetadataFromColors(
    filename: string,
    colorPalette: { dominant: string; vibrant: string | null }
  ): Promise<ArtworkMetadata> {
    try {
      this.logger.debug(`Generating metadata from colors for ${filename}`);

      const prompt = `Create artistic metadata for a piece of artwork based on its colors.

Dominant color: ${colorPalette.dominant}
${colorPalette.vibrant ? `Vibrant accent: ${colorPalette.vibrant}` : ''}

Generate:
1. A unique, artistic title (2-4 words)
2. A compelling 2-3 sentence description
3. 5-8 relevant keywords
4. Suggested collection (choose from: Abstract Dreams, Nature's Palette, Urban Rhythms, Minimal Zen, Bold & Vibrant, Ethereal Landscapes, Pop Culture, Vintage Nostalgia, Modern Geometry, Organic Forms)
5. Artistic style
6. Mood/feeling

Return valid JSON:
{
  "title": "...",
  "description": "...",
  "keywords": ["...", "...", ...],
  "suggestedCollection": "...",
  "artisticStyle": "...",
  "mood": "..."
}`;

      const response = await this.openai.chat.completions.create({
        model: this.model,
        messages: [{ role: 'user', content: prompt }],
        max_tokens: 800,
        temperature: 0.8,
      });

      const content = response.choices[0]?.message?.content;
      if (!content) {
        throw new Error('No response from OpenAI');
      }

      return this.parseMetadataResponse(content);
    } catch (error: any) {
      this.logger.error('Failed to generate metadata from colors', error);
      return this.generateFallbackMetadata(filename);
    }
  }

  /**
   * Parse JSON response from OpenAI
   */
  private parseMetadataResponse(content: string): ArtworkMetadata {
    try {
      // Extract JSON from markdown code block if present
      const jsonMatch = content.match(/```json\n([\s\S]*?)\n```/) || content.match(/\{[\s\S]*\}/);
      const jsonString = jsonMatch ? (jsonMatch[1] || jsonMatch[0]) : content;

      const parsed = JSON.parse(jsonString);

      return {
        title: parsed.title || 'Untitled Artwork',
        description: parsed.description || 'Beautiful contemporary artwork.',
        keywords: Array.isArray(parsed.keywords) ? parsed.keywords : [],
        suggestedCollection: parsed.suggestedCollection || 'Abstract Dreams',
        artisticStyle: parsed.artisticStyle || 'Contemporary',
        mood: parsed.mood || 'Contemplative',
      };
    } catch (error) {
      this.logger.error('Failed to parse OpenAI response', { content, error });
      throw error;
    }
  }

  /**
   * Generate fallback metadata when AI fails
   */
  private generateFallbackMetadata(filename: string): ArtworkMetadata {
    const baseName = filename.replace(/\.[^/.]+$/, '').replace(/[-_]/g, ' ');
    const titleWords = baseName.split(' ').slice(0, 3).join(' ');

    return {
      title: titleWords || 'Untitled Artwork',
      description:
        'A unique piece of contemporary art that brings color and creativity to any space.',
      keywords: ['art', 'contemporary', 'modern', 'abstract', 'colorful'],
      suggestedCollection: 'Abstract Dreams',
      artisticStyle: 'Contemporary',
      mood: 'Contemplative',
    };
  }

  /**
   * Get MIME type from file extension
   */
  private getMimeType(filename: string): string {
    const ext = filename.toLowerCase().split('.').pop();
    const mimeTypes: Record<string, string> = {
      jpg: 'image/jpeg',
      jpeg: 'image/jpeg',
      png: 'image/png',
      gif: 'image/gif',
      webp: 'image/webp',
    };
    return mimeTypes[ext || 'jpg'] || 'image/jpeg';
  }

  /**
   * Generate multiple metadata in batch with rate limiting
   */
  async generateBatch(
    items: Array<{
      imagePath: string;
      colorPalette: { dominant: string; vibrant: string | null };
    }>,
    delayMs: number = 1000
  ): Promise<ArtworkMetadata[]> {
    this.logger.info(`Generating metadata for ${items.length} artworks...`);

    const results: ArtworkMetadata[] = [];

    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      this.logger.info(`Processing ${i + 1}/${items.length}: ${item.imagePath}`);

      try {
        const metadata = await this.analyzeArtwork(item.imagePath, item.colorPalette);
        results.push(metadata);

        // Rate limiting delay
        if (i < items.length - 1) {
          await new Promise((resolve) => setTimeout(resolve, delayMs));
        }
      } catch (error: any) {
        this.logger.error(`Failed to process ${item.imagePath}`, error);
        results.push(this.generateFallbackMetadata(item.imagePath));
      }
    }

    this.logger.success(`Generated metadata for ${results.length} artworks`);
    return results;
  }
}

export default OpenAIHelper;
