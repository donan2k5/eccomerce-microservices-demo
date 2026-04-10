export enum PaymentStatus {
  PENDING = 'PENDING',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED'
}

export interface PaymentRecord {
  id: string;
  orderId: string;
  amount: number;
  status: PaymentStatus;
}
