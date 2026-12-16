import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { CartItem } from '../cart/cart-item.entity';
import { CartService } from '../cart/cart.service';
import { Product } from '../products/product.entity';
import { CheckoutDto } from './dto/checkout.dto';
import { OrderItem } from './order-item.entity';
import { Order } from './order.entity';

@Injectable()
export class OrdersService {
  constructor(
    @InjectRepository(Order) private readonly orderRepo: Repository<Order>,
    @InjectRepository(OrderItem)
    private readonly orderItemRepo: Repository<OrderItem>,
    private readonly dataSource: DataSource,
    private readonly cartService: CartService,
  ) {}

  async checkout(userId: number, dto: CheckoutDto) {
    // 事务外先做只读校验，事务内再做原子扣减（防止超卖）
    const lines = await this.cartService.getCheckoutLines(userId);

    return this.dataSource.transaction(async (manager) => {
      const productRepo = manager.getRepository(Product);
      const orderRepo = manager.getRepository(Order);
      const orderItemRepo = manager.getRepository(OrderItem);
      const cartRepo = manager.getRepository(CartItem);

      let total = 0;
      const snapshots: Array<{
        product: Product;
        quantity: number;
        unitPrice: number;
      }> = [];

      for (const { item, product } of lines) {
        // 条件更新：stock >= 数量才扣减，天然防并发超卖
        const result = await productRepo
          .createQueryBuilder()
          .update(Product)
          .set({ stock: () => `stock - ${item.quantity}` })
          .where('id = :id AND stock >= :quantity', {
            id: product.id,
            quantity: item.quantity,
          })
          .execute();

        if (!result.affected) {
          throw new ConflictException(`「${product.name}」库存不足`);
        }

        const unitPrice = Number(product.price);
        total += unitPrice * item.quantity;
        snapshots.push({ product, quantity: item.quantity, unitPrice });
      }

      const order = await orderRepo.save(
        orderRepo.create({
          orderNo: this.generateOrderNo(),
          userId,
          status: 'pending',
          totalAmount: total.toFixed(2),
          receiverName: dto.receiverName ?? null,
          address: dto.address ?? null,
          phone: dto.phone ?? null,
        }),
      );

      const savedItems: OrderItem[] = [];
      for (const snap of snapshots) {
        savedItems.push(
          await orderItemRepo.save(
            orderItemRepo.create({
              orderId: order.id,
              productId: snap.product.id,
              productName: snap.product.name,
              unitPrice: snap.unitPrice.toFixed(2),
              quantity: snap.quantity,
              imageUrl: snap.product.imageUrl,
            }),
          ),
        );
      }

      await cartRepo.delete({ userId });

      return { data: this.toDto(order, savedItems) };
    });
  }

  async findAll(userId: number) {
    const orders = await this.orderRepo.find({
      where: { userId },
      relations: ['items'],
      order: { id: 'DESC' },
    });
    return { data: orders.map((order) => this.toDto(order, order.items)) };
  }

  async findOne(id: number, userId: number) {
    const order = await this.orderRepo.findOne({
      where: { id, userId },
      relations: ['items'],
    });
    if (!order) throw new NotFoundException('订单不存在');
    return { data: this.toDto(order, order.items) };
  }

  private generateOrderNo(): string {
    const now = new Date();
    const pad = (value: number) => String(value).padStart(2, '0');
    const stamp = [
      now.getFullYear(),
      pad(now.getMonth() + 1),
      pad(now.getDate()),
      pad(now.getHours()),
      pad(now.getMinutes()),
      pad(now.getSeconds()),
    ].join('');
    return `SO${stamp}${Math.floor(Math.random() * 9000 + 1000)}`;
  }

  private toDto(order: Order, items: OrderItem[] = []) {
    return {
      id: order.id,
      orderNo: order.orderNo,
      status: order.status,
      total: Number(order.totalAmount),
      receiverName: order.receiverName,
      address: order.address,
      phone: order.phone,
      createdAt: order.createdAt,
      items: items.map((item) => ({
        id: item.id,
        productId: item.productId,
        productName: item.productName,
        unitPrice: Number(item.unitPrice),
        quantity: item.quantity,
        imageUrl: item.imageUrl,
      })),
    };
  }
}
