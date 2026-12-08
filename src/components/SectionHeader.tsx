import { motion } from 'framer-motion';
import { useScrollReveal } from '@/hooks/useScrollReveal';

interface SectionHeaderProps {
  as?: "h1" | "h2";
  eyebrow: string;
  title: string;
  subtitle?: string;
  align?: 'left' | 'center';
}

export default function SectionHeader({ eyebrow, title, subtitle, align = 'center', as: Heading = 'h2' }: SectionHeaderProps) {
  const { ref, isVisible } = useScrollReveal();

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 30 }}
      animate={isVisible ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.6 }}
      className={`mb-12 md:mb-16 ${align === 'center' ? 'text-center' : 'text-left'}`}
    >
      <p className="section-eyebrow mb-3">{eyebrow}</p>
      <Heading className="text-3xl md:text-5xl lg:text-6xl font-display font-semibold text-foreground leading-tight">{title}</Heading>
      {subtitle && (
        <p className="mt-4 text-muted-foreground max-w-2xl mx-auto text-base md:text-lg font-body">
          {subtitle}
        </p>
      )}
      <div className="gold-divider max-w-24 mx-auto mt-6" style={align === 'left' ? { marginLeft: 0 } : {}} />
    </motion.div>
  );
}
