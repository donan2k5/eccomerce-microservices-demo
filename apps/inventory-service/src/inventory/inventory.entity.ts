import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('inventory')
export class InventoryEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({
    unique: true
  })
  productId!: string;

  @Column({
    type: 'int'
  })
  quantity!: number;
}
