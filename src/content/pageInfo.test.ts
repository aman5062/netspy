import { describe, expect, it } from 'vitest';
import { readPageHealth, readPageMeta } from './pageInfo';

const page = (html: string) => new DOMParser().parseFromString(html, 'text/html');

describe('readPageMeta', () => {
  it('reads the real tags and leaves missing ones undefined', () => {
    const meta = readPageMeta(page('<title>Shop</title><meta name="description" content="Buy things"><meta name="twitter:card" content="summary">'));
    expect(meta).toMatchObject({ title: 'Shop', description: 'Buy things', twitterCard: 'summary' });
    expect(meta.ogTitle).toBeUndefined();
  });
});

describe('readPageHealth', () => {
  it('counts elements, depth and accessibility issues', () => {
    const health = readPageHealth(page('<body><div><p><img src="a"><img src="b" alt=""></p></div><button>Save</button><button></button><button aria-label="Close"></button></body>'));
    expect(health).toEqual({ totalElements: 10, maxDepth: 4, imagesWithoutAlt: 1, unnamedButtons: 1 });
  });
});
