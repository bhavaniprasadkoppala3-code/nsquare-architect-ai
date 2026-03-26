import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, Check, Sparkles, Download, ArrowRight, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import SectionHeader from '@/components/SectionHeader';
import AIBadge from '@/components/AIBadge';
import { useAppStore } from '@/store/useAppStore';
import { Link } from 'react-router-dom';
import heroImg from '@/assets/hero-ai-redesign.jpg';

const roomTypes = ['Living Room', 'Bedroom', 'Kitchen', 'Bathroom', 'Office', 'Dining Room'];
const designStyles = [
  'Modern Minimalist', 'Luxury Contemporary', 'Rustic Farmhouse', 'Industrial Loft',
  'Scandinavian', 'Bohemian', 'Art Deco', 'Japandi',
];
const colorPalettes = ['Warm Neutrals', 'Cool Blues', 'Earthy Tones', 'Monochrome', 'Bold Jewels'];
const furnitureStyles = ['Contemporary', 'Mid-Century', 'Traditional', 'Minimalist'];
const lightingMoods = ['Warm Ambient', 'Cool Daylight', 'Dramatic', 'Soft Diffused'];

export default function AIRedesignPage() {
  const [step, setStep] = useState(1);
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [selectedRoom, setSelectedRoom] = useState('');
  const [selectedStyle, setSelectedStyle] = useState('');
  const [selectedColors, setSelectedColors] = useState<string[]>([]);
  const [selectedFurniture, setSelectedFurniture] = useState<string[]>([]);
  const [selectedLighting, setSelectedLighting] = useState<string[]>([]);
  const [showResult, setShowResult] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingStep, setProcessingStep] = useState('');
  const [progress, setProgress] = useState(0);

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
    const steps = ['Analyzing room...', 'Applying style...', 'Rendering design...'];
    for (let i = 0; i < steps.length; i++) {
      setProcessingStep(steps[i]);
      setProgress(((i + 1) / steps.length) * 100);
      await new Promise(r => setTimeout(r, 1200));
    }
    setIsProcessing(false);
    setShowResult(true);
  };

  return (
    <main>
      {/* Hero */}
      <section className="relative h-[50vh] min-h-[400px] flex items-end overflow-hidden">
        <img src={heroImg} alt="AI Room Redesign — before and after" className="absolute inset-0 w-full h-full object-cover" width={1920} height={1080} />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/60 to-transparent" />
        <div className="relative z-10 container mx-auto px-4 pb-12 max-w-4xl text-center">
          <AIBadge />
          <h1 className="mt-4 text-4xl md:text-6xl font-display font-semibold text-foreground">AI Room Redesign</h1>
          <p className="mt-3 text-muted-foreground font-body max-w-xl mx-auto">Upload a room photo, choose your style, and let AI transform your space.</p>
        </div>
      </section>

      <div className="container mx-auto px-4 max-w-4xl py-16">

        {/* Processing Overlay */}
        <AnimatePresence>
          {isProcessing && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 bg-background/95 backdrop-blur-md flex items-center justify-center">
              <div className="text-center space-y-6">
                <div className="w-20 h-20 mx-auto border-2 border-primary rounded-full flex items-center justify-center">
                  <Sparkles size={32} className="text-primary animate-pulse" />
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
          <div className="space-y-12">
            {/* Step 1: Upload */}
            <div className="bg-card border border-border rounded-lg p-8">
              <h3 className="font-display text-xl font-semibold text-foreground mb-4 flex items-center gap-2">
                <span className="w-8 h-8 rounded-full border border-primary text-primary text-sm flex items-center justify-center">1</span>
                Upload Room Photo
              </h3>
              {!uploadedImage ? (
                <label className="block border-2 border-dashed border-border rounded-lg p-12 text-center cursor-pointer hover:border-primary/50 transition-colors">
                  <Upload size={40} className="mx-auto text-muted-foreground mb-4" />
                  <p className="text-muted-foreground font-body">Drag & drop or click to upload</p>
                  <p className="text-xs text-muted-foreground mt-1">JPG, PNG up to 10MB</p>
                  <input type="file" accept="image/*" className="hidden" onChange={handleUpload} />
                </label>
              ) : (
                <div className="relative aspect-video rounded-lg overflow-hidden">
                  <img src={uploadedImage} alt="Uploaded room" className="w-full h-full object-cover" />
                  <button onClick={() => { setUploadedImage(null); setStep(1); }} className="absolute top-3 right-3 w-8 h-8 bg-background/80 rounded-full flex items-center justify-center">
                    <X size={16} className="text-foreground" />
                  </button>
                </div>
              )}
            </div>

            {/* Step 2: Room Type */}
            {step >= 2 && (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-card border border-border rounded-lg p-8">
                <h3 className="font-display text-xl font-semibold text-foreground mb-4 flex items-center gap-2">
                  <span className="w-8 h-8 rounded-full border border-primary text-primary text-sm flex items-center justify-center">2</span>
                  Select Room Type
                </h3>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {roomTypes.map(room => (
                    <button
                      key={room}
                      onClick={() => { setSelectedRoom(room); setStep(Math.max(step, 3)); }}
                      className={`p-4 rounded-lg border text-sm font-body transition-all ${
                        selectedRoom === room ? 'border-primary bg-primary/10 text-primary' : 'border-border text-muted-foreground hover:border-primary/30'
                      }`}
                    >
                      {room}
                    </button>
                  ))}
                </div>
              </motion.div>
            )}

            {/* Step 3: Style */}
            {step >= 3 && (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-card border border-border rounded-lg p-8">
                <h3 className="font-display text-xl font-semibold text-foreground mb-4 flex items-center gap-2">
                  <span className="w-8 h-8 rounded-full border border-primary text-primary text-sm flex items-center justify-center">3</span>
                  Choose Design Style
                </h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {designStyles.map(style => (
                    <button
                      key={style}
                      onClick={() => { setSelectedStyle(style); setStep(Math.max(step, 4)); }}
                      className={`p-4 rounded-lg border text-sm font-body transition-all ${
                        selectedStyle === style ? 'border-primary bg-primary/10 text-primary' : 'border-border text-muted-foreground hover:border-primary/30'
                      }`}
                    >
                      {selectedStyle === style && <Check size={14} className="inline mr-1" />}
                      {style}
                    </button>
                  ))}
                </div>
              </motion.div>
            )}

            {/* Step 4: Preferences */}
            {step >= 4 && (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-card border border-border rounded-lg p-8 space-y-6">
                <h3 className="font-display text-xl font-semibold text-foreground flex items-center gap-2">
                  <span className="w-8 h-8 rounded-full border border-primary text-primary text-sm flex items-center justify-center">4</span>
                  Additional Preferences
                </h3>
                <div>
                  <p className="text-sm text-muted-foreground mb-3 font-body">Color Palette</p>
                  <div className="flex flex-wrap gap-2">
                    {colorPalettes.map(c => (
                      <button key={c} onClick={() => toggleChip(c, selectedColors, setSelectedColors)}
                        className={`px-4 py-2 rounded-full text-xs font-body transition-all ${selectedColors.includes(c) ? 'bg-primary text-primary-foreground' : 'bg-surface border border-border text-muted-foreground hover:border-primary/30'}`}>
                        {c}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground mb-3 font-body">Furniture Style</p>
                  <div className="flex flex-wrap gap-2">
                    {furnitureStyles.map(f => (
                      <button key={f} onClick={() => toggleChip(f, selectedFurniture, setSelectedFurniture)}
                        className={`px-4 py-2 rounded-full text-xs font-body transition-all ${selectedFurniture.includes(f) ? 'bg-primary text-primary-foreground' : 'bg-surface border border-border text-muted-foreground hover:border-primary/30'}`}>
                        {f}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground mb-3 font-body">Lighting Mood</p>
                  <div className="flex flex-wrap gap-2">
                    {lightingMoods.map(l => (
                      <button key={l} onClick={() => toggleChip(l, selectedLighting, setSelectedLighting)}
                        className={`px-4 py-2 rounded-full text-xs font-body transition-all ${selectedLighting.includes(l) ? 'bg-primary text-primary-foreground' : 'bg-surface border border-border text-muted-foreground hover:border-primary/30'}`}>
                        {l}
                      </button>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}

            {/* Generate Button */}
            {step >= 4 && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center">
                <Button variant="gold" size="lg" className="text-base px-12" onClick={handleGenerate}>
                  <Sparkles size={18} /> Generate AI Redesign
                </Button>
              </motion.div>
            )}
          </div>
        ) : (
          /* Results */
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">
            <div className="bg-card border border-border rounded-lg p-8">
              <h3 className="font-display text-2xl font-semibold text-foreground mb-6">Your AI Redesign</h3>
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <p className="text-xs text-muted-foreground mb-2 font-body uppercase tracking-wider">Before</p>
                  <div className="aspect-video rounded-lg overflow-hidden bg-surface">
                    {uploadedImage && <img src={uploadedImage} alt="Before" className="w-full h-full object-cover" />}
                  </div>
                </div>
                <div>
                  <p className="text-xs text-primary mb-2 font-body uppercase tracking-wider">After — AI Generated</p>
                  <div className="aspect-video rounded-lg overflow-hidden bg-surface border border-primary/20">
                    {uploadedImage && <img src={uploadedImage} alt="AI Redesign" className="w-full h-full object-cover brightness-110 contrast-110 hue-rotate-15" />}
                  </div>
                </div>
              </div>
              <div className="mt-6 p-4 bg-surface rounded-lg border border-border">
                <p className="text-sm text-foreground font-body">
                  <strong className="text-primary">AI Analysis:</strong> Your {selectedRoom?.toLowerCase()} has been redesigned in the {selectedStyle} style.
                  The design incorporates {selectedColors.join(', ') || 'neutral'} tones with {selectedLighting.join(' and ') || 'ambient'} lighting.
                  {selectedFurniture.length > 0 && ` ${selectedFurniture.join(' and ')} furniture pieces have been selected.`}
                </p>
              </div>
            </div>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button variant="gold" size="lg"><Download size={18} /> Download Design</Button>
              <Link to="/consultation"><Button variant="goldOutline" size="lg">Request Full Consultation</Button></Link>
              <Button variant="goldOutline" size="lg" onClick={() => { setShowResult(false); setStep(1); setUploadedImage(null); setSelectedRoom(''); setSelectedStyle(''); }}>
                Generate Another
              </Button>
            </div>
          </motion.div>
        )}
      </div>
    </main>
  );
}
