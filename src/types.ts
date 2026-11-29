export type ProductCategory = 'Men' | 'Women' | 'Accessories';
export type ProductCollection = 'Monolith 26' | 'Atelier' | 'Kinetic';

export interface ProductColor {
  name: string;
  hex: string;
}

export interface ProductImageFrame {
  src: string;
  alt: string;
  objectPosition?: string;
  scale?: number;
  label?: string;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  category: ProductCategory;
  collection: ProductCollection;
  price: number;
  originalPrice?: number;
  isNew?: boolean;
  isBestSeller?: boolean;
  isFeatured?: boolean;
  popularity: number;
  releaseDate: string;
  description: string;
  editorialNote: string;
  material: string;
  origin: string;
  fit: string;
  care: string[];
  deliveryNote: string;
  sizes: string[];
  colors: ProductColor[];
  primaryImage: ProductImageFrame;
  hoverImage: ProductImageFrame;
  gallery: ProductImageFrame[];
}

export interface CartItem {
  productId: string;
  size: string;
  color: string;
  quantity: number;
}

export interface OrderItemSnapshot {
  productId: string;
  name: string;
  price: number;
  size: string;
  color: string;
  quantity: number;
  image: ProductImageFrame;
}

export interface ShippingAddress {
  fullName: string;
  email: string;
  phone: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
}

export interface OrderRecord {
  id: string;
  date: string;
  status: 'Confirmed' | 'In Atelier Preparation' | 'Delivered';
  deliveryMethod: 'Standard Courier' | 'Express Air' | 'Atelier Same-Day';
  items: OrderItemSnapshot[];
  subtotal: number;
  discount: number;
  shipping: number;
  tax: number;
  total: number;
  shippingAddress: ShippingAddress;
}

export interface UserProfile {
  name: string;
  email: string;
  phone: string;
  memberSince: string;
  savedAddress?: ShippingAddress;
}

export type PageRoute =
  | { page: 'home' }
  | { page: 'shop'; category?: ProductCategory | 'All'; collection?: ProductCollection | 'All'; sort?: SortOption }
  | { page: 'collections' }
  | { page: 'product'; productId: string }
  | { page: 'cart' }
  | { page: 'checkout' }
  | { page: 'wishlist' }
  | { page: 'account'; tab?: 'profile' | 'orders' }
  | { page: 'about' }
  | { page: 'contact' };

export type SortOption = 'newest' | 'popular' | 'price-asc' | 'price-desc';
