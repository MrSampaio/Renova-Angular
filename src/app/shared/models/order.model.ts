import { Product } from './product.model';
import { PaymentMethod } from './payment-method';

export { PaymentMethod };

export type OrderStatus = 'RESERVED' | 'COMPLETED' | 'CANCELLED';
export interface CreateOrderRequest {
  productIds: string[];
  paymentMethod: PaymentMethod;
}
export interface Order {
  orderId: string;
  orderNumber: number;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  items: Product[];
  totalPrice: number;
  paymentMethod: PaymentMethod;
  status: OrderStatus;
  createdAt: string;
  expiresAt: string;
}