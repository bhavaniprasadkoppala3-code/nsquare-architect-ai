import { useState, lazy, Suspense } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, Download, Share2, Sparkles, Box, Camera } from 'lucide-react';
import { Button } from '@/components/ui/button';
import SectionHeader from '@/components/SectionHeader';
import PageSEO from '@/components/PageSEO';
import AIBadge from '@/components/AIBadge';
import { Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import heroImg from '@/assets/hero-ai-3d.jpg';

const Building3DViewer = lazy(() => import('@/components/Building3DViewer'));

const buildingTypes = ['Residential', 'Commercial', 'Villa', 'Apartment'];
const styleOptions = ['Modern', 'Colonial', 'Contemporary', 'Minimalist', 'Mediterranean'];
const exteriorOptions = ['Concrete', 'Glass', 'Brick', 'Stone', 'Wood Cladding'];
const furnishingLevels = ['Basic Shell', 'Furnished', 'Fully Styled'];

export default function AI3DModelPage() {
  const [uploaded, setUploaded] = useState(false);
  const [buildingType, setBuildingType] = useState('Residential');
  const [floors, setFloors] = useState(2);
  const [style, setStyle] = useState('Modern');
  const [exterior, setExterior] = useState('Concrete');
  const [landscaping, setLandscaping] = useState(true);
  const [furnishing, setFurnishing] = useState('Furnished');
  const [showResult, setShowResult] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingStep, setProcessingStep] = useState('');
  const [progress, setProgress] = useState(0);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [aiShape, setAiShape] = useState<any>(null);
  const [meshUrl, setMeshUrl] = useState<string | null>(null);
  const [meshTextureUrl, setMeshTextureUrl] = useState<string | null>(null);
  const [conversionStages, setConversionStages] = useState<Array<{ name: string; status: 'pending' | 'active' | 'done'; ms?: number; detail?: string }>>([]);

  const CONVERT_STAGES: Array<{ key: string; label: string }> = [
    { key: 'download_obj', label: 'Downloading OBJ mesh' },
    { key: 'download_texture', label: 'Downloading texture map' },
    { key: 'parse_obj', label: 'Parsing geometry' },
    { key: 'build_glb', label: 'Packaging GLB binary' },
    { key: 'upload_glb', label: 'Uploading GLB to CDN' },
  ];

  const formatStageDetail = (key: string, detail?: Record<string, unknown>) => {
    if (!detail) return undefined;
    if (key === 'parse_obj' && typeof detail.triangles === 'number') {
      return `${(detail.triangles as number).toLocaleString()} tris · ${(detail.vertices as number).toLocaleString()} verts`;
    }
    if (typeof detail.bytes === 'number') {
      const kb = (detail.bytes as number) / 1024;
      return kb > 1024 ? `${(kb / 1024).toFixed(2)} MB` : `${kb.toFixed(1)} KB`;
    }
    return undefined;
  };

  const handleGenerate = async () => {
    setIsProcessing(true);
    setGeneratedImage(null);
    setAiShape(null);
    setMeshUrl(null);
    setMeshTextureUrl(null);
    setConversionStages([]);
    const steps = ['Analyzing floor plan...', 'Generating 3D geometry...', 'Applying materials & textures...', 'Reconstructing high-fidelity 3D mesh...', 'Rendering final model...'];
    let i = 0;
    const interval = setInterval(() => {
      if (i < steps.length) {
        setProcessingStep(steps[i]);
        setProgress(((i + 1) / steps.length) * 90);
        i++;
      }
    }, 1100);

    const prompt = `Photorealistic 3D architectural exterior render of a ${floors}-floor ${buildingType.toLowerCase()} building in ${style} style. Exterior finish: ${exterior}. ${landscaping ? 'Includes lush landscaping with trees and pathways.' : 'Minimal landscaping.'} ${furnishing === 'Fully Styled' ? 'Fully furnished interior visible through large windows.' : furnishing === 'Furnished' ? 'Furnished interior glimpses.' : 'Shell structure.'} Architectural visualization, cinematic lighting, golden hour, ultra-detailed, 8K quality.`;

    try {
      const { data, error } = await supabase.functions.invoke('generate-design', { body: { prompt } });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);
      setGeneratedImage(data.image);

      // Phase 1 — InstantMesh generation (poll for OBJ + texture).
      setProcessingStep('Reconstructing 3D mesh with InstantMesh...');
      const { data: started, error: startErr } = await supabase.functions.invoke('generate-mesh', {
        body: { imageUrl: data.image },
      });
      if (startErr) throw new Error(startErr.message ?? 'Mesh start failed');
      if (started?.error) throw new Error(started.error);
      const predictionId: string | undefined = started?.id;
      if (!predictionId) throw new Error('InstantMesh did not return a prediction id');

      const fnBase = `https://${import.meta.env.VITE_SUPABASE_PROJECT_ID}.supabase.co/functions/v1/generate-mesh`;
      const anon = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
      const authHdrs = { apikey: anon, Authorization: `Bearer ${anon}` };
      const start = Date.now();
      const maxMs = 10 * 60 * 1000;
      let objUrl: string | null = null;
      let texUrl: string | null = null;
      clearInterval(interval);
      while (Date.now() - start < maxMs) {
        await new Promise((r) => setTimeout(r, 5000));
        const r = await fetch(`${fnBase}?action=status&id=${predictionId}`, { headers: authHdrs });
        const s = await r.json();
        if (s.status === 'succeeded') {
          objUrl = s.obj;
          texUrl = s.tex;
          if (!objUrl) throw new Error('InstantMesh returned no OBJ');
          break;
        }
        if (s.status === 'failed' || s.status === 'canceled') {
          throw new Error(s.error ?? 'InstantMesh generation failed');
        }
        const pct = typeof s.progress === 'number' ? s.progress : null;
        if (pct !== null) {
          setProcessingStep(`InstantMesh sampling — ${pct}%`);
          setProgress(10 + (pct / 100) * 55);
        } else {
          setProcessingStep('InstantMesh sampling…');
          const elapsed = Math.min(60, 10 + ((Date.now() - start) / maxMs) * 50);
          setProgress(elapsed);
        }
      }
      if (!objUrl) throw new Error('InstantMesh timed out');

      // Phase 2 — server-side OBJ + texture → GLB conversion.
      setProcessingStep('Converting OBJ + texture to GLB…');
      setProgress(65);
      const initialStages = CONVERT_STAGES
        .filter((s) => s.key !== 'download_texture' || !!texUrl)
        .map((s, idx) => ({ name: s.label, status: (idx === 0 ? 'active' : 'pending') as 'pending' | 'active' | 'done' }));
      setConversionStages(initialStages);

      // Drive an in-flight ticker advancing the active stage every ~1.4s so the UI keeps moving.
      let activeIdx = 0;
      const stageTicker = setInterval(() => {
        if (activeIdx < initialStages.length - 1) {
          activeIdx++;
          setConversionStages((prev) => prev.map((s, i) => i < activeIdx ? { ...s, status: 'done' } : i === activeIdx ? { ...s, status: 'active' } : s));
          setProgress((p) => Math.min(94, p + 5));
          setProcessingStep(initialStages[activeIdx].name + '…');
        }
      }, 1400);

      const convertRes = await fetch(`${fnBase}?action=convert`, {
        method: 'POST',
        headers: { ...authHdrs, 'Content-Type': 'application/json' },
        body: JSON.stringify({ obj: objUrl, tex: texUrl }),
      });
      clearInterval(stageTicker);
      const convertJson = await convertRes.json();
      if (!convertRes.ok || convertJson.status !== 'succeeded' || !convertJson.glb) {
        // Surface partial stage info if available
        if (Array.isArray(convertJson.stages)) {
          setConversionStages(convertJson.stages.map((st: any) => ({
            name: CONVERT_STAGES.find((c) => c.key === st.name)?.label ?? st.name,
            status: st.name.endsWith(':error') ? 'pending' : 'done',
            ms: st.ms,
            detail: formatStageDetail(st.name, st.detail),
          })));
        }
        throw new Error(convertJson.error ?? 'GLB conversion failed');
      }

      // Reconcile UI with real server timings.
      const realStages = (convertJson.stages as Array<{ name: string; ms: number; detail?: Record<string, unknown> }>) ?? [];
      setConversionStages(
        CONVERT_STAGES
          .filter((s) => s.key !== 'download_texture' || !!texUrl)
          .map((s) => {
            const match = realStages.find((r) => r.name === s.key);
            return {
              name: s.label,
              status: 'done' as const,
              ms: match?.ms,
              detail: formatStageDetail(s.key, match?.detail),
            };
          }),
      );

      setMeshUrl(convertJson.glb);
      setMeshTextureUrl(null);

      setProgress(100);
      setProcessingStep('Complete');
      // Brief pause so the user can read the final stage list before the overlay closes.
      await new Promise((r) => setTimeout(r, 600));
      setIsProcessing(false);
      setShowResult(true);
    } catch (err) {
      clearInterval(interval);
      setIsProcessing(false);
      toast.error(err instanceof Error ? err.message : 'Generation failed');
    }
  };


  return (
    <main>
      <PageSEO title="AI 3D Model Generator | Nsquare Architecture Visualization" description="Turn floor plans into stunning 3D architectural models instantly with Nsquare's AI-powered 3D visualization tool. Free to try." />
      {/* Hero */}
      <section className="relative h-[50vh] min-h-[400px] flex items-end overflow-hidden">
        <img src={heroImg} alt="3D architectural wireframe model" className="absolute inset-0 w-full h-full object-cover" width={1920} height={1080} />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/60 to-transparent" />
        <div className="relative z-10 container mx-auto px-4 pb-12 max-w-4xl text-center">
          <AIBadge />
          <h1 className="mt-4 text-4xl md:text-6xl font-display font-semibold text-foreground">3D Model Generator</h1>
          <p className="mt-3 text-muted-foreground font-body max-w-xl mx-auto">From blueprint to reality — upload your floor plan and generate a 3D model.</p>
        </div>
      </section>

      <div className="container mx-auto px-4 max-w-4xl py-16">

        <AnimatePresence>
          {isProcessing && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 bg-background/95 backdrop-blur-md flex items-center justify-center px-4">
              <div className="text-center space-y-6 w-full max-w-md">
                <div className="w-20 h-20 mx-auto relative">
                  <Box size={40} className="text-primary absolute inset-0 m-auto animate-rotate-slow" style={{ transformStyle: 'preserve-3d' }} />
                </div>
                <p className="text-xl font-display text-foreground">{processingStep}</p>
                <div className="w-64 h-1 bg-border rounded-full overflow-hidden mx-auto">
                  <motion.div className="h-full bg-primary" animate={{ width: `${progress}%` }} transition={{ duration: 0.5 }} />
                </div>

                {conversionStages.length > 0 && (
                  <div className="text-left bg-card/60 border border-border rounded-lg p-4 space-y-2 mt-4">
                    <p className="text-[10px] tracking-[0.3em] uppercase text-primary font-body mb-1">GLB Conversion Pipeline</p>
                    {conversionStages.map((stage, idx) => (
                      <div key={idx} className="flex items-center gap-3 text-sm font-body">
                        <span className={`inline-flex w-4 h-4 rounded-full items-center justify-center text-[10px] flex-shrink-0 ${
                          stage.status === 'done' ? 'bg-primary text-background' :
                          stage.status === 'active' ? 'bg-primary/30 text-primary border border-primary animate-pulse' :
                          'bg-border text-muted-foreground'
                        }`}>
                          {stage.status === 'done' ? '✓' : stage.status === 'active' ? '•' : ''}
                        </span>
                        <span className={`flex-1 ${stage.status === 'pending' ? 'text-muted-foreground' : 'text-foreground'}`}>
                          {stage.name}
                        </span>
                        {stage.detail && <span className="text-xs text-muted-foreground">{stage.detail}</span>}
                        {typeof stage.ms === 'number' && <span className="text-xs text-primary tabular-nums">{stage.ms}ms</span>}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>


        {!showResult ? (
          <div className="space-y-8">
            {/* Upload */}
            <div className="bg-card border border-border rounded-lg p-8">
              <h3 className="font-display text-xl font-semibold text-foreground mb-4">Upload Floor Plan</h3>
              {!uploaded ? (
                <label className="block border-2 border-dashed border-border rounded-lg p-12 text-center cursor-pointer hover:border-primary/50 transition-colors">
                  <Upload size={40} className="mx-auto text-muted-foreground mb-4" />
                  <p className="text-muted-foreground font-body">Upload your floor plan</p>
                  <p className="text-xs text-muted-foreground mt-1">JPG, PNG, or PDF — max 20MB</p>
                  <input type="file" accept="image/*,.pdf" className="hidden" onChange={() => setUploaded(true)} />
                </label>
              ) : (
                <div className="flex items-center gap-3 p-4 bg-surface rounded-lg border border-primary/20">
                  <div className="w-10 h-10 bg-primary/10 rounded flex items-center justify-center"><Upload size={18} className="text-primary" /></div>
                  <div>
                    <p className="text-sm text-foreground font-body">floor-plan.jpg</p>
                    <p className="text-xs text-muted-foreground">2.4 MB</p>
                  </div>
                  <span className="ml-auto text-xs text-primary font-body">Uploaded ✓</span>
                </div>
              )}
            </div>

            {/* Configuration */}
            <div className="bg-card border border-border rounded-lg p-8 space-y-6">
              <h3 className="font-display text-xl font-semibold text-foreground">Configuration</h3>
              
              <div>
                <label className="text-sm text-muted-foreground font-body mb-2 block">Building Type</label>
                <div className="flex flex-wrap gap-2">
                  {buildingTypes.map(t => (
                    <button key={t} onClick={() => setBuildingType(t)}
                      className={`px-4 py-2 rounded-lg text-sm font-body border transition-all ${buildingType === t ? 'border-primary bg-primary/10 text-primary' : 'border-border text-muted-foreground hover:border-primary/30'}`}>
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-sm text-muted-foreground font-body mb-2 block">Number of Floors: {floors}</label>
                <input type="range" min="1" max="10" value={floors} onChange={e => setFloors(Number(e.target.value))}
                  className="w-full h-1 bg-border rounded-full appearance-none [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-primary [&::-webkit-slider-thumb]:cursor-pointer" />
                <div className="flex justify-between text-xs text-muted-foreground mt-1"><span>1</span><span>10</span></div>
              </div>

              <div>
                <label className="text-sm text-muted-foreground font-body mb-2 block">Style Preference</label>
                <div className="flex flex-wrap gap-2">
                  {styleOptions.map(s => (
                    <button key={s} onClick={() => setStyle(s)}
                      className={`px-4 py-2 rounded-lg text-sm font-body border transition-all ${style === s ? 'border-primary bg-primary/10 text-primary' : 'border-border text-muted-foreground hover:border-primary/30'}`}>
                      {s}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-sm text-muted-foreground font-body mb-2 block">Exterior Finish</label>
                <div className="flex flex-wrap gap-2">
                  {exteriorOptions.map(e => (
                    <button key={e} onClick={() => setExterior(e)}
                      className={`px-4 py-2 rounded-lg text-sm font-body border transition-all ${exterior === e ? 'border-primary bg-primary/10 text-primary' : 'border-border text-muted-foreground hover:border-primary/30'}`}>
                      {e}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between">
                <label className="text-sm text-muted-foreground font-body">Include Landscaping</label>
                <button onClick={() => setLandscaping(!landscaping)}
                  className={`w-12 h-6 rounded-full transition-colors ${landscaping ? 'bg-primary' : 'bg-border'}`}>
                  <div className={`w-5 h-5 rounded-full bg-background transition-transform ${landscaping ? 'translate-x-6' : 'translate-x-0.5'}`} />
                </button>
              </div>

              <div>
                <label className="text-sm text-muted-foreground font-body mb-2 block">Interior Furnishing</label>
                <div className="flex flex-wrap gap-2">
                  {furnishingLevels.map(f => (
                    <button key={f} onClick={() => setFurnishing(f)}
                      className={`px-4 py-2 rounded-lg text-sm font-body border transition-all ${furnishing === f ? 'border-primary bg-primary/10 text-primary' : 'border-border text-muted-foreground hover:border-primary/30'}`}>
                      {f}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="text-center">
              <Button variant="gold" size="lg" className="text-base px-12" onClick={handleGenerate} disabled={!uploaded}>
                <Box size={18} /> Generate 3D Model
              </Button>
            </div>
          </div>
        ) : (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">
            {/* Interactive 3D Viewer */}
            <div className="bg-card border border-border rounded-lg p-8">
              <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
                <h3 className="font-display text-2xl font-semibold text-foreground">Your Interactive 3D Model</h3>
                <span className="text-[10px] tracking-[0.3em] uppercase text-primary font-body">Live · Orbit Enabled</span>
              </div>
              <Suspense fallback={
                <div className="aspect-video bg-surface rounded-lg border border-border flex items-center justify-center">
                  <Box size={60} className="text-primary/40 animate-rotate-slow" />
                </div>
              }>
                <Building3DViewer
                  floors={floors}
                  buildingType={buildingType}
                  style={style}
                  exterior={exterior}
                  landscaping={landscaping}
                  furnishing={furnishing}
                  aiImageUrl={generatedImage}
                  aiShape={aiShape}
                  meshUrl={meshUrl}
                  meshTextureUrl={meshTextureUrl}
                />
              </Suspense>
            </div>

            {/* AI Reference Render */}
            {generatedImage && (
              <div className="bg-card border border-border rounded-lg p-8">
                <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
                  <h3 className="font-display text-xl font-semibold text-foreground">AI Photoreal Reference</h3>
                  <span className="text-[10px] tracking-[0.3em] uppercase text-muted-foreground font-body">Gemini Render</span>
                </div>
                <div className="aspect-video bg-surface rounded-lg border border-border overflow-hidden">
                  <img src={generatedImage} alt="AI photoreal architectural render" className="w-full h-full object-cover" />
                </div>
              </div>
            )}

            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[
                { label: 'Total Floor Area', value: `${floors * 1200} sq ft` },
                { label: 'Room Count', value: `${floors * 4 + 2}` },
                { label: 'Est. Cost Range', value: `₹${(floors * 35).toFixed(0)}L – ₹${(floors * 55).toFixed(0)}L` },
              ].map(s => (
                <div key={s.label} className="bg-card border border-border rounded-lg p-6 text-center">
                  <p className="text-2xl font-display font-bold text-primary">{s.value}</p>
                  <p className="text-xs text-muted-foreground mt-1 font-body">{s.label}</p>
                </div>
              ))}
            </div>

            {/* Actions */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center flex-wrap">
              <Button
                variant="gold"
                size="lg"
                onClick={() => (document.querySelector('[data-snapshot]') as HTMLButtonElement | null)?.click()}
              >
                <Camera size={18} /> Export 3D Snapshot
              </Button>
              {generatedImage && (
                <Button variant="goldOutline" size="lg" asChild>
                  <a href={generatedImage} download={`nsquare-render-${Date.now()}.png`}>
                    <Download size={18} /> Download AI Render
                  </a>
                </Button>
              )}
              {meshUrl && (
                <Button variant="goldOutline" size="lg" asChild>
                  <a href={meshUrl} download={`nsquare-model-${Date.now()}.glb`} target="_blank" rel="noreferrer">
                    <Download size={18} /> Download 3D Model (GLB)
                  </a>

                </Button>
              )}
              <Button variant="goldOutline" size="lg"><Share2 size={18} /> Share with Team</Button>
            </div>

            <div className="text-center pt-4">
              <p className="text-muted-foreground font-body text-sm mb-3">Want the full architectural drawings?</p>
              <Link to="/consultation"><Button variant="goldOutline">Book Consultation <Sparkles size={14} /></Button></Link>
            </div>
          </motion.div>
        )}
      </div>
    </main>
  );
}
