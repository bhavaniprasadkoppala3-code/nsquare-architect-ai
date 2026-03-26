import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, Smartphone, ScanLine, Move3D, RotateCcw, Download, Sparkles, Camera, Layers, Eye } from 'lucide-react';
import { Button } from '@/components/ui/button';
import AIBadge from '@/components/AIBadge';
import PageSEO from '@/components/PageSEO';
import { Link } from 'react-router-dom';
import heroImg from '@/assets/hero-ai-ar.jpg';

const roomTypes = ['Living Room', 'Bedroom', 'Kitchen', 'Bathroom', 'Office', 'Dining Room'];

const furnitureCategories = [
  { name: 'Sofas & Seating', icon: '🛋️', items: ['Modern L-Sofa', 'Accent Chair', 'Ottoman', 'Bench'] },
  { name: 'Tables', icon: '🪑', items: ['Coffee Table', 'Dining Table', 'Side Table', 'Console'] },
  { name: 'Lighting', icon: '💡', items: ['Floor Lamp', 'Pendant Light', 'Wall Sconce', 'Chandelier'] },
  { name: 'Decor', icon: '🎨', items: ['Wall Art', 'Plants', 'Rug', 'Vase'] },
  { name: 'Storage', icon: '📦', items: ['Bookshelf', 'TV Unit', 'Wardrobe', 'Cabinet'] },
];

const arFeatures = [
  { icon: ScanLine, title: 'Room Scanning', desc: 'AI scans your room dimensions and surfaces in real-time.' },
  { icon: Move3D, title: 'Place & Move', desc: 'Drag and drop furniture into your space with realistic scaling.' },
  { icon: Layers, title: 'Material Preview', desc: 'See different materials, colors, and finishes applied live.' },
  { icon: Eye, title: 'Realistic Lighting', desc: 'AI matches virtual lighting to your actual room conditions.' },
];

export default function AIARExperiencePage() {
  const [step, setStep] = useState(1);
  const [roomType, setRoomType] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedItems, setSelectedItems] = useState<string[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingStep, setProcessingStep] = useState('');
  const [progress, setProgress] = useState(0);
  const [showResult, setShowResult] = useState(false);

  const toggleItem = (item: string) => {
    setSelectedItems(prev => prev.includes(item) ? prev.filter(i => i !== item) : [...prev, item]);
  };

  const handleLaunchAR = async () => {
    setIsProcessing(true);
    const steps = ['Calibrating camera...', 'Scanning room geometry...', 'Loading 3D assets...', 'Initializing AR scene...'];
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
      <PageSEO title="AR Interior Visualizer | Place Furniture in Your Space | Nsquare" description="Use augmented reality to visualize furniture and decor in your real space. Nsquare's AR tool lets you try before you buy with realistic 3D placement." />
      {/* Hero */}
      <section className="relative h-[50vh] min-h-[400px] flex items-end overflow-hidden">
        <img src={heroImg} alt="AR interior visualization" className="absolute inset-0 w-full h-full object-cover" width={1920} height={1080} />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/60 to-transparent" />
        <div className="relative z-10 container mx-auto px-4 pb-12 max-w-4xl text-center">
          <AIBadge />
          <h1 className="mt-4 text-4xl md:text-6xl font-display font-semibold text-foreground">AR Visualizer</h1>
          <p className="mt-3 text-muted-foreground font-body max-w-xl mx-auto">See furniture and designs in your real space using augmented reality.</p>
        </div>
      </section>

      {/* Features Grid */}
      <section className="container mx-auto px-4 max-w-5xl py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-16">
          {arFeatures.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="bg-card border border-border rounded-lg p-6 text-center"
            >
              <f.icon size={28} className="mx-auto text-primary mb-3" />
              <h3 className="font-display text-sm font-semibold text-foreground mb-1">{f.title}</h3>
              <p className="text-xs text-muted-foreground font-body">{f.desc}</p>
            </motion.div>
          ))}
        </div>

        <AnimatePresence>
          {isProcessing && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 bg-background/95 backdrop-blur-md flex items-center justify-center">
              <div className="text-center space-y-6">
                <div className="w-20 h-20 mx-auto relative">
                  <Camera size={40} className="text-primary absolute inset-0 m-auto animate-pulse" />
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
            {/* Step 1: Room Type */}
            <div className="bg-card border border-border rounded-lg p-8">
              <h3 className="font-display text-xl font-semibold text-foreground mb-2">Step 1 — Select Room Type</h3>
              <p className="text-sm text-muted-foreground font-body mb-4">Choose the room you want to visualize.</p>
              <div className="flex flex-wrap gap-2">
                {roomTypes.map(r => (
                  <button key={r} onClick={() => { setRoomType(r); setStep(Math.max(step, 2)); }}
                    className={`px-4 py-2 rounded-lg text-sm font-body border transition-all ${roomType === r ? 'border-primary bg-primary/10 text-primary' : 'border-border text-muted-foreground hover:border-primary/30'}`}>
                    {r}
                  </button>
                ))}
              </div>
            </div>

            {/* Step 2: Furniture Category */}
            {step >= 2 && (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-card border border-border rounded-lg p-8">
                <h3 className="font-display text-xl font-semibold text-foreground mb-2">Step 2 — Choose Furniture</h3>
                <p className="text-sm text-muted-foreground font-body mb-4">Select a category, then pick items to place in AR.</p>
                <div className="flex flex-wrap gap-2 mb-6">
                  {furnitureCategories.map(c => (
                    <button key={c.name} onClick={() => { setSelectedCategory(c.name); setStep(Math.max(step, 3)); }}
                      className={`px-4 py-2.5 rounded-lg text-sm font-body border transition-all ${selectedCategory === c.name ? 'border-primary bg-primary/10 text-primary' : 'border-border text-muted-foreground hover:border-primary/30'}`}>
                      {c.icon} {c.name}
                    </button>
                  ))}
                </div>
                {selectedCategory && (
                  <div className="flex flex-wrap gap-2">
                    {furnitureCategories.find(c => c.name === selectedCategory)?.items.map(item => (
                      <button key={item} onClick={() => toggleItem(item)}
                        className={`px-3 py-1.5 rounded-full text-xs font-body border transition-all ${selectedItems.includes(item) ? 'border-primary bg-primary/10 text-primary' : 'border-border text-muted-foreground hover:border-primary/30'}`}>
                        {selectedItems.includes(item) ? '✓ ' : ''}{item}
                      </button>
                    ))}
                  </div>
                )}
              </motion.div>
            )}

            {/* Step 3: Scan Room */}
            {step >= 3 && selectedItems.length > 0 && (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-card border border-border rounded-lg p-8">
                <h3 className="font-display text-xl font-semibold text-foreground mb-2">Step 3 — Scan Your Room</h3>
                <p className="text-sm text-muted-foreground font-body mb-6">Point your camera at the room or upload a photo to begin the AR experience.</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <button onClick={handleLaunchAR} className="border-2 border-dashed border-border rounded-lg p-8 text-center hover:border-primary/50 transition-colors group">
                    <Camera size={36} className="mx-auto text-muted-foreground mb-3 group-hover:text-primary transition-colors" />
                    <p className="text-sm text-foreground font-body font-medium">Use Camera</p>
                    <p className="text-xs text-muted-foreground mt-1">Live AR experience</p>
                  </button>
                  <label className="border-2 border-dashed border-border rounded-lg p-8 text-center cursor-pointer hover:border-primary/50 transition-colors group">
                    <Upload size={36} className="mx-auto text-muted-foreground mb-3 group-hover:text-primary transition-colors" />
                    <p className="text-sm text-foreground font-body font-medium">Upload Photo</p>
                    <p className="text-xs text-muted-foreground mt-1">Place items on a photo</p>
                    <input type="file" accept="image/*" className="hidden" onChange={handleLaunchAR} />
                  </label>
                </div>
              </motion.div>
            )}
          </div>
        ) : (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-4xl mx-auto space-y-8">
            {/* AR Viewer Placeholder */}
            <div className="bg-card border border-border rounded-lg p-8">
              <h3 className="font-display text-2xl font-semibold text-foreground mb-6">AR Preview — {roomType}</h3>
              <div className="aspect-video bg-surface rounded-lg border border-border flex items-center justify-center relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-primary/10" />
                <div className="text-center z-10">
                  <Smartphone size={60} className="mx-auto text-primary/40 mb-4" />
                  <p className="text-foreground font-display text-lg mb-1">AR Scene Active</p>
                  <p className="text-muted-foreground font-body text-sm">
                    {selectedItems.length} items placed in your {roomType.toLowerCase()}
                  </p>
                </div>
                {/* Floating item badges */}
                <div className="absolute top-4 left-4 flex flex-wrap gap-2">
                  {selectedItems.map(item => (
                    <span key={item} className="px-2 py-1 bg-primary/20 text-primary text-xs rounded-full font-body">{item}</span>
                  ))}
                </div>
                {/* Controls overlay */}
                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-3">
                  {[{ icon: RotateCcw, label: 'Rotate' }, { icon: Move3D, label: 'Move' }, { icon: Layers, label: 'Material' }].map(c => (
                    <button key={c.label} className="w-10 h-10 bg-card/80 border border-border rounded-full flex items-center justify-center text-muted-foreground hover:text-primary transition-colors">
                      <c.icon size={16} />
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button variant="gold" size="lg"><Download size={18} /> Save AR Scene</Button>
              <Button variant="goldOutline" size="lg" onClick={() => { setShowResult(false); setStep(1); setSelectedItems([]); setRoomType(''); setSelectedCategory(''); }}>
                <RotateCcw size={18} /> Start Over
              </Button>
              <Link to="/consultation"><Button variant="goldOutline" size="lg"><Sparkles size={18} /> Book Consultation</Button></Link>
            </div>
          </motion.div>
        )}
      </section>
    </main>
  );
}
