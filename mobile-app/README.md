# 云集优选 · uni-app 移动端

独立的移动端 App 项目，基于 **uni-app（Vue 3 + Vite）**，一套代码可编译到 **H5 / 微信小程序 / App（iOS & Android）**。复用根目录下 NestJS 后端（`server/`）的 REST API，不依赖原 Vue Web 前端（`client/`）。

## 启动方式

先确保后端已启动（`server` 目录 `npm run seed && npm run start:dev`，见根目录 README），然后：

```bash
cd mobile-app
npm install --registry=https://registry.npmmirror.com

# H5（浏览器，默认 5174 端口，已配置 /api 代理到 localhost:3000）
npm run dev:h5

# 微信小程序（用微信开发者工具打开 dist/build/mp-weixin）
npm run dev:mp-weixin

# App（需用 HBuilderX 或自定义基座打包，本仓库提供源码与 manifest）
npm run dev:app
```

> 演示账号见根目录 README.md；登录页已预填演示账号（只读，可修改）。

生产构建：`npm run build:h5` / `npm run build:mp-weixin` / `npm run build:app`，产物在 `dist/build/` 对应目录。

## 非 H5 端连接后端

H5 通过 vite 代理访问 `/api`。小程序与 App 没有浏览器代理，需设置绝对地址：

1. 复制 `.env.example` 为 `.env`，填写 `VITE_API_BASE=http://<服务器IP>:3000/api`。
2. 微信开发者工具需在「详情 → 本地设置」勾选「不校验合法域名」；App 端需在 manifest 配置网络权限。
3. 手机真机与后端需在同一局域网（或用公网地址）。

## 功能

底部 TabBar：首页 / 分类 / 购物车 / 我的。页面包括：

- 首页：品牌头图、搜索、分类横滑、双列商品瀑布、下拉刷新、上拉加载、骨架/空/错误态
- 分类：左侧分类栏 + 右侧商品列表
- 商品详情：大图、价格、数量、加入购物车 / 立即购买
- 购物车：数量步进、删除确认、合计、底部结算栏
- 结算：选择收货地址、商品清单、金额明细、提交订单
- 下单成功、我的订单
- 个人中心、地址管理（新增/编辑/删除/设为默认）、登录、注册

## 设计

本地设计系统（`src/styles/global.scss`）：品牌红单一强调色、圆角卡片、柔和阴影、渐变封面（本地生成，无外链图片）、骨架屏与按钮按压反馈。tabBar 图标为脚本生成的本地 PNG（`node scripts/gen-icons.js` 可重新生成）。

## 目录

```
mobile-app/src/
  api/        uni.request 封装（token 注入 / 401 刷新重试 / 错误信封）+ 各业务 API
  stores/     Pinia：认证（本地持久化）、购物车
  components/ 商品卡片
  pages/      首页、分类、购物车、我的、详情、登录、注册、结算、订单、地址
  styles/     全局设计系统
  utils/      渐变/金额/状态/日期工具
  static/tab/ tabBar 图标
```
