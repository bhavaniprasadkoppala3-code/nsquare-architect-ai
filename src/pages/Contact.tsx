import { Phone, Mail, MapPin, MessageCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import SectionHeader from '@/components/SectionHeader';
import { useToast } from '@/hooks/use-toast';
import PageSEO from '@/components/PageSEO';

export default function ContactPage() {
  const { toast } = useToast();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    toast({ title: 'Message Sent', description: 'We\'ll get back to you within 24 hours.' });
  };

  return (
    <main className="pt-24 pb-16">
      <PageSEO title="Contact Nsquare | Architecture & Interior Design Enquiries" description="Get in touch with Nsquare Architecture & Interiors in Hyderabad. Book a consultation, request a quote, or discuss your dream space with our expert team." />
      <div className="container mx-auto px-4">
        <SectionHeader eyebrow="Get in Touch" title="Contact Us" subtitle="Have a project in mind? We'd love to hear from you." />

        <div className="grid lg:grid-cols-2 gap-12 max-w-5xl mx-auto">
          {/* Form */}
          <form onSubmit={handleSubmit} className="bg-card border border-border rounded-lg p-8 space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input placeholder="Full Name" required className="w-full bg-surface border border-border rounded-lg p-3 text-sm font-body text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary/50" />
              <input type="email" placeholder="Email" required className="w-full bg-surface border border-border rounded-lg p-3 text-sm font-body text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary/50" />
            </div>
            <input type="tel" placeholder="Phone (+91)" className="w-full bg-surface border border-border rounded-lg p-3 text-sm font-body text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary/50" />
            <input placeholder="Subject" className="w-full bg-surface border border-border rounded-lg p-3 text-sm font-body text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary/50" />
            <textarea placeholder="Your message..." rows={5} required className="w-full bg-surface border border-border rounded-lg p-3 text-sm font-body text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary/50 resize-none" />
            <Button variant="gold" size="lg" type="submit" className="w-full">Send Message</Button>
          </form>

          {/* Info */}
          <div className="space-y-8">
            <div className="bg-card border border-border rounded-lg p-8 space-y-6">
              <h3 className="font-display text-xl font-semibold text-foreground">Nsquare Architecture & Interiors</h3>
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <MapPin size={18} className="text-primary mt-0.5 shrink-0" />
                  <div>
                    <p className="text-sm text-foreground font-body">Plot 42, Road No. 10, Banjara Hills</p>
                    <p className="text-sm text-muted-foreground font-body">Hyderabad, Telangana 500034, India</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Phone size={18} className="text-primary shrink-0" />
                  <p className="text-sm text-foreground font-body">+91 40 1234 5678</p>
                </div>
                <div className="flex items-center gap-3">
                  <Mail size={18} className="text-primary shrink-0" />
                  <p className="text-sm text-foreground font-body">hello@nsquare.design</p>
                </div>
              </div>
              <a
                href="https://wa.me/914012345678?text=Hi%20Nsquare%2C%20I%27m%20interested%20in%20your%20design%20services."
                target="_blank" rel="noopener noreferrer"
              >
                <Button variant="goldOutline" className="w-full mt-2">
                  <MessageCircle size={16} /> Chat on WhatsApp
                </Button>
              </a>
            </div>

            {/* Map Placeholder */}
            <div className="aspect-video rounded-lg bg-surface border border-border flex items-center justify-center">
              <div className="text-center">
                <MapPin size={32} className="mx-auto text-primary/40 mb-2" />
                <p className="text-sm text-muted-foreground font-body">Google Maps</p>
                <p className="text-xs text-muted-foreground font-body">Banjara Hills, Hyderabad</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
