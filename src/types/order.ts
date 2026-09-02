export type OrderStatus = "pending" | "paid" | "failed" | "cancelled";

export interface OrderItem {
  productId: string;
  name?: string;
  price: number;
  quantity: number;
}

export interface CustomerInfo {
  name: string;
  email: string;
  phone: string;
  address: string;
}

export interface FirestoreOrder {
  id?: string;
  userId?: string;
  cartId: string;
  items: OrderItem[];
  totalAmount: number;
  currency: string;
  status: OrderStatus;
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  customer: CustomerInfo;
  createdAt?: string | number;
  updatedAt?: string | number;
}
