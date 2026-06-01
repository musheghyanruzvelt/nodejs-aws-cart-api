import {
  Controller,
  Get,
  Put,
  Delete,
  Body,
  Req,
  Inject,
} from '@nestjs/common';
import { CartService } from './services/cart.service';
import * as crypto from 'crypto';

@Controller('profile/cart')
export class CartController {
  constructor(@Inject(CartService) private readonly cartService: CartService) {}

  @Get()
  async findUserCart(@Req() req) {
    const userId = this.getUserId(req);
    const cart = await this.cartService.findOrCreateByUserId(userId);
    return this.toFrontendItems(cart);
  }

  @Put()
  async upsertCart(@Req() req, @Body() body) {
    const userId = this.getUserId(req);
    const productId = body?.product?.id ?? body?.product_id ?? body?.productId;
    const count = body?.count ?? 0;

    if (count <= 0) {
      const cart = await this.cartService.removeItem(userId, productId);
      return this.toFrontendItems(cart);
    }
    const cart = await this.cartService.addItem(userId, productId, count);
    return this.toFrontendItems(cart);
  }

  @Delete()
  async clearCart(@Req() req) {
    const userId = this.getUserId(req);
    await this.cartService.removeByUserId(userId);
    return [];
  }

  private toFrontendItems(cart) {
    if (!cart?.items?.length) return [];
    return cart.items.map((item) => ({
      product: { id: item.productId },
      count: item.count,
    }));
  }

  private getUserId(req): string {
    const authHeader = req.headers?.authorization;
    if (authHeader?.startsWith('Basic ')) {
      try {
        const decoded = Buffer.from(
          authHeader.replace('Basic ', ''),
          'base64',
        ).toString('utf-8');
        const username = decoded.split(':')[0];
        return this.usernameToUuid(username);
      } catch {
        // fall through
      }
    }
    return '00000000-0000-0000-0000-000000000001';
  }

  private usernameToUuid(username: string): string {
    const hash = crypto.createHash('md5').update(username).digest('hex');
    return [
      hash.slice(0, 8),
      hash.slice(8, 12),
      hash.slice(12, 16),
      hash.slice(16, 20),
      hash.slice(20, 32),
    ].join('-');
  }
}
