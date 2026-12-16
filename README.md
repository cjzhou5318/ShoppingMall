# 云集优选 · 全栈电商 MVP

Vue 3 + Element Plus 前端，NestJS + TypeORM 后端，MySQL / sqljs 双模式数据库，完整用户认证 + 商品 + 购物车 + 下单链路。

## 技术栈

| 层 | 技术 |
|---|---|
| 前端 | Vue 3、TypeScript、Vite、Element Plus、Pinia、Vue Router、Axios |
| 后端 | NestJS 10、TypeORM、Passport JWT、class-validator、bcryptjs、Swagger |
| 数据库 | MySQL 8（默认）／ sql.js 单文件模式（本机零依赖验证） |

## 快速启动（本机零依赖，推荐先跑通）

当前 `server/.env` 已配置为 `DB_TYPE=sqljs`，无需安装 MySQL 或 Docker。

```bash
# 1) 安装依赖（如官方源不通，使用国内镜像）
cd server && npm install --registry=https://registry.npmmirror.com
cd ../client && npm install --registry=https://registry.npmmirror.com

# 2) 灌入种子数据（在 server 目录执行）
cd ../server && npm run seed

# 3) 启动后端（server 目录）
npm run start:dev

# 4) 另开终端启动前端（client 目录）
cd ../client && npm run dev
```

- 前端：http://localhost:5173
- 后端：http://localhost:3000
- API 文档：http://localhost:3000/api/docs
- 健康检查：http://localhost:3000/health 、`/health/ready`

### 演示账号

| 账号 | 密码 | 角色 |
|---|---|---|
| buyer@shop.local | shop123456 | 普通用户 |
| admin@shop.local | shop123456 | 管理员 |

注册新账号也可直接使用。

## 切换到 MySQL

1. 启动数据库（需 Docker）：
   ```bash
   docker compose up -d
   ```
2. 修改 `server/.env`：
   ```env
   DB_TYPE=mysql
   DB_HOST=localhost
   DB_PORT=3306
   DB_USER=root
   DB_PASSWORD=root123456
   DB_NAME=shop_db
   ```
3. 重新执行 `npm run seed` 和 `npm run start:dev`。

> MySQL 8 首次启动需等待 healthcheck 通过；TypeORM 会自动建表（MVP 阶段 `synchronize: true`）。

## 主要 API

| 方法 | 路径 | 说明 | 鉴权 |
|---|---|---|---|
| POST | /api/auth/register | 注册（返回 accessToken，refresh 写入 httpOnly cookie） | 否 |
| POST | /api/auth/login | 登录 | 否 |
| POST | /api/auth/refresh | 刷新 access token（cookie 自动携带） | 否 |
| POST | /api/auth/logout | 登出（递增 tokenVersion 使 refresh 失效） | 是 |
| GET | /api/auth/me | 当前登录信息 | 是 |
| GET | /api/products | 商品列表（`q` / `category` / `page` / `limit`） | 否 |
| GET | /api/products/categories | 分类列表 | 否 |
| GET | /api/products/:id | 商品详情 | 否 |
| GET | /api/cart | 购物车 + 合计 | 是 |
| POST | /api/cart/items | 加入购物车 | 是 |
| PATCH | /api/cart/items/:id | 修改数量 | 是 |
| DELETE | /api/cart/items/:id | 删除购物车项 | 是 |
| POST | /api/orders/checkout | 结算下单（事务 + 原子扣库存） | 是 |
| GET | /api/orders | 我的订单 | 是 |
| GET | /api/orders/:id | 订单详情 | 是 |
| GET | /api/admin/products | 管理端商品列表（含已下架商品） | 管理员 |
| POST | /api/admin/products | 新增商品 | 管理员 |
| PATCH | /api/admin/products/:id | 编辑商品（含上下架） | 管理员 |
| DELETE | /api/admin/products/:id | 删除商品 | 管理员 |

> 管理员登录后在右上角用户菜单进入「商品管理」，可新增、编辑、上下架与删除商品；普通用户访问管理接口返回 403，未登录返回 401。

所有错误响应遵循 RFC 9457 结构并带 `request_id`；列表接口带 `meta.pagination`（默认 20 条，上限 100）。

## 目录结构

```
server/src/
  auth/       认证：JWT 策略、守卫、DTO、装饰器
  users/      用户实体与服务
  products/   商品模块
  cart/       购物车模块
  orders/     订单与结算模块
  common/     全局异常过滤器、request-id 日志拦截器
  config/     集中配置 + 启动时环境变量校验
  database/   双驱动数据源配置
  health/     存活 / 就绪探针
  seed/       种子数据
client/src/
  api/        类型化 Axios 客户端（401 自动刷新并重试）
  stores/     Pinia：认证状态、购物车状态
  router/     路由与鉴权守卫
  views/      登录、注册、商品、购物车、结算、订单页
```

## 已知限制 / 上线前必做

- 第一版不含真实支付，提交订单即视为完成。商品可通过后台管理界面维护，也可用 `npm run seed` 初始化。
- access token 有效期 15 分钟，服务端无法单独撤销（刷新令牌可通过登出失效）；生产建议引入 Redis 黑名单。
- 上线前务必替换 `JWT_SECRET`、关闭 `synchronize` 并改用 migration、启用 HTTPS（使 refresh cookie 的 `secure` 生效）。
- 演示数据图片为本地渐变占位，未接入对象存储。
