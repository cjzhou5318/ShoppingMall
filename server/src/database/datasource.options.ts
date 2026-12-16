import { DataSourceOptions } from 'typeorm';
import { CartItem } from '../cart/cart-item.entity';
import { OrderItem } from '../orders/order-item.entity';
import { Order } from '../orders/order.entity';
import { Product } from '../products/product.entity';
import { User } from '../users/user.entity';

export const ENTITIES = [User, Product, CartItem, Order, OrderItem];

export interface DbSettings {
  type: string;
  host: string;
  port: number;
  username: string;
  password: string;
  name: string;
  poolSize: number;
  sqljsLocation: string;
}

/** 应用与种子脚本共用，保证两边表结构/连接参数一致 */
export function buildDataSourceOptions(db: DbSettings): DataSourceOptions {
  if (db.type === 'sqljs') {
    return {
      type: 'sqljs',
      entities: ENTITIES,
      synchronize: true,
      autoSave: true,
      location: db.sqljsLocation,
      logging: false,
    } as DataSourceOptions;
  }

  return {
    type: 'mysql',
    host: db.host,
    port: db.port,
    username: db.username,
    password: db.password,
    database: db.name,
    poolSize: db.poolSize,
    entities: ENTITIES,
    // MVP 开发期自动同步；正式上线改用 migration
    synchronize: true,
    logging: false,
    retryAttempts: 10,
    retryDelay: 3000,
    timezone: '+08:00',
  } as DataSourceOptions;
}
