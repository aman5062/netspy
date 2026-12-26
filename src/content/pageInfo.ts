// Reads page details from the DOM. Pure functions, so they can be tested without a browser.
import type { PageHealth, PageMeta } from '../types';

export function readPageMeta(doc: Document): PageMeta {
  const attr = (selector: string, name = 'content') =>
    doc.querySelector(selector)?.getAttribute(name) || undefined;

  return {
    title: doc.title || undefined,
    description: attr('meta[name="description"]'),
    keywords: attr('meta[name="keywords"]'),
    canonical: attr('link[rel="canonical"]', 'href'),
    ogTitle: attr('meta[property="og:title"]'),
    ogDescription: attr('meta[property="og:description"]'),
    twitterCard: attr('meta[name="twitter:card"]'),
  };
}

export function readPageHealth(doc: Document): PageHealth {
  let maxDepth = 0;
  const stack: Array<[Element, number]> = doc.body ? [[doc.body, 1]] : [];
  while (stack.length > 0) {
    const [el, depth] = stack.pop()!;
    maxDepth = Math.max(maxDepth, depth);
    for (const child of Array.from(el.children)) stack.push([child, depth + 1]);
  }

  const unnamedButtons = Array.from(doc.querySelectorAll('button')).filter(
    (b) =>
      !b.textContent?.trim() &&
      !b.getAttribute('aria-label') &&
      !b.getAttribute('aria-labelledby') &&
      !b.getAttribute('title') &&
      !b.querySelector('img[alt]:not([alt=""]), svg title'),
  ).length;

  return {
    totalElements: doc.querySelectorAll('*').length,
    maxDepth,
    imagesWithoutAlt: doc.querySelectorAll('img:not([alt])').length,
    unnamedButtons,
  };
}
