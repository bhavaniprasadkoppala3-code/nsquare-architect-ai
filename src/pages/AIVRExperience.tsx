import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, Download, Sparkles, Play, Pause, Volume2, Maximize, RotateCcw, Eye, Compass, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/button';
import AIBadge from '@/components/AIBadge';
import PageSEO from '@/components/PageSEO';
import { Link } from 'react-router-dom';
import heroImg from '@/assets/hero-ai-vr.jpg';

const spaceTypes = ['Luxury Villa', 'Modern Apartment', 'Office Space', 'Hotel Suite', 'Penthouse', 'Restaurant'];
const designStyles = ['Modern Minimalist', 'Luxury Contemporary', 'Industrial Loft', 'Scandinavian', 'Art Deco', 'Japandi'];
const tourModes = [
  { id: 'guided', label: 'Guided Tour', desc: 'AI narrates the design choices as you explore', icon: Compass },
  { id: 'freeRoam', label: 'Free Roam', desc: 'Explore every corner at your own pace', icon: Eye },
  { id: 'highlights', label: 'Highlights Reel', desc: 'Auto-pilot through the most stunning angles', icon: Play },
];

const vrFeatures = [
  { title: 'Photorealistic Rendering', desc: 'Ray-traced lighting and physically accurate materials for true-to-life visualization.' },
  { title: 'Real-Time Material Swap', desc: 'Change flooring, wall finishes, and furniture materials while inside the VR walkthrough.' },
  { title: 'Day/Night Simulation', desc: 'See how your space looks at different times of day with dynamic natural lighting.' },
  { title: 'Spatial Audio', desc: 'Experience room acoustics — hear how sound behaves in your designed space.' },
];

const floorPlanRooms = [
  { name: 'Living Room', area: '420 sq ft', status: 'Furnished' },
  { name: 'Master Bedroom', area: '280 sq ft', status: 'Furnished' },
  { name: 'Kitchen', area: '180 sq ft', status: 'Furnished' },
  { name: 'Bathroom', area: '90 sq ft', status: 'Styled' },
  { name: 'Balcony', area: '120 sq ft', status: 'Landscaped' },
];

export default function AIVRExperiencePage() {
  const [spaceType, setSpaceType] = useState('');
  const [designStyle, setDesignStyle] = useState('');
  const [tourMode, setTourMode] = useState('');
  const [uploaded, setUploaded] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingStep, setProcessingStep] = useState('');
  const [progress, setProgress] = useState(0);
  const [showResult, setShowResult] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [timeOfDay, setTimeOfDay] = useState('afternoon');

  const handleGenerate = async () => {
    setIsProcessing(true);
    const steps = ['Processing floor plan...', 'Building 3D environment...', 'Applying materials & textures...', 'Rendering lighting...', 'Generating VR walkthrough...'];
    for (let i = 0; i < steps.length; i++) {
      setProcessingStep(steps[i]);
      setProgress(((i + 1) / steps.length) * 100);
      await new Promise(r => setTimeout(r, 1000));
    }
    setIsProcessing(false);
    setShowResult(true);
    setIsPlaying(true);
  };

  return (
    <main>
      <PageSEO title="VR Interior Walkthrough | Immersive Design Tours | Nsquare" description="Step inside your future space with Nsquare's immersive VR walkthrough. Experience day/night lighting, spatial audio, and room-to-room navigation." />
      {/* Hero */}
      <section className="relative h-[50vh] min-h-[400px] flex items-end overflow-hidden">
        <img src={heroImg} alt="VR architectural walkthrough" className="absolute inset-0 w-full h-full object-cover" width={1920} height={1080} />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/60 to-transparent" />
        <div className="relative z-10 container mx-auto px-4 pb-12 max-w-4xl text-center">
          <AIBadge />
          <h1 className="mt-4 text-4xl md:text-6xl font-display font-semibold text-foreground">VR Walkthrough</h1>
          <p className="mt-3 text-muted-foreground font-body max-w-xl mx-auto">Step inside your future space with immersive virtual reality walkthroughs.</p>
        </div>
      </section>

      <div className="container mx-auto px-4 max-w-5xl py-16">
        <AnimatePresence>
          {isProcessing && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 bg-background/95 backdrop-blur-md flex items-center justify-center">
              <div className="text-center space-y-6">
                <div className="w-20 h-20 mx-auto relative">
                  <Eye size={40} className="text-primary absolute inset-0 m-auto animate-pulse" />
                </div>
                <p className="text-xl font-display text-foreground">{processingStep}</p>
                <div className="w-64 h-1 bg-border rounded-full overflow-hidden mx-auto">
                  <motion.div className="h-full bg-primary" animate={{ width: `${progress}%` }} transition={{ duration: 0.5 }} />
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {!showResult ? (
          <div className="max-w-3xl mx-auto space-y-8">
            {/* Upload Floor Plan */}
            <div className="bg-card border border-border rounded-lg p-8">
              <h3 className="font-display text-xl font-semibold text-foreground mb-4">Upload Floor Plan</h3>
              {!uploaded ? (
                <label className="block border-2 border-dashed border-border rounded-lg p-12 text-center cursor-pointer hover:border-primary/50 transition-colors">
                  <Upload size={40} className="mx-auto text-muted-foreground mb-4" />
                  <p className="text-muted-foreground font-body">Upload your floor plan or 3D model</p>
                  <p className="text-xs text-muted-foreground mt-1">JPG, PNG, PDF, OBJ, or FBX — max 50MB</p>
                  <input type="file" className="hidden" onChange={() => setUploaded(true)} />
                </label>
              ) : (
                <div className="flex items-center gap-3 p-4 bg-surface rounded-lg border border-primary/20">
                  <div className="w-10 h-10 bg-primary/10 rounded flex items-center justify-center"><Upload size={18} className="text-primary" /></div>
                  <div>
                    <p className="text-sm text-foreground font-body">villa-floor-plan.pdf</p>
                    <p className="text-xs text-muted-foreground">4.8 MB</p>
                  </div>
                  <span className="ml-auto text-xs text-primary font-body">Uploaded ✓</span>
                </div>
              )}
            </div>

            {/* Space Type */}
            <div className="bg-card border border-border rounded-lg p-8">
              <h3 className="font-display text-xl font-semibold text-foreground mb-4">Space Type</h3>
              <div className="flex flex-wrap gap-2">
                {spaceTypes.map(s => (
                  <button key={s} onClick={() => setSpaceType(s)}
                    className={`px-4 py-2 rounded-lg text-sm font-body border transition-all ${spaceType === s ? 'border-primary bg-primary/10 text-primary' : 'border-border text-muted-foreground hover:border-primary/30'}`}>
                    {s}
                  </button>
                ))}
              </div>
            </div>

            {/* Design Style */}
            <div className="bg-card border border-border rounded-lg p-8">
              <h3 className="font-display text-xl font-semibold text-foreground mb-4">Design Style</h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {designStyles.map(s => (
                  <button key={s} onClick={() => setDesignStyle(s)}
                    className={`p-4 rounded-lg text-sm font-body border transition-all text-center ${designStyle === s ? 'border-primary bg-primary/10 text-primary' : 'border-border text-muted-foreground hover:border-primary/30'}`}>
                    {s}
                  </button>
                ))}
              </div>
            </div>

            {/* Tour Mode */}
            <div className="bg-card border border-border rounded-lg p-8">
              <h3 className="font-display text-xl font-semibold text-foreground mb-4">Tour Mode</h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {tourModes.map(m => (
                  <button key={m.id} onClick={() => setTourMode(m.id)}
                    className={`p-5 rounded-lg border transition-all text-left ${tourMode === m.id ? 'border-primary bg-primary/10' : 'border-border hover:border-primary/30'}`}>
                    <m.icon size={22} className={`mb-2 ${tourMode === m.id ? 'text-primary' : 'text-muted-foreground'}`} />
                    <p className={`text-sm font-body font-medium ${tourMode === m.id ? 'text-primary' : 'text-foreground'}`}>{m.label}</p>
                    <p className="text-xs text-muted-foreground mt-1 font-body">{m.desc}</p>
                  </button>
                ))}
              </div>
            </div>

            {/* Generate */}
            <div className="text-center">
              <Button variant="gold" size="lg" className="text-base px-12" onClick={handleGenerate}
                disabled={!uploaded || !spaceType || !designStyle || !tourMode}>
                <Eye size={18} /> Generate VR Walkthrough
              </Button>
            </div>
          </div>
        ) : (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">
            {/* VR Viewer */}
            <div className="bg-card border border-border rounded-lg p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-display text-2xl font-semibold text-foreground">VR Walkthrough — {spaceType}</h3>
                <span className="text-xs text-primary font-body border border-primary/30 px-2 py-1 rounded-full">
                  {designStyle}
                </span>
              </div>
              <div className="aspect-video bg-surface rounded-lg border border-border flex items-center justify-center relative overflow-hidden">
                <div className={`absolute inset-0 transition-colors duration-1000 ${
                  timeOfDay === 'morning' ? 'bg-gradient-to-br from-amber-900/20 via-transparent to-orange-900/10' :
                  timeOfDay === 'afternoon' ? 'bg-gradient-to-br from-primary/5 via-transparent to-primary/10' :
                  'bg-gradient-to-br from-blue-900/20 via-transparent to-indigo-900/20'
                }`} />
                <div className="text-center z-10">
                  <div className="w-24 h-24 mx-auto border-2 border-primary/30 rounded-full flex items-center justify-center mb-4 relative">
                    <Eye size={40} className="text-primary/60" />
                    {isPlaying && <div className="absolute inset-0 border-2 border-primary/20 rounded-full animate-ping" />}
                  </div>
                  <p className="text-foreground font-display text-lg">
                    {isPlaying ? 'VR Experience Running' : 'VR Paused'}
                  </p>
                  <p className="text-muted-foreground text-sm font-body mt-1">
                    {tourModes.find(m => m.id === tourMode)?.label} · {timeOfDay.charAt(0).toUpperCase() + timeOfDay.slice(1)}
                  </p>
                </div>

                {/* Controls */}
                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-3 items-center">
                  <button onClick={() => setIsPlaying(!isPlaying)} className="w-10 h-10 bg-card/80 border border-border rounded-full flex items-center justify-center text-foreground hover:text-primary transition-colors">
                    {isPlaying ? <Pause size={16} /> : <Play size={16} />}
                  </button>
                  <div className="flex gap-1">
                    {(['morning', 'afternoon', 'night'] as const).map(t => (
                      <button key={t} onClick={() => setTimeOfDay(t)}
                        className={`px-3 py-1.5 rounded-full text-xs font-body transition-all ${timeOfDay === t ? 'bg-primary/20 text-primary' : 'bg-card/60 text-muted-foreground hover:text-foreground'}`}>
                        {t === 'morning' ? '🌅' : t === 'afternoon' ? '☀️' : '🌙'} {t.charAt(0).toUpperCase() + t.slice(1)}
                      </button>
                    ))}
                  </div>
                  <button className="w-10 h-10 bg-card/80 border border-border rounded-full flex items-center justify-center text-muted-foreground hover:text-primary transition-colors">
                    <Volume2 size={16} />
                  </button>
                  <button className="w-10 h-10 bg-card/80 border border-border rounded-full flex items-center justify-center text-muted-foreground hover:text-primary transition-colors">
                    <Maximize size={16} />
                  </button>
                </div>

                {/* Room Nav */}
                <div className="absolute top-4 right-4 flex flex-col gap-1.5">
                  {floorPlanRooms.map(r => (
                    <button key={r.name} className="px-3 py-1.5 bg-card/80 border border-border rounded text-xs text-muted-foreground hover:text-primary hover:border-primary/30 transition-all font-body text-left">
                      <MapPin size={10} className="inline mr-1" />{r.name}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Room Details */}
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              {floorPlanRooms.map(r => (
                <div key={r.name} className="bg-card border border-border rounded-lg p-4 text-center">
                  <p className="text-xs text-primary font-body font-medium">{r.name}</p>
                  <p className="text-lg font-display font-bold text-foreground mt-1">{r.area}</p>
                  <p className="text-xs text-muted-foreground mt-1">{r.status}</p>
                </div>
              ))}
            </div>

            {/* VR Features */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {vrFeatures.map((f, i) => (
                <div key={f.title} className="bg-card border border-border rounded-lg p-6">
                  <h4 className="font-display text-sm font-semibold text-foreground mb-1">{f.title}</h4>
                  <p className="text-xs text-muted-foreground font-body">{f.desc}</p>
                </div>
              ))}
            </div>

            {/* Actions */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button variant="gold" size="lg"><Download size={18} /> Download VR Package</Button>
              <Button variant="goldOutline" size="lg" onClick={() => { setShowResult(false); setUploaded(false); setSpaceType(''); setDesignStyle(''); setTourMode(''); }}>
                <RotateCcw size={18} /> Create New Walkthrough
              </Button>
              <Link to="/consultation"><Button variant="goldOutline" size="lg"><Sparkles size={18} /> Book Consultation</Button></Link>
            </div>
          </motion.div>
        )}
      </div>
    </main>
  );
}
