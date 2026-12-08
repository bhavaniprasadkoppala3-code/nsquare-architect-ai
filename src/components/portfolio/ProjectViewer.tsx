import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { X, Pause, Play, ChevronLeft, ChevronRight, ArrowRight, MapPin, Check } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { Project } from '@/data/projects';

const PHOTO_MS = 5000;
const TEXT_SPEED = 16; // px per second for the auto-scrolling story text

interface Props {
  projects: Project[];
  index: number;
  onIndexChange: (i: number) => void;
  onClose: () => void;
}

/**
 * Full-screen, story-style project viewer.
 * Photos auto-advance (and roll into the next project), the project text
 * scrolls itself, and it can be left with Exit, Esc, swipe-down or the
 * phone's back button.
 */
export default function ProjectViewer({ projects, index, onIndexChange, onClose }: Props) {
  const reduceMotion = useReducedMotion();
  const project = projects[index];
  const total = project.images.length;

  const [photo, setPhoto] = useState(0);
  const [paused, setPaused] = useState(!!reduceMotion);
  const [held, setHeld] = useState(false);
  const running = !paused && !held;

  // ---- exit: route every close through history so the back button works ----
  const closedRef = useRef(false);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  useEffect(() => {
    window.history.pushState({ nsqViewer: true }, '');
    const onPop = () => {
      closedRef.current = true;
      onCloseRef.current();
    };
    window.addEventListener('popstate', onPop);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('popstate', onPop);
      document.body.style.overflow = prevOverflow;
    };
  }, []);
  const requestClose = useCallback(() => {
    if (closedRef.current) return;
    if (window.history.state?.nsqViewer) window.history.back();
    else {
      closedRef.current = true;
      onCloseRef.current();
    }
  }, []);

  // ---- navigation ----
  const goProject = useCallback(
    (d: number) => {
      const n = projects.length;
      onIndexChange((index + d + n) % n);
    },
    [index, onIndexChange, projects.length],
  );
  const step = useCallback(
    (d: number) => {
      if (photo + d >= total) goProject(1);
      else if (photo + d < 0) goProject(-1);
      else setPhoto(photo + d);
    },
    [photo, total, goProject],
  );
  useEffect(() => setPhoto(0), [index]);

  // preload the next photo
  useEffect(() => {
    const next = project.images[photo + 1] ?? projects[(index + 1) % projects.length].images[0];
    const img = new Image();
    img.src = next.src;
  }, [photo, index, project, projects]);

  // keyboard
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') requestClose();
      else if (e.key === 'ArrowRight') step(1);
      else if (e.key === 'ArrowLeft') step(-1);
      else if (e.key === ' ') {
        e.preventDefault();
        setPaused((p) => !p);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [step, requestClose]);

  // ---- gestures on the photo: tap sides, hold to pause, swipe ----
  const gesture = useRef<{ x: number; y: number; t: number } | null>(null);
  const [dragY, setDragY] = useState(0);
  const onPointerDown = (e: React.PointerEvent) => {
    gesture.current = { x: e.clientX, y: e.clientY, t: Date.now() };
    setHeld(true);
  };
  const onPointerMove = (e: React.PointerEvent) => {
    if (!gesture.current) return;
    const dy = e.clientY - gesture.current.y;
    setDragY(dy > 0 ? dy : 0);
  };
  const onPointerUp = (e: React.PointerEvent) => {
    const g = gesture.current;
    gesture.current = null;
    setHeld(false);
    setDragY(0);
    if (!g) return;
    const dx = e.clientX - g.x;
    const dy = e.clientY - g.y;
    if (dy > 110 && Math.abs(dy) > Math.abs(dx)) return requestClose();
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) return step(dx < 0 ? 1 : -1);
    if (Date.now() - g.t < 300 && Math.abs(dx) < 10 && Math.abs(dy) < 10) {
      const el = e.currentTarget as HTMLElement;
      step(e.clientX - el.getBoundingClientRect().left < el.clientWidth / 3 ? -1 : 1);
    }
  };

  // ---- auto-scrolling story text ----
  const textRef = useRef<HTMLDivElement>(null);
  const textHoldUntil = useRef(0);
  useEffect(() => {
    const el = textRef.current;
    if (el) el.scrollTop = 0;
    textHoldUntil.current = performance.now() + 1500;
  }, [index]);
  useEffect(() => {
    if (!running) return;
    let raf = 0;
    let last = performance.now();
    let pos = textRef.current?.scrollTop ?? 0;
    let resetTimer = 0;
    const tick = (now: number) => {
      const el = textRef.current;
      const dt = (now - last) / 1000;
      last = now;
      if (el && now > textHoldUntil.current) {
        const max = el.scrollHeight - el.clientHeight;
        if (max > 2) {
          if (Math.abs(el.scrollTop - pos) > 2) pos = el.scrollTop; // user scrolled
          pos += TEXT_SPEED * dt;
          if (pos >= max) {
            el.scrollTop = max;
            textHoldUntil.current = now + 3200;
            resetTimer = window.setTimeout(() => {
              el.scrollTo({ top: 0, behavior: 'smooth' });
            }, 2500);
            pos = 0;
          } else el.scrollTop = pos;
        }
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(resetTimer);
    };
  }, [running, index]);
  const pauseText = () => {
    textHoldUntil.current = performance.now() + 4000;
  };

  const img = project.images[photo];
  const playState = running ? 'running' : 'paused';

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label={`${project.name} — project photos`}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      className="fixed inset-0 z-[60] bg-black text-foreground select-none overflow-hidden"
      style={dragY ? { transform: `translateY(${dragY * 0.6}px)`, opacity: 1 - dragY / 600 } : undefined}
    >
      {/* Photo stage */}
      <div
        className="absolute inset-0 touch-none cursor-pointer"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={() => {
          gesture.current = null;
          setHeld(false);
          setDragY(0);
        }}
      >
        <AnimatePresence initial={false}>
          <motion.div
            key={img.src}
            className="absolute inset-0"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.7 }}
          >
            {/* blurred fill so the whole photo shows without black bars */}
            <img src={img.src} alt="" aria-hidden className="absolute inset-0 w-full h-full object-cover blur-2xl scale-110 opacity-50" />
            <img
              src={img.src}
              alt={img.caption}
              draggable={false}
              className={`absolute inset-0 w-full h-full viewer-photo ${photo % 2 ? "viewer-pan-rev" : ""}`}
              style={{ animationDuration: `${PHOTO_MS + 1500}ms`, animationPlayState: playState }}
            />
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Top bar: progress + controls */}
      <div className="absolute top-0 inset-x-0 z-10 px-3 pt-[max(0.75rem,env(safe-area-inset-top))] pb-8 bg-gradient-to-b from-black/80 to-transparent pointer-events-none">
        <div className="flex gap-1">
          {project.images.map((_, i) => (
            <div key={i} className="h-[3px] flex-1 rounded-full bg-white/25 overflow-hidden">
              {i < photo && <div className="h-full w-full bg-primary" />}
              {i === photo && (
                <div
                  key={`${project.slug}-${photo}`}
                  className="h-full bg-primary viewer-fill"
                  style={{ animationDuration: `${PHOTO_MS}ms`, animationPlayState: playState }}
                  onAnimationEnd={() => step(1)}
                />
              )}
            </div>
          ))}
        </div>
        <div className="mt-3 flex items-center gap-2 pointer-events-auto">
          <p className="min-w-0 flex-1 text-[10px] uppercase tracking-[0.2em] text-primary font-body truncate">
            Project {index + 1} / {projects.length} · Photo {photo + 1} / {total}
          </p>
          <button
            onClick={() => setPaused((p) => !p)}
            aria-label={paused ? 'Play slideshow' : 'Pause slideshow'}
            className="w-10 h-10 rounded-full bg-black/50 border border-white/15 backdrop-blur flex items-center justify-center text-white"
          >
            {paused ? <Play size={16} /> : <Pause size={16} />}
          </button>
          <button
            onClick={requestClose}
            aria-label="Exit and return to all projects"
            className="h-10 pl-3 pr-3.5 rounded-full bg-primary text-primary-foreground flex items-center gap-1.5 text-xs font-body font-semibold"
          >
            <X size={16} /> Exit
          </button>
        </div>
      </div>

      {/* Desktop arrows */}
      <button
        onClick={() => step(-1)}
        aria-label="Previous photo"
        className="hidden md:flex absolute left-5 top-1/2 -translate-y-1/2 z-10 w-12 h-12 rounded-full bg-black/50 border border-white/15 items-center justify-center text-white hover:border-primary"
      >
        <ChevronLeft size={20} />
      </button>
      <button
        onClick={() => step(1)}
        aria-label="Next photo"
        className="hidden md:flex absolute right-5 top-1/2 -translate-y-1/2 z-10 w-12 h-12 rounded-full bg-black/50 border border-white/15 items-center justify-center text-white hover:border-primary"
      >
        <ChevronRight size={20} />
      </button>

      {/* Story panel with self-scrolling text */}
      <div className="absolute bottom-0 inset-x-0 z-10 bg-gradient-to-t from-black via-black/85 to-transparent pt-16 px-5 pb-[max(1rem,env(safe-area-inset-bottom))] md:px-10 pointer-events-none">
        <div className="max-w-2xl pointer-events-auto">
          <AnimatePresence mode="wait">
            <motion.p
              key={img.src}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.35 }}
              className="text-xs text-white/70 font-body italic mb-2"
            >
              {img.caption}
            </motion.p>
          </AnimatePresence>
          <AnimatePresence mode="wait">
            <motion.div
              key={project.slug}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.5 }}
            >
              <div className="flex items-center gap-2 mb-1">
                <span className="text-[10px] uppercase tracking-wider bg-primary/15 text-primary px-2 py-0.5 rounded-full font-body">{project.category}</span>
                <span className="text-xs text-white/60 font-body flex items-center gap-1">
                  <MapPin size={11} /> {project.location}
                </span>
              </div>
              <h2 className="text-2xl md:text-4xl font-display font-semibold text-white leading-tight">{project.name}</h2>
              <div
                ref={textRef}
                onTouchStart={pauseText}
                onWheel={pauseText}
                className="mt-2 max-h-[22vh] md:max-h-[18vh] overflow-y-auto viewer-text pr-1"
              >
                <p className="text-sm text-white/85 font-body leading-relaxed">{project.desc}</p>
                <ul className="mt-3 space-y-1.5 pb-6">
                  {project.highlights.map((h) => (
                    <li key={h} className="flex gap-2 text-[13px] text-white/70 font-body">
                      <Check size={13} className="text-primary shrink-0 mt-1" /> {h}
                    </li>
                  ))}
                </ul>
              </div>
            </motion.div>
          </AnimatePresence>
          <div className="mt-3 flex items-center gap-4">
            <Link
              to="/contact"
              onClick={() => (closedRef.current = true)}
              className="inline-flex items-center gap-1.5 rounded-full border border-primary/60 px-4 py-2 text-xs font-body text-primary hover:bg-primary hover:text-primary-foreground transition-colors"
            >
              Talk about your space <ArrowRight size={13} />
            </Link>
            <button onClick={() => goProject(1)} className="text-xs font-body text-white/60 hover:text-white">
              Next project →
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
