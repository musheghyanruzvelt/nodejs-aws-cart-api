import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  OneToMany,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { CartItemEntity } from './cart-item.entity';

export enum CartStatus {
  OPEN = 'OPEN',
  ORDERED = 'ORDERED',
}

@Entity('carts')
export class CartEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'user_id', type: 'uuid' })
  userId: string;

  @CreateDateColumn({ name: 'created_at', type: 'timestamp' }) // ✅
  created_at: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamp' }) // ✅
  updated_at: Date;

  @Column({ type: 'enum', enum: CartStatus, default: CartStatus.OPEN }) // ✅
  status: CartStatus;

  @OneToMany('CartItemEntity', 'cart', {
    cascade: true,
    eager: true,
  })
  items: CartItemEntity[];
}
