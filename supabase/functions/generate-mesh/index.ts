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

// ---------- OBJ -> GLB conversion (positions, normals, uvs, single texture) ----------
type Vec = [number, number, number];
type UV = [number, number];

function parseObj(text: string) {
  const v: Vec[] = [];
  const vn: Vec[] = [];
  const vt: UV[] = [];
  const positions: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  const cache = new Map<string, number>();

  const addVertex = (token: string) => {
    let idx = cache.get(token);
    if (idx !== undefined) { indices.push(idx); return; }
    const [pi, ti, ni] = token.split('/').map((s) => (s ? parseInt(s, 10) : 0));
    const p = v[pi - 1]; if (!p) return;
    positions.push(p[0], p[1], p[2]);
    if (ti && vt[ti - 1]) {
      const t = vt[ti - 1];
      // OBJ uv origin bottom-left; glTF uses top-left
      uvs.push(t[0], 1 - t[1]);
    } else uvs.push(0, 0);
    if (ni && vn[ni - 1]) {
      const n = vn[ni - 1];
      normals.push(n[0], n[1], n[2]);
    } else normals.push(0, 1, 0);
    idx = positions.length / 3 - 1;
    cache.set(token, idx);
    indices.push(idx);
  };

  for (const raw of text.split('\n')) {
    const line = raw.trim();
    if (!line || line.startsWith('#')) continue;
    const parts = line.split(/\s+/);
    const cmd = parts[0];
    if (cmd === 'v') v.push([parseFloat(parts[1]), parseFloat(parts[2]), parseFloat(parts[3])]);
    else if (cmd === 'vn') vn.push([parseFloat(parts[1]), parseFloat(parts[2]), parseFloat(parts[3])]);
    else if (cmd === 'vt') vt.push([parseFloat(parts[1]), parseFloat(parts[2])]);
    else if (cmd === 'f') {
      const toks = parts.slice(1);
      // Triangulate fan
      for (let i = 1; i < toks.length - 1; i++) {
        addVertex(toks[0]);
        addVertex(toks[i]);
        addVertex(toks[i + 1]);
      }
    }
  }

  // Compute normals if absent
  if (normals.every((n, i) => i % 3 === 1 ? n === 1 : n === 0)) {
    normals.length = 0;
    const accum = new Float32Array(positions.length);
    for (let i = 0; i < indices.length; i += 3) {
      const a = indices[i], b = indices[i + 1], c = indices[i + 2];
      const ax = positions[a*3], ay = positions[a*3+1], az = positions[a*3+2];
      const bx = positions[b*3], by = positions[b*3+1], bz = positions[b*3+2];
      const cx = positions[c*3], cy = positions[c*3+1], cz = positions[c*3+2];
      const ux = bx-ax, uy = by-ay, uz = bz-az;
      const vx = cx-ax, vy = cy-ay, vz = cz-az;
      const nx = uy*vz - uz*vy, ny = uz*vx - ux*vz, nz = ux*vy - uy*vx;
      for (const k of [a,b,c]) { accum[k*3]+=nx; accum[k*3+1]+=ny; accum[k*3+2]+=nz; }
    }
    for (let i = 0; i < accum.length; i += 3) {
      const l = Math.hypot(accum[i], accum[i+1], accum[i+2]) || 1;
      normals.push(accum[i]/l, accum[i+1]/l, accum[i+2]/l);
    }
  }

  return { positions, normals, uvs, indices };
}

function bbox(positions: number[]) {
  let mn: Vec = [Infinity, Infinity, Infinity];
  let mx: Vec = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < positions.length; i += 3) {
    for (let k = 0; k < 3; k++) {
      const val = positions[i + k];
      if (val < mn[k]) mn[k] = val;
      if (val > mx[k]) mx[k] = val;
    }
  }
  return { mn, mx };
}

function pad4(n: number) { return (4 - (n % 4)) % 4; }

async function buildGlb(objText: string, textureBytes: Uint8Array | null): Promise<Uint8Array> {
  const { positions, normals, uvs, indices } = parseObj(objText);
  if (!positions.length || !indices.length) throw new Error('OBJ parsed empty geometry');

  const posBuf = new Float32Array(positions);
  const nrmBuf = new Float32Array(normals);
  const uvBuf = new Float32Array(uvs);
  const idxBuf = new Uint32Array(indices);

  // Pack binary buffer: indices, positions, normals, uvs, image
  const parts: Uint8Array[] = [];
  const views: { offset: number; length: number; target?: number }[] = [];
  let offset = 0;
  const push = (data: Uint8Array, target?: number) => {
    const padding = pad4(offset);
    if (padding) { parts.push(new Uint8Array(padding)); offset += padding; }
    views.push({ offset, length: data.byteLength, target });
    parts.push(data);
    offset += data.byteLength;
  };
  push(new Uint8Array(idxBuf.buffer), 34963);   // ELEMENT_ARRAY_BUFFER
  push(new Uint8Array(posBuf.buffer), 34962);   // ARRAY_BUFFER
  push(new Uint8Array(nrmBuf.buffer), 34962);
  push(new Uint8Array(uvBuf.buffer), 34962);
  let imageViewIndex: number | null = null;
  if (textureBytes) {
    imageViewIndex = views.length;
    push(textureBytes);
  }

  // Align total to 4
  const trail = pad4(offset);
  if (trail) { parts.push(new Uint8Array(trail)); offset += trail; }

  const bin = new Uint8Array(offset);
  let p = 0;
  for (const part of parts) { bin.set(part, p); p += part.byteLength; }

  const { mn, mx } = bbox(positions);

  const accessors: any[] = [
    { bufferView: 0, componentType: 5125, count: idxBuf.length, type: 'SCALAR' },
    { bufferView: 1, componentType: 5126, count: posBuf.length / 3, type: 'VEC3', min: mn, max: mx },
    { bufferView: 2, componentType: 5126, count: nrmBuf.length / 3, type: 'VEC3' },
    { bufferView: 3, componentType: 5126, count: uvBuf.length / 2, type: 'VEC2' },
  ];

  const material: any = {
    pbrMetallicRoughness: {
      baseColorFactor: [1, 1, 1, 1],
      metallicFactor: 0.05,
      roughnessFactor: 0.85,
    },
    name: 'instamesh_mat',
  };
  const gltf: any = {
    asset: { version: '2.0', generator: 'nsquare-generate-mesh' },
    scene: 0,
    scenes: [{ nodes: [0] }],
    nodes: [{ mesh: 0 }],
    meshes: [{
      primitives: [{
        attributes: { POSITION: 1, NORMAL: 2, TEXCOORD_0: 3 },
        indices: 0,
        material: 0,
        mode: 4,
      }],
    }],
    materials: [material],
    accessors,
    bufferViews: views.map((v) => ({
      buffer: 0,
      byteOffset: v.offset,
      byteLength: v.length,
      ...(v.target ? { target: v.target } : {}),
    })),
    buffers: [{ byteLength: bin.byteLength }],
  };
  if (textureBytes && imageViewIndex !== null) {
    gltf.images = [{ bufferView: imageViewIndex, mimeType: 'image/png' }];
    gltf.samplers = [{ magFilter: 9729, minFilter: 9987, wrapS: 10497, wrapT: 10497 }];
    gltf.textures = [{ source: 0, sampler: 0 }];
    material.pbrMetallicRoughness.baseColorTexture = { index: 0 };
  }

  const jsonStr = JSON.stringify(gltf);
  let jsonBytes = new TextEncoder().encode(jsonStr);
  const jsonPad = pad4(jsonBytes.byteLength);
  if (jsonPad) {
    const padded = new Uint8Array(jsonBytes.byteLength + jsonPad);
    padded.set(jsonBytes); padded.fill(0x20, jsonBytes.byteLength);
    jsonBytes = padded;
  }
  const binPad = pad4(bin.byteLength);
  let binPadded = bin;
  if (binPad) {
    binPadded = new Uint8Array(bin.byteLength + binPad);
    binPadded.set(bin);
  }

  const totalLen = 12 + 8 + jsonBytes.byteLength + 8 + binPadded.byteLength;
  const out = new Uint8Array(totalLen);
  const dv = new DataView(out.buffer);
  // Header
  dv.setUint32(0, 0x46546c67, true); // 'glTF'
  dv.setUint32(4, 2, true);
  dv.setUint32(8, totalLen, true);
  // JSON chunk
  dv.setUint32(12, jsonBytes.byteLength, true);
  dv.setUint32(16, 0x4e4f534a, true); // 'JSON'
  out.set(jsonBytes, 20);
  // BIN chunk
  const binChunkOffset = 20 + jsonBytes.byteLength;
  dv.setUint32(binChunkOffset, binPadded.byteLength, true);
  dv.setUint32(binChunkOffset + 4, 0x004e4942, true); // 'BIN\0'
  out.set(binPadded, binChunkOffset + 8);
  return out;
}

async function uploadGlb(bytes: Uint8Array, headers: Record<string, string>): Promise<string> {
  const form = new FormData();
  form.append('content', new Blob([bytes], { type: 'model/gltf-binary' }), 'model.glb');
  const r = await fetch(`${GW}/files`, { method: 'POST', headers, body: form });
  const data = await r.json();
  if (!r.ok) throw new Error(`GLB upload failed: ${JSON.stringify(data)}`);
  const url = data?.urls?.get;
  if (!url) throw new Error('GLB upload returned no URL');
  return url;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  const json = (body: unknown, status = 200) =>
    new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });

  try {
    const url = new URL(req.url);
    const action = url.searchParams.get('action') ?? (req.method === 'GET' ? 'status' : 'start');
    const headers = authHeaders();

    // ---- STATUS POLL (mesh generation only — conversion runs via 'convert') ----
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
      const logs: string = typeof data.logs === 'string' ? data.logs : '';
      const pctMatch = [...logs.matchAll(/(\d{1,3})%/g)].pop();
      const progress = pctMatch ? Math.min(100, parseInt(pctMatch[1], 10)) : null;
      return json({ status: data.status, error: data.error, obj, mtl, tex, progress });
    }

    // ---- CONVERT OBJ + TEXTURE -> GLB (staged, reports timings & sizes) ----
    if (action === 'convert') {
      const body = await req.json().catch(() => ({}));
      const objUrl: string | undefined = body.obj;
      const texUrl: string | undefined = body.tex;
      if (!objUrl) return json({ error: 'Missing obj url' }, 400);

      const stages: { name: string; ms: number; detail?: Record<string, unknown> }[] = [];
      const mark = (name: string, ms: number, detail?: Record<string, unknown>) =>
        stages.push({ name, ms: Math.round(ms), detail });

      try {
        let t = performance.now();
        const objRes = await fetch(objUrl);
        if (!objRes.ok) throw new Error(`OBJ fetch failed: ${objRes.status}`);
        const objText = await objRes.text();
        mark('download_obj', performance.now() - t, { bytes: objText.length });

        let texBytes: Uint8Array | null = null;
        if (texUrl) {
          t = performance.now();
          const tr = await fetch(texUrl);
          if (!tr.ok) throw new Error(`Texture fetch failed: ${tr.status}`);
          texBytes = new Uint8Array(await tr.arrayBuffer());
          mark('download_texture', performance.now() - t, { bytes: texBytes.byteLength });
        }

        t = performance.now();
        const parsed = parseObj(objText);
        mark('parse_obj', performance.now() - t, {
          vertices: parsed.positions.length / 3,
          triangles: parsed.indices.length / 3,
          hasUVs: parsed.uvs.length > 0,
        });

        t = performance.now();
        const glbBytes = await buildGlb(objText, texBytes);
        mark('build_glb', performance.now() - t, { bytes: glbBytes.byteLength });

        t = performance.now();
        const glb = await uploadGlb(glbBytes, headers);
        mark('upload_glb', performance.now() - t);

        return json({ status: 'succeeded', glb, stages });
      } catch (e) {
        console.error('convert failed', e);
        return json(
          { status: 'failed', error: e instanceof Error ? e.message : 'GLB conversion failed', stages },
          500,
        );
      }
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
