import { Link } from 'react-router-dom';
import { Mail, Phone, MapPin } from 'lucide-react';

const footerLinks = {
  'Quick Links': [
    { label: 'Portfolio', path: '/portfolio' },
    { label: 'About Us', path: '/about' },
    { label: 'Consultation', path: '/consultation' },
    { label: 'Contact', path: '/contact' },
  ],
  'AI Tools': [
    { label: 'AI Room Redesign', path: '/ai-redesign' },
    { label: 'AI 3D Model', path: '/ai-3d-model' },
    { label: 'AI Style Generator', path: '/ai-style-generator' },
    { label: 'AR Experience', path: '/ai-ar-experience' },
    { label: 'VR Walkthrough', path: '/ai-vr-experience' },
    { label: 'Vendor Quotes', path: '/vendor-quotes' },
  ],
};

export default function Footer() {
  return (
    <footer className="border-t border-border bg-card">
      <div className="container mx-auto px-4 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
          {/* Brand */}
          <div className="space-y-4">
            <Link to="/" className="inline-block">
              <span className="text-3xl font-display font-bold text-primary">N²</span>
            </Link>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Where architecture meets artificial intelligence. Crafting luxury spaces with cutting-edge technology.
            </p>
            <div className="flex gap-4 pt-2">
              {['Twitter', 'Instagram', 'LinkedIn'].map((s) => (
                <a key={s} href="#" className="text-xs text-muted-foreground hover:text-primary transition-colors tracking-wider uppercase">
                  {s}
                </a>
              ))}
            </div>
          </div>

          {/* Link columns */}
          {Object.entries(footerLinks).map(([title, links]) => (
            <div key={title}>
              <h4 className="text-xs tracking-[0.2em] uppercase text-primary mb-6 font-body font-medium">{title}</h4>
              <ul className="space-y-3">
                {links.map((link) => (
                  <li key={link.path}>
                    <Link to={link.path} className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          {/* Contact */}
          <div>
            <h4 className="text-xs tracking-[0.2em] uppercase text-primary mb-6 font-body font-medium">Contact</h4>
            <ul className="space-y-3 text-sm text-muted-foreground">
              <li className="flex items-start gap-2">
                <MapPin size={14} className="mt-1 text-primary shrink-0" />
                <span>Banjara Hills, Hyderabad, Telangana 500034, India</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone size={14} className="text-primary shrink-0" />
                <span>+91 40 1234 5678</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail size={14} className="text-primary shrink-0" />
                <span>hello@nsquare.design</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="gold-divider mt-12 mb-8" />

        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-muted-foreground">
          <p>© {new Date().getFullYear()} Nsquare Architecture & Interiors. All rights reserved.</p>
          <div className="flex gap-6">
            <a href="#" className="hover:text-foreground transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-foreground transition-colors">Terms of Service</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
