import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });

  try {
    const { imageUrl } = await req.json();
    if (!imageUrl || typeof imageUrl !== 'string') {
      return new Response(JSON.stringify({ error: 'Missing imageUrl' }), {
        status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');
    if (!LOVABLE_API_KEY) {
      return new Response(JSON.stringify({ error: 'AI key not configured' }), {
        status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const systemPrompt = `You are an architectural vision analyzer. Examine the building render image and respond with STRICT JSON only (no markdown, no prose). Schema:
{
  "floors": integer 1-12,
  "widthRatio": number 0.6-2.2 (building width relative to base 4m),
  "depthRatio": number 0.6-2.0 (building depth relative to base 3.2m),
  "roofType": "flat" | "pitched" | "dome" | "stepped",
  "roofPitch": number 0-1.5 (height of pitched roof),
  "windowDensity": number 0-1 (0 sparse, 1 dense fenestration),
  "litRatio": number 0-1 (fraction of windows visibly lit),
  "dominantColor": "#RRGGBB" (primary facade color),
  "trimColor": "#RRGGBB" (accent/trim color),
  "roughness": number 0-1 (0 glossy glass, 1 matte stone),
  "hasBalconies": boolean,
  "balconyDepth": number 0-0.6,
  "hasColumns": boolean,
  "asymmetry": number 0-1 (0 symmetric, 1 highly asymmetric massing)
}`;

    const response = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: { Authorization: `Bearer ${LOVABLE_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'google/gemini-2.5-flash',
        messages: [
          { role: 'system', content: systemPrompt },
          {
            role: 'user',
            content: [
              { type: 'text', text: 'Analyze this architectural render and return the JSON.' },
              { type: 'image_url', image_url: { url: imageUrl } },
            ],
          },
        ],
        response_format: { type: 'json_object' },
      }),
    });

    if (!response.ok) {
      const text = await response.text();
      console.error('Vision error', response.status, text);
      return new Response(JSON.stringify({ error: 'Analysis failed' }), {
        status: response.status, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const data = await response.json();
    const raw = data.choices?.[0]?.message?.content ?? '{}';
    let shape: Record<string, unknown> = {};
    try {
      shape = JSON.parse(typeof raw === 'string' ? raw : JSON.stringify(raw));
    } catch {
      const match = typeof raw === 'string' ? raw.match(/\{[\s\S]*\}/) : null;
      if (match) shape = JSON.parse(match[0]);
    }

    return new Response(JSON.stringify({ shape }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (e) {
    console.error('analyze-design error', e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : 'Unknown' }), {
      status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
