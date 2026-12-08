import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, MapPin, Volume2, VolumeX } from 'lucide-react';
import { Button } from '@/components/ui/button';
import heroImg from '@/assets/hero-home.jpg';
import { heroAudio, getSoundPref, setSoundPref } from '@/lib/heroAudio';

/**
 * Home hero: an NSquare walkthrough video plays behind an auto-advancing story
 * about the studio, with optional generated background music and transition sounds.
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
  },
];

const TOTAL = chapters.length + 1; // intro + chapters
const SLIDE_MS = [8000, 6500, 6500, 6500, 7000];
const LABELS = ['Welcome', ...chapters.map((c) => c.eyebrow)];

const textShadow = '[text-shadow:0_2px_24px_hsl(0_0%_0%/0.6)]';

const slideMotion = {
  initial: { opacity: 0, y: 40, filter: 'blur(8px)' },
  animate: { opacity: 1, y: 0, filter: 'blur(0px)' },
  exit: { opacity: 0, y: -40, filter: 'blur(8px)' },
  transition: { duration: 0.9, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] },
};

function CtaButtons({ secondary }: { secondary: { to: string; label: string } }) {
  return (
    <div className="mt-10 flex flex-col sm:flex-row gap-4 justify-center">
      <Link to="/contact">
        <Button variant="gold" size="lg" className="text-base px-8">
          Book Free Consultation <ArrowRight size={18} />
        </Button>
      </Link>
      <Link to={secondary.to}>
        <Button variant="goldOutline" size="lg" className="text-base px-8">
          {secondary.label}
        </Button>
      </Link>
    </div>
  );
}

export default function VideoHero() {
  const sectionRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const reduceMotion = useReducedMotion();
  const [variant, setVariant] = useState<'wide' | 'tall' | null>(null);
  const [playing, setPlaying] = useState(false);
  const [active, setActive] = useState(0);
  const [inView, setInView] = useState(true);
  const [soundOn, setSoundOn] = useState(() => getSoundPref());
  const [audible, setAudible] = useState(false);
  const firstRender = useRef(true);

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

  // Track whether the hero is on screen (pauses the story and fades the music).
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.intersectionRatio > 0.35), { threshold: [0, 0.35, 1] });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Auto-advance the story.
  const running = !reduceMotion && inView;
  useEffect(() => {
    if (!running) return;
    const id = window.setTimeout(() => setActive((a) => (a + 1) % TOTAL), SLIDE_MS[active]);
    return () => window.clearTimeout(id);
  }, [active, running]);

  // Transition sound on every slide change (not on first paint).
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    heroAudio.transition();
  }, [active]);

  // Music is on by default (unless the visitor turned it off) and starts on load.
  // Browsers may hold it silent until the first interaction — see unlock below.
  useEffect(() => {
    if (soundOn && inView) heroAudio.start();
    else heroAudio.stop();
  }, [soundOn, inView]);

  useEffect(() => () => heroAudio.stop(), []);

  useEffect(() => {
    const off = heroAudio.onAudibleChange(setAudible);
    return () => {
      off();
    };
  }, []);
  const blocked = soundOn && !audible;

  // Autoplay blocked: let the first tap / click / key press anywhere unlock the music.
  useEffect(() => {
    if (!blocked) return;
    const unlock = () => heroAudio.unlock();
    const events = ['pointerdown', 'keydown', 'touchend'] as const;
    events.forEach((ev) => window.addEventListener(ev, unlock, { passive: true }));
    return () => events.forEach((ev) => window.removeEventListener(ev, unlock));
  }, [blocked]);

  const toggleSound = useCallback(() => {
    if (soundOn && !heroAudio.audible) {
      // Visitor clicked "Tap for sound": that click is the gesture we needed.
      heroAudio.unlock();
      return;
    }
    setSoundPref(!soundOn);
    setSoundOn(!soundOn);
  }, [soundOn]);

  const goTo = (i: number) => setActive(i);

  return (
    <section
      ref={sectionRef}
      aria-label="NSquare walkthrough"
      aria-roledescription="carousel"
      className="relative h-screen overflow-hidden"
    >
      {/* Background: still image first, walkthrough video fades in over it */}
      <div className={`absolute inset-0 ${reduceMotion ? '' : 'animate-[hero-drift_24s_ease-in-out_infinite_alternate]'}`}>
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
      </div>
      <div className="absolute inset-0 bg-gradient-to-b from-background/70 via-background/45 to-background/90" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_55%_at_50%_50%,hsl(0_0%_5.1%/0.75)_0%,hsl(0_0%_5.1%/0.35)_60%,transparent_100%)]" />

      {/* Story */}
      <div className="absolute inset-0 flex items-center justify-center px-8 sm:px-12" aria-live={running ? 'off' : 'polite'}>
        <AnimatePresence mode="wait">
          {active === 0 ? (
            <motion.div key="intro" {...slideMotion} className="text-center max-w-4xl">
              <span className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-background/40 backdrop-blur-sm px-4 py-1.5 text-[10px] sm:text-[11px] md:text-xs tracking-[0.18em] sm:tracking-[0.25em] uppercase text-primary font-body font-medium whitespace-nowrap">
                <MapPin size={12} className="shrink-0" />
                <span>Architecture &amp; Interiors · Hyderabad</span>
              </span>
              <h1 className={`mt-8 text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-display font-semibold text-foreground leading-[1.08] tracking-tight ${textShadow}`}>
                A Reflection of you,
                <br />
                <span className="text-gold-shimmer font-bold tracking-[0.01em]">crafted into spaces.</span>
              </h1>
              <div className="gold-divider max-w-24 mx-auto mt-8" />
              <p className="mt-8 text-base md:text-lg leading-relaxed text-foreground/90 font-body font-light max-w-xl mx-auto [text-shadow:0_1px_12px_hsl(0_0%_0%/0.7)]">
                Changing your home style to something new is always an exciting adventure. After all, every aspect of your home is a reflection of you.
                <span className="block mt-3 font-display italic text-xl md:text-2xl text-primary/95">
                  Every corner tells your story. Let's design your next chapter.
                </span>
              </p>
              <CtaButtons secondary={{ to: '/portfolio', label: 'See Our Work' }} />
            </motion.div>
          ) : (
            <motion.div key={active} {...slideMotion} className="text-center max-w-4xl">
              <p className="section-eyebrow mb-5">{chapters[active - 1].eyebrow}</p>
              <h2 className={`text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-display font-semibold text-foreground leading-[1.08] tracking-tight ${textShadow}`}>
                {chapters[active - 1].title}
              </h2>
              <div className="gold-divider max-w-24 mx-auto mt-8" />
              <p className="mt-8 text-base md:text-xl leading-relaxed text-foreground/90 font-body font-light max-w-2xl mx-auto [text-shadow:0_1px_12px_hsl(0_0%_0%/0.7)]">
                {chapters[active - 1].body}
              </p>
              {active === TOTAL - 1 && <CtaButtons secondary={{ to: '/process', label: 'How We Work' }} />}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Slide progress: click to jump; the active bar fills while it plays */}
      <div className="absolute right-2.5 md:right-8 top-1/2 -translate-y-1/2 flex flex-col items-center gap-2.5">
        {Array.from({ length: TOTAL }, (_, i) => (
          <button
            key={i}
            type="button"
            onClick={() => goTo(i)}
            aria-label={`Show slide ${i + 1}: ${LABELS[i]}`}
            aria-current={i === active}
            className="group relative flex w-4 justify-center py-1"
          >
            <span
              className={`relative block w-[3px] overflow-hidden rounded-full bg-primary/30 transition-[height] duration-500 ${i === active ? 'h-10' : 'h-2.5 group-hover:h-4'}`}
            >
              {i === active && (
                <span
                  key={`${active}-${running}`}
                  className="absolute inset-x-0 top-0 block bg-primary"
                  style={
                    running
                      ? { height: '0%', animation: `hero-fill ${SLIDE_MS[i]}ms linear forwards` }
                      : { height: '100%' }
                  }
                />
              )}
            </span>
          </button>
        ))}
      </div>

      {/* Sound toggle */}
      <button
        type="button"
        data-sound-toggle
        onClick={toggleSound}
        aria-pressed={soundOn && !blocked}
        aria-label={blocked ? 'Play background music' : soundOn ? 'Turn background music off' : 'Turn background music on'}
        className={`absolute bottom-6 left-4 md:bottom-8 md:left-8 z-10 inline-flex items-center gap-2 rounded-full border border-primary/30 bg-background/50 backdrop-blur-sm px-4 py-2 text-[11px] tracking-[0.2em] uppercase text-primary font-body hover:bg-background/70 transition-colors ${blocked ? 'animate-pulse' : ''}`}
      >
        {soundOn && !blocked ? <Volume2 size={14} /> : <VolumeX size={14} />}
        <span>{blocked ? 'Tap for sound' : soundOn ? 'Sound on' : 'Sound off'}</span>
        {soundOn && !blocked && (
          <span className="flex items-end gap-[2px] h-3" aria-hidden="true">
            {[0, 1, 2].map((b) => (
              <span
                key={b}
                className="w-[2px] bg-primary rounded-full animate-[sound-bar_1s_ease-in-out_infinite]"
                style={{ animationDelay: `${b * 0.18}s`, height: '100%' }}
              />
            ))}
          </span>
        )}
      </button>

      {/* Scroll cue */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 hidden sm:flex flex-col items-center gap-2">
        <span className="text-[10px] tracking-[0.3em] uppercase text-muted-foreground font-body">Scroll</span>
        <motion.div
          animate={{ y: [0, 8, 0] }}
          transition={{ repeat: Infinity, duration: 2 }}
          className="w-px h-8 bg-gradient-to-b from-primary to-transparent"
        />
      </div>
    </section>
  );
}
