// Post-build step: write one static HTML file per route so every URL returns
// HTTP 200 on GitHub Pages with its own title, description, canonical URL,
// crawlable heading/intro text and breadcrumb schema. React replaces the
// static #root content as soon as the app boots.
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dist = path.join(root, "dist");
const seo = JSON.parse(readFileSync(path.join(root, "src/data/seo.json"), "utf8"));
const template = readFileSync(path.join(dist, "index.html"), "utf8");

const esc = (s) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function setTag(html, pattern, replacement) {
  if (!pattern.test(html)) throw new Error(`prerender-seo: pattern not found: ${pattern}`);
  return html.replace(pattern, replacement);
}

function withHead(html, { title, description, url, robots }) {
  const t = esc(title);
  const d = esc(description);
  html = setTag(html, /<title>[\s\S]*?<\/title>/, `<title>${t}</title>`);
  html = setTag(html, /<meta name="description" content="[^"]*"\s*\/?>/, `<meta name="description" content="${d}" />`);
  html = setTag(html, /<meta name="robots" content="[^"]*"\s*\/?>/, `<meta name="robots" content="${robots}" />`);
  html = setTag(html, /<meta property="og:title" content="[^"]*"\s*\/?>/, `<meta property="og:title" content="${t}" />`);
  html = setTag(html, /<meta name="twitter:title" content="[^"]*"\s*\/?>/, `<meta name="twitter:title" content="${t}" />`);
  html = setTag(html, /<meta property="og:description" content="[^"]*"\s*\/?>/, `<meta property="og:description" content="${d}" />`);
  html = setTag(html, /<meta name="twitter:description" content="[^"]*"\s*\/?>/, `<meta name="twitter:description" content="${d}" />`);
  if (url) {
    html = setTag(html, /<link rel="canonical" href="[^"]*"\s*\/?>/, `<link rel="canonical" href="${url}" />`);
    html = setTag(html, /<meta property="og:url" content="[^"]*"\s*\/?>/, `<meta property="og:url" content="${url}" />`);
  }
  return html;
}

const routes = Object.entries(seo.routes);
const nav = routes
  .map(([p, r]) => `<a href="${p}" style="color:#C9A84C;margin:0 .75rem;text-decoration:none">${esc(r.breadcrumb)}</a>`)
  .join("");

for (const [route, r] of routes) {
  const url = `${seo.siteUrl}${route}`;
  let html = withHead(template, {
    title: r.title,
    description: r.description,
    url,
    robots: "index, follow, max-image-preview:large",
  });

  const crumbs = [{ name: "Home", url: `${seo.siteUrl}/` }];
  if (route !== "/") crumbs.push({ name: r.breadcrumb, url });
  const breadcrumb = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, item: c.url })),
  };
  html = html.replace(
    "</head>",
    `  <script type="application/ld+json">${JSON.stringify(breadcrumb)}</script>\n  </head>`,
  );

  const staticBody =
    `<main style="min-height:100vh;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:6rem 1.5rem;background:#0D0D0D;color:#F4EEE4;font-family:'DM Sans',sans-serif">` +
    `<h1 style="font-family:'Cormorant Garamond',serif;font-size:2.5rem;font-weight:600;margin:0 0 1rem">${esc(r.h1)}</h1>` +
    `<p style="max-width:40rem;line-height:1.7;opacity:.85;margin:0 0 2rem">${esc(r.intro)}</p>` +
    `<nav aria-label="Site">${nav}</nav></main>`;
  html = setTag(html, /<div id="root"><\/div>/, `<div id="root">${staticBody}</div>`);

  const file = route === "/" ? "index.html" : `${route.slice(1)}.html`;
  writeFileSync(path.join(dist, file), html);
  console.log(`prerender-seo: ${file} -> ${url}`);
}

// Unknown URLs: GitHub Pages serves 404.html with a real 404 status; keep the
// SPA shell (so the app's NotFound page renders) but tell crawlers not to index it.
writeFileSync(
  path.join(dist, "404.html"),
  withHead(template, {
    title: `Page not found — ${seo.siteName}`,
    description: seo.routes["/"].description,
    robots: "noindex, follow",
  }),
);
console.log("prerender-seo: 404.html (noindex)");
