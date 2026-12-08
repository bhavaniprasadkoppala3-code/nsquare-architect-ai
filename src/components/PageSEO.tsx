import { useEffect } from 'react';
import seo from '@/data/seo.json';

export type SeoRoute = keyof typeof seo.routes;

interface PageSEOProps {
  /** Route key in src/data/seo.json — the same data the build uses for static HTML. */
  route?: SeoRoute;
  title?: string;
  description?: string;
  noindex?: boolean;
}

function setMeta(selector: string, attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(selector);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

export default function PageSEO({ route, title, description, noindex = false }: PageSEOProps) {
  const entry = route ? seo.routes[route] : undefined;
  const finalTitle = title ?? entry?.title ?? seo.siteName;
  const finalDesc = description ?? entry?.description ?? '';
  const url = route ? `${seo.siteUrl}${route}` : undefined;

  useEffect(() => {
    document.title = finalTitle;
    if (finalDesc) {
      setMeta('meta[name="description"]', 'name', 'description', finalDesc);
      setMeta('meta[property="og:description"]', 'property', 'og:description', finalDesc);
      setMeta('meta[name="twitter:description"]', 'name', 'twitter:description', finalDesc);
    }
    setMeta('meta[property="og:title"]', 'property', 'og:title', finalTitle);
    setMeta('meta[name="twitter:title"]', 'name', 'twitter:title', finalTitle);
    setMeta('meta[name="robots"]', 'name', 'robots', noindex ? 'noindex, follow' : 'index, follow, max-image-preview:large');

    if (url) {
      setMeta('meta[property="og:url"]', 'property', 'og:url', url);
      let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
      if (!link) {
        link = document.createElement('link');
        link.rel = 'canonical';
        document.head.appendChild(link);
      }
      link.href = url;
    }
  }, [finalTitle, finalDesc, url, noindex]);

  return null;
}
