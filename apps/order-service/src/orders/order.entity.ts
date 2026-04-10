import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn } from 'typeorm';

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

@Entity('orders')
export class OrderEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column()
  userId!: string;

  @Column({
    type: 'jsonb'
  })
  items!: CartItem[];

  @Column({
    type: 'numeric'
  })
  total!: number;

  @Column({
    type: 'varchar'
  })
  status!: OrderStatus;

  @CreateDateColumn()
  createdAt!: Date;
}

export type OrderRecord = OrderEntity;
