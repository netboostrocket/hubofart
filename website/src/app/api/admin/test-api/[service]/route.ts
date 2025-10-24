import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function GET(
  request: NextRequest,
  { params }: { params: { service: string } }
) {
  const session = await getServerSession(authOptions);

  if (!session?.user || session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { service } = params;

  try {
    let result: any;

    switch (service) {
      case 'picsart':
        result = await testPicsArt();
        break;
      case 'printify':
        result = await testPrintify();
        break;
      case 'printful':
        result = await testPrintful();
        break;
      case 'openai':
        result = await testOpenAI();
        break;
      case 'deepseek':
        result = await testDeepSeek();
        break;
      case 'openrouter':
        result = await testOpenRouter();
        break;
      default:
        return NextResponse.json({
          connected: false,
          error: 'Unknown service'
        }, { status: 400 });
    }

    return NextResponse.json(result);

  } catch (error) {
    console.error(`${service} test error:`, error);
    return NextResponse.json({
      connected: false,
      error: error instanceof Error ? error.message : 'Connection test failed',
      service
    }, { status: 500 });
  }
}

async function testPicsArt() {
  const apiKey = process.env.PICSART_API_KEY || 'paat-e78KDId4OWSzudCtBpg5UUPFB1T';

  if (!apiKey) {
    return {
      connected: false,
      error: 'API key not configured',
      service: 'picsart'
    };
  }

  try {
    // Test with a simple status/credits endpoint
    const response = await fetch('https://api.picsart.io/tools/1.0/balance', {
      method: 'GET',
      headers: {
        'X-Picsart-API-Key': apiKey,
      },
    });

    if (!response.ok) {
      return {
        connected: false,
        error: `HTTP ${response.status}: ${response.statusText}`,
        service: 'picsart'
      };
    }

    const data = await response.json();

    return {
      connected: true,
      service: 'picsart',
      credits: data.credits || 'unlimited',
      status: 'active'
    };
  } catch (error) {
    return {
      connected: false,
      error: error instanceof Error ? error.message : 'Connection failed',
      service: 'picsart'
    };
  }
}

async function testPrintify() {
  const apiKey = process.env.PRINTIFY_API_TOKEN;

  if (!apiKey) {
    return {
      connected: false,
      error: 'API key not configured',
      service: 'printify'
    };
  }

  try {
    const response = await fetch('https://api.printify.com/v1/shops.json', {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
      },
    });

    if (!response.ok) {
      return {
        connected: false,
        error: `HTTP ${response.status}: ${response.statusText}`,
        service: 'printify'
      };
    }

    const data = await response.json();

    return {
      connected: true,
      service: 'printify',
      shops: data.length || 0,
      status: 'active'
    };
  } catch (error) {
    return {
      connected: false,
      error: error instanceof Error ? error.message : 'Connection failed',
      service: 'printify'
    };
  }
}

async function testPrintful() {
  const apiKey = process.env.PRINTFUL_API_KEY;

  if (!apiKey) {
    return {
      connected: false,
      error: 'API key not configured',
      service: 'printful'
    };
  }

  try {
    const response = await fetch('https://api.printful.com/stores', {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
      },
    });

    if (!response.ok) {
      return {
        connected: false,
        error: `HTTP ${response.status}: ${response.statusText}`,
        service: 'printful'
      };
    }

    const data = await response.json();

    return {
      connected: true,
      service: 'printful',
      store: data.result?.name || 'active',
      status: 'active'
    };
  } catch (error) {
    return {
      connected: false,
      error: error instanceof Error ? error.message : 'Connection failed',
      service: 'printful'
    };
  }
}

async function testOpenAI() {
  const apiKey = process.env.OPENAI_API_KEY;

  if (!apiKey) {
    return {
      connected: false,
      error: 'API key not configured',
      service: 'openai'
    };
  }

  try {
    const response = await fetch('https://api.openai.com/v1/models', {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
      },
    });

    if (!response.ok) {
      return {
        connected: false,
        error: `HTTP ${response.status}: ${response.statusText}`,
        service: 'openai'
      };
    }

    const data = await response.json();

    return {
      connected: true,
      service: 'openai',
      models: data.data?.length || 0,
      status: 'active'
    };
  } catch (error) {
    return {
      connected: false,
      error: error instanceof Error ? error.message : 'Connection failed',
      service: 'openai'
    };
  }
}

async function testDeepSeek() {
  const apiKey = process.env.DEEPSEEK_API_KEY || 'sk-cc6cfd63ebd344c3a82f695c1b1b97e8';

  if (!apiKey) {
    return {
      connected: false,
      error: 'API key not configured',
      service: 'deepseek'
    };
  }

  try {
    const response = await fetch('https://api.deepseek.com/v1/models', {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
      },
    });

    if (!response.ok) {
      return {
        connected: false,
        error: `HTTP ${response.status}: ${response.statusText}`,
        service: 'deepseek'
      };
    }

    const data = await response.json();

    return {
      connected: true,
      service: 'deepseek',
      models: data.data?.length || 0,
      status: 'active'
    };
  } catch (error) {
    return {
      connected: false,
      error: error instanceof Error ? error.message : 'Connection failed',
      service: 'deepseek'
    };
  }
}

async function testOpenRouter() {
  const apiKey = process.env.OPENROUTER_API_KEY || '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';

  if (!apiKey) {
    return {
      connected: false,
      error: 'API key not configured',
      service: 'openrouter'
    };
  }

  try {
    const response = await fetch('https://openrouter.ai/api/v1/auth/key', {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
      },
    });

    if (!response.ok) {
      return {
        connected: false,
        error: `HTTP ${response.status}: ${response.statusText}`,
        service: 'openrouter'
      };
    }

    const data = await response.json();

    return {
      connected: true,
      service: 'openrouter',
      credits: data.data?.limit_remaining || 'unlimited',
      status: 'active'
    };
  } catch (error) {
    return {
      connected: false,
      error: error instanceof Error ? error.message : 'Connection failed',
      service: 'openrouter'
    };
  }
}
