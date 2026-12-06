// lib/products.ts
import type { SareeProduct } from "@/types/product";

export type ListingProduct = Pick<
  SareeProduct,
  | "_id"
  | "title"
  | "slug"
  | "brand"
  | "category"
  | "color"
  | "price"
  | "finalPrice"
  | "mrp"
  | "images"
  | "occasion"
  | "createdAt"
>;

const toListing = (p: SareeProduct): ListingProduct => ({
  _id: p._id,
  title: p.title,
  slug: p.slug,
  brand: p.brand,
  category: p.category,
  color: p.color,
  price: p.price,
  finalPrice: p.finalPrice,
  mrp: p.mrp,
  images: p.images.slice(0, 2), // card image + hover image
  occasion: p.occasion,
  createdAt: p.createdAt,
});

export async function getProducts(): Promise<ListingProduct[]> {
  const res = await fetch(`${process.env.API_URL}/products`, {
    next: { revalidate: 300 },
  });
  if (!res.ok) throw new Error(`Products API failed: ${res.status}`);
  const json = await res.json();
  const all: SareeProduct[] = Array.isArray(json?.data) ? json.data : [];
  return all.filter((p) => p.isActive).map(toListing);
}
