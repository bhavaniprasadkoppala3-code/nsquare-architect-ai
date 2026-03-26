import { useState } from 'react';
import { motion } from 'framer-motion';
import { Upload, Star, Check, Bot, ArrowUpDown, Filter } from 'lucide-react';
import { Button } from '@/components/ui/button';
import SectionHeader from '@/components/SectionHeader';
import PageSEO from '@/components/PageSEO';
import { useScrollReveal } from '@/hooks/useScrollReveal';
import { useToast } from '@/hooks/use-toast';
import AIBadge from '@/components/AIBadge';

const projectTypes = ['Flooring', 'False Ceiling', 'Modular Kitchen', 'Wardrobes', 'Bathroom Fittings', 'Lighting', 'Furniture', 'Painting', 'HVAC', 'Landscaping'];
const materialPrefs = ['Premium', 'Mid-range', 'Budget'];

const mockVendors = [
  { name: 'ArchiCraft Studios', rating: 4.8, reviews: 127, services: ['Modular Kitchen', 'Wardrobes', 'Furniture'], amount: '₹18.5L', timeline: '8 weeks', verified: true },
  { name: 'BuildRight Interiors', rating: 4.6, reviews: 89, services: ['Flooring', 'False Ceiling', 'Painting'], amount: '₹14.2L', timeline: '6 weeks', verified: true },
  { name: 'LuxeHome Designs', rating: 4.9, reviews: 203, services: ['Modular Kitchen', 'Lighting', 'Furniture'], amount: '₹22.8L', timeline: '10 weeks', verified: true },
];

function ScrollRevealDiv({ children, className, delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  const { ref, isVisible } = useScrollReveal();
  return (
    <motion.div ref={ref} initial={{ opacity: 0, y: 30 }} animate={isVisible ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.6, delay }} className={className}>
      {children}
    </motion.div>
  );
}

export default function VendorQuotesPage() {
  const [selectedTypes, setSelectedTypes] = useState<string[]>([]);
  const [material, setMaterial] = useState('');
  const [budget, setBudget] = useState(30);
  const [submitted, setSubmitted] = useState(false);
  const { toast } = useToast();

  const toggleType = (t: string) => {
    setSelectedTypes(prev => prev.includes(t) ? prev.filter(x => x !== t) : [...prev, t]);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    toast({ title: 'Quote Request Submitted', description: 'You\'ll receive vendor quotes within 48 hours.' });
  };

  return (
    <main className="pt-24 pb-16">
      <PageSEO title="Get Vendor Quotes | Interior Design Materials & Services | Nsquare" description="Get competitive quotes from Nsquare's curated vendor network for interior materials, furniture, and construction services in Hyderabad." />
      <div className="container mx-auto px-4 max-w-4xl">
        <SectionHeader eyebrow="Vendor Network" title="Request Quotes from Verified Vendors" subtitle="Submit your project requirements and receive competitive quotes from our curated vendor network." />

        {/* Quote Form */}
        <form onSubmit={handleSubmit} className="bg-card border border-border rounded-lg p-8 space-y-6 mb-16">
          <input placeholder="Project Name" required className="w-full bg-surface border border-border rounded-lg p-3 text-sm font-body text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary/50" />

          <div>
            <label className="text-sm text-muted-foreground font-body mb-3 block">Project Type</label>
            <div className="flex flex-wrap gap-2">
              {projectTypes.map(t => (
                <button key={t} type="button" onClick={() => toggleType(t)}
                  className={`px-4 py-2 rounded-full text-xs font-body transition-all ${selectedTypes.includes(t) ? 'bg-primary text-primary-foreground' : 'bg-surface border border-border text-muted-foreground hover:border-primary/30'}`}>
                  {t}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-sm text-muted-foreground font-body mb-3 block">Material Preference</label>
            <div className="flex gap-3">
              {materialPrefs.map(m => (
                <button key={m} type="button" onClick={() => setMaterial(m)}
                  className={`px-6 py-3 rounded-lg text-sm font-body border transition-all ${material === m ? 'border-primary bg-primary/10 text-primary' : 'border-border text-muted-foreground hover:border-primary/30'}`}>
                  {m}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input placeholder="City" className="w-full bg-surface border border-border rounded-lg p-3 text-sm font-body text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary/50" />
            <input placeholder="State" className="w-full bg-surface border border-border rounded-lg p-3 text-sm font-body text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary/50" />
          </div>

          <input placeholder="Project Area (sq ft)" type="number" className="w-full bg-surface border border-border rounded-lg p-3 text-sm font-body text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary/50" />

          <div>
            <label className="text-sm text-muted-foreground font-body mb-2 block">Budget Range: ₹{budget}L</label>
            <input type="range" min="5" max="100" value={budget} onChange={e => setBudget(Number(e.target.value))}
              className="w-full h-1 bg-border rounded-full appearance-none [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-primary [&::-webkit-slider-thumb]:cursor-pointer" />
          </div>

          <input type="date" className="w-full bg-surface border border-border rounded-lg p-3 text-sm font-body text-foreground focus:outline-none focus:border-primary/50" />

          <label className="block border-2 border-dashed border-border rounded-lg p-6 text-center cursor-pointer hover:border-primary/50 transition-colors">
            <Upload size={24} className="mx-auto text-muted-foreground mb-2" />
            <p className="text-xs text-muted-foreground font-body">Attach floor plans or reference images</p>
            <input type="file" multiple className="hidden" />
          </label>

          <textarea placeholder="Special notes or requirements..." rows={3} className="w-full bg-surface border border-border rounded-lg p-3 text-sm font-body text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary/50 resize-none" />

          <Button variant="gold" size="lg" type="submit" className="w-full text-base">Submit Quote Request</Button>
        </form>

        {/* Mock Quotes Dashboard */}
        {submitted && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
            <h3 className="font-display text-2xl font-semibold text-foreground">My Quotes</h3>

            {/* AI Recommendation */}
            <div className="p-4 bg-primary/5 border border-primary/20 rounded-lg flex items-start gap-3">
              <Bot size={20} className="text-primary mt-0.5 shrink-0" />
              <p className="text-sm font-body text-foreground">
                <strong className="text-primary">AI Recommendation:</strong> Based on your requirements, BuildRight Interiors offers the best value — 12% below average market rate with a 4.6★ rating.
              </p>
            </div>

            {/* Sort/Filter */}
            <div className="flex gap-3">
              <button className="flex items-center gap-1 px-3 py-1.5 text-xs font-body text-muted-foreground bg-surface border border-border rounded-lg">
                <ArrowUpDown size={12} /> Sort by Price
              </button>
              <button className="flex items-center gap-1 px-3 py-1.5 text-xs font-body text-muted-foreground bg-surface border border-border rounded-lg">
                <Filter size={12} /> Filter
              </button>
            </div>

            {/* Vendor Cards */}
            {mockVendors.map((v, i) => (
              <ScrollRevealDiv key={v.name} delay={i * 0.1}>
                <div className="bg-card border border-border rounded-lg p-6">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="font-display text-lg font-semibold text-foreground">{v.name}</h4>
                        {v.verified && <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full">Verified ✓</span>}
                      </div>
                      <div className="flex items-center gap-2 mb-2">
                        <div className="flex gap-0.5">{Array.from({ length: 5 }).map((_, j) => (
                          <Star key={j} size={12} className={j < Math.floor(v.rating) ? 'fill-primary text-primary' : 'text-border'} />
                        ))}</div>
                        <span className="text-xs text-muted-foreground">{v.rating} ({v.reviews} reviews)</span>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {v.services.map(s => (
                          <span key={s} className="text-xs bg-surface border border-border px-2 py-0.5 rounded text-muted-foreground">{s}</span>
                        ))}
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-display font-bold text-primary">{v.amount}</p>
                      <p className="text-xs text-muted-foreground font-body">{v.timeline}</p>
                      <div className="flex gap-2 mt-3">
                        <Button variant="goldOutline" size="sm">View Details</Button>
                        <Button variant="gold" size="sm">Accept Quote</Button>
                      </div>
                    </div>
                  </div>
                </div>
              </ScrollRevealDiv>
            ))}

            <div className="text-center pt-6 border-t border-border">
              <p className="text-muted-foreground font-body text-sm mb-3">Are you a vendor?</p>
              <Button variant="goldOutline">Join Our Network →</Button>
            </div>
          </motion.div>
        )}
      </div>
    </main>
  );
}
