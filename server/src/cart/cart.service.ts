import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Product } from '../products/product.entity';
import { ProductsService } from '../products/products.service';
import { AddToCartDto } from './dto/add-to-cart.dto';
import { UpdateCartItemDto } from './dto/update-cart-item.dto';
import { CartItem } from './cart-item.entity';

export interface CheckoutLine {
  item: CartItem;
  product: Product;
}

@Injectable()
export class CartService {
  constructor(
    @InjectRepository(CartItem) private readonly repo: Repository<CartItem>,
    private readonly productsService: ProductsService,
  ) {}

  async list(userId: number) {
    const items = await this.repo.find({
      where: { userId },
      relations: ['product'],
      order: { id: 'ASC' },
    });

    const data = items.map((item) => {
      const price = Number(item.product?.price ?? 0);
      return {
        id: item.id,
        productId: item.productId,
        quantity: item.quantity,
        name: item.product?.name ?? '已下架商品',
        price,
        imageUrl: item.product?.imageUrl ?? null,
        stock: item.product?.stock ?? 0,
        subtotal: Number((price * item.quantity).toFixed(2)),
      };
    });

    return {
      data,
      meta: {
        total: Number(data.reduce((sum, i) => sum + i.subtotal, 0).toFixed(2)),
        count: data.reduce((sum, i) => sum + i.quantity, 0),
      },
    };
  }

  async add(userId: number, dto: AddToCartDto) {
    const product = await this.productsService.findEntityById(dto.productId);

    let item = await this.repo.findOne({
      where: { userId, productId: dto.productId },
    });

    const nextQuantity = (item?.quantity ?? 0) + dto.quantity;
    if (nextQuantity > product.stock) {
      throw new BadRequestException('库存不足');
    }

    if (item) {
      item.quantity = nextQuantity;
    } else {
      item = this.repo.create({
        userId,
        productId: dto.productId,
        quantity: dto.quantity,
      });
    }
    await this.repo.save(item);
    return this.list(userId);
  }

  async update(userId: number, itemId: number, dto: UpdateCartItemDto) {
    const item = await this.repo.findOne({ where: { id: itemId, userId } });
    if (!item) throw new NotFoundException('购物车项不存在');

    const product = await this.productsService.findEntityById(item.productId);
    if (dto.quantity > product.stock) {
      throw new BadRequestException('库存不足');
    }

    item.quantity = dto.quantity;
    await this.repo.save(item);
    return this.list(userId);
  }

  async remove(userId: number, itemId: number) {
    const result = await this.repo.delete({ id: itemId, userId });
    if (!result.affected) throw new NotFoundException('购物车项不存在');
    return this.list(userId);
  }

  /** 下单前校验：购物车非空、商品有效、库存充足 */
  async getCheckoutLines(userId: number): Promise<CheckoutLine[]> {
    const items = await this.repo.find({
      where: { userId },
      relations: ['product'],
    });
    if (!items.length) throw new BadRequestException('购物车为空');

    return items.map((item) => {
      if (!item.product) {
        throw new BadRequestException('购物车含已下架商品，请先移除');
      }
      if (item.quantity > item.product.stock) {
        throw new BadRequestException(`「${item.product.name}」库存不足`);
      }
      return { item, product: item.product };
    });
  }
}
