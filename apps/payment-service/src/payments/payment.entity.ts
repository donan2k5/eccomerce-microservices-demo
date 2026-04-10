import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn } from 'typeorm';

export enum PaymentStatus {
  PENDING = 'PENDING',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED'
}

@Entity('payments')
export class PaymentEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({
    unique: true
  })
  orderId!: string;

  @Column({
    type: 'numeric'
  })
  amount!: number;

  @Column({
    type: 'varchar'
  })
  status!: PaymentStatus;

  @CreateDateColumn()
  createdAt!: Date;
}

export type PaymentRecord = PaymentEntity;
