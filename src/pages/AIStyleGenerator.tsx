import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Save, Calendar, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import SectionHeader from '@/components/SectionHeader';
import PageSEO from '@/components/PageSEO';
import AIBadge from '@/components/AIBadge';
import { Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import heroImg from '@/assets/hero-ai-style.jpg';

const designStyles = [
  'Modern Minimalist', 'Luxury Contemporary', 'Rustic Farmhouse', 'Industrial Loft',
  'Scandinavian', 'Bohemian', 'Art Deco', 'Japandi',
];
const moods = ['Cozy', 'Dramatic', 'Airy', 'Minimalist', 'Luxurious', 'Playful', 'Serene', 'Bold', 'Romantic', 'Industrial'];
const specialReqs = ['Vastu Compliant', 'Child-Safe', 'Pet-Friendly', 'Accessible Design', 'Eco-Friendly Materials'];

export default function AIStyleGeneratorPage() {
  const [description, setDescription] = useState('');
  const [width, setWidth] = useState('');
  const [length, setLength] = useState('');
  const [height, setHeight] = useState('');
  const [style, setStyle] = useState('');
  const [selectedMoods, setSelectedMoods] = useState<string[]>([]);
  const [budget, setBudget] = useState(30);
  const [selectedReqs, setSelectedReqs] = useState<string[]>([]);
  const [showResult, setShowResult] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingStep, setProcessingStep] = useState('');
  const [progress, setProgress] = useState(0);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);

  const toggleChip = (v: string, list: string[], setter: React.Dispatch<React.SetStateAction<string[]>>) => {
    setter(list.includes(v) ? list.filter(x => x !== v) : list.length < 3 ? [...list, v] : list);
  };

  const budgetLabel = budget <= 10 ? '₹5L' : budget <= 30 ? `₹${budget}L` : budget <= 90 ? `₹${budget}L` : '₹1Cr+';

  const handleGenerate = async () => {
    setIsProcessing(true);
    setGeneratedImage(null);
    const steps = ['Understanding your brief...', 'Curating design elements...', 'Generating interior design...'];
    let i = 0;
    const interval = setInterval(() => {
      if (i < steps.length) { setProcessingStep(steps[i]); setProgress(((i + 1) / steps.length) * 90); i++; }
    }, 1300);

    const dim = width && length ? `${width}x${length}${height ? `x${height}` : ''} ft` : '';
    const prompt = `Photorealistic 8K interior design render. ${description || 'A beautifully designed room.'} ${dim ? `Room dimensions: ${dim}.` : ''} Style: ${style || 'Modern Minimalist'}. Mood: ${selectedMoods.join(', ') || 'serene'}. ${selectedReqs.length ? `Requirements: ${selectedReqs.join(', ')}.` : ''} Budget tier: ${budgetLabel}. Cinematic lighting, architectural digest quality, ultra-detailed.`;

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
      toast.error(err instanceof Error ? err.message : 'Generation failed');
    }
  };

  return (
    <main>
      <PageSEO title="AI Style Generator | Describe Your Dream Room | Nsquare" description="Describe your dream room and watch AI design it for you. Nsquare's AI style generator creates custom interior designs from text prompts." />
      {/* Hero */}
      <section className="relative h-[50vh] min-h-[400px] flex items-end overflow-hidden">
        <img src={heroImg} alt="Interior design mood board with marble and gold" className="absolute inset-0 w-full h-full object-cover" width={1920} height={1080} />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/60 to-transparent" />
        <div className="relative z-10 container mx-auto px-4 pb-12 max-w-4xl text-center">
          <AIBadge />
          <h1 className="mt-4 text-4xl md:text-6xl font-display font-semibold text-foreground">AI Interior Style Generator</h1>
          <p className="mt-3 text-muted-foreground font-body max-w-xl mx-auto">Describe your dream space, pick your style, and let AI design it.</p>
        </div>
      </section>

      <div className="container mx-auto px-4 max-w-4xl py-16">

        <AnimatePresence>
          {isProcessing && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 bg-background/95 backdrop-blur-md flex items-center justify-center">
              <div className="text-center space-y-6">
                <Sparkles size={48} className="mx-auto text-primary animate-pulse" />
                <p className="text-xl font-display text-foreground">{processingStep}</p>
                <div className="w-64 h-1 bg-border rounded-full overflow-hidden mx-auto">
                  <motion.div className="h-full bg-primary" animate={{ width: `${progress}%` }} transition={{ duration: 0.5 }} />
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {!showResult ? (
          <div className="space-y-8">
            <div className="bg-card border border-border rounded-lg p-8 space-y-6">
              <div>
                <label className="text-sm text-muted-foreground font-body mb-2 block">Room Description</label>
                <textarea value={description} onChange={e => setDescription(e.target.value)} placeholder="Describe your room, its size, existing elements..."
                  className="w-full h-28 bg-surface border border-border rounded-lg p-4 text-sm font-body text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary/50 resize-none" />
              </div>

              <div>
                <label className="text-sm text-muted-foreground font-body mb-2 block">Room Dimensions (feet)</label>
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { label: 'Width', val: width, set: setWidth },
                    { label: 'Length', val: length, set: setLength },
                    { label: 'Height', val: height, set: setHeight },
                  ].map(d => (
                    <div key={d.label}>
                      <span className="text-xs text-muted-foreground">{d.label}</span>
                      <input type="number" value={d.val} onChange={e => d.set(e.target.value)} placeholder="0"
                        className="w-full bg-surface border border-border rounded-lg p-3 text-sm font-body text-foreground focus:outline-none focus:border-primary/50" />
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-sm text-muted-foreground font-body mb-3 block">Design Style</label>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {designStyles.map(s => (
                    <button key={s} onClick={() => setStyle(s)}
                      className={`p-4 rounded-lg border text-sm font-body transition-all text-left ${style === s ? 'border-primary bg-primary/10 text-primary' : 'border-border text-muted-foreground hover:border-primary/30'}`}>
                      {style === s && <Check size={14} className="inline mr-1" />}{s}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-sm text-muted-foreground font-body mb-3 block">Mood Board (select up to 3)</label>
                <div className="flex flex-wrap gap-2">
                  {moods.map(m => (
                    <button key={m} onClick={() => toggleChip(m, selectedMoods, setSelectedMoods)}
                      className={`px-4 py-2 rounded-full text-xs font-body transition-all ${selectedMoods.includes(m) ? 'bg-primary text-primary-foreground' : 'bg-surface border border-border text-muted-foreground hover:border-primary/30'}`}>
                      {m}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-sm text-muted-foreground font-body mb-2 block">Budget Range: {budgetLabel}</label>
                <input type="range" min="5" max="100" value={budget} onChange={e => setBudget(Number(e.target.value))}
                  className="w-full h-1 bg-border rounded-full appearance-none [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-primary [&::-webkit-slider-thumb]:cursor-pointer" />
                <div className="flex justify-between text-xs text-muted-foreground mt-1"><span>₹5L</span><span>₹1Cr+</span></div>
              </div>

              <div>
                <label className="text-sm text-muted-foreground font-body mb-3 block">Special Requirements</label>
                <div className="flex flex-wrap gap-2">
                  {specialReqs.map(r => (
                    <button key={r} onClick={() => toggleChip(r, selectedReqs, setSelectedReqs)}
                      className={`px-4 py-2 rounded-full text-xs font-body transition-all ${selectedReqs.includes(r) ? 'bg-primary text-primary-foreground' : 'bg-surface border border-border text-muted-foreground hover:border-primary/30'}`}>
                      {r}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="text-center">
              <Button variant="gold" size="lg" className="text-base px-12" onClick={handleGenerate}>
                <Sparkles size={18} /> Generate Interior Design
              </Button>
            </div>
          </div>
        ) : (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">
            <div className="bg-card border border-border rounded-lg p-8">
              <h3 className="font-display text-2xl font-semibold text-foreground mb-6">Your AI-Generated Design</h3>
              <div className="aspect-video rounded-lg bg-gradient-to-br from-surface to-card border border-primary/20 flex items-center justify-center mb-6 overflow-hidden">
                {generatedImage ? (
                  <img src={generatedImage} alt="AI-generated interior design" className="w-full h-full object-cover" />
                ) : (
                  <div className="text-center">
                    <Sparkles size={48} className="mx-auto text-primary/40 mb-3" />
                    <p className="text-muted-foreground font-body text-sm">AI-Generated Room Render</p>
                    <p className="text-xs text-muted-foreground">{style} • {selectedMoods.join(', ')}</p>
                  </div>
                )}
              </div>

              {/* Color Palette */}
              <div className="mb-6">
                <p className="text-sm text-muted-foreground font-body mb-3">Recommended Color Palette</p>
                <div className="flex gap-2">
                  {['#C9A84C', '#2C2C2C', '#E8D5A3', '#8B7355', '#F5F0E8'].map(c => (
                    <div key={c} className="w-12 h-12 rounded-lg border border-border" style={{ backgroundColor: c }} />
                  ))}
                </div>
              </div>

              {/* Materials */}
              <div className="grid md:grid-cols-2 gap-6 mb-6">
                <div>
                  <p className="text-sm text-muted-foreground font-body mb-3">Recommended Materials</p>
                  <ul className="space-y-2 text-sm font-body text-foreground/80">
                    {['Italian Marble Flooring', 'Walnut Wood Paneling', 'Brushed Brass Fixtures', 'Linen Upholstery'].map(m => (
                      <li key={m} className="flex items-center gap-2"><Check size={14} className="text-primary" />{m}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground font-body mb-3">Furniture Recommendations</p>
                  <ul className="space-y-2 text-sm font-body text-foreground/80">
                    {[
                      { name: 'Designer Sofa Set', cost: '₹2.5L' },
                      { name: 'Marble Coffee Table', cost: '₹85K' },
                      { name: 'Pendant Light Cluster', cost: '₹45K' },
                      { name: 'Custom Shelving Unit', cost: '₹1.2L' },
                    ].map(f => (
                      <li key={f.name} className="flex justify-between"><span>{f.name}</span><span className="text-primary">{f.cost}</span></li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="p-4 bg-surface rounded-lg border border-primary/20">
                <p className="text-sm text-foreground font-body">
                  <strong className="text-primary">Estimated Total Cost:</strong> ₹{budget - 5}L – ₹{budget + 10}L (including materials, furniture, and installation)
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button variant="gold" size="lg" asChild={!!generatedImage} disabled={!generatedImage}>
                {generatedImage ? (
                  <a href={generatedImage} download={`nsquare-style-${Date.now()}.png`}><Save size={18} /> Download Design</a>
                ) : (<><Save size={18} /> Save Design</>)}
              </Button>
              <Link to="/vendor-quotes"><Button variant="goldOutline" size="lg">Request Quote for This Design</Button></Link>
              <Link to="/consultation"><Button variant="goldOutline" size="lg"><Calendar size={18} /> Book Consultation</Button></Link>
            </div>
          </motion.div>
        )}
      </div>
    </main>
  );
}
