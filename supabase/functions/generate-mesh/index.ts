import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';

const GW = 'https://connector-gateway.lovable.dev/replicate/v1';
const INSTANTMESH_VERSION = '4f151757fd04d508b84f2192a17f58d11673971f05d9cb1fd8bd8149c6fc7cbb';

function authHeaders() {
  const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');
  const REPLICATE_API_KEY = Deno.env.get('REPLICATE_API_KEY');
  if (!LOVABLE_API_KEY || !REPLICATE_API_KEY) throw new Error('Replicate connector not configured');
  return {
    Authorization: `Bearer ${LOVABLE_API_KEY}`,
    'X-Connection-Api-Key': REPLICATE_API_KEY,
  };
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  const json = (body: unknown, status = 200) =>
    new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });

  try {
    const url = new URL(req.url);
    const action = url.searchParams.get('action') ?? (req.method === 'GET' ? 'status' : 'start');
    const headers = authHeaders();

    // ---- STATUS POLL ----
    if (action === 'status') {
      const id = url.searchParams.get('id');
      if (!id) return json({ error: 'Missing id' }, 400);
      const r = await fetch(`${GW}/predictions/${id}`, { headers });
      const data = await r.json();
      if (!r.ok) return json({ error: data?.detail ?? 'Status fetch failed' }, r.status);
      const outputs: string[] = Array.isArray(data.output) ? data.output : [];
      const obj = outputs.find((u) => u.toLowerCase().endsWith('.obj')) ?? null;
      const mtl = outputs.find((u) => u.toLowerCase().endsWith('.mtl')) ?? null;
      const tex = outputs.find((u) => u.toLowerCase().endsWith('.png') && !u.includes('mv_show')) ?? null;
      return json({ status: data.status, error: data.error, obj, mtl, tex });
    }

    // ---- START ----
    const { imageUrl } = await req.json();
    if (!imageUrl || typeof imageUrl !== 'string') return json({ error: 'Missing imageUrl' }, 400);

    // Decode data URL or fetch http
    let blob: Blob;
    if (imageUrl.startsWith('data:')) {
      const [meta, b64] = imageUrl.split(',');
      const mime = meta.match(/data:(.*?);base64/)?.[1] ?? 'image/png';
      const bin = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
      blob = new Blob([bin], { type: mime });
    } else {
      const r = await fetch(imageUrl);
      if (!r.ok) throw new Error(`Failed to fetch source image: ${r.status}`);
      blob = await r.blob();
    }

    // Upload to Replicate so InstantMesh can access it
    const form = new FormData();
    form.append('content', blob, 'render.png');
    const upRes = await fetch(`${GW}/files`, { method: 'POST', headers, body: form });
    const upData = await upRes.json();
    if (!upRes.ok) {
      console.error('Replicate upload failed', upRes.status, upData);
      return json({ error: 'Image upload failed', detail: upData }, upRes.status);
    }
    const fileUrl: string | undefined = upData?.urls?.get;
    if (!fileUrl) return json({ error: 'Upload returned no URL' }, 500);

    // Create InstantMesh prediction (community model — use version hash)
    const predRes = await fetch(`${GW}/predictions`, {
      method: 'POST',
      headers: { ...headers, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        version: INSTANTMESH_VERSION,
        input: {
          image_path: fileUrl,
          seed: 42,
          sample_steps: 75,
          export_video: false,
          export_texmap: true,
          remove_background: true,
        },
      }),
    });
    const pred = await predRes.json();
    if (!predRes.ok) {
      console.error('InstantMesh create failed', predRes.status, pred);
      return json({ error: pred?.detail ?? 'InstantMesh failed to start' }, predRes.status);
    }
    return json({ id: pred.id, status: pred.status });
  } catch (e) {
    console.error('generate-mesh error', e);
    return json({ error: e instanceof Error ? e.message : 'Unknown' }, 500);
  }
});
