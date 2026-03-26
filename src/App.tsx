import { Suspense, lazy } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes, useLocation } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AnimatePresence, motion } from "framer-motion";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import WhatsAppButton from "@/components/WhatsAppButton";
import CookieConsent from "@/components/CookieConsent";
import ScrollToTop from "@/components/ScrollToTop";

const Index = lazy(() => import("./pages/Index"));
const AIRedesign = lazy(() => import("./pages/AIRedesign"));
const AI3DModel = lazy(() => import("./pages/AI3DModel"));
const AIStyleGenerator = lazy(() => import("./pages/AIStyleGenerator"));
const AIARExperience = lazy(() => import("./pages/AIARExperience"));
const AIVRExperience = lazy(() => import("./pages/AIVRExperience"));
const Consultation = lazy(() => import("./pages/Consultation"));
const VendorQuotes = lazy(() => import("./pages/VendorQuotes"));
const Portfolio = lazy(() => import("./pages/Portfolio"));
const About = lazy(() => import("./pages/About"));
const Contact = lazy(() => import("./pages/Contact"));
const NotFound = lazy(() => import("./pages/NotFound"));

const queryClient = new QueryClient();

function PageLoader() {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <div className="text-3xl font-display font-bold text-primary mb-2">N²</div>
        <div className="w-8 h-px bg-primary mx-auto animate-gold-pulse" />
      </div>
    </div>
  );
}

function AnimatedRoutes() {
  const location = useLocation();
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={location.pathname}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.3 }}
      >
        <Suspense fallback={<PageLoader />}>
          <Routes location={location}>
            <Route path="/" element={<Index />} />
            <Route path="/ai-redesign" element={<AIRedesign />} />
            <Route path="/ai-3d-model" element={<AI3DModel />} />
            <Route path="/ai-style-generator" element={<AIStyleGenerator />} />
            <Route path="/ai-ar-experience" element={<AIARExperience />} />
            <Route path="/ai-vr-experience" element={<AIVRExperience />} />
            <Route path="/consultation" element={<Consultation />} />
            <Route path="/vendor-quotes" element={<VendorQuotes />} />
            <Route path="/portfolio" element={<Portfolio />} />
            <Route path="/about" element={<About />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </motion.div>
    </AnimatePresence>
  );
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <ScrollToTop />
        <Navbar />
        <AnimatedRoutes />
        <Footer />
        <WhatsAppButton />
        <CookieConsent />
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
