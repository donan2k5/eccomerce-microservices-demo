import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('products')
export class ProductEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column()
  name!: string;

  @Column({
    type: 'text'
  })
  description!: string;

  @Column({
    type: 'numeric'
  })
  price!: number;

  @Column()
  imageUrl!: string;

  @CreateDateColumn()
  createdAt!: Date;
}
