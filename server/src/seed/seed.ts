import 'reflect-metadata';
import { existsSync, readFileSync } from 'fs';
import * as bcrypt from 'bcryptjs';
import { DataSource } from 'typeorm';
import { buildDataSourceOptions, DbSettings } from '../database/datasource.options';
import { Product } from '../products/product.entity';
import { User } from '../users/user.entity';

// seed 独立运行，需自行加载 .env（避免引入额外依赖）
if (existsSync('.env')) {
  for (const line of readFileSync('.env', 'utf8').split(/\r?\n/)) {
    const match = line.match(/^\s*([\w]+)\s*=\s*(.*?)\s*$/);
    if (match && !process.env[match[1]]) {
      process.env[match[1]] = match[2].replace(/^['"]|['"]$/g, '');
    }
  }
}

export const DEMO_PASSWORD = 'shop123456';

const SEED_PRODUCTS = [
  {
    name: '无线降噪蓝牙耳机',
    category: '数码电子',
    price: 399,
    stock: 50,
    description: '主动降噪，40 小时续航，蓝牙 5.3 稳定连接。',
  },
  {
    name: '便携机械键盘 87 键',
    category: '数码电子',
    price: 259,
    stock: 80,
    description: '紧凑布局，青轴段落手感，Type-C 可插拔。',
  },
  {
    name: '4K 高清显示器 27 英寸',
    category: '数码电子',
    price: 1299,
    stock: 20,
    description: 'IPS 面板，99% sRGB，支持升降旋转。',
  },
  {
    name: '智能运动手环',
    category: '数码电子',
    price: 249,
    stock: 70,
    description: '心率血氧监测，14 天续航，50 米防水。',
  },
  {
    name: '纯棉简约圆领 T 恤',
    category: '服饰鞋包',
    price: 89,
    stock: 200,
    description: '新疆长绒棉，柔软透气，基础百搭款。',
  },
  {
    name: '轻量运动跑步鞋',
    category: '服饰鞋包',
    price: 329,
    stock: 60,
    description: '回弹中底，透气网面，日常慢跑首选。',
  },
  {
    name: '极简帆布双肩包',
    category: '服饰鞋包',
    price: 159,
    stock: 120,
    description: '大容量分层收纳，加厚肩带，通勤适用。',
  },
  {
    name: '手冲咖啡入门套装',
    category: '家居生活',
    price: 199,
    stock: 45,
    description: '含滤杯、分享壶、手冲壶，新手友好。',
  },
  {
    name: '香薰加湿器 500ml',
    category: '家居生活',
    price: 129,
    stock: 90,
    description: '静音加湿，可滴精油，卧室安神好物。',
  },
  {
    name: '人体工学办公椅',
    category: '家居生活',
    price: 899,
    stock: 15,
    description: '腰托可调，透气网背，久坐不累。',
  },
  {
    name: '全麦欧包 500g',
    category: '食品生鲜',
    price: 39,
    stock: 100,
    description: '低糖低油，粗粮饱腹，当日现烤。',
  },
  {
    name: '冷萃咖啡液 6 瓶装',
    category: '食品生鲜',
    price: 69,
    stock: 150,
    description: '0 糖冷萃，随行瓶装，冰水即饮。',
  },
];

async function seed(): Promise<void> {
  const db: DbSettings = {
    type: process.env.DB_TYPE ?? 'sqljs',
    host: process.env.DB_HOST ?? 'localhost',
    port: Number(process.env.DB_PORT ?? 3306),
    username: process.env.DB_USER ?? 'root',
    password: process.env.DB_PASSWORD ?? '',
    name: process.env.DB_NAME ?? 'shop_db',
    poolSize: Number(process.env.DB_POOL_SIZE ?? 10),
    sqljsLocation: process.env.DB_SQLJS_LOCATION ?? './data/shop.db',
  };

  const dataSource = new DataSource(buildDataSourceOptions(db));
  await dataSource.initialize();
  await dataSource.synchronize();

  const userRepo = dataSource.getRepository(User);
  const productRepo = dataSource.getRepository(Product);

  const accounts = [
    { email: 'admin@shop.local', name: '管理员', role: 'admin' as const },
    { email: 'buyer@shop.local', name: '演示买家', role: 'user' as const },
  ];

  for (const account of accounts) {
    const exists = await userRepo.findOne({ where: { email: account.email } });
    if (exists) continue;
    await userRepo.save(
      userRepo.create({
        ...account,
        passwordHash: await bcrypt.hash(DEMO_PASSWORD, 10),
        tokenVersion: 0,
      }),
    );
  }

  if ((await productRepo.count()) === 0) {
    await productRepo.save(
      SEED_PRODUCTS.map((product) =>
        productRepo.create({ ...product, imageUrl: null, isActive: true }),
      ),
    );
  }

  console.log(
    `Seed 完成：${accounts.length} 个账号，${await productRepo.count()} 个商品。演示密码：${DEMO_PASSWORD}`,
  );
  await dataSource.destroy();
}

seed().catch((error) => {
  console.error('Seed 失败：', error);
  process.exit(1);
});
