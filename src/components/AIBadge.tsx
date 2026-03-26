import { Sparkles } from 'lucide-react';

export default function AIBadge() {
  return (
    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-body font-medium tracking-wider uppercase bg-primary/10 text-primary border border-primary/20">
      <Sparkles size={12} />
      AI Powered
    </span>
  );
}
