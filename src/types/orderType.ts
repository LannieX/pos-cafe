export interface OrderType {
  id: number;
  queueNumber: string;
  totalPrice: number;
  isPay: boolean;
  paymentMethod: string | null;
  promptPayTarget: string | null;
  paidAt: string | null;
  status: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  items: OrderItemType[];
}

export interface OrderItemType {
  id: number;
  orderId: number;
  productId: number;
  productName: string | null;
  quantity: number;
  price: number;
  sweetness: string | null;
  option: string | null;
  note: string | null;
  product: { name: string };
}
