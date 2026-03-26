import { useAppStore } from '@/store/useAppStore';
import { motion, AnimatePresence } from 'framer-motion';

const steps = [
  'Analyzing room...',
  'Applying style...',
  'Rendering design...',
];

export default function AIProcessingOverlay() {
  const { aiSession } = useAppStore();

  return (
    <AnimatePresence>
      {aiSession.isProcessing && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-background/90 backdrop-blur-md flex items-center justify-center"
        >
          <div className="text-center space-y-8 max-w-sm">
            {/* Animated ring */}
            <div className="relative w-24 h-24 mx-auto">
              <div className="absolute inset-0 border-2 border-border rounded-full" />
              <div
                className="absolute inset-0 border-2 border-primary rounded-full animate-spin"
                style={{
                  clipPath: `polygon(50% 0%, 100% 0%, 100% 50%, 50% 50%)`,
                  animationDuration: '1.5s',
                }}
              />
              <div className="absolute inset-0 flex items-center justify-center text-xl font-display text-primary">
                {aiSession.progress}%
              </div>
            </div>

            {/* Step text */}
            <div>
              <p className="text-lg font-display text-foreground">{aiSession.step}</p>
              <div className="flex justify-center gap-2 mt-4">
                {steps.map((step, i) => (
                  <div
                    key={step}
                    className={`h-1 w-12 rounded-full transition-colors duration-500 ${
                      aiSession.progress >= ((i + 1) / steps.length) * 100 ? 'bg-primary' : 'bg-border'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
