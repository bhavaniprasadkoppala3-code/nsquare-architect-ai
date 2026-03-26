import { motion } from 'framer-motion';
import { Award, Users, Leaf, Brain, Shield, Heart } from 'lucide-react';
import SectionHeader from '@/components/SectionHeader';
import { useScrollReveal } from '@/hooks/useScrollReveal';
import PageSEO from '@/components/PageSEO';

const timeline = [
  { year: '2009', title: 'Founded in Hyderabad', desc: 'Started as a boutique architecture practice with a vision to blend design with technology.' },
  { year: '2013', title: 'Interior Design Division', desc: 'Expanded to offer comprehensive interior design services for residential and commercial clients.' },
  { year: '2017', title: '100th Project Milestone', desc: 'Celebrated our 100th completed project with a portfolio spanning 4 Indian states.' },
  { year: '2021', title: 'AI Integration Launched', desc: 'Became one of the first Indian firms to integrate AI tools into the design process.' },
  { year: '2024', title: 'AI Design Studio', desc: 'Launched our public AI design tools — Room Redesign, 3D Model Generator, and Style Generator.' },
];

const team = [
  { name: 'Arjun Mehta', role: 'Founder & Principal Architect', exp: '18 years' },
  { name: 'Kavya Rao', role: 'Interior Design Lead', exp: '12 years' },
  { name: 'Vikram Singh', role: 'AI Design Director', exp: '8 years' },
  { name: 'Sneha Patel', role: 'Landscape Architect', exp: '10 years' },
  { name: 'Rahul Deshmukh', role: 'Project Manager', exp: '14 years' },
  { name: 'Meera Krishnan', role: 'Senior Interior Designer', exp: '9 years' },
];

const differentiators = [
  { icon: Brain, title: 'AI-First Approach', desc: 'Pioneering AI integration in design for faster visualization and better decisions.' },
  { icon: Award, title: '50+ Industry Awards', desc: 'Recognized nationally for design excellence, innovation, and sustainability.' },
  { icon: Users, title: 'Client-Centric Process', desc: 'Every project is a collaboration. Your vision drives our design.' },
  { icon: Leaf, title: 'Sustainable Design', desc: 'Committed to eco-friendly materials and energy-efficient design practices.' },
  { icon: Shield, title: 'Quality Assurance', desc: 'Rigorous quality control from material selection to final handover.' },
  { icon: Heart, title: 'End-to-End Service', desc: 'From concept to completion — architecture, interiors, and project management.' },
];

function ScrollRevealDiv({ children, className, delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  const { ref, isVisible } = useScrollReveal();
  return (
    <motion.div ref={ref} initial={{ opacity: 0, y: 30 }} animate={isVisible ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.6, delay }} className={className}>
      {children}
    </motion.div>
  );
}

export default function AboutPage() {
  return (
    <main className="pt-24 pb-16">
      <PageSEO title="About Nsquare | Architecture & Interior Design Studio Hyderabad" description="Learn about Nsquare — a Hyderabad-based architecture and interior design studio blending 15+ years of expertise with AI-powered visual design innovation." />
      {/* Mission Hero */}
      <section className="py-20 md:py-32 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-primary/5" />
        <div className="container mx-auto px-4 text-center relative z-10 max-w-3xl">
          <SectionHeader eyebrow="Our Story" title="Designing the Future of Architecture" subtitle="For over 15 years, Nsquare has been at the intersection of design excellence and technological innovation, crafting spaces that inspire and endure." />
        </div>
      </section>

      <div className="gold-divider" />

      {/* Timeline */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <SectionHeader eyebrow="Our Journey" title="Company Timeline" />
          <div className="max-w-2xl mx-auto">
            {timeline.map((t, i) => (
              <ScrollRevealDiv key={t.year} delay={i * 0.1} className="relative flex gap-6 pb-12 last:pb-0">
                {i < timeline.length - 1 && <div className="absolute left-5 top-12 w-px h-full bg-border" />}
                <div className="w-10 h-10 rounded-full border border-primary flex items-center justify-center shrink-0 bg-background z-10">
                  <span className="text-[10px] text-primary font-body font-bold">{t.year}</span>
                </div>
                <div>
                  <h3 className="text-lg font-display font-semibold text-foreground">{t.title}</h3>
                  <p className="text-sm text-muted-foreground font-body mt-1">{t.desc}</p>
                </div>
              </ScrollRevealDiv>
            ))}
          </div>
        </div>
      </section>

      <div className="gold-divider" />

      {/* Team */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <SectionHeader eyebrow="The Team" title="Our People" />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {team.map((t, i) => (
              <ScrollRevealDiv key={t.name} delay={i * 0.08}>
                <div className="p-6 bg-card border border-border rounded-lg flex items-center gap-4">
                  <div className="w-14 h-14 rounded-full bg-surface border border-border flex items-center justify-center shrink-0">
                    <span className="text-xl font-display text-primary">{t.name[0]}</span>
                  </div>
                  <div>
                    <h4 className="font-display text-base font-semibold text-foreground">{t.name}</h4>
                    <p className="text-xs text-primary font-body">{t.role}</p>
                    <p className="text-xs text-muted-foreground font-body">{t.exp} experience</p>
                  </div>
                </div>
              </ScrollRevealDiv>
            ))}
          </div>
        </div>
      </section>

      <div className="gold-divider" />

      {/* Awards */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <SectionHeader eyebrow="Recognition" title="Awards & Certifications" />
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-3xl mx-auto">
            {['Best Residential Design 2024', 'Sustainable Architecture Award', 'AI Innovation in Design', 'GRIHA 5-Star Rating'].map((award, i) => (
              <ScrollRevealDiv key={award} delay={i * 0.1} className="text-center">
                <div className="w-16 h-16 mx-auto rounded-full border border-primary/30 flex items-center justify-center mb-3 bg-primary/5">
                  <Award size={24} className="text-primary" />
                </div>
                <p className="text-xs text-foreground font-body">{award}</p>
              </ScrollRevealDiv>
            ))}
          </div>
        </div>
      </section>

      <div className="gold-divider" />

      {/* Why Nsquare */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <SectionHeader eyebrow="Our Edge" title="Why Nsquare?" />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {differentiators.map((d, i) => (
              <ScrollRevealDiv key={d.title} delay={i * 0.08}>
                <div className="p-6 bg-card border border-border rounded-lg">
                  <d.icon size={28} className="text-primary mb-4" />
                  <h4 className="font-display text-lg font-semibold text-foreground mb-2">{d.title}</h4>
                  <p className="text-sm text-muted-foreground font-body">{d.desc}</p>
                </div>
              </ScrollRevealDiv>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
