import { Link } from 'react-router-dom';
import { motion, useScroll, useTransform } from 'framer-motion';
import { useRef } from 'react';
import { Building2, Palette, Sparkles, MessagesSquare, ArrowRight, Star, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import SectionHeader from '@/components/SectionHeader';
import AIBadge from '@/components/AIBadge';
import { useScrollReveal } from '@/hooks/useScrollReveal';
import PageSEO from '@/components/PageSEO';
import heroImg from '@/assets/hero-home.jpg';
import project1 from '@/assets/project-1.jpg';
import project2 from '@/assets/project-2.jpg';
import project3 from '@/assets/project-3.jpg';
import project4 from '@/assets/project-4.jpg';
import project5 from '@/assets/project-5.jpg';
import project6 from '@/assets/project-6.jpg';

const stats = [
  { value: '200+', label: 'Projects' },
  { value: '15', label: 'Years Experience' },
  { value: '50+', label: 'Awards' },
  { value: 'AI', label: 'Powered Design' },
];

const services = [
  { icon: Building2, title: 'Architecture', desc: 'Visionary structures that redefine skylines and spaces.' },
  { icon: Palette, title: 'Interiors', desc: 'Curated interiors that blend luxury with livability.' },
  { icon: Sparkles, title: 'AI Design', desc: 'AI-powered tools that visualize your dream spaces instantly.' },
  { icon: MessagesSquare, title: 'Consultation', desc: 'Expert guidance from concept to completion.' },
];

const aiTools = [
  { title: 'AI Room Redesign', desc: 'Upload a photo, choose a style, and watch AI transform your space.', path: '/ai-redesign' },
  { title: 'AI 3D Model', desc: 'Turn floor plans into stunning 3D models instantly.', path: '/ai-3d-model' },
  { title: 'AI Style Generator', desc: 'Describe your dream room and let AI design it for you.', path: '/ai-style-generator' },
  { title: 'AR Experience', desc: 'Visualize furniture in your real space with augmented reality.', path: '/ai-ar-experience' },
  { title: 'VR Walkthrough', desc: 'Step inside your future space with immersive VR tours.', path: '/ai-vr-experience' },
  { title: 'Vendor Quotes', desc: 'Get competitive quotes from our curated vendor network.', path: '/vendor-quotes' },
];

const projects = [
  { img: project1, name: 'The Glass Villa', category: 'Residential', span: 'row-span-2' },
  { img: project2, name: 'Noir Kitchen', category: 'Interior', span: '' },
  { img: project3, name: 'Grand Hyatt Lobby', category: 'Hospitality', span: '' },
  { img: project4, name: 'Zen Bedroom', category: 'Interior', span: 'row-span-2' },
  { img: project5, name: 'TechHub Office', category: 'Commercial', span: '' },
  { img: project6, name: 'Marble Spa Bath', category: 'Interior', span: '' },
];

const processSteps = [
  { step: '01', title: 'Discovery', desc: 'Understanding your vision, requirements, and aspirations.' },
  { step: '02', title: 'Concept', desc: 'Creating initial design concepts and mood boards.' },
  { step: '03', title: 'AI Design', desc: 'Leveraging AI to visualize and refine concepts in real-time.' },
  { step: '04', title: 'Review', desc: 'Collaborative review and refinement with your feedback.' },
  { step: '05', title: 'Execution', desc: 'Bringing the design to life with meticulous attention to detail.' },
];

const testimonials = [
  { name: 'Priya Sharma', role: 'Homeowner, Jubilee Hills', quote: 'Nsquare transformed our home into a living masterpiece. The AI tools let us visualize everything before construction even began.', rating: 5 },
  { name: 'Rajesh Iyer', role: 'CEO, TechHub India', quote: 'Their commercial design expertise combined with AI visualization saved us months of back-and-forth. Outstanding work.', rating: 5 },
  { name: 'Ananya Reddy', role: 'Interior Design Enthusiast', quote: 'The AI room redesign tool is incredible. I redesigned my entire apartment in an afternoon. Highly recommend!', rating: 5 },
];

function ScrollRevealDiv({ children, className, delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  const { ref, isVisible } = useScrollReveal();
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 30 }}
      animate={isVisible ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.6, delay }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export default function HomePage() {
  const heroRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ['start start', 'end start'] });
  const heroY = useTransform(scrollYProgress, [0, 1], ['0%', '30%']);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.8], [1, 0]);

  return (
    <main>
      <PageSEO title="Nsquare Architecture & Interior Design Studio | AI Visual Design Hyderabad" description="Nsquare is a premium architecture and interior design studio in Hyderabad offering AI-powered visual design, 3D visualization, AR/VR walkthroughs, and luxury interiors." />
      {/* HERO */}
      <section ref={heroRef} className="relative h-screen overflow-hidden flex items-center justify-center">
        <motion.div style={{ y: heroY }} className="absolute inset-0">
          <img src={heroImg} alt="Luxury architectural interior" className="w-full h-full object-cover" width={1920} height={1080} />
          <div className="absolute inset-0 bg-gradient-to-b from-background/70 via-background/50 to-background" />
        </motion.div>
        <motion.div style={{ opacity: heroOpacity }} className="relative z-10 text-center px-4 max-w-4xl">
          <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
            <AIBadge />
          </motion.div>
          <motion.h1
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="mt-6 text-5xl md:text-7xl lg:text-8xl font-display font-semibold text-foreground leading-[1.1]"
          >
            Designing Spaces.
            <br />
            <span className="text-primary">Engineering Dreams.</span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="mt-6 text-lg md:text-xl text-muted-foreground font-body max-w-2xl mx-auto"
          >
            Where architecture meets artificial intelligence.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.6 }}
            className="mt-10 flex flex-col sm:flex-row gap-4 justify-center"
          >
            <Link to="/portfolio">
              <Button variant="gold" size="lg" className="text-base px-8">
                Explore Our Work <ArrowRight size={18} />
              </Button>
            </Link>
            <Link to="/ai-redesign">
              <Button variant="goldOutline" size="lg" className="text-base px-8">
                Try AI Room Design <Sparkles size={18} />
              </Button>
            </Link>
          </motion.div>
        </motion.div>
        {/* Scroll indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.5 }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
        >
          <span className="text-xs text-muted-foreground tracking-widest uppercase">Scroll</span>
          <div className="w-px h-8 bg-gradient-to-b from-primary to-transparent" />
        </motion.div>
      </section>

      {/* STATS */}
      <section className="border-y border-border bg-card">
        <div className="container mx-auto px-4 py-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {stats.map((stat, i) => (
              <ScrollRevealDiv key={stat.label} delay={i * 0.1} className="text-center">
                <div className="text-3xl md:text-4xl font-display font-bold text-primary">{stat.value}</div>
                <div className="text-sm text-muted-foreground mt-1 font-body">{stat.label}</div>
              </ScrollRevealDiv>
            ))}
          </div>
        </div>
      </section>

      {/* WHAT WE DO */}
      <section className="py-24 md:py-32">
        <div className="container mx-auto px-4">
          <SectionHeader eyebrow="Our Services" title="What We Do" subtitle="From concept to creation, we craft spaces that inspire and transform." />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {services.map((s, i) => (
              <ScrollRevealDiv key={s.title} delay={i * 0.1}>
                <div className="group p-8 bg-card border border-border rounded-lg hover:border-primary/30 transition-all duration-500 hover:-translate-y-1">
                  <s.icon size={32} className="text-primary mb-6" />
                  <h3 className="text-xl font-display font-semibold text-foreground mb-3">{s.title}</h3>
                  <p className="text-sm text-muted-foreground font-body leading-relaxed">{s.desc}</p>
                </div>
              </ScrollRevealDiv>
            ))}
          </div>
        </div>
      </section>

      <div className="gold-divider" />

      {/* AI TOOLS */}
      <section className="py-24 md:py-32">
        <div className="container mx-auto px-4">
          <SectionHeader eyebrow="Innovation" title="AI-Powered Features" subtitle="Cutting-edge AI tools that bring your design vision to life." />
          <div className="flex gap-6 overflow-x-auto pb-4 snap-x snap-mandatory scrollbar-hide">
            {aiTools.map((tool, i) => (
              <ScrollRevealDiv key={tool.title} delay={i * 0.1} className="min-w-[300px] md:min-w-[350px] snap-start">
                <Link to={tool.path}>
                  <div className="group p-8 bg-card border border-border rounded-lg hover:border-primary/30 transition-all duration-500 hover:-translate-y-1 h-full">
                    <AIBadge />
                    <h3 className="text-xl font-display font-semibold text-foreground mt-4 mb-3">{tool.title}</h3>
                    <p className="text-sm text-muted-foreground font-body mb-4">{tool.desc}</p>
                    <span className="text-primary text-sm font-body flex items-center gap-1 group-hover:gap-2 transition-all">
                      Try Now <ChevronRight size={14} />
                    </span>
                  </div>
                </Link>
              </ScrollRevealDiv>
            ))}
          </div>
        </div>
      </section>

      <div className="gold-divider" />

      {/* FEATURED PROJECTS */}
      <section className="py-24 md:py-32">
        <div className="container mx-auto px-4">
          <SectionHeader eyebrow="Portfolio" title="Featured Projects" />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 auto-rows-[250px]">
            {projects.map((p, i) => (
              <ScrollRevealDiv key={p.name} delay={i * 0.08} className={`group relative overflow-hidden rounded-lg cursor-pointer ${p.span}`}>
                <img src={p.img} alt={p.name} loading="lazy" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                <div className="absolute bottom-0 left-0 right-0 p-6 translate-y-4 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-500">
                  <span className="text-xs text-primary tracking-wider uppercase font-body">{p.category}</span>
                  <h3 className="text-xl font-display font-semibold text-foreground">{p.name}</h3>
                </div>
              </ScrollRevealDiv>
            ))}
          </div>
          <div className="text-center mt-12">
            <Link to="/portfolio">
              <Button variant="goldOutline" size="lg">
                View All Projects <ArrowRight size={18} />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <div className="gold-divider" />

      {/* OUR PROCESS */}
      <section className="py-24 md:py-32">
        <div className="container mx-auto px-4">
          <SectionHeader eyebrow="How We Work" title="Our Process" />
          <div className="max-w-2xl mx-auto space-y-0">
            {processSteps.map((ps, i) => (
              <ScrollRevealDiv key={ps.step} delay={i * 0.1} className="relative flex gap-6 pb-12 last:pb-0">
                {/* Timeline line */}
                {i < processSteps.length - 1 && (
                  <div className="absolute left-5 top-12 w-px h-full bg-border" />
                )}
                <div className="w-10 h-10 rounded-full border border-primary flex items-center justify-center shrink-0 bg-background z-10">
                  <span className="text-xs text-primary font-body font-semibold">{ps.step}</span>
                </div>
                <div>
                  <h3 className="text-lg font-display font-semibold text-foreground">{ps.title}</h3>
                  <p className="text-sm text-muted-foreground font-body mt-1">{ps.desc}</p>
                </div>
              </ScrollRevealDiv>
            ))}
          </div>
        </div>
      </section>

      <div className="gold-divider" />

      {/* TESTIMONIALS */}
      <section className="py-24 md:py-32">
        <div className="container mx-auto px-4">
          <SectionHeader eyebrow="Testimonials" title="Client Stories" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.map((t, i) => (
              <ScrollRevealDiv key={t.name} delay={i * 0.1}>
                <div className="p-8 bg-card border border-border rounded-lg">
                  <div className="flex gap-1 mb-4">
                    {Array.from({ length: t.rating }).map((_, j) => (
                      <Star key={j} size={14} className="fill-primary text-primary" />
                    ))}
                  </div>
                  <p className="text-foreground/90 font-body text-sm leading-relaxed italic mb-6">"{t.quote}"</p>
                  <div>
                    <p className="font-display font-semibold text-foreground">{t.name}</p>
                    <p className="text-xs text-muted-foreground font-body">{t.role}</p>
                  </div>
                </div>
              </ScrollRevealDiv>
            ))}
          </div>
        </div>
      </section>

      <div className="gold-divider" />

      {/* CTA BANNER */}
      <section className="py-24 md:py-32">
        <div className="container mx-auto px-4">
          <ScrollRevealDiv>
            <div className="relative overflow-hidden rounded-2xl bg-card border border-border p-12 md:p-20 text-center">
              <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-primary/5" />
              <div className="relative z-10">
                <p className="section-eyebrow mb-4">Get Started</p>
                <h2 className="text-3xl md:text-5xl font-display font-semibold text-foreground mb-4">
                  Ready to Transform Your Space?
                </h2>
                <p className="text-muted-foreground font-body mb-8 max-w-lg mx-auto">
                  Get a free quote from our curated vendor network or book a consultation with our expert team.
                </p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <Link to="/vendor-quotes">
                    <Button variant="gold" size="lg">Get a Quote</Button>
                  </Link>
                  <Link to="/consultation">
                    <Button variant="goldOutline" size="lg">Book Consultation</Button>
                  </Link>
                </div>
              </div>
            </div>
          </ScrollRevealDiv>
        </div>
      </section>
    </main>
  );
}
