import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { writeFile } from 'fs/promises';
import { join } from 'path';

export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions);

  if (!session?.user || session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { prompt, style, model } = await request.json();

    if (!prompt) {
      return NextResponse.json({ error: 'Prompt is required' }, { status: 400 });
    }

    // Determine which AI service to use
    const useOpenAI = model === 'dall-e-3' || !model;
    const useDeepSeek = model === 'deepseek';
    const useOpenRouter = model === 'openrouter';

    let imageUrl: string | undefined;
    let aiModel: string;

    if (useOpenAI) {
      // Use OpenAI DALL-E 3
      const openaiApiKey = process.env.OPENAI_API_KEY;

      if (!openaiApiKey) {
        return NextResponse.json({
          error: 'OpenAI API key not configured'
        }, { status: 500 });
      }

      const openaiResponse = await fetch('https://api.openai.com/v1/images/generations', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${openaiApiKey}`,
        },
        body: JSON.stringify({
          model: 'dall-e-3',
          prompt: prompt,
          n: 1,
          size: '1024x1024',
          quality: 'hd',
          style: style || 'vivid',
        }),
      });

      if (!openaiResponse.ok) {
        const errorData = await openaiResponse.json();
        console.error('OpenAI API error:', errorData);
        return NextResponse.json({
          error: 'Failed to generate image',
          details: errorData
        }, { status: 500 });
      }

      const openaiResult = await openaiResponse.json();
      imageUrl = openaiResult.data?.[0]?.url;
      aiModel = 'DALL-E 3';

    } else if (useDeepSeek) {
      // DeepSeek doesn't have native image generation, use for text-to-prompt enhancement
      const deepseekApiKey = process.env.DEEPSEEK_API_KEY || 'sk-cc6cfd63ebd344c3a82f695c1b1b97e8';

      if (!deepseekApiKey) {
        return NextResponse.json({
          error: 'DeepSeek API key not configured'
        }, { status: 500 });
      }

      // Enhance prompt with DeepSeek
      const deepseekResponse = await fetch('https://api.deepseek.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${deepseekApiKey}`,
        },
        body: JSON.stringify({
          model: 'deepseek-chat',
          messages: [
            {
              role: 'system',
              content: 'You are an expert at enhancing image generation prompts. Transform the user\'s prompt into a detailed, artistic description suitable for AI image generation.'
            },
            {
              role: 'user',
              content: prompt
            }
          ],
          max_tokens: 200,
        }),
      });

      const deepseekResult = await deepseekResponse.json();
      const enhancedPrompt = deepseekResult.choices?.[0]?.message?.content || prompt;

      // Use enhanced prompt with PicsArt
      const picsartApiKey = process.env.PICSART_API_KEY || 'paat-e78KDId4OWSzudCtBpg5UUPFB1T';

      const picsartResponse = await fetch('https://api.picsart.io/tools/1.0/ai/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Picsart-API-Key': picsartApiKey,
        },
        body: JSON.stringify({
          prompt: enhancedPrompt,
          style: style || 'photo',
          count: 1,
        }),
      });

      if (!picsartResponse.ok) {
        return NextResponse.json({
          error: 'Failed to generate image with PicsArt'
        }, { status: 500 });
      }

      const picsartResult = await picsartResponse.json();
      imageUrl = picsartResult.data?.[0]?.url;
      aiModel = 'DeepSeek + PicsArt';

    } else if (useOpenRouter) {
      // Use OpenRouter with Stable Diffusion
      const openrouterApiKey = process.env.OPENROUTER_API_KEY || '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';

      if (!openrouterApiKey) {
        return NextResponse.json({
          error: 'OpenRouter API key not configured'
        }, { status: 500 });
      }

      // OpenRouter doesn't support image generation directly
      // Fallback to PicsArt
      const picsartApiKey = process.env.PICSART_API_KEY || 'paat-e78KDId4OWSzudCtBpg5UUPFB1T';

      const picsartResponse = await fetch('https://api.picsart.io/tools/1.0/ai/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Picsart-API-Key': picsartApiKey,
        },
        body: JSON.stringify({
          prompt: prompt,
          style: style || 'photo',
          count: 1,
        }),
      });

      if (!picsartResponse.ok) {
        return NextResponse.json({
          error: 'Failed to generate image with PicsArt'
        }, { status: 500 });
      }

      const picsartResult = await picsartResponse.json();
      imageUrl = picsartResult.data?.[0]?.url;
      aiModel = 'PicsArt';
    }

    if (!imageUrl) {
      return NextResponse.json({
        error: 'No image URL returned from AI service'
      }, { status: 500 });
    }

    // Download generated image
    const imageResponse = await fetch(imageUrl);
    const imageBuffer = await imageResponse.arrayBuffer();

    // Save to public folder
    const filename = `generated-${Date.now()}-${prompt.substring(0, 30).replace(/[^a-z0-9]/gi, '-')}.png`;
    const publicPath = join(process.cwd(), 'public', 'generated', filename);
    await writeFile(publicPath, Buffer.from(imageBuffer));

    return NextResponse.json({
      success: true,
      prompt: prompt,
      style: style,
      model: aiModel,
      imageUrl: `/generated/${filename}`,
      originalUrl: imageUrl,
    });

  } catch (error) {
    console.error('Art generation error:', error);
    return NextResponse.json({
      error: 'Internal server error',
      message: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}
