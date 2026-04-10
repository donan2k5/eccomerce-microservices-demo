export enum OrderStatus {
  PENDING = 'PENDING',
  INVENTORY_RESERVING = 'INVENTORY_RESERVING',
  PAYMENT_PROCESSING = 'PAYMENT_PROCESSING',
  CONFIRMED = 'CONFIRMED',
  CANCELLED = 'CANCELLED'
}

export interface CartItem {
  productId: string;
  quantity: number;
  price: number;
  name: string;
}

export interface OrderRecord {
  id: string;
  userId: string;
  items: CartItem[];
  total: number;
  status: OrderStatus;
}
