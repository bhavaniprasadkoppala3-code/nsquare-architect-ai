import { Link } from 'react-router-dom';
import { motion, useScroll, useTransform } from 'framer-motion';
import { useRef } from 'react';
import { Wallet, EyeOff, Receipt, Ruler, FileQuestion, Scale, ArrowRight, Check, MessageCircle, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/button';
import SectionHeader from '@/components/SectionHeader';
import { useScrollReveal } from '@/hooks/useScrollReveal';
import PageSEO from '@/components/PageSEO';
import heroImg from '@/assets/hero-home.jpg';
import { projects as allProjects } from '@/data/projects';
import { site, clientBenefits, vendorBenefits } from '@/data/site';

const stats = [
  { value: '10+', label: 'Years of practical industry experience' },
  { value: '15%', label: 'Transparent professional consultation fee' },
  { value: 'Direct', label: 'Supplier & labour payments — invoices in your name' },
  { value: '3 States', label: 'Telangana, Andhra Pradesh & Karnataka' },
];

const problems = [
  { icon: Wallet, title: 'High advance payments', desc: '10% to start design, then 50–60% for production, then more before delivery — almost 90% paid before you see the finished work.' },
  { icon: EyeOff, title: 'Limited cost visibility', desc: 'Vendor margins, material mark-ups and actual costs are rarely disclosed. You pay a package price, not a transparent breakdown.' },
  { icon: Receipt, title: 'Unexpected expenses', desc: "Scope changes, measurement errors and uncoordinated vendors create additional costs that weren't in the original quote." },
  { icon: Ruler, title: 'Incorrect measurements', desc: "Furniture that doesn't fit, production errors, material wastage and installation delays all trace back to site-measurement problems." },
  { icon: FileQuestion, title: 'Unclear specifications', desc: 'Incomplete drawings and ambiguous instructions lead to confusion for vendors, rework on site and avoidable quality issues.' },
  { icon: Scale, title: 'Reduced budget control', desc: 'When payments flow through one intermediary, clients lose visibility over where their money is actually going.' },
];

const featured = ['asbl-hyderabad', 'prestige-estates-villa-hyderabad', 'eden-vistas-villa', 'aparna-one-manikonda', 'ace-casa-blanca-gandipet', 'prestige-high-fields'];
const spans = ['row-span-2', '', '', 'row-span-2', '', ''];
const projects = featured
  .map((slug) => allProjects.find((p) => p.slug === slug)!)
  .map((p, i) => ({ img: p.images[0].src, name: p.name, category: p.location, span: spans[i] }));

const processSteps = [
  { step: '01', title: 'Understand', desc: 'We begin with your lifestyle, requirements, design preferences and available budget, followed by a detailed site study and measurement review.' },
  { step: '02', title: 'Define', desc: 'Furniture layouts, 3D visualizations, working drawings, production details, specifications and up to three material options turn ideas into clear instructions.' },
  { step: '03', title: 'Execute', desc: 'We coordinate procurement planning, vendors, on-site activity, quality inspections and progress monitoring through final handover.' },
];

const clarity = [
  { title: 'For the client', items: clientBenefits },
  { title: 'For the vendor', items: vendorBenefits },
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
      <PageSEO title="Residential Interior Design & Execution, Hyderabad — NSquare" description="NSquare Architecture & Interiors — residential interior consultation and execution management. Head office in Hyderabad, serving Telangana, Andhra Pradesh & Karnataka." />
      {/* HERO */}
      <section ref={heroRef} className="relative h-screen overflow-hidden flex items-center justify-center">
        <motion.div style={{ y: heroY }} className="absolute inset-0">
          <img src={heroImg} alt="Luxury residential interior" className="w-full h-full object-cover" width={1920} height={1080} />
          <div className="absolute inset-0 bg-gradient-to-b from-background/70 via-background/50 to-background" />
          {/* Soft dark glow behind the copy for legibility */}
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_55%_at_50%_50%,hsl(0_0%_5.1%/0.75)_0%,hsl(0_0%_5.1%/0.35)_60%,transparent_100%)]" />
        </motion.div>
        <motion.div style={{ opacity: heroOpacity }} className="relative z-10 text-center px-4 max-w-4xl">
          <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
            <span className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-background/40 backdrop-blur-sm px-4 py-1.5 text-[10px] sm:text-[11px] md:text-xs tracking-[0.18em] sm:tracking-[0.25em] uppercase text-primary font-body font-medium whitespace-nowrap">
              <MapPin size={12} className="shrink-0" />
              <span className="sm:hidden">Hyderabad · Telangana · AP · Karnataka</span>
              <span className="hidden sm:inline">{site.regions.join(' · ')}</span>
            </span>
          </motion.div>
          <motion.h1
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="mt-8 text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-display font-semibold text-foreground leading-[1.08] tracking-tight [text-shadow:0_2px_24px_hsl(0_0%_0%/0.6)]"
          >
            A Reflection of you,
            <br />
            <span className="italic text-primary">crafted into spaces.</span>
          </motion.h1>
          <motion.div
            initial={{ opacity: 0, scaleX: 0 }}
            animate={{ opacity: 1, scaleX: 1 }}
            transition={{ duration: 0.8, delay: 0.35 }}
            className="gold-divider max-w-24 mx-auto mt-8"
          />
          <motion.p
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="mt-8 text-base md:text-lg leading-relaxed text-foreground/90 font-body font-light max-w-xl mx-auto [text-shadow:0_1px_12px_hsl(0_0%_0%/0.7)]"
          >
            Changing your home style to something new is always an exciting adventure. After all, every aspect of your home is a reflection of you.
            <span className="block mt-3 font-display italic text-xl md:text-2xl text-primary/95">
              Every corner tells your story. Let's design your next chapter.
            </span>
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.6 }}
            className="mt-10 flex flex-col sm:flex-row gap-4 justify-center"
          >
            <Link to="/contact">
              <Button variant="gold" size="lg" className="text-base px-8">
                Book Free Consultation <ArrowRight size={18} />
              </Button>
            </Link>
            <Link to="/portfolio">
              <Button variant="goldOutline" size="lg" className="text-base px-8">
                See Our Work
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
          <p className="text-center section-eyebrow mb-6">Trust of many customers, here's why</p>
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

      {/* THE PROBLEM */}
      <section className="py-24 md:py-32">
        <div className="container mx-auto px-4">
          <SectionHeader
            eyebrow="Before you sign anything"
            title="Is your interior investment truly transparent?"
            subtitle="In the standard turnkey model, you may pay up to 90% of the project value before delivery — with limited visibility into actual material costs, vendor margins and work progress."
          />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {problems.map((s, i) => (
              <ScrollRevealDiv key={s.title} delay={i * 0.08}>
                <div className="group p-8 bg-card border border-border rounded-lg hover:border-primary/30 transition-all duration-500 hover:-translate-y-1 h-full">
                  <s.icon size={32} className="text-primary mb-6" />
                  <h3 className="text-xl font-display font-semibold text-foreground mb-3">{s.title}</h3>
                  <p className="text-sm text-muted-foreground font-body leading-relaxed">{s.desc}</p>
                </div>
              </ScrollRevealDiv>
            ))}
          </div>
          <div className="text-center mt-12">
            <p className="text-muted-foreground font-body mb-6">The NSquare process was built to solve exactly this.</p>
            <Link to="/process">
              <Button variant="goldOutline" size="lg">
                See How It Works <ArrowRight size={18} />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <div className="gold-divider" />

      {/* FEATURED PROJECTS */}
      <section className="py-24 md:py-32">
        <div className="container mx-auto px-4">
          <SectionHeader eyebrow="Portfolio" title="Spaces We've Built" />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 auto-rows-[250px]">
            {projects.map((p, i) => (
              <ScrollRevealDiv key={p.name} delay={i * 0.08} className={`group relative overflow-hidden rounded-lg cursor-pointer ${p.span}`}>
                <Link to="/portfolio" className="block w-full h-full">
                  <img src={p.img} alt={p.name} loading="lazy" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                  <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                  <div className="absolute bottom-0 left-0 right-0 p-6 translate-y-4 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-500">
                    <span className="text-xs text-primary tracking-wider uppercase font-body">{p.category}</span>
                    <h3 className="text-xl font-display font-semibold text-foreground">{p.name}</h3>
                  </div>
                </Link>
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
          <SectionHeader
            eyebrow="How We Work"
            title="From first measurements to final handover"
            subtitle="The objective is simple: make every requirement clear to the client and every instruction clear to the vendor."
          />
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
          <ScrollRevealDiv className="max-w-2xl mx-auto mt-12 p-8 bg-card border border-border rounded-lg text-center">
            <p className="section-eyebrow mb-3">The NSquare model</p>
            <h3 className="text-2xl md:text-3xl font-display font-semibold text-foreground mb-3">A disclosed 15% professional fee.</h3>
            <p className="text-sm text-muted-foreground font-body leading-relaxed">
              The fee is calculated on approved material and labour cost. Approved suppliers and labour are paid directly by the client, with invoices in the client's name wherever applicable — keeping the budget visible. Potential savings of 15–20% vs conventional turnkey models.
            </p>
          </ScrollRevealDiv>
        </div>
      </section>

      <div className="gold-divider" />

      {/* CLARITY ON BOTH SIDES */}
      <section className="py-24 md:py-32">
        <div className="container mx-auto px-4">
          <SectionHeader eyebrow="The working principle" title="Clarity on Both Sides" subtitle="When both the client and the vendor have clarity, execution becomes more organised and disputes are reduced." />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {clarity.map((c, i) => (
              <ScrollRevealDiv key={c.title} delay={i * 0.1}>
                <div className="p-8 bg-card border border-border rounded-lg h-full">
                  <h3 className="font-display text-2xl font-semibold text-foreground mb-6">{c.title}</h3>
                  <ul className="space-y-4">
                    {c.items.map((item) => (
                      <li key={item} className="flex gap-3 text-sm text-foreground/90 font-body leading-relaxed">
                        <Check size={16} className="text-primary shrink-0 mt-0.5" />
                        {item}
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

      {/* CTA BANNER */}
      <section className="py-24 md:py-32">
        <div className="container mx-auto px-4">
          <ScrollRevealDiv>
            <div className="relative overflow-hidden rounded-2xl bg-card border border-border p-12 md:p-20 text-center">
              <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-primary/5" />
              <div className="relative z-10">
                <p className="section-eyebrow mb-4">Start a conversation</p>
                <h2 className="text-3xl md:text-5xl font-display font-semibold text-foreground mb-4">
                  Let's bring your home into focus
                </h2>
                <p className="text-muted-foreground font-body mb-8 max-w-lg mx-auto">
                  Tell us about your space and requirements. We serve clients across Telangana, Andhra Pradesh, and Karnataka — head office in Hyderabad.
                </p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <Link to="/contact">
                    <Button variant="gold" size="lg">Send an Enquiry</Button>
                  </Link>
                  <a href={site.whatsapp} target="_blank" rel="noopener noreferrer">
                    <Button variant="goldOutline" size="lg"><MessageCircle size={18} /> Chat on WhatsApp</Button>
                  </a>
                </div>
              </div>
            </div>
          </ScrollRevealDiv>
        </div>
      </section>
    </main>
  );
}
