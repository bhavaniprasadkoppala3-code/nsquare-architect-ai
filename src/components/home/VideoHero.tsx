import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useScroll, useTransform, useReducedMotion, type MotionValue } from 'framer-motion';
import { ArrowRight, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/button';
import heroImg from '@/assets/hero-home.jpg';

/**
 * Pinned, scroll-driven home hero: an NSquare walkthrough video plays behind
 * while short chapters about the studio fade in and out as the visitor scrolls.
 */

const VIDEOS = {
  wide: { src: '/videos/hero-walkthrough-wide.mp4', poster: '/videos/hero-walkthrough-wide.jpg' },
  tall: { src: '/videos/hero-walkthrough-tall.mp4', poster: '/videos/hero-walkthrough-tall.jpg' },
};

const chapters = [
  {
    eyebrow: '10+ years · Hyderabad',
    title: 'Design that gets built — not just drawn.',
    body: 'For over a decade NSquare has taken homes from first measurement to final handover — apartments, villas and independent houses across Telangana, Andhra Pradesh and Karnataka.',
  },
  {
    eyebrow: 'Design & documentation',
    title: 'Every detail decided before work begins.',
    body: 'Furniture layouts, 3D visualisations, working drawings, production details and up to three material options — so what you approve is exactly what gets built.',
  },
  {
    eyebrow: 'Transparent by design',
    title: 'One disclosed 15% fee.',
    body: 'You pay material suppliers and skilled labour directly, with invoices in your name. No package mark-ups, no hidden margins.',
  },
  {
    eyebrow: 'Execution & handover',
    title: 'Your home, crafted into spaces.',
    body: 'We coordinate vendors, inspect quality on site and monitor progress through to handover — with clarity on both sides.',
    cta: true,
  },
];

const TOTAL = chapters.length + 1; // intro + chapters

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));

/** Visibility (0–1) of chapter `index` at scroll progress `p`. */
function chapterVisibility(p: number, index: number) {
  const seg = 1 / TOTAL;
  const start = index * seg;
  const end = start + seg;
  const fade = seg * 0.28;
  const fadeIn = index === 0 ? 1 : clamp01((p - start) / fade);
  const fadeOut = index === TOTAL - 1 ? 1 : clamp01((end - p) / fade);
  return Math.min(fadeIn, fadeOut);
}

// Function transforms (not keyframe arrays) so values are computed in JS and
// stay clamped — keyframe arrays get handed to the browser's scroll timeline.
function useChapterStyle(progress: MotionValue<number>, index: number) {
  const seg = 1 / TOTAL;
  const mid = index * seg + seg / 2;
  const opacity = useTransform(progress, (p) => chapterVisibility(p, index));
  const y = useTransform(progress, (p) => {
    if (index === 0 && p < mid) return 0;
    if (index === TOTAL - 1 && p > mid) return 0;
    return Math.max(-60, Math.min(60, ((mid - p) / seg) * 100));
  });
  const pointerEvents = useTransform(progress, (p) => (chapterVisibility(p, index) > 0.5 ? 'auto' : 'none'));
  return { opacity, y, pointerEvents };
}

function Chapter({ progress, index, children }: { progress: MotionValue<number>; index: number; children: React.ReactNode }) {
  const style = useChapterStyle(progress, index);
  return (
    <motion.div style={style} className="absolute inset-0 flex items-center justify-center px-8 sm:px-12">
      <div className="text-center max-w-4xl">{children}</div>
    </motion.div>
  );
}

function ProgressDot({ progress, index }: { progress: MotionValue<number>; index: number }) {
  const seg = 1 / TOTAL;
  const isActive = (p: number) => p >= index * seg - 0.001 && (p < (index + 1) * seg || index === TOTAL - 1);
  const height = useTransform(progress, (p) => (isActive(p) ? 28 : 8));
  const opacity = useTransform(progress, (p) => (isActive(p) ? 1 : 0.35));
  return <motion.span style={{ height, opacity }} className="block w-[3px] rounded-full bg-primary" />;
}

const textShadow = '[text-shadow:0_2px_24px_hsl(0_0%_0%/0.6)]';

export default function VideoHero() {
  const trackRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const reduceMotion = useReducedMotion();
  const [variant, setVariant] = useState<'wide' | 'tall' | null>(null);
  const [playing, setPlaying] = useState(false);

  const { scrollYProgress } = useScroll({ target: trackRef, offset: ['start start', 'end end'] });
  const videoScale = useTransform(scrollYProgress, (p) => 1 + clamp01(p) * 0.12);
  const cueOpacity = useTransform(scrollYProgress, (p) => 1 - clamp01(p / 0.06));

  // Pick the clip that fits the screen shape; skip video for reduced motion or data saver.
  useEffect(() => {
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    if (reduceMotion || saveData) {
      setVariant(null);
      return;
    }
    const mq = window.matchMedia('(max-aspect-ratio: 4/5)');
    const pick = () => setVariant(mq.matches ? 'tall' : 'wide');
    pick();
    mq.addEventListener('change', pick);
    return () => mq.removeEventListener('change', pick);
  }, [reduceMotion]);

  useEffect(() => {
    const v = videoRef.current;
    if (!v || !variant) return;
    setPlaying(false);
    v.muted = true;
    v.defaultMuted = true;
    v.load();
    v.play().catch(() => {
      /* autoplay blocked: the still image stays visible */
    });
  }, [variant]);

  return (
    <section ref={trackRef} aria-label="NSquare walkthrough" className="relative h-[400vh]">
      <div className="sticky top-0 h-screen overflow-hidden">
        {/* Background: still image first, walkthrough video fades in over it */}
        <motion.div style={{ scale: reduceMotion ? 1 : videoScale }} className="absolute inset-0 origin-center">
          <img
            src={heroImg}
            alt="Luxury residential interior designed by NSquare Architecture &amp; Interiors, Hyderabad"
            className="absolute inset-0 w-full h-full object-cover"
            width={1920}
            height={1080}
          />
          {variant && (
            <video
              ref={videoRef}
              className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-1000 ${playing ? 'opacity-100' : 'opacity-0'}`}
              poster={VIDEOS[variant].poster}
              autoPlay
              muted
              loop
              playsInline
              preload="auto"
              aria-hidden="true"
              onPlaying={() => setPlaying(true)}
            >
              <source src={VIDEOS[variant].src} type="video/mp4" />
            </video>
          )}
        </motion.div>
        <div className="absolute inset-0 bg-gradient-to-b from-background/70 via-background/45 to-background/90" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_55%_at_50%_50%,hsl(0_0%_5.1%/0.75)_0%,hsl(0_0%_5.1%/0.35)_60%,transparent_100%)]" />

        {/* Intro */}
        <Chapter progress={scrollYProgress} index={0}>
          <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
            <span className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-background/40 backdrop-blur-sm px-4 py-1.5 text-[10px] sm:text-[11px] md:text-xs tracking-[0.18em] sm:tracking-[0.25em] uppercase text-primary font-body font-medium whitespace-nowrap">
              <MapPin size={12} className="shrink-0" />
              <span>Architecture &amp; Interiors · Hyderabad</span>
            </span>
          </motion.div>
          <motion.h1
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className={`mt-8 text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-display font-semibold text-foreground leading-[1.08] tracking-tight ${textShadow}`}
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
        </Chapter>

        {/* Story chapters */}
        {chapters.map((c, i) => (
          <Chapter key={c.title} progress={scrollYProgress} index={i + 1}>
            <p className="section-eyebrow mb-5">{c.eyebrow}</p>
            <h2 className={`text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-display font-semibold text-foreground leading-[1.08] tracking-tight ${textShadow}`}>
              {c.title}
            </h2>
            <div className="gold-divider max-w-24 mx-auto mt-8" />
            <p className="mt-8 text-base md:text-xl leading-relaxed text-foreground/90 font-body font-light max-w-2xl mx-auto [text-shadow:0_1px_12px_hsl(0_0%_0%/0.7)]">
              {c.body}
            </p>
            {c.cta && (
              <div className="mt-10 flex flex-col sm:flex-row gap-4 justify-center">
                <Link to="/contact">
                  <Button variant="gold" size="lg" className="text-base px-8">
                    Book Free Consultation <ArrowRight size={18} />
                  </Button>
                </Link>
                <Link to="/process">
                  <Button variant="goldOutline" size="lg" className="text-base px-8">
                    How We Work
                  </Button>
                </Link>
              </div>
            )}
          </Chapter>
        ))}

        {/* Chapter progress */}
        <div className="absolute right-2.5 md:right-8 top-1/2 -translate-y-1/2 flex flex-col items-center gap-2" aria-hidden="true">
          {Array.from({ length: TOTAL }, (_, i) => (
            <ProgressDot key={i} progress={scrollYProgress} index={i} />
          ))}
        </div>

        {/* Scroll cue */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.5 }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2"
        >
          <motion.div style={{ opacity: cueOpacity }} className="flex flex-col items-center gap-2">
            <span className="text-[10px] tracking-[0.3em] uppercase text-muted-foreground font-body">Scroll to explore</span>
            <motion.div
              animate={{ y: [0, 8, 0] }}
              transition={{ repeat: Infinity, duration: 2 }}
              className="w-px h-8 bg-gradient-to-b from-primary to-transparent"
            />
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
