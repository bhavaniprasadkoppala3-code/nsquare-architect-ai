import { Link } from 'react-router-dom';
import { Mail, Phone, MapPin, Clock } from 'lucide-react';
import { site } from '@/data/site';

const footerLinks = {
  Site: [
    { label: 'Home', path: '/' },
    { label: 'Projects', path: '/portfolio' },
    { label: 'Process', path: '/process' },
    { label: 'About', path: '/about' },
    { label: 'Contact', path: '/contact' },
  ],
};

export default function Footer() {
  return (
    <footer className="border-t border-border bg-card">
      <div className="container mx-auto px-4 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
          {/* Brand */}
          <div className="space-y-4 lg:col-span-2">
            <Link to="/" className="inline-block">
              <img src="/images/brand/mark.webp" alt="NSquare Architecture & Interiors logo" className="h-12 w-auto" />
            </Link>
            <p className="text-lg text-foreground/80 font-display">{site.name}</p>
            <p className="text-sm text-muted-foreground leading-relaxed max-w-sm">
              {site.tagline}
              <br />
              {site.region}
            </p>
            <div className="flex gap-4 pt-2">
              <a href={site.instagram} target="_blank" rel="noopener noreferrer" className="text-xs text-muted-foreground hover:text-primary transition-colors tracking-wider uppercase">
                Instagram
              </a>
              <a href={site.whatsapp} target="_blank" rel="noopener noreferrer" className="text-xs text-muted-foreground hover:text-primary transition-colors tracking-wider uppercase">
                WhatsApp
              </a>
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
                <span>{site.address.join(', ')}</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone size={14} className="text-primary shrink-0" />
                <a href={site.phoneHref} className="hover:text-foreground transition-colors">{site.phone}</a>
              </li>
              <li className="flex items-center gap-2">
                <Mail size={14} className="text-primary shrink-0" />
                <a href={`mailto:${site.email}`} className="hover:text-foreground transition-colors">{site.email}</a>
              </li>
              <li className="flex items-center gap-2">
                <Clock size={14} className="text-primary shrink-0" />
                <span>{site.hours}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="gold-divider mt-12 mb-8" />

        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-muted-foreground">
          <p>© {new Date().getFullYear()} {site.name}. All rights reserved.</p>
          <p>{site.regions.join(' · ')}</p>
        </div>
      </div>
    </footer>
  );
}
