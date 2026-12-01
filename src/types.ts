export type Lang = "en" | "ru";
export type Category = "run" | "court" | "life" | "ltd";

export type Copy = { en: string; ru: string };

export interface Colorway {
  name: Copy;
  hex: string;
}

export interface SpecItem {
  key: "upper" | "sole" | "weight" | "drop" | "fit";
  value: Copy;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  line: string;
  category: Category;
  price: number;
  compareAt?: number;
  colors: Colorway[];
  sizes: number[];
  soldOut: number[];
  images: string[];
  tone: string;
  badge: "new" | "drop" | "restock" | null;
  rating: number;
  reviews: number;
  releasedAt: string;
  desc: Copy;
  story: Copy;
  specs: SpecItem[];
}

export interface CartLine {
  id: string;
  productId: string;
  size: number;
  color: string;
  qty: number;
}

export interface OrderDraft {
  email: string;
  firstName: string;
  lastName: string;
  phone: string;
  address: string;
  city: string;
  zip: string;
  country: string;
  shipping: "standard" | "express";
  note: string;
}

export interface Order extends OrderDraft {
  id: string;
  createdAt: string;
  lines: CartLine[];
  subtotal: number;
  shippingCost: number;
  discount: number;
  total: number;
  promo: string | null;
}
