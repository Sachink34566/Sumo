export interface ApiResponse<T = unknown> {
  message: string;
  error: boolean;
  success: boolean;
  data: T;
}

export interface PagedResponse<T> extends ApiResponse<T[]> {
  totalCount: number;
  totalPage: number;
  page: number;
  limit: number;
}

export interface User {
  _id: string;
  name: string;
  email: string;
  avatar: string;
  mobile: string;
  verify_email: boolean;
  last_login_date: string | null;
  status: string;
  role: 'ADMIN' | 'USER';
}

export interface Category {
  _id: string;
  name: string;
  image: string;
}

export interface SubCategory extends Category {
  category: Category[];
}

export interface Product {
  _id: string;
  name: string;
  image: string[];
  category: Category[];
  subCategory: Category[];
  unit: string;
  stock: number | null;
  price: number;
  discount: number | null;
  description: string;
  more_details: Record<string, string>;
}

export interface CartItem {
  _id: string;
  productId: Product;
  quantity: number;
}

export interface Address {
  _id: string;
  address_line: string;
  city: string;
  state: string;
  pincode: string;
  country: string;
  mobile: string;
  status: boolean;
}

export interface Order {
  _id: string;
  orderId: string;
  product_details: { name: string; image: string[] };
  quantity: number;
  payment_status: string;
  delivery_address: Address;
  totalAmt: number;
  createdAt: string;
}
