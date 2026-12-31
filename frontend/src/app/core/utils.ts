import { Product } from './models';

/** Price after discount. The API uses the same rounding. */
export function finalPrice(product: Pick<Product, 'price' | 'discount'>): number {
  return product.price - Math.ceil((product.price * (product.discount ?? 0)) / 100);
}

/** "Milk & Bread" + id -> "Milk-Bread-<id>". The id is always the part after the last "-". */
export function toSlug(name: string, id: string): string {
  const text = name.replace(/[^\p{L}\p{M}\p{N}]+/gu, '-').replace(/^-+|-+$/g, '');
  return `${text}-${id}`;
}

export function idFromSlug(slug: string): string {
  return slug.split('-').pop() ?? '';
}
