import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Order } from './order.entity';

@Entity('order_items')
export class OrderItem {
  @PrimaryGeneratedColumn()
  id: number;

  @Index()
  @Column({ name: 'order_id' })
  orderId: number;

  @Column({ name: 'product_id', type: 'int', nullable: true })
  productId: number | null;

  /** 下单时的商品快照，避免后续商品改名影响订单 */
  @Column({ name: 'product_name', length: 160 })
  productName: string;

  @Column({ name: 'unit_price', type: 'decimal', precision: 10, scale: 2 })
  unitPrice: number | string;

  @Column({ type: 'int' })
  quantity: number;

  @Column({ name: 'image_url', length: 500, nullable: true })
  imageUrl: string | null;

  @ManyToOne(() => Order, (order) => order.items, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'order_id' })
  order: Order;
}
