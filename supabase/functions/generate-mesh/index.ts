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

    const STABILITY_API_KEY = Deno.env.get('STABILITY_API_KEY');
    if (!STABILITY_API_KEY) {
      return new Response(JSON.stringify({ error: 'STABILITY_API_KEY not configured' }), {
        status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Decode data URL or fetch http URL
    let imageBlob: Blob;
    if (imageUrl.startsWith('data:')) {
      const [meta, b64] = imageUrl.split(',');
      const mime = meta.match(/data:(.*?);base64/)?.[1] ?? 'image/png';
      const bin = Uint8Array.from(atob(b64), c => c.charCodeAt(0));
      imageBlob = new Blob([bin], { type: mime });
    } else {
      const r = await fetch(imageUrl);
      if (!r.ok) throw new Error(`Failed to fetch source image: ${r.status}`);
      imageBlob = await r.blob();
    }

    const form = new FormData();
    form.append('image', imageBlob, 'render.png');
    form.append('texture_resolution', '1024');
    form.append('remesh', 'quad');
    form.append('foreground_ratio', '0.85');

    const sfRes = await fetch('https://api.stability.ai/v2beta/3d/stable-fast-3d', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${STABILITY_API_KEY}`,
        Accept: 'model/gltf-binary',
      },
      body: form,
    });

    if (!sfRes.ok) {
      const text = await sfRes.text();
      console.error('Stability SF3D error', sfRes.status, text);
      let message = `Mesh generation failed (${sfRes.status})`;
      if (sfRes.status === 402) message = 'Stability AI credits exhausted';
      else if (sfRes.status === 429) message = 'Stability AI rate limit — try again shortly';
      else if (sfRes.status === 400) message = 'Stability AI rejected the image';
      return new Response(JSON.stringify({ error: message, detail: text.slice(0, 500) }), {
        status: sfRes.status, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const glbBuf = new Uint8Array(await sfRes.arrayBuffer());
    // Base64 encode in chunks to avoid call-stack limits
    let binary = '';
    const chunkSize = 0x8000;
    for (let i = 0; i < glbBuf.length; i += chunkSize) {
      binary += String.fromCharCode(...glbBuf.subarray(i, i + chunkSize));
    }
    const b64 = btoa(binary);
    const glb = `data:model/gltf-binary;base64,${b64}`;

    return new Response(JSON.stringify({ glb }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (e) {
    console.error('generate-mesh error', e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : 'Unknown' }), {
      status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
