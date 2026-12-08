import { useState } from 'react';
import { Phone, Mail, MapPin, MessageCircle, Clock, Instagram, User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import SectionHeader from '@/components/SectionHeader';
import { useToast } from '@/hooks/use-toast';
import PageSEO from '@/components/PageSEO';
import { site } from '@/data/site';

const inputCls = 'w-full bg-surface border border-border rounded-lg p-3 text-sm font-body text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary/50';

const projectTypes = ['Full home', 'Single room', 'Consultation only'];
const propertyTypes = ['Apartment', 'Independent house', 'Villa', 'Office'];
const timelines = ['Immediate', '1–3 months', 'Just exploring'];
const budgets = ['Not sure yet', 'Under ₹5 lakh', '₹5–10 lakh', '₹10–25 lakh', '₹25 lakh+'];

export default function ContactPage() {
  const { toast } = useToast();
  const [form, setForm] = useState({ name: '', contact: '', projectType: '', city: '', property: '', timeline: '', budget: '', details: '' });
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setForm({ ...form, [k]: e.target.value });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const body = [
      `Name: ${form.name}`,
      `Phone / email: ${form.contact}`,
      `Project type: ${form.projectType}`,
      `City: ${form.city}`,
      `Property: ${form.property}`,
      `Timeline: ${form.timeline}`,
      `Budget: ${form.budget}`,
      '',
      form.details,
    ].join('\n');
    window.location.href = `mailto:${site.email}?subject=${encodeURIComponent(`Project enquiry — ${form.name}`)}&body=${encodeURIComponent(body)}`;
    toast({ title: 'Your message is ready', description: 'Complete it in your email app, or message NSquare directly on WhatsApp.' });
  };

  return (
    <main className="pt-24 pb-16">
      <PageSEO title="Contact — NSquare Architecture & Interiors" description="Start with a clear conversation. Contact NSquare Architecture & Interiors, Hyderabad — serving Telangana, Andhra Pradesh and Karnataka." />
      <div className="container mx-auto px-4">
        <SectionHeader eyebrow="Get in Touch" title="Start with a clear conversation" subtitle="Tell us what you're planning. We'll help you understand the design, documentation and execution support your home needs." />

        <div className="grid lg:grid-cols-2 gap-12 max-w-5xl mx-auto">
          {/* Form */}
          <form onSubmit={handleSubmit} className="bg-card border border-border rounded-lg p-8 space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input placeholder="Name" required value={form.name} onChange={set('name')} className={inputCls} />
              <input placeholder="Phone or email" required value={form.contact} onChange={set('contact')} className={inputCls} />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <select required value={form.projectType} onChange={set('projectType')} className={inputCls}>
                <option value="">What are you planning?</option>
                {projectTypes.map(t => <option key={t}>{t}</option>)}
              </select>
              <select required value={form.city} onChange={set('city')} className={inputCls}>
                <option value="">City</option>
                <option>Hyderabad</option>
                <option>Other city</option>
              </select>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <select value={form.property} onChange={set('property')} className={inputCls}>
                <option value="">Property type</option>
                {propertyTypes.map(t => <option key={t}>{t}</option>)}
              </select>
              <select value={form.timeline} onChange={set('timeline')} className={inputCls}>
                <option value="">Timeline</option>
                {timelines.map(t => <option key={t}>{t}</option>)}
              </select>
            </div>
            <select value={form.budget} onChange={set('budget')} className={inputCls}>
              <option value="">Approximate budget (optional)</option>
              {budgets.map(t => <option key={t}>{t}</option>)}
            </select>
            <textarea placeholder="Tell us a little about your project..." rows={5} required value={form.details} onChange={set('details')} className={`${inputCls} resize-none`} />
            <Button variant="gold" size="lg" type="submit" className="w-full">Send Enquiry</Button>
          </form>

          {/* Info */}
          <div className="space-y-8">
            <div className="bg-card border border-border rounded-lg p-8 space-y-6">
              <h3 className="font-display text-xl font-semibold text-foreground">{site.name}</h3>
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <MapPin size={18} className="text-primary mt-0.5 shrink-0" />
                  <div>
                    <p className="text-sm text-foreground font-body">{site.address[0]}</p>
                    <p className="text-sm text-muted-foreground font-body">{site.address.slice(1).join(', ')}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <User size={18} className="text-primary mt-0.5 shrink-0" />
                  <div>
                    <p className="text-sm text-foreground font-body">{site.coordinator.name}</p>
                    <p className="text-sm text-muted-foreground font-body">{site.coordinator.role}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Phone size={18} className="text-primary shrink-0" />
                  <a href={site.phoneHref} className="text-sm text-foreground font-body">{site.phone}</a>
                </div>
                <div className="flex items-center gap-3">
                  <Mail size={18} className="text-primary shrink-0" />
                  <a href={`mailto:${site.email}`} className="text-sm text-foreground font-body">{site.email}</a>
                </div>
                <div className="flex items-center gap-3">
                  <Clock size={18} className="text-primary shrink-0" />
                  <p className="text-sm text-foreground font-body">{site.hours}</p>
                </div>
                <div className="flex items-center gap-3">
                  <Instagram size={18} className="text-primary shrink-0" />
                  <a href={site.instagram} target="_blank" rel="noopener noreferrer" className="text-sm text-foreground font-body">@nsquarearchitectureinteriors</a>
                </div>
              </div>
              <a href={site.whatsapp} target="_blank" rel="noopener noreferrer">
                <Button variant="goldOutline" className="w-full mt-2">
                  <MessageCircle size={16} /> Chat on WhatsApp
                </Button>
              </a>
            </div>

            {/* Map Placeholder */}
            <div className="aspect-video rounded-lg bg-surface border border-border flex items-center justify-center">
              <div className="text-center">
                <MapPin size={32} className="mx-auto text-primary/40 mb-2" />
                <p className="text-sm text-muted-foreground font-body">Workflo Hitex Bizness Square</p>
                <p className="text-xs text-muted-foreground font-body">4th Floor, Hyderabad, Telangana — 500081</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
