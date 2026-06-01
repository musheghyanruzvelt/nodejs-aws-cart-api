import { Entity, Column, ManyToOne, JoinColumn, PrimaryColumn } from 'typeorm';
import { CartEntity } from './cart.entity';

@Entity('cart_items')
export class CartItemEntity {
  @PrimaryColumn({ name: 'cart_id', type: 'uuid' }) // ✅ type specified
  cart_id: string;

  @PrimaryColumn({ name: 'product_id', type: 'uuid' }) // ✅ type specified
  productId: string;

  @Column({ type: 'integer' }) // ✅ type specified
  count: number;

  @ManyToOne('CartEntity', 'items', { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'cart_id' })
  cart: CartEntity;
}
