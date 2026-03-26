import { useState } from 'react';
import { motion } from 'framer-motion';
import { Phone, Mail, Calendar, ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import SectionHeader from '@/components/SectionHeader';
import PageSEO from '@/components/PageSEO';
import { useScrollReveal } from '@/hooks/useScrollReveal';
import { useToast } from '@/hooks/use-toast';

const processSteps = ['Initial Brief', 'Site Visit', 'Concept Presentation', 'Design Development', 'Execution Support'];
const projectTypes = ['New Construction', 'Renovation', 'Interior Only', 'Commercial', 'Landscape'];

const team = [
  { name: 'Arjun Mehta', role: 'Principal Architect', exp: '18 years', spec: 'Luxury Residential & Commercial' },
  { name: 'Kavya Rao', role: 'Interior Design Lead', exp: '12 years', spec: 'Contemporary & Minimalist Interiors' },
  { name: 'Vikram Singh', role: 'AI Design Director', exp: '8 years', spec: 'AI-Powered Spatial Design' },
  { name: 'Sneha Patel', role: 'Landscape Architect', exp: '10 years', spec: 'Sustainable Landscape Design' },
];

const faqs = [
  { q: 'How long does a typical project take?', a: 'Timelines vary based on scope. A full residential project typically takes 6-12 months, while interior design can be completed in 3-6 months.' },
  { q: 'What is your pricing structure?', a: 'We offer transparent pricing based on project scope and complexity. Initial consultations are complimentary. Detailed quotes are provided after understanding your requirements.' },
  { q: 'Do you work outside Hyderabad?', a: 'Yes, we take on projects across India and have completed projects in Mumbai, Bangalore, Delhi, and Goa.' },
  { q: 'How does the AI design process work?', a: 'Our AI tools provide instant visualization of design concepts, helping you see your space before construction begins. This significantly reduces revision cycles.' },
  { q: 'What is included in a consultation?', a: 'Our consultation includes a detailed discussion of your requirements, site assessment, initial concept sketches, budget estimation, and a project timeline.' },
  { q: 'Can you handle both architecture and interiors?', a: 'Absolutely. Our integrated approach ensures seamless coordination between architectural design and interior styling for a cohesive result.' },
];

function ScrollRevealDiv({ children, className, delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  const { ref, isVisible } = useScrollReveal();
  return (
    <motion.div ref={ref} initial={{ opacity: 0, y: 30 }} animate={isVisible ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.6, delay }} className={className}>
      {children}
    </motion.div>
  );
}

export default function ConsultationPage() {
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const { toast } = useToast();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    toast({ title: 'Consultation Requested', description: 'Our team will contact you within 24 hours.' });
  };

  return (
    <main className="pt-24 pb-16">
      <PageSEO title="Book a Consultation | Nsquare Architecture & Interiors" description="Schedule a free consultation with Nsquare's architecture and interior design experts. Discuss your vision and get a personalized design plan." />
      {/* Hero */}
      <section className="py-20 md:py-32 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-primary/5" />
        <div className="container mx-auto px-4 text-center relative z-10">
          <SectionHeader eyebrow="Expert Guidance" title="Work with Our Expert Architects & Designers" subtitle="From initial concept to final execution, our team brings your vision to life with precision and artistry." />
        </div>
      </section>

      {/* Two Tracks */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-6">
            {[
              { title: 'Architecture Consultation', desc: 'New builds, renovations, structural design, and project planning with our licensed architects.' },
              { title: 'Interior Design Consultation', desc: 'Full interior styling, space planning, material selection, and furnishing with our design experts.' },
            ].map((track, i) => (
              <ScrollRevealDiv key={track.title} delay={i * 0.1}>
                <div className="p-8 bg-card border border-border rounded-lg hover:border-primary/30 transition-all">
                  <h3 className="text-2xl font-display font-semibold text-foreground mb-3">{track.title}</h3>
                  <p className="text-sm text-muted-foreground font-body">{track.desc}</p>
                </div>
              </ScrollRevealDiv>
            ))}
          </div>
        </div>
      </section>

      {/* Process */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <SectionHeader eyebrow="Our Approach" title="Consultation Process" />
          <div className="flex flex-wrap justify-center gap-4">
            {processSteps.map((step, i) => (
              <ScrollRevealDiv key={step} delay={i * 0.1} className="flex items-center gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full border border-primary flex items-center justify-center bg-background">
                    <span className="text-xs text-primary font-body font-semibold">{i + 1}</span>
                  </div>
                  <span className="text-sm font-body text-foreground">{step}</span>
                </div>
                {i < processSteps.length - 1 && <div className="hidden md:block w-8 h-px bg-primary/30" />}
              </ScrollRevealDiv>
            ))}
          </div>
        </div>
      </section>

      <div className="gold-divider" />

      {/* Team */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <SectionHeader eyebrow="Our Team" title="Meet the Experts" />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {team.map((t, i) => (
              <ScrollRevealDiv key={t.name} delay={i * 0.1}>
                <div className="p-6 bg-card border border-border rounded-lg text-center">
                  <div className="w-20 h-20 mx-auto rounded-full bg-surface border border-border flex items-center justify-center mb-4">
                    <span className="text-2xl font-display text-primary">{t.name[0]}</span>
                  </div>
                  <h4 className="font-display text-lg font-semibold text-foreground">{t.name}</h4>
                  <p className="text-xs text-primary font-body mt-1">{t.role}</p>
                  <p className="text-xs text-muted-foreground font-body mt-1">{t.exp} • {t.spec}</p>
                  <Button variant="goldOutline" size="sm" className="mt-4 w-full">
                    <Phone size={14} /> Book a Call
                  </Button>
                </div>
              </ScrollRevealDiv>
            ))}
          </div>
        </div>
      </section>

      <div className="gold-divider" />

      {/* Booking Form */}
      <section className="py-16">
        <div className="container mx-auto px-4 max-w-2xl">
          <SectionHeader eyebrow="Book Now" title="Schedule a Consultation" />
          <form onSubmit={handleSubmit} className="bg-card border border-border rounded-lg p-8 space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input placeholder="Full Name" required className="w-full bg-surface border border-border rounded-lg p-3 text-sm font-body text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary/50" />
              <input type="email" placeholder="Email" required className="w-full bg-surface border border-border rounded-lg p-3 text-sm font-body text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary/50" />
            </div>
            <input type="tel" placeholder="Phone (+91)" className="w-full bg-surface border border-border rounded-lg p-3 text-sm font-body text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary/50" />
            <select className="w-full bg-surface border border-border rounded-lg p-3 text-sm font-body text-muted-foreground focus:outline-none focus:border-primary/50">
              <option value="">Select Project Type</option>
              {projectTypes.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
            <input placeholder="Project Location (City)" className="w-full bg-surface border border-border rounded-lg p-3 text-sm font-body text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary/50" />
            <input placeholder="Budget Range (₹)" className="w-full bg-surface border border-border rounded-lg p-3 text-sm font-body text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary/50" />
            <input placeholder="Project Timeline" className="w-full bg-surface border border-border rounded-lg p-3 text-sm font-body text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary/50" />
            <textarea placeholder="Tell us about your project..." rows={4} className="w-full bg-surface border border-border rounded-lg p-3 text-sm font-body text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary/50 resize-none" />
            <Button variant="gold" size="lg" type="submit" className="w-full">
              <Calendar size={18} /> Schedule Consultation
            </Button>
          </form>
        </div>
      </section>

      <div className="gold-divider" />

      {/* FAQ */}
      <section className="py-16">
        <div className="container mx-auto px-4 max-w-2xl">
          <SectionHeader eyebrow="FAQ" title="Frequently Asked Questions" />
          <div className="space-y-3">
            {faqs.map((faq, i) => (
              <div key={i} className="bg-card border border-border rounded-lg overflow-hidden">
                <button onClick={() => setOpenFaq(openFaq === i ? null : i)} className="w-full p-5 flex items-center justify-between text-left">
                  <span className="text-sm font-body text-foreground">{faq.q}</span>
                  <ChevronDown size={16} className={`text-primary transition-transform ${openFaq === i ? 'rotate-180' : ''}`} />
                </button>
                {openFaq === i && (
                  <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} className="px-5 pb-5">
                    <p className="text-sm text-muted-foreground font-body">{faq.a}</p>
                  </motion.div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
