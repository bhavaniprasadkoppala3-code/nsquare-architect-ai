import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, Check, Sparkles, Download, ArrowRight, X, Layers, Lightbulb, Sofa, Palette } from 'lucide-react';
import { Button } from '@/components/ui/button';
import AIBadge from '@/components/AIBadge';
import PageSEO from '@/components/PageSEO';
import { Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import heroImg from '@/assets/hero-ai-redesign.jpg';

const roomTypes = [
  { label: 'Living Room', icon: '🛋️' },
  { label: 'Bedroom', icon: '🛏️' },
  { label: 'Kitchen', icon: '🍳' },
  { label: 'Bathroom', icon: '🚿' },
  { label: 'Home Office', icon: '💻' },
  { label: 'Dining Room', icon: '🍽️' },
];

const designStyles = [
  { label: 'Modern Minimalist', desc: 'Clean lines, neutral tones, open space' },
  { label: 'Industrial Chic', desc: 'Raw materials, exposed brick, metal accents' },
  { label: 'Luxury Contemporary', desc: 'Premium finishes, bold statement pieces' },
  { label: 'Scandinavian', desc: 'Light wood, cozy textiles, functional beauty' },
  { label: 'Japandi', desc: 'Japanese simplicity meets Nordic warmth' },
  { label: 'Art Deco', desc: 'Geometric patterns, rich colours, glamour' },
  { label: 'Rustic Farmhouse', desc: 'Warm wood, natural textures, vintage charm' },
  { label: 'Bohemian', desc: 'Eclectic layers, global textiles, free-spirited' },
];

const colorPalettes = [
  'Charcoal & Cream',
  'Slate & Muted Gold',
  'Oak & Warm White',
  'Cool Graphite',
  'Earthy Terracotta',
  'Monochrome Noir',
];

const furniturePreferences = [
  'Custom Built-in Cabinetry',
  'Ergonomic Workstation',
  'Mid-Century Pieces',
  'Modular & Flexible',
  'Statement Sculptural',
  'Space-Saving Smart',
];

const lightingMoods = [
  'Ambient LED Strips',
  'Natural Daylight Focus',
  'Cinematic & Dramatic',
  'Soft Diffused Glow',
  'Warm Task Lighting',
  'Layered Multi-Zone',
];

const materialFinishes = [
  'Polished Concrete',
  'Walnut & Dark Wood',
  'Marble & Stone',
  'Brushed Metal',
  'Linen & Natural Fibre',
  'Glass & Transparency',
];

export default function AIRedesignPage() {
  const [step, setStep] = useState(1);
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [selectedRoom, setSelectedRoom] = useState('');
  const [selectedStyle, setSelectedStyle] = useState('');
  const [selectedColors, setSelectedColors] = useState<string[]>([]);
  const [selectedFurniture, setSelectedFurniture] = useState<string[]>([]);
  const [selectedLighting, setSelectedLighting] = useState<string[]>([]);
  const [selectedMaterials, setSelectedMaterials] = useState<string[]>([]);
  const [showResult, setShowResult] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingStep, setProcessingStep] = useState('');
  const [progress, setProgress] = useState(0);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);

  const handleUpload = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setUploadedImage(reader.result as string);
        setStep(2);
      };
      reader.readAsDataURL(file);
    }
  }, []);

  const toggleChip = (value: string, list: string[], setter: React.Dispatch<React.SetStateAction<string[]>>) => {
    setter(list.includes(value) ? list.filter(v => v !== value) : [...list, value]);
  };

  const handleGenerate = async () => {
    setIsProcessing(true);
    setGeneratedImage(null);
    const steps = [
      'Scanning room geometry & layout…',
      'Mapping spatial dimensions…',
      'Applying design language…',
      'Selecting materials & finishes…',
      'Rendering photorealistic output…',
    ];

    const prompt = `Photorealistic 8K architectural interior render of a ${selectedRoom || 'room'} redesigned in ${selectedStyle || 'Modern Minimalist'} style.${
      selectedColors.length ? ` Color palette: ${selectedColors.join(', ')}.` : ''
    }${selectedMaterials.length ? ` Materials & finishes: ${selectedMaterials.join(', ')}.` : ''}${
      selectedFurniture.length ? ` Furniture: ${selectedFurniture.join(', ')}.` : ''
    }${selectedLighting.length ? ` Lighting: ${selectedLighting.join(', ')}.` : ''} Cinematic lighting, ultra-detailed, architectural digest quality, wide-angle composition.`;

    // Animate progress while request runs
    let i = 0;
    const interval = setInterval(() => {
      if (i < steps.length) {
        setProcessingStep(steps[i]);
        setProgress(((i + 1) / steps.length) * 90);
        i++;
      }
    }, 1200);

    try {
      const { data, error } = await supabase.functions.invoke('generate-design', { body: { prompt } });
      clearInterval(interval);
      if (error) throw error;
      if (data?.error) throw new Error(data.error);
      setProgress(100);
      setGeneratedImage(data.image);
      setIsProcessing(false);
      setShowResult(true);
    } catch (err) {
      clearInterval(interval);
      setIsProcessing(false);
      const msg = err instanceof Error ? err.message : 'Generation failed';
      toast.error(msg);
    }
  };

  const resetAll = () => {
    setShowResult(false);
    setStep(1);
    setUploadedImage(null);
    setSelectedRoom('');
    setSelectedStyle('');
    setSelectedColors([]);
    setSelectedFurniture([]);
    setSelectedLighting([]);
    setSelectedMaterials([]);
    setGeneratedImage(null);
  };



  return (
    <main>
      <PageSEO title="AI Room Redesign Tool | Nsquare Interior Design Studio" description="Upload a photo and let AI transform your room instantly. Choose styles, materials, and lighting to visualize your dream interior with Nsquare's AI redesign tool." />
      {/* Hero */}
      <section className="relative h-[55vh] min-h-[440px] flex items-end overflow-hidden">
        <img src={heroImg} alt="AI-powered room transformation — walnut cabinetry, ambient lighting, modern workspace" className="absolute inset-0 w-full h-full object-cover" width={1920} height={1080} />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/70 to-transparent" />
        <div className="relative z-10 container mx-auto px-4 pb-14 max-w-4xl text-center">
          <AIBadge />
          <h1 className="mt-4 text-4xl md:text-6xl font-display font-semibold text-foreground leading-tight">
            AI Room Redesign
          </h1>
          <p className="mt-4 text-muted-foreground font-body max-w-2xl mx-auto text-base md:text-lg">
            Transform any space from concept to photorealistic render. Upload your room, define your vision, and watch our AI architect craft a bespoke redesign — complete with custom cabinetry, curated materials, and cinematic lighting.
          </p>
        </div>
      </section>

      {/* Features Strip */}
      <section className="border-y border-border bg-card/50">
        <div className="container mx-auto px-4 max-w-5xl py-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            {[
              { icon: Layers, label: 'Space Planning', desc: 'Intelligent layout optimization' },
              { icon: Sofa, label: 'Furniture Selection', desc: 'Curated piece recommendations' },
              { icon: Lightbulb, label: 'Smart Lighting', desc: 'Ambient mood engineering' },
              { icon: Palette, label: 'Material Library', desc: '200+ premium finishes' },
            ].map(({ icon: Icon, label, desc }) => (
              <div key={label} className="space-y-2">
                <Icon size={24} className="mx-auto text-primary" />
                <p className="text-sm font-display font-semibold text-foreground">{label}</p>
                <p className="text-xs text-muted-foreground font-body">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="container mx-auto px-4 max-w-4xl py-16">

        {/* Processing Overlay */}
        <AnimatePresence>
          {isProcessing && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 bg-background/95 backdrop-blur-md flex items-center justify-center">
              <div className="text-center space-y-6 max-w-sm">
                <div className="w-20 h-20 mx-auto border-2 border-primary rounded-full flex items-center justify-center">
                  <Sparkles size={32} className="text-primary animate-pulse" />
                </div>
                <p className="text-xl font-display text-foreground">{processingStep}</p>
                <div className="w-64 h-1.5 bg-border rounded-full overflow-hidden mx-auto">
                  <motion.div className="h-full bg-primary rounded-full" animate={{ width: `${progress}%` }} transition={{ duration: 0.6, ease: 'easeOut' }} />
                </div>
                <p className="text-xs text-muted-foreground font-body">Generating 8K photorealistic render…</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {!showResult ? (
          <div className="space-y-10">
            {/* Step 1: Upload */}
            <div className="bg-card border border-border rounded-lg p-8">
              <h3 className="font-display text-xl font-semibold text-foreground mb-2 flex items-center gap-3">
                <span className="w-8 h-8 rounded-full border border-primary text-primary text-sm flex items-center justify-center font-body">1</span>
                Upload Your Space
              </h3>
              <p className="text-sm text-muted-foreground font-body mb-5">Capture the current state — our AI will handle the rest.</p>
              {!uploadedImage ? (
                <label className="block border-2 border-dashed border-border rounded-lg p-12 text-center cursor-pointer hover:border-primary/50 transition-colors group">
                  <Upload size={40} className="mx-auto text-muted-foreground mb-4 group-hover:text-primary transition-colors" />
                  <p className="text-muted-foreground font-body">Drag & drop or click to upload</p>
                  <p className="text-xs text-muted-foreground mt-1">JPG, PNG up to 10 MB · Recommended: well-lit, wide-angle shot</p>
                  <input type="file" accept="image/*" className="hidden" onChange={handleUpload} />
                </label>
              ) : (
                <div className="relative aspect-video rounded-lg overflow-hidden">
                  <img src={uploadedImage} alt="Uploaded room" className="w-full h-full object-cover" />
                  <button onClick={() => { setUploadedImage(null); setStep(1); }} className="absolute top-3 right-3 w-8 h-8 bg-background/80 backdrop-blur-sm rounded-full flex items-center justify-center hover:bg-background transition-colors">
                    <X size={16} className="text-foreground" />
                  </button>
                </div>
              )}
            </div>

            {/* Step 2: Room Type */}
            {step >= 2 && (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-card border border-border rounded-lg p-8">
                <h3 className="font-display text-xl font-semibold text-foreground mb-2 flex items-center gap-3">
                  <span className="w-8 h-8 rounded-full border border-primary text-primary text-sm flex items-center justify-center font-body">2</span>
                  Identify the Space
                </h3>
                <p className="text-sm text-muted-foreground font-body mb-5">Select the room type for tailored design recommendations.</p>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {roomTypes.map(({ label, icon }) => (
                    <button
                      key={label}
                      onClick={() => { setSelectedRoom(label); setStep(Math.max(step, 3)); }}
                      className={`p-4 rounded-lg border text-sm font-body transition-all text-left ${
                        selectedRoom === label ? 'border-primary bg-primary/10 text-primary' : 'border-border text-muted-foreground hover:border-primary/30'
                      }`}
                    >
                      <span className="text-lg mr-2">{icon}</span>{label}
                    </button>
                  ))}
                </div>
              </motion.div>
            )}

            {/* Step 3: Design Style */}
            {step >= 3 && (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-card border border-border rounded-lg p-8">
                <h3 className="font-display text-xl font-semibold text-foreground mb-2 flex items-center gap-3">
                  <span className="w-8 h-8 rounded-full border border-primary text-primary text-sm flex items-center justify-center font-body">3</span>
                  Choose Your Design Language
                </h3>
                <p className="text-sm text-muted-foreground font-body mb-5">Each style carries a distinct material palette and spatial philosophy.</p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {designStyles.map(({ label, desc }) => (
                    <button
                      key={label}
                      onClick={() => { setSelectedStyle(label); setStep(Math.max(step, 4)); }}
                      className={`p-4 rounded-lg border text-left transition-all ${
                        selectedStyle === label ? 'border-primary bg-primary/10' : 'border-border hover:border-primary/30'
                      }`}
                    >
                      <span className={`text-sm font-display font-semibold ${selectedStyle === label ? 'text-primary' : 'text-foreground'}`}>
                        {selectedStyle === label && <Check size={14} className="inline mr-1.5" />}
                        {label}
                      </span>
                      <p className="text-xs text-muted-foreground font-body mt-1">{desc}</p>
                    </button>
                  ))}
                </div>
              </motion.div>
            )}

            {/* Step 4: Detailed Preferences */}
            {step >= 4 && (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-card border border-border rounded-lg p-8 space-y-8">
                <div>
                  <h3 className="font-display text-xl font-semibold text-foreground flex items-center gap-3">
                    <span className="w-8 h-8 rounded-full border border-primary text-primary text-sm flex items-center justify-center font-body">4</span>
                    Refine Your Vision
                  </h3>
                  <p className="text-sm text-muted-foreground font-body mt-2">Fine-tune every detail — from color story to material finish.</p>
                </div>

                {/* Color Palette */}
                <div>
                  <p className="text-sm text-foreground mb-3 font-display font-semibold flex items-center gap-2">
                    <Palette size={16} className="text-primary" /> Color Palette
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {colorPalettes.map(c => (
                      <button key={c} onClick={() => toggleChip(c, selectedColors, setSelectedColors)}
                        className={`px-4 py-2 rounded-full text-xs font-body transition-all ${selectedColors.includes(c) ? 'bg-primary text-primary-foreground' : 'bg-card border border-border text-muted-foreground hover:border-primary/30'}`}>
                        {c}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Furniture */}
                <div>
                  <p className="text-sm text-foreground mb-3 font-display font-semibold flex items-center gap-2">
                    <Sofa size={16} className="text-primary" /> Furniture & Fixtures
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {furniturePreferences.map(f => (
                      <button key={f} onClick={() => toggleChip(f, selectedFurniture, setSelectedFurniture)}
                        className={`px-4 py-2 rounded-full text-xs font-body transition-all ${selectedFurniture.includes(f) ? 'bg-primary text-primary-foreground' : 'bg-card border border-border text-muted-foreground hover:border-primary/30'}`}>
                        {f}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Lighting */}
                <div>
                  <p className="text-sm text-foreground mb-3 font-display font-semibold flex items-center gap-2">
                    <Lightbulb size={16} className="text-primary" /> Lighting Design
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {lightingMoods.map(l => (
                      <button key={l} onClick={() => toggleChip(l, selectedLighting, setSelectedLighting)}
                        className={`px-4 py-2 rounded-full text-xs font-body transition-all ${selectedLighting.includes(l) ? 'bg-primary text-primary-foreground' : 'bg-card border border-border text-muted-foreground hover:border-primary/30'}`}>
                        {l}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Materials */}
                <div>
                  <p className="text-sm text-foreground mb-3 font-display font-semibold flex items-center gap-2">
                    <Layers size={16} className="text-primary" /> Materials & Finishes
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {materialFinishes.map(m => (
                      <button key={m} onClick={() => toggleChip(m, selectedMaterials, setSelectedMaterials)}
                        className={`px-4 py-2 rounded-full text-xs font-body transition-all ${selectedMaterials.includes(m) ? 'bg-primary text-primary-foreground' : 'bg-card border border-border text-muted-foreground hover:border-primary/30'}`}>
                        {m}
                      </button>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}

            {/* Generate CTA */}
            {step >= 4 && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center space-y-3">
                <Button variant="gold" size="lg" className="text-base px-12" onClick={handleGenerate}>
                  <Sparkles size={18} /> Generate AI Redesign
                </Button>
                <p className="text-xs text-muted-foreground font-body">Photorealistic 8K render · Cinematic lighting · ≈15 seconds</p>
              </motion.div>
            )}
          </div>
        ) : (
          /* Results */
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">
            <div className="bg-card border border-border rounded-lg p-8">
              <h3 className="font-display text-2xl font-semibold text-foreground mb-6">Your AI Redesign — Complete</h3>
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <p className="text-xs text-muted-foreground mb-2 font-body uppercase tracking-wider">Original Space</p>
                  <div className="aspect-video rounded-lg overflow-hidden bg-card border border-border">
                    {uploadedImage && <img src={uploadedImage} alt="Original room before redesign" className="w-full h-full object-cover" />}
                  </div>
                </div>
                <div>
                  <p className="text-xs text-primary mb-2 font-body uppercase tracking-wider">AI Redesign — {selectedStyle}</p>
                  <div className="aspect-video rounded-lg overflow-hidden bg-card border border-primary/30">
                    {generatedImage ? (
                      <img src={generatedImage} alt={`AI redesign in ${selectedStyle} style`} className="w-full h-full object-cover" />
                    ) : uploadedImage && (
                      <img src={uploadedImage} alt={`AI redesign in ${selectedStyle} style`} className="w-full h-full object-cover brightness-110 contrast-110 hue-rotate-15" />
                    )}
                  </div>
                </div>
              </div>

              {/* Design Summary */}
              <div className="mt-6 p-5 bg-background rounded-lg border border-border space-y-3">
                <p className="text-sm font-display font-semibold text-primary">Design Summary</p>
                <p className="text-sm text-foreground font-body leading-relaxed">
                  Your {selectedRoom?.toLowerCase()} has been reimagined in the <strong className="text-primary">{selectedStyle}</strong> design language.
                  {selectedColors.length > 0 && <> The palette draws from <strong>{selectedColors.join(', ')}</strong> tones, creating a cohesive spatial narrative.</>}
                  {selectedLighting.length > 0 && <> Lighting is engineered with <strong>{selectedLighting.join(' & ')}</strong> configuration for optimal ambiance.</>}
                  {selectedFurniture.length > 0 && <> Furniture selections include <strong>{selectedFurniture.join(', ')}</strong> to complement the overall vision.</>}
                  {selectedMaterials.length > 0 && <> Material finishes feature <strong>{selectedMaterials.join(', ')}</strong> for tactile depth and visual richness.</>}
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button variant="gold" size="lg" asChild={!!generatedImage} disabled={!generatedImage}>
                {generatedImage ? (
                  <a href={generatedImage} download={`nsquare-redesign-${Date.now()}.png`}><Download size={18} /> Download High-Res Render</a>
                ) : (<><Download size={18} /> Download High-Res Render</>)}
              </Button>
              <Link to="/consultation"><Button variant="goldOutline" size="lg"><ArrowRight size={18} /> Book Full Consultation</Button></Link>
              <Button variant="goldOutline" size="lg" onClick={resetAll}>
                Redesign Another Room
              </Button>
            </div>
          </motion.div>
        )}
      </div>
    </main>
  );
}
