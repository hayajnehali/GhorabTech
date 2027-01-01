import { CartStatus, OrderExitStatus } from '@shared/Enum/cart-enum';
import { PayWay } from '@shared/Enum/pay-way';

/** ملخص الطلب لصفحة التأكيد، بدون أي بيانات شخصية لأنه يُفتح بدون تسجيل دخول */
export interface OrderSummary {
  id: string;
  orderNumber: string;
  createStamp: string;
  payWay: PayWay;
  paymentStatus: CartStatus;
  orderExitStatus: OrderExitStatus;
  items: OrderSummaryItem[];
  subtotal: number;
  deliveryCost: number;
  total: number;
  deliveryDate?: string;
  deliveryFromTime: any;
  deliveryToTime: any;
  cliqName?: string;
  cliqId?: string;
  whatsAppNumber?: string;
}

export interface OrderSummaryItem {
  name: string;
  options?: string;
  image?: string;
  quantity: number;
  total: number;
}
