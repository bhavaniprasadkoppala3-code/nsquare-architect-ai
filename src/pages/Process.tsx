import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Check, ArrowRight, Package, Hammer } from 'lucide-react';
import { Button } from '@/components/ui/button';
import SectionHeader from '@/components/SectionHeader';
import PageSEO from '@/components/PageSEO';
import { useScrollReveal } from '@/hooks/useScrollReveal';
import { clientBenefits, vendorBenefits } from '@/data/site';

const overview = [
  { step: '01', title: 'Understand', desc: 'We begin with your lifestyle, requirements, design preferences and available budget, followed by a detailed site study and measurement review.' },
  { step: '02', title: 'Define', desc: 'Furniture layouts, 3D visualizations, working drawings, production details, specifications and up to three material options turn ideas into clear instructions.' },
  { step: '03', title: 'Execute', desc: 'We coordinate procurement planning, vendors, on-site activity, quality inspections and progress monitoring through final handover.' },
];

const stages = [
  {
    tag: 'Discovery', title: 'Requirements & Measurements', img: '/images/process/step-1-requirements.webp',
    alt: 'Design team taking laser and tape measurements on an empty site while reviewing the floor plan on a tablet',
    points: ['Understand how you live — lifestyle, preferences, budget', 'Detailed site study: dimensions, electrical, plumbing', 'Initial furniture layout + design direction', 'Tentative project-cost estimate'],
  },
  {
    tag: 'Design', title: 'Design Development', img: '/images/process/step-2-design.webp',
    alt: 'Designers reviewing working drawings, material samples and a 3D visualisation together at a studio table',
    points: ['Furniture layouts + 3D visualizations', 'Ceiling, electrical & plumbing coordination plans', 'Working drawings + production details', 'Technical review before production — zero rework'],
  },
  {
    tag: 'Selection', title: 'Material Comparison', img: '/images/process/step-3-materials.webp',
    alt: 'Interior material moodboard with terracotta tiles, natural stone slabs, wood veneer and paint swatches',
    points: ['Up to 3 brand options per major component', 'Compare quality, specs, warranty & price', 'Client selects — no hidden vendor preferences', 'Verified against approved design & budget'],
  },
  {
    tag: 'Scope Lock', title: 'Final BOQ & Agreement', img: '/images/process/step-4-agreement.webp',
    alt: 'Work desk with a printed Bill of Quantities sheet, floor plan blueprints, calculator and safety helmet',
    points: ['Detailed Bill of Quantities from approved designs', 'Final scope, cost & timeline confirmed in writing', 'Professional fee revised to final approved value', 'No scope creep — everything documented'],
  },
  {
    tag: 'On Site', title: 'Coordinated Execution', img: '/images/process/step-5-execution.webp',
    alt: 'Project monitoring tracker, quality checklist, supplier invoices and stage-wise labour payment sheets on a site desk',
    points: ['Client pays suppliers directly — invoices in your name', 'Labour paid stage-wise: carpenters, electricians, painters', 'NSquare coordinates all vendors & quality checks', 'Progress monitored throughout — no surprises'],
  },
  {
    tag: 'Completion', title: 'Quality Check & Handover', img: '/images/process/step-6-handover.webp',
    alt: 'Homeowners receiving the keys to their finished home at handover',
    points: ['Finished work checked against approved design', 'Finishing details inspected room by room', 'Design, documentation & site result aligned', 'Handover with a complete project record'],
  },
];

const feePoints = [
  'Initial consultation advance — included, not extra',
  'Calculated on approved materials & labour only',
  'Fee revised to match final agreed project value',
  'No hidden mark-ups, no vendor commissions',
];

const payments = [
  { icon: Package, title: 'Material Suppliers', items: ['Paid directly by client', 'Invoices issued in your name', 'See actual material costs', 'No inflated package pricing'] },
  { icon: Hammer, title: 'Skilled Labour', items: ['Carpenters, electricians, plumbers', 'Painters, ceiling teams & civil contractors', 'Stage-wise payments against completed work', 'NSquare coordinates & quality-checks all'] },
];

function ScrollRevealDiv({ children, className, delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  const { ref, isVisible } = useScrollReveal();
  return (
    <motion.div ref={ref} initial={{ opacity: 0, y: 30 }} animate={isVisible ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.6, delay }} className={className}>
      {children}
    </motion.div>
  );
}

export default function ProcessPage() {
  return (
    <main className="pt-24 pb-16">
      <PageSEO title="Process — NSquare Architecture & Interiors" description="From first measurements to final handover: NSquare's six-stage residential interior process with a disclosed 15% professional fee and direct supplier and labour payments." />
      {/* Hero */}
      <section className="py-20 md:py-28 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-primary/5" />
        <div className="container mx-auto px-4 text-center relative z-10">
          <SectionHeader eyebrow="Our Process" title="From first measurements to final handover" subtitle="The objective is simple: make every requirement clear to the client and every instruction clear to the vendor." />
        </div>
      </section>

      {/* Three tracks */}
      <section className="pb-16">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-3 gap-6">
            {overview.map((o, i) => (
              <ScrollRevealDiv key={o.title} delay={i * 0.1}>
                <div className="p-8 bg-card border border-border rounded-lg hover:border-primary/30 transition-all h-full">
                  <span className="text-xs text-primary font-body font-semibold">{o.step}</span>
                  <h3 className="text-2xl font-display font-semibold text-foreground mt-2 mb-3">{o.title}</h3>
                  <p className="text-sm text-muted-foreground font-body leading-relaxed">{o.desc}</p>
                </div>
              </ScrollRevealDiv>
            ))}
          </div>
        </div>
      </section>

      <div className="gold-divider" />

      {/* Six stages */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <SectionHeader eyebrow="The stages" title="Six Steps, Fully Documented" />
          <div className="space-y-16 max-w-5xl mx-auto">
            {stages.map((s, i) => (
              <ScrollRevealDiv key={s.title} className="grid md:grid-cols-2 gap-8 items-center">
                <div className={`aspect-[4/3] rounded-lg overflow-hidden border border-border bg-surface ${i % 2 ? 'md:order-2' : ''}`}>
                  <img src={s.img} alt={s.alt} loading="lazy" className="w-full h-full object-cover" />
                </div>
                <div>
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 rounded-full border border-primary flex items-center justify-center bg-background">
                      <span className="text-xs text-primary font-body font-semibold">{String(i + 1).padStart(2, '0')}</span>
                    </div>
                    <span className="section-eyebrow">{s.tag}</span>
                  </div>
                  <h3 className="text-2xl md:text-3xl font-display font-semibold text-foreground mb-4">{s.title}</h3>
                  <ul className="space-y-3">
                    {s.points.map((p) => (
                      <li key={p} className="flex gap-3 text-sm text-muted-foreground font-body">
                        <Check size={16} className="text-primary shrink-0 mt-0.5" /> {p}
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

      {/* Fee */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-6 max-w-5xl mx-auto">
            <ScrollRevealDiv>
              <div className="p-8 bg-card border border-border rounded-lg h-full">
                <p className="section-eyebrow mb-3">Professional fee</p>
                <div className="text-6xl font-display font-bold text-primary">15%</div>
                <p className="text-xs text-muted-foreground font-body mb-6">Of approved project value</p>
                <h3 className="text-2xl font-display font-semibold text-foreground mb-4">One transparent fee. Everything included.</h3>
                <ul className="space-y-3">
                  {feePoints.map((p) => (
                    <li key={p} className="flex gap-3 text-sm text-muted-foreground font-body"><Check size={16} className="text-primary shrink-0 mt-0.5" /> {p}</li>
                  ))}
                </ul>
              </div>
            </ScrollRevealDiv>
            <ScrollRevealDiv delay={0.1}>
              <div className="p-8 bg-card border border-border rounded-lg h-full">
                <p className="section-eyebrow mb-3">Potential savings</p>
                <div className="text-6xl font-display font-bold text-primary">15–20%</div>
                <p className="text-sm text-muted-foreground font-body mt-4 leading-relaxed">
                  Vs. conventional turnkey — by eliminating vendor mark-ups and passing eligible supplier discounts directly to you.
                </p>
                <p className="text-xs text-muted-foreground/70 font-body mt-4">*Varies by scope, specifications & market conditions.</p>
              </div>
            </ScrollRevealDiv>
          </div>
        </div>
      </section>

      <div className="gold-divider" />

      {/* Direct payments */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <SectionHeader eyebrow="Direct payments" title="Your Money. Your Invoices." subtitle="No funds held by an intermediary. Every rupee tracked and accounted for." />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-5xl mx-auto">
            {payments.map((p, i) => (
              <ScrollRevealDiv key={p.title} delay={i * 0.1}>
                <div className="p-8 bg-card border border-border rounded-lg h-full">
                  <p.icon size={28} className="text-primary mb-4" />
                  <h4 className="font-display text-xl font-semibold text-foreground mb-4">{p.title}</h4>
                  <ul className="space-y-3">
                    {p.items.map((it) => (
                      <li key={it} className="flex gap-3 text-sm text-muted-foreground font-body"><Check size={16} className="text-primary shrink-0 mt-0.5" /> {it}</li>
                    ))}
                  </ul>
                </div>
              </ScrollRevealDiv>
            ))}
          </div>
        </div>
      </section>

      <div className="gold-divider" />

      {/* Benefits */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <SectionHeader eyebrow="Who benefits" title="Clarity on Both Sides" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-5xl mx-auto">
            {[{ title: 'Client benefits', items: clientBenefits }, { title: 'Vendor benefits', items: vendorBenefits }].map((c, i) => (
              <ScrollRevealDiv key={c.title} delay={i * 0.1}>
                <div className="p-8 bg-card border border-border rounded-lg h-full">
                  <h4 className="font-display text-xl font-semibold text-foreground mb-4">{c.title}</h4>
                  <ul className="space-y-3">
                    {c.items.map((it) => (
                      <li key={it} className="flex gap-3 text-sm text-muted-foreground font-body"><Check size={16} className="text-primary shrink-0 mt-0.5" /> {it}</li>
                    ))}
                  </ul>
                </div>
              </ScrollRevealDiv>
            ))}
          </div>
          <div className="text-center mt-12">
            <Link to="/contact">
              <Button variant="gold" size="lg">Book Free Consultation <ArrowRight size={18} /></Button>
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
