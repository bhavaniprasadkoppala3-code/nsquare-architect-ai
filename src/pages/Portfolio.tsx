import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import SectionHeader from '@/components/SectionHeader';
import { useScrollReveal } from '@/hooks/useScrollReveal';
import PageSEO from '@/components/PageSEO';
import { Link } from 'react-router-dom';
import project1 from '@/assets/project-1.jpg';
import project2 from '@/assets/project-2.jpg';
import project3 from '@/assets/project-3.jpg';
import project4 from '@/assets/project-4.jpg';
import project5 from '@/assets/project-5.jpg';
import project6 from '@/assets/project-6.jpg';
import project7 from '@/assets/project-7.jpg';
import project8 from '@/assets/project-8.jpg';
import project9 from '@/assets/project-9.jpg';
import project10 from '@/assets/project-10.jpg';
import project11 from '@/assets/project-11.jpg';
import project12 from '@/assets/project-12.jpg';

const categories = ['All', 'Residential', 'Commercial', 'Hospitality', 'Renovation', 'Landscape'];

const projects = [
  { img: project1, name: 'The Glass Villa', location: 'Jubilee Hills, Hyderabad', category: 'Residential', year: '2024', desc: 'A contemporary villa featuring floor-to-ceiling glass walls, open-plan living, and seamless indoor-outdoor flow.', scope: 'Architecture + Interiors', aiTools: 'AI 3D Model, AI Style Generator' },
  { img: project2, name: 'Noir Kitchen Studio', location: 'Banjara Hills, Hyderabad', category: 'Residential', year: '2024', desc: 'A dramatic dark-themed kitchen with Italian marble, custom cabinetry, and statement lighting.', scope: 'Interior Design', aiTools: 'AI Room Redesign' },
  { img: project3, name: 'Grand Hyatt Lobby', location: 'HITEC City, Hyderabad', category: 'Hospitality', year: '2023', desc: 'A grand double-height hotel lobby with bespoke chandelier and marble flooring.', scope: 'Architecture + Interiors', aiTools: 'AI 3D Model' },
  { img: project4, name: 'Zen Master Suite', location: 'Gachibowli, Hyderabad', category: 'Residential', year: '2024', desc: 'A serene bedroom suite with minimalist design, natural materials, and abundant natural light.', scope: 'Interior Design', aiTools: 'AI Style Generator' },
  { img: project5, name: 'TechHub Co-Working', location: 'Madhapur, Hyderabad', category: 'Commercial', year: '2023', desc: 'A vibrant co-working space with biophilic design elements, flexible workstations, and wellness zones.', scope: 'Architecture + Interiors', aiTools: 'AI Room Redesign, AI 3D Model' },
  { img: project6, name: 'Marble Spa Retreat', location: 'Necklace Road, Hyderabad', category: 'Hospitality', year: '2024', desc: 'A luxury spa bathroom with dark marble, brass fixtures, and ambient mood lighting.', scope: 'Interior Design', aiTools: 'AI Room Redesign' },
  { img: project7, name: 'Skyline Penthouse', location: 'Financial District, Hyderabad', category: 'Residential', year: '2024', desc: 'A luxury penthouse with panoramic city views, bespoke fireplace, and curated art collection.', scope: 'Architecture + Interiors', aiTools: 'AI 3D Model, AI Style Generator' },
  { img: project8, name: 'Crimson Dining Hall', location: 'Jubilee Hills, Hyderabad', category: 'Hospitality', year: '2023', desc: 'An intimate fine-dining restaurant with exposed brick, velvet seating, and dramatic pendant lighting.', scope: 'Interior Design', aiTools: 'AI Room Redesign' },
  { img: project9, name: 'Floating Staircase Residence', location: 'Banjara Hills, Hyderabad', category: 'Residential', year: '2024', desc: 'A sculptural floating staircase with glass railings, bathed in natural light — the centerpiece of a modern home.', scope: 'Architecture', aiTools: 'AI 3D Model' },
  { img: project10, name: 'Tropical Pool Garden', location: 'Madhapur, Hyderabad', category: 'Landscape', year: '2023', desc: 'A resort-style garden with infinity pool, palm groves, and outdoor living spaces at golden hour.', scope: 'Landscape Design', aiTools: 'AI 3D Model' },
  { img: project11, name: 'Heritage Courtyard Revival', location: 'Secunderabad', category: 'Renovation', year: '2024', desc: 'Sensitive restoration of a colonial-era courtyard, blending heritage arches with warm contemporary interiors.', scope: 'Architecture + Interiors', aiTools: 'AI Room Redesign' },
  { img: project12, name: 'Nexus Corporate Tower', location: 'HITEC City, Hyderabad', category: 'Commercial', year: '2024', desc: 'A landmark glass-and-steel commercial tower with dramatic night illumination and landscaped plaza.', scope: 'Architecture', aiTools: 'AI 3D Model' },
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
  const [selectedProject, setSelectedProject] = useState<typeof projects[0] | null>(null);

  const filtered = filter === 'All' ? projects : projects.filter(p => p.category === filter);

  return (
    <main className="pt-24 pb-16">
      <PageSEO title="Portfolio | Nsquare Architecture & Interior Design Projects" description="Explore Nsquare's portfolio of luxury residential, commercial, and hospitality architecture and interior design projects across Hyderabad and India." />
      <div className="container mx-auto px-4">
        <SectionHeader eyebrow="Our Work" title="Portfolio" subtitle="A curated collection of our finest architectural and interior design projects." />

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
            <ScrollRevealDiv key={`${p.name}-${i}`} delay={(i % 6) * 0.08}>
              <div className="group relative aspect-[4/3] rounded-lg overflow-hidden cursor-pointer" onClick={() => setSelectedProject(p)}>
                <img src={p.img} alt={p.name} loading="lazy" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-background/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                <div className="absolute bottom-0 left-0 right-0 p-5 translate-y-4 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-500">
                  <span className="text-xs text-primary font-body tracking-wider">{p.category} • {p.year}</span>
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
              className="bg-card border border-border rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
              <div className="relative aspect-video">
                <img src={selectedProject.img} alt={selectedProject.name} className="w-full h-full object-cover rounded-t-xl" />
                <button onClick={() => setSelectedProject(null)} className="absolute top-4 right-4 w-10 h-10 bg-background/80 rounded-full flex items-center justify-center">
                  <X size={18} className="text-foreground" />
                </button>
              </div>
              <div className="p-8 space-y-4">
                <div className="flex items-center gap-2">
                  <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full font-body">{selectedProject.category}</span>
                  <span className="text-xs text-muted-foreground font-body">{selectedProject.year}</span>
                </div>
                <h2 className="text-3xl font-display font-semibold text-foreground">{selectedProject.name}</h2>
                <p className="text-sm text-muted-foreground font-body">{selectedProject.location}</p>
                <p className="text-sm text-foreground/80 font-body leading-relaxed">{selectedProject.desc}</p>
                <div className="grid grid-cols-2 gap-4 pt-2">
                  <div><p className="text-xs text-muted-foreground font-body">Scope</p><p className="text-sm text-foreground font-body">{selectedProject.scope}</p></div>
                  <div><p className="text-xs text-muted-foreground font-body">AI Tools Used</p><p className="text-sm text-foreground font-body">{selectedProject.aiTools}</p></div>
                </div>
                <Link to="/consultation">
                  <Button variant="gold" className="w-full mt-4">Request Similar Project <ArrowRight size={16} /></Button>
                </Link>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
