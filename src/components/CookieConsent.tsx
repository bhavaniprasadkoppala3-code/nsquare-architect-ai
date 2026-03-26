import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { motion, AnimatePresence } from 'framer-motion';

export default function CookieConsent() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const consent = localStorage.getItem('nsquare-cookie-consent');
    if (!consent) {
      const timer = setTimeout(() => setShow(true), 2000);
      return () => clearTimeout(timer);
    }
  }, []);

  const accept = () => {
    localStorage.setItem('nsquare-cookie-consent', 'accepted');
    setShow(false);
  };

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 100, opacity: 0 }}
          className="fixed bottom-20 left-4 right-4 md:left-8 md:right-auto md:max-w-md z-50 bg-card border border-border rounded-lg p-5 shadow-2xl"
        >
          <p className="text-sm text-muted-foreground mb-4 font-body">
            We use cookies to enhance your browsing experience and analyze site traffic. By continuing, you agree to our use of cookies.
          </p>
          <div className="flex gap-3">
            <Button variant="gold" size="sm" onClick={accept}>Accept</Button>
            <Button variant="ghost" size="sm" onClick={accept} className="text-muted-foreground">Decline</Button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
