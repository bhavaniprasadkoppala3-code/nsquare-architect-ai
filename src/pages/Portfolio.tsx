import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Expand } from 'lucide-react';
import SectionHeader from '@/components/SectionHeader';
import { useScrollReveal } from '@/hooks/useScrollReveal';
import PageSEO from '@/components/PageSEO';
import ProjectViewer from '@/components/portfolio/ProjectViewer';
import { projects } from '@/data/projects';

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
  const [viewing, setViewing] = useState<number | null>(null);

  const filtered = filter === 'All' ? projects : projects.filter(p => p.category === filter);

  return (
    <main className="pt-24 pb-16">
      <PageSEO route="/portfolio" />
      <div className="container mx-auto px-4">
        <SectionHeader as="h1" eyebrow="Our Work" title="Spaces We've Built" subtitle="An honest studio portfolio of executed homes across Telangana, Andhra Pradesh & Karnataka." />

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
              <div className="group relative aspect-[4/3] rounded-lg overflow-hidden cursor-pointer" onClick={() => setViewing(i)} role="button" tabIndex={0} aria-label={`View ${p.name} full screen`} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setViewing(i); } }}>
                <img src={p.images[0].src} alt={p.images[0].caption} loading="lazy" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-background/20 to-transparent md:opacity-0 md:group-hover:opacity-100 transition-opacity duration-500" />
                <div className="absolute bottom-0 left-0 right-0 p-5 md:translate-y-4 md:opacity-0 md:group-hover:translate-y-0 md:group-hover:opacity-100 transition-all duration-500">
                  <span className="text-xs text-primary font-body tracking-wider">{p.category} • {p.images.length} photos</span>
                  <h3 className="text-lg font-display font-semibold text-foreground">{p.name}</h3>
                  <p className="text-xs text-muted-foreground font-body">{p.location}</p>
                </div>
                <span aria-hidden className="absolute top-3 right-3 w-9 h-9 rounded-full bg-background/70 backdrop-blur flex items-center justify-center text-primary md:opacity-0 md:group-hover:opacity-100 transition-opacity">
                  <Expand size={15} />
                </span>
              </div>
            </ScrollRevealDiv>
          ))}
        </div>
      </div>

      {/* Full-screen project viewer */}
      <AnimatePresence>
        {viewing !== null && filtered[viewing] && (
          <ProjectViewer projects={filtered} index={viewing} onIndexChange={setViewing} onClose={() => setViewing(null)} />
        )}
      </AnimatePresence>
    </main>
  );
}
