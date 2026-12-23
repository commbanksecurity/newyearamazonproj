export interface Product {
  id: string;
  slug: string;
  name: string;
  brand: string;
  category: string;
  category_slug: string;
  subcategory: string;
  price: number;
  original_price: number | null;
  discount_percent: number;
  rating: number;
  review_count: number;
  bought_past_month: string;
  is_deal: boolean;
  is_best_seller: boolean;
  is_prime: boolean;
  image_url: string;
  images: string[];
  description: string;
  features: string[];
  specs: Record<string, string>;
  stock: number;
}

export interface CategoryInfo {
  name: string;
  slug: string;
  tagline: string;
  image: string;
  subcategories: string[];
}

export interface CartItem {
  product: Pick<
    Product,
    | "id"
    | "name"
    | "brand"
    | "price"
    | "original_price"
    | "image_url"
    | "category"
    | "category_slug"
    | "is_prime"
    | "stock"
  > & {
    subcategory?: string;
  };
  quantity: number;
  selectedSize?: string;
}

export interface GuestShippingDetails {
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

export interface OrderItem {
  id?: string;
  order_id?: string;
  product_id: string;
  product_name: string;
  product_image: string;
  unit_price: number;
  quantity: number;
}

export interface Order {
  id: string;
  order_number: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  address_line1: string;
  address_line2: string | null;
  city: string;
  state: string;
  postal_code: string;
  country: string;
  subtotal: number;
  shipping_cost: number;
  tax: number;
  total: number;
  status: "PENDING" | "PAID" | "CANCELLED";
  stripe_session_id: string | null;
  created_at: string;
  items?: OrderItem[];
}

export interface ProductQueryParams {
  category?: string;
  subcategory?: string;
  search?: string;
  dealsOnly?: boolean;
  bestSellersOnly?: boolean;
  minPrice?: number;
  maxPrice?: number;
  minRating?: number;
  brand?: string;
  sort?: "featured" | "price_asc" | "price_desc" | "rating" | "reviews" | "discount";
  page?: number;
  limit?: number;
}

export interface PaginatedProducts {
  products: Product[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  brands: string[];
}
