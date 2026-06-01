import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CartEntity, CartStatus } from '../entities/cart.entity';
import { CartItemEntity } from '../entities/cart-item.entity';

@Injectable()
export class CartService {
  constructor(
    @InjectRepository(CartEntity)
    private readonly cartRepository: Repository<CartEntity>,

    @InjectRepository(CartItemEntity)
    private readonly cartItemRepository: Repository<CartItemEntity>,
  ) {}

  // Get cart by userId
  async findByUserId(userId: string): Promise<CartEntity | null> {
    return this.cartRepository.findOne({
      where: { userId, status: CartStatus.OPEN },
      relations: ['items'],
    });
  }

  // Create new cart
  async createByUserId(userId: string): Promise<CartEntity> {
    const cart = this.cartRepository.create({
      userId,
      status: CartStatus.OPEN,
      items: [],
    });
    return this.cartRepository.save(cart);
  }

  // Get or create cart
  async findOrCreateByUserId(userId: string): Promise<CartEntity> {
    const cart = await this.findByUserId(userId);
    return cart ?? this.createByUserId(userId);
  }

  // Add item to cart
  async addItem(
    userId: string,
    productId: string,
    count: number,
  ): Promise<CartEntity> {
    const cart = await this.findOrCreateByUserId(userId);

    const existingItem = cart.items.find(
      (item) => item.productId === productId,
    );

    if (existingItem) {
      existingItem.count += count;
      await this.cartItemRepository.save(existingItem);
    } else {
      const newItem = this.cartItemRepository.create({
        cart,
        productId,
        count,
      });
      await this.cartItemRepository.save(newItem);
    }

    return this.findByUserId(userId);
  }

  // Remove item from cart
  async removeItem(userId: string, productId: string): Promise<CartEntity> {
    const cart = await this.findByUserId(userId);
    if (!cart) throw new NotFoundException('Cart not found');

    await this.cartItemRepository.delete({
      cart: { id: cart.id },
      productId,
    });

    return this.findByUserId(userId);
  }

  // Get cart total
  // Product prices come from product service
  async getCartTotal(
    userId: string,
    productPrices: Record<string, number>,
  ): Promise<number> {
    const cart = await this.findByUserId(userId);
    if (!cart) return 0;

    return cart.items.reduce((total, item) => {
      const price = productPrices[item.productId] ?? 0;
      return total + price * item.count;
    }, 0);
  }

  // Delete cart
  async removeByUserId(userId: string): Promise<void> {
    await this.cartRepository.delete({ userId });
  }

  // Checkout cart
  async checkout(userId: string): Promise<CartEntity> {
    const cart = await this.findByUserId(userId);
    if (!cart) throw new NotFoundException('Cart not found');

    cart.status = CartStatus.ORDERED;
    return this.cartRepository.save(cart);
  }
}
