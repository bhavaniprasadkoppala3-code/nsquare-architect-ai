import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ArrowRight, ChevronLeft, ChevronRight, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import SectionHeader from '@/components/SectionHeader';
import { useScrollReveal } from '@/hooks/useScrollReveal';
import PageSEO from '@/components/PageSEO';
import { Link } from 'react-router-dom';
import { projects, type Project } from '@/data/projects';

const categories = ['All', 'Apartment', 'Villa', 'Studio'];

const stats = [
  { value: '100+', label: 'Featured homes' },
  { value: '10+', label: 'Years experience' },
  { value: '1', label: 'Head office' },
  { value: '100%', label: 'Executed projects' },
];

function ScrollRevealDiv({ children, className, delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  const { ref, isVisible } = useScrollReveal();
  return (
    <motion.div ref={ref} initial={{ opacity: 0, y: 30 }} animate={isVisible ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.6, delay }} className={className}>
      {children}
    </motion.div>
  );
}

export default function PortfolioPage() {
  const [filter, setFilter] = useState('All');
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [photo, setPhoto] = useState(0);

  const filtered = filter === 'All' ? projects : projects.filter(p => p.category === filter);

  const open = (p: Project) => { setSelectedProject(p); setPhoto(0); };
  const step = (d: number) => {
    if (!selectedProject) return;
    const n = selectedProject.images.length;
    setPhoto((photo + d + n) % n);
  };

  return (
    <main className="pt-24 pb-16">
      <PageSEO title="Portfolio — Residential Interior Projects, Hyderabad | NSquare" description="Explore NSquare's executed residential interior projects across Hyderabad and Bengaluru — apartments, villas and studios designed and delivered with complete transparency." />
      <div className="container mx-auto px-4">
        <SectionHeader eyebrow="Our Work" title="Spaces We've Built" subtitle="An honest studio portfolio of executed homes across Telangana, Andhra Pradesh & Karnataka." />

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-12 max-w-3xl mx-auto">
          {stats.map((s) => (
            <div key={s.label} className="text-center">
              <div className="text-3xl font-display font-bold text-primary">{s.value}</div>
              <div className="text-xs text-muted-foreground font-body mt-1">{s.label}</div>
            </div>
          ))}
        </div>

        {/* Filter */}
        <div className="flex flex-wrap justify-center gap-2 mb-12">
          {categories.map(c => (
            <button key={c} onClick={() => setFilter(c)}
              className={`px-5 py-2 rounded-full text-sm font-body transition-all ${filter === c ? 'bg-primary text-primary-foreground' : 'bg-surface border border-border text-muted-foreground hover:border-primary/30'}`}>
              {c}
            </button>
          ))}
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((p, i) => (
            <ScrollRevealDiv key={p.slug} delay={(i % 6) * 0.08}>
              <div className="group relative aspect-[4/3] rounded-lg overflow-hidden cursor-pointer" onClick={() => open(p)}>
                <img src={p.images[0].src} alt={p.images[0].caption} loading="lazy" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-background/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                <div className="absolute bottom-0 left-0 right-0 p-5 translate-y-4 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-500">
                  <span className="text-xs text-primary font-body tracking-wider">{p.category} • {p.images.length} photos</span>
                  <h3 className="text-lg font-display font-semibold text-foreground">{p.name}</h3>
                  <p className="text-xs text-muted-foreground font-body">{p.location}</p>
                </div>
              </div>
            </ScrollRevealDiv>
          ))}
        </div>
      </div>

      {/* Project Detail Modal */}
      <AnimatePresence>
        {selectedProject && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 bg-background/90 backdrop-blur-md flex items-center justify-center p-4" onClick={() => setSelectedProject(null)}>
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
              className="bg-card border border-border rounded-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
              <div className="relative aspect-video bg-surface">
                <img src={selectedProject.images[photo].src} alt={selectedProject.images[photo].caption} className="w-full h-full object-cover rounded-t-xl" />
                <button onClick={() => setSelectedProject(null)} aria-label="Close" className="absolute top-4 right-4 w-10 h-10 bg-background/80 rounded-full flex items-center justify-center">
                  <X size={18} className="text-foreground" />
                </button>
                {selectedProject.images.length > 1 && (
                  <>
                    <button onClick={() => step(-1)} aria-label="Previous photo" className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-background/80 rounded-full flex items-center justify-center">
                      <ChevronLeft size={18} className="text-foreground" />
                    </button>
                    <button onClick={() => step(1)} aria-label="Next photo" className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-background/80 rounded-full flex items-center justify-center">
                      <ChevronRight size={18} className="text-foreground" />
                    </button>
                  </>
                )}
                <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-background/90 to-transparent">
                  <p className="text-xs text-foreground/90 font-body">{photo + 1} / {selectedProject.images.length} · {selectedProject.images[photo].caption}</p>
                </div>
              </div>
              <div className="flex gap-2 overflow-x-auto p-3 border-b border-border">
                {selectedProject.images.map((im, i) => (
                  <button key={im.src} onClick={() => setPhoto(i)} aria-label={`Show photo ${i + 1}`}
                    className={`shrink-0 w-20 h-14 rounded overflow-hidden border transition-all ${i === photo ? 'border-primary' : 'border-transparent opacity-60 hover:opacity-100'}`}>
                    <img src={im.src} alt="" loading="lazy" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
              <div className="p-8 space-y-4">
                <div className="flex items-center gap-2">
                  <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full font-body">{selectedProject.category}</span>
                  <span className="text-xs text-muted-foreground font-body">{selectedProject.location}</span>
                </div>
                <h2 className="text-3xl font-display font-semibold text-foreground">{selectedProject.name}</h2>
                <p className="text-sm text-foreground/80 font-body leading-relaxed">{selectedProject.desc}</p>
                <ul className="space-y-2 pt-2">
                  {selectedProject.highlights.map((h) => (
                    <li key={h} className="flex gap-2 text-sm text-muted-foreground font-body">
                      <Check size={14} className="text-primary shrink-0 mt-1" /> {h}
                    </li>
                  ))}
                </ul>
                <Link to="/contact">
                  <Button variant="gold" className="w-full mt-4">Talk About Your Space <ArrowRight size={16} /></Button>
                </Link>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
