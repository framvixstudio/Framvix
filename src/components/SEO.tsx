import { useEffect } from 'react';
import { siteConfig } from '@/data/siteConfig';

interface SEOProps {
  title: string;
  description: string;
  path?: string;
  image?: string;
  type?: 'website' | 'article';
  jsonLd?: Record<string, unknown>;
  noIndex?: boolean;
}

function upsertMeta(selector: string, attrName: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(selector);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

export function SEO({
  title,
  description,
  path = '/',
  image = siteConfig.assets.markDark,
  type = 'website',
  jsonLd,
  noIndex = false,
}: SEOProps) {
  useEffect(() => {
    const cleanPath = path.startsWith('/') ? path : `/${path}`;
    const canonicalUrl = `${siteConfig.domain}${cleanPath === '/' ? '/' : cleanPath}`;
    const resolvedImage = image.startsWith('http') ? image : `${siteConfig.domain}${image}`;

    document.title = title;

    upsertMeta('meta[name="description"]', 'name', 'description', description);
    upsertMeta('meta[name="robots"]', 'name', 'robots', noIndex ? 'noindex, nofollow' : 'index, follow');
    upsertMeta('meta[property="og:title"]', 'property', 'og:title', title);
    upsertMeta('meta[property="og:description"]', 'property', 'og:description', description);
    upsertMeta('meta[property="og:url"]', 'property', 'og:url', canonicalUrl);
    upsertMeta('meta[property="og:type"]', 'property', 'og:type', type);
    upsertMeta('meta[property="og:image"]', 'property', 'og:image', resolvedImage);
    upsertMeta('meta[name="twitter:title"]', 'name', 'twitter:title', title);
    upsertMeta('meta[name="twitter:description"]', 'name', 'twitter:description', description);
    upsertMeta('meta[name="twitter:image"]', 'name', 'twitter:image', resolvedImage);

    let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', canonicalUrl);

    const scriptId = 'framvix-jsonld';
    const existingScript = document.getElementById(scriptId);
    const defaultSchema = {
      '@context': 'https://schema.org',
      '@type': 'ProfessionalService',
      name: 'FRAMVIX Studio',
      description: siteConfig.serviceLine,
      url: siteConfig.domain,
      areaServed: 'India',
      address: {
        '@type': 'PostalAddress',
        addressLocality: 'Patna',
        addressRegion: 'Bihar',
        addressCountry: 'IN',
      },
      hasMap: siteConfig.googleBusinessUrl,
      sameAs: [siteConfig.instagramUrl, siteConfig.googleBusinessUrl],
    };

    const payload = jsonLd ?? defaultSchema;
    if (existingScript) {
      existingScript.textContent = JSON.stringify(payload);
    } else {
      const script = document.createElement('script');
      script.id = scriptId;
      script.type = 'application/ld+json';
      script.textContent = JSON.stringify(payload);
      document.head.appendChild(script);
    }
  }, [title, description, path, image, type, jsonLd, noIndex]);

  return null;
}
