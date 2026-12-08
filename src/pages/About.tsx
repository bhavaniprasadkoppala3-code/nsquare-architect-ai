import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Lightbulb, Globe2, Landmark, Leaf, GraduationCap, Check, MessageCircle, ArrowRight, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/button';
import SectionHeader from '@/components/SectionHeader';
import { useScrollReveal } from '@/hooks/useScrollReveal';
import PageSEO from '@/components/PageSEO';
import { site, clientBenefits, vendorBenefits } from '@/data/site';

const lessons = [
  'Design & 3D visualisation',
  'Technical drawings & production details',
  'Material selection & BOQ',
  'Vendor coordination & quality control',
  'Client-direct payments & handover',
];

const nikhilaStrengths = [
  { icon: Lightbulb, title: 'Lighting Design & AI Interiors', desc: 'Crafting atmospheres through strategic illumination and using AI tools to optimise interior environments.' },
  { icon: Globe2, title: 'Global Collaboration', desc: 'Extensive experience alongside international architects and as consultant architect for leading construction companies on large-scale developments.' },
  { icon: Landmark, title: 'Government Excellence', desc: 'Served as an empanelled architect for the Telangana government, collaborating with ministers and district collectors on essential infrastructure.' },
  { icon: Leaf, title: 'Vernacular & Modern Fusion', desc: 'Draws on vernacular materials and sustainable practices to create timeless, functional spaces.' },
  { icon: GraduationCap, title: 'Academic Leadership', desc: 'Guest faculty at Woxsen University and Lakhotia College; leads design teams and manages project lifecycles from concept and detailed BOQs to on-site execution and handover.' },
];

const trackRecord = [
  'ASBL', 'Rajpushpa Regalia', 'Jayabheri', 'My Home Buja', 'Aparna One', 'Praneeth Constructions',
  'Prestige High Fields', 'Hallmark Vicinia', 'TATA Trust', 'NAIMISAM', 'Telangana Government Hospitals',
];

const nandanLeads = [
  'Manages end-to-end production lifecycles, develops Bills of Materials (BOM) and holds projects to timelines and industry standards.',
  'Mentors cross-functional teams, enforces workplace safety protocols and builds a culture of productivity and continuous learning.',
  'Builds partnerships with contractors and suppliers, optimises material procurement and streamlines cost estimation for budget-conscious, high-end interiors.',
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
      <PageSEO title="About — NSquare Architecture & Interiors" description="NSquare's consultation model was developed from 10+ years of practical work across site measurement, design development, furniture production, installation, quality inspection and handover." />
      {/* Story Hero */}
      <section className="py-20 md:py-28 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-primary/5" />
        <div className="container mx-auto px-4 relative z-10 grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <SectionHeader align="left" eyebrow="10+ years of practical industry experience" title="Experience creates clarity" />
            <div className="space-y-4 text-muted-foreground font-body leading-relaxed -mt-4">
              <p>NSquare's consultation model was not just an idea. It was developed from more than 10+ years of practical work across site measurement, design development, furniture production, installation, quality inspection and final handover.</p>
              <p>That practical understanding shaped a process where design, documentation, costing, procurement and execution work as one transparent system — so you stay informed and in control.</p>
            </div>
            <a href={site.whatsapp} target="_blank" rel="noopener noreferrer" className="inline-block mt-8">
              <Button variant="goldOutline" size="lg"><MessageCircle size={18} /> Chat on WhatsApp</Button>
            </a>
          </div>
          <ScrollRevealDiv className="relative aspect-[4/3] rounded-lg overflow-hidden border border-border">
            <img src="/images/about/hero.webp" alt="Living room with a green sofa and a glass partition" className="w-full h-full object-cover" />
          </ScrollRevealDiv>
        </div>
      </section>

      <div className="gold-divider" />

      {/* Leadership */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <SectionHeader eyebrow="Leadership" title="The People Behind NSquare" />

          {/* Nikhila */}
          <div className="grid lg:grid-cols-[320px_1fr] gap-10 mb-20">
            <ScrollRevealDiv>
              <div className="rounded-lg overflow-hidden border border-border aspect-[3/4] bg-surface">
                <img src="/images/about/nikhila-gupta.webp" alt="Nikhila Gupta, Principal Architect & Interior Designer" loading="lazy" className="w-full h-full object-cover" />
              </div>
            </ScrollRevealDiv>
            <ScrollRevealDiv delay={0.1}>
              <p className="text-xs text-primary font-body tracking-[0.2em] uppercase">Principal Architect & Interior Designer</p>
              <h3 className="text-3xl md:text-4xl font-display font-semibold text-foreground mt-2 mb-4">Nikhila Gupta</h3>
              <div className="space-y-3 text-sm text-muted-foreground font-body leading-relaxed">
                <p>With over a decade of professional expertise, Nikhila is a dedicated architect and interior designer. Her career is defined by a commitment to outstanding quality and innovative design solutions across prestigious residential, commercial and government projects.</p>
                <p>As a design strategist she specialises in "Economic Luxury" — creating high-end aesthetics through accessible, cost-effective design strategies, integrating modern technical precision with specialised expertise.</p>
              </div>
              <h4 className="font-display text-xl font-semibold text-foreground mt-8 mb-4">Elevating spaces with innovation</h4>
              <div className="grid md:grid-cols-2 gap-4">
                {nikhilaStrengths.map((d) => (
                  <div key={d.title} className="p-5 bg-card border border-border rounded-lg">
                    <d.icon size={22} className="text-primary mb-3" />
                    <h5 className="font-display text-base font-semibold text-foreground mb-1">{d.title}</h5>
                    <p className="text-xs text-muted-foreground font-body leading-relaxed">{d.desc}</p>
                  </div>
                ))}
              </div>
              <h4 className="font-display text-xl font-semibold text-foreground mt-8 mb-4">Track record</h4>
              <div className="flex flex-wrap gap-2">
                {trackRecord.map((t) => (
                  <span key={t} className="px-4 py-1.5 rounded-full text-xs font-body bg-surface border border-border text-foreground/80">{t}</span>
                ))}
              </div>
            </ScrollRevealDiv>
          </div>

          {/* Naga Nandan */}
          <div className="grid lg:grid-cols-[320px_1fr] gap-10">
            <ScrollRevealDiv>
              <div className="rounded-lg overflow-hidden border border-border aspect-[3/4] bg-surface">
                <img src="/images/about/naga-nandan.webp" alt="S.S. Naga Nandan, Managing Partner" loading="lazy" className="w-full h-full object-cover" />
              </div>
            </ScrollRevealDiv>
            <ScrollRevealDiv delay={0.1}>
              <p className="text-xs text-primary font-body tracking-[0.2em] uppercase">Managing Partner</p>
              <h3 className="text-3xl md:text-4xl font-display font-semibold text-foreground mt-2 mb-4">S.S. Naga Nandan</h3>
              <div className="space-y-3 text-sm text-muted-foreground font-body leading-relaxed">
                <p>With over a decade of hands-on expertise spanning mechanical engineering, manufacturing and interior architecture, Naga Nandan brings technical precision and strategic operational leadership to interior design.</p>
                <p>He has overseen high-value production lines, optimised workflows for modular furniture and bridged the gap between creative design concepts and flawless execution — with a commitment to quality control and continuous process improvement.</p>
              </div>
              <h4 className="font-display text-xl font-semibold text-foreground mt-8 mb-4">How he leads</h4>
              <ul className="space-y-3">
                {nandanLeads.map((l) => (
                  <li key={l} className="flex gap-3 text-sm text-foreground/90 font-body leading-relaxed">
                    <Check size={16} className="text-primary shrink-0 mt-0.5" /> {l}
                  </li>
                ))}
              </ul>
            </ScrollRevealDiv>
          </div>
        </div>
      </section>

      <div className="gold-divider" />

      {/* What experience taught us */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <SectionHeader
            eyebrow="What experience taught us"
            title="Your home doesn't need a bigger budget, it might just need better design"
          />
          <div className="max-w-3xl mx-auto space-y-4 text-muted-foreground font-body leading-relaxed text-center">
            <p>Our experience has shown us exactly where interior projects can go out of control. An incorrect site measurement can result in furniture that does not fit, production errors, material wastage, additional costs and installation delays.</p>
            <p>Incomplete drawings, unclear specifications, poor coordination and unplanned payments can create confusion for both the client and the vendor. These practical learnings inspired the structured consultation process NSquare uses today.</p>
          </div>
          <div className="flex flex-wrap justify-center gap-4 mt-10">
            {lessons.map((step, i) => (
              <ScrollRevealDiv key={step} delay={i * 0.1} className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full border border-primary flex items-center justify-center bg-background">
                  <span className="text-xs text-primary font-body font-semibold">{i + 1}</span>
                </div>
                <span className="text-sm font-body text-foreground">{step}</span>
                {i < lessons.length - 1 && <div className="hidden md:block w-8 h-px bg-primary/30" />}
              </ScrollRevealDiv>
            ))}
          </div>
          <div className="text-center mt-10">
            <Link to="/process"><Button variant="goldOutline">Explore the Process <ArrowRight size={16} /></Button></Link>
          </div>
        </div>
      </section>

      <div className="gold-divider" />

      {/* Clarity on both sides */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <SectionHeader eyebrow="The working principle" title="Clarity on Both Sides" subtitle="When both the client and the vendor have clarity, execution becomes more organised and disputes are reduced." />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[{ title: 'For the client', items: clientBenefits }, { title: 'For the vendor', items: vendorBenefits }].map((c, i) => (
              <ScrollRevealDiv key={c.title} delay={i * 0.1}>
                <div className="p-6 bg-card border border-border rounded-lg h-full">
                  <h4 className="font-display text-xl font-semibold text-foreground mb-4">{c.title}</h4>
                  <ul className="space-y-3">
                    {c.items.map((item) => (
                      <li key={item} className="flex gap-3 text-sm text-muted-foreground font-body">
                        <Check size={16} className="text-primary shrink-0 mt-0.5" /> {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </ScrollRevealDiv>
            ))}
          </div>
        </div>
      </section>

      <div className="gold-divider" />

      {/* HQ */}
      <section className="py-20">
        <div className="container mx-auto px-4 max-w-3xl text-center">
          <SectionHeader eyebrow="Studio Headquarters" title="Hyderabad" subtitle="Serving Telangana, Andhra Pradesh & Karnataka" />
          <ScrollRevealDiv>
            <p className="text-muted-foreground font-body leading-relaxed">
              NSquare's head office is in Hyderabad. The same transparent consultation and execution-management process is available to residential interior clients across Telangana, Andhra Pradesh, and Karnataka. Project photography is presented as one honest studio portfolio.
            </p>
            <p className="mt-6 inline-flex items-center gap-2 text-sm text-foreground font-body">
              <MapPin size={16} className="text-primary" /> {site.address.join(', ')}
            </p>
          </ScrollRevealDiv>
        </div>
      </section>
    </main>
  );
}
