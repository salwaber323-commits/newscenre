import { createClient } from 'npm:@supabase/supabase-js@2.58.0';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Client-Info, Apikey',
};

interface News {
  id: string;
  title: string;
  content: string;
  category: string | null;
  image_url: string | null;
  published_at: string | null;
  target_schools: string[] | null;
}

interface School {
  id: string;
  name: string;
  domain: string;
  api_key: string;
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  try {
    const url = new URL(req.url);
    const schoolDomain = url.searchParams.get('school_id');
    const apiKey = req.headers.get('Authorization')?.replace('Bearer ', '');

    if (!schoolDomain || !apiKey) {
      return new Response(
        JSON.stringify({
          error: 'Missing school_id or API key',
        }),
        {
          status: 400,
          headers: {
            ...corsHeaders,
            'Content-Type': 'application/json',
          },
        }
      );
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    const { data: school, error: schoolError } = await supabase
      .from('schools')
      .select('*')
      .eq('api_key', apiKey)
      .eq('domain', schoolDomain)
      .maybeSingle();

    if (schoolError || !school) {
      return new Response(
        JSON.stringify({
          error: 'Invalid API key or school not found',
        }),
        {
          status: 401,
          headers: {
            ...corsHeaders,
            'Content-Type': 'application/json',
          },
        }
      );
    }

    const { data: news, error: newsError } = await supabase
      .from('news')
      .select('id, title, content, category, image_url, published_at')
      .not('published_at', 'is', null)
      .contains('target_schools', [school.id])
      .order('published_at', { ascending: false });

    if (newsError) {
      return new Response(
        JSON.stringify({
          error: newsError.message,
        }),
        {
          status: 500,
          headers: {
            ...corsHeaders,
            'Content-Type': 'application/json',
          },
        }
      );
    }

    return new Response(
      JSON.stringify(news || []),
      {
        status: 200,
        headers: {
          ...corsHeaders,
          'Content-Type': 'application/json',
        },
      }
    );
  } catch (error) {
    return new Response(
      JSON.stringify({
        error: error instanceof Error ? error.message : 'Internal server error',
      }),
      {
        status: 500,
        headers: {
          ...corsHeaders,
          'Content-Type': 'application/json',
        },
      }
    );
  }
});