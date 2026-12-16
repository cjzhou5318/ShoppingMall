# 云集优选 · uni-app x 蒸汽模式版

从经典 uni-app（`mobile-app/`）迁移而来的 **uni-app x 蒸汽模式（Vapor）** 项目。一套 Vue3 + TS 代码可编译到 Web、App（Android / iOS / 鸿蒙）与微信小程序；蒸汽模式基于原生渲染管线，官方基准测试渲染性能数倍于原生 UI 框架。

复用现有 NestJS 后端（`server/`），不改动后端任何代码。

> 本项目为源码交付。蒸汽模式的 App/Web 编译**必须在 HBuilderX 中完成**。已在 HBuilderX 5.39 下验证 Web 编译成功，但编译器日志显示 **VDOM 模式**——Web 蒸汽模式需要 **HBuilderX 5.41+**，升级后重新运行才会走 Vue Vapor 渲染。App 端（鸿蒙 5.0+ / iOS 5.11+ / Android 5.21+）在当前 5.39 下已满足蒸汽模式版本要求。

## 一、蒸汽模式是否已开启

`manifest.json` 顶层已配置 uni-app x 蒸汽模式核心开关：

```json
{
  "uni-app-x": {
    "flex-direction": "column",
    "vapor": true,
    "styleIsolationVersion": "2",
    "vapor-render-target": "bytecode",
    "vapor-default-script-lang": "ts"
  }
}
```

- `vapor: true` —— 启用蒸汽模式（去掉虚拟 DOM + 原生渲染引擎）
- `styleIsolationVersion: "2"` —— 蒸汽模式唯一支持的样式隔离策略
- `vapor-render-target: "bytecode"` —— 视图层编译为字节码（编译快，性能仅比机器码低约 3%，且支持 wgt 热更新）

## 二、编译环境要求（重要）

| 目标平台 | HBuilderX 最低版本 | 系统要求 |
|---|---|---|
| 鸿蒙 App | 5.0+ | API 20+ |
| iOS App | 5.11+ | iOS 15+ |
| Android App | 5.21+ | Android 6+ |
| Web（H5）蒸汽模式 | 5.41+ | Chrome 88+ / Safari 14+ |
| 微信小程序 | — | 小程序无蒸汽模式概念，按 uni-app x 小程序正常编译 |

**低版本 HBuilderX 打开本项目可能无法识别蒸汽模式**，请升级到 5.41+（一次覆盖全部平台）。

## 三、本地运行方式

1. 启动后端：`cd server && npm run seed && npm run start:dev`（默认 `http://localhost:3000`）
2. 用 **HBuilderX 5.41+** 打开 `mobile-app-x` 目录（HBuilderX 免 node 项目结构，源码在根目录，无需 `npm install`）
3. 运行到目标平台：
   - Web：菜单「运行 → 运行到浏览器」，代理由 `manifest.json` 的 `web.devServer.proxy` 提供（端口 5175）
   - ⚠️ 改完源码若页面空白：先「停止运行」再「运行」，Vite 模块图会缓存旧路径
   - Android / iOS：连接真机或模拟器，「运行 → 运行到手机或模拟器」
   - 微信小程序：「运行 → 运行到微信开发者工具」（需安装微信开发者工具）
4. 真机调试时，App 端需把 `api/config.ts` 中 `API_BASE` 改为电脑的局域网 IP（默认是示例 IP `192.168.11.105`），并确保手机与电脑同网段、后端监听 `0.0.0.0`。

演示账号：`buyer@shop.local` / `shop123456`；管理员 `admin@shop.local`（同密码）。

## 四、迁移清单（经典 uni-app → uni-app x 蒸汽模式）

| 项 | 处理 | 说明 |
|---|---|---|
| 文件后缀 | `.vue` → `.uvue` | 12 个页面 + App + 1 个组件，全线改为 uvue |
| 项目结构 | CLI（src/）→ HBuilderX（根目录） | 源码在根目录，产物在 `unpackage/`，免 node |
| manifest | 重建为 uni-app x 结构 | 新增 `uni-app-x` 节点 + vapor 开关；移除老 `app-plus` 节点 |
| API 地址 | `import.meta.env` → 条件编译 | 蒸汽模式无 Vite env，改 `services/config.ts` 用 `// #ifdef H5` / `// #ifndef H5` |
| 生命周期 | 保持 | 继续使用 `@dcloudio/uni-app` 的 onLoad/onShow 等 |
| 状态管理 | 保持 | Pinia 在 uni-app x 蒸汽模式可用 |
| CSS 单位 | **保留 rpx** | uni-app x 仍兼容 rpx；官方建议改 px 以适配 2027 宽屏强制要求，见下文「技术债」 |
| 伪元素/伪类 | 移除 | `::before`/`::after`/`:active`/`:last-child` 在 App 原生渲染不支持，已删除或降级 |
| filter/backdrop-filter | 移除 | 光晕改为低透明度纯色，视觉略有降级但可正常渲染 |
| grid | 改 flex | `.product-grid` 双列改为 `flex-wrap` + 子项 `width: calc(50% - 9rpx)` |
| text-shadow | 移除 | App 端不支持 |
| 样式隔离 | 策略 2.0 | 父组件不再穿透子组件根节点；首页双列改用包裹 view 设宽度 |
| 组合式 API | 已是 | 原项目全为 `<script setup>`，符合蒸汽模式要求 |

## 五、目录结构

```
mobile-app-x/
├── manifest.json          uni-app x 配置（含 vapor 开关）
├── index.html             Web 端编译入口模板（HBuilderX 运行到浏览器必需）
├── pages.json             12 个页面 + tabBar
├── App.uvue / main.ts     应用入口
├── uni.scss               全局 SCSS 变量
├── services/              config(条件编译) / request / 类型 / 接口封装
├── stores/                auth / cart（Pinia）
├── utils/visual.ts        渐变取色 / 状态映射 / 金额日期格式化
├── components/            product-card.uvue
├── pages/                 12 个 .uvue 页面
├── styles/global.scss     蒸汽模式设计系统 v2（CSS 变量 + uni-ui x 主题变量）
├── static/tab/            tabBar 图标（本地生成，无外链）
├── uni_modules/           官方组件库 uni-ui x（icons / easyinput / number-box / badge / forms）
└── scripts/adapt-css.js   一次性 CSS 迁移脚本（已完成，保留备查）
```

## 六、验证清单（需在有 HBuilderX 的环境执行）

- [ ] HBuilderX 升级到 **5.41+**，打开 `mobile-app-x` 目录
- [x] 根目录已补 `index.html`（Web 蒸汽模式必需，缺失会报「根目录缺少 index.html」并停止运行）
- [x] HBuilderX 5.39 下 Web 编译成功（`ready in 1706ms`）；注意日志显示 VDOM 模式
- [ ] 升级到 HBuilderX **5.41+**，重新运行 Web，确认日志/行为进入蒸汽模式
- [ ] 确认项目图标为圆形（含 `uni-app-x` 节点 = 被识别为 uni-app x 项目）
- [ ] 运行到 Web（浏览器）：首页商品列表、分类、详情、登录注册、购物车、结算、订单、地址管理逐个走通
- [ ] 运行到 Android / iOS 真机：确认无 CSS 告警阻塞、页面与 Web 端一致
- [ ] 真机把 `api/config.ts` 的 `API_BASE` 改为局域网 IP，验证登录与下单链路
- [ ] 编译控制台如有「不支持的 CSS」告警，按告警把对应样式改为更简单的写法（参考官方文档 CSS 子集）

## 七、已知技术债 / 待验证项

1. **Web 蒸汽模式待升级验证**：本机无 HBuilderX，用户侧 HBuilderX 5.39 已 Web 编译成功，但走的是 VDOM 模式。Web Vapor 需 5.41+，升级后需重新验证页面行为与 CSS 告警；App 端蒸汽模式版本要求已满足。
2. **rpx 宽屏适配**：Apple / Google 要求 2027 年 4 月起强制适配宽屏。本项目保留 rpx 以最小风险完成迁移；正式上架前建议按官方宽屏指南改为 px + flex 弹性布局。
3. **渐变封面降级**：`linear-gradient` 在 App 原生渲染可能不支持，商品封面在 App 端可能显示为纯色背景（Web 端正常）。如需 App 端还原渐变，可改用纯色 + 本地图片资源。
4. **按压反馈**：移除了 `:active` 伪类，按钮按压态目前无视觉反馈（功能正常）。可用 `@touchstart`/`@touchend` 切换 class 补回。
5. **后端地址硬编码**：`services/config.ts` 的 App 端地址是示例局域网 IP，真机调试前必须按实际网络修改。
6. **源码目录不可命名为 `api`**：HBuilderX 结构下源码在根目录，目录名会直接成为 Vite 的模块 URL。若源码目录叫 `api/`，模块请求 `/api/index.ts` 会被 `web.devServer.proxy` 的 `/api` 规则抢走转发给后端，返回 404 导致整页白屏（控制台只有一条 404，没有 JS 异常提示，极难定位）。本项目已改名为 `services/`。同理 `pages/`、`stores/` 等目录若与代理前缀重名也会有相同问题。

---

## 八、官方组件库 uni-ui x 与设计系统 v2

### 8.1 已集成的官方组件

组件来自 DCloud 官方 **uni-ui x**（<https://gitcode.com/dcloud/uni-ui-x>），源码直接放入 `uni_modules/`，easycom 自动扫描，页面里无需 import 注册：

| 组件 | 标签 | 本项目用在哪 |
|---|---|---|
| uni-icons | `<uni-icons>` | 图标（搜索、购物车、分类、订单、地址、删除、箭头、打勾等） |
| uni-easyinput | `<uni-easyinput>` | 首页搜索框、登录/注册输入框 |
| uni-number-box | `<uni-number-box>` | 详情页与购物车的数量步进器 |
| uni-badge-view | `<uni-badge-view>` | 首页购物车角标 |
| uni-forms | `<uni-forms>` / `<uni-forms-item>` | 预留的表单能力 |

> uni-ui x 是**中性风格**组件库：不写死颜色与文案，样式全部通过 class / CSS 变量控制，所以「装了组件库」不等于「自动变好看」——本项目的主题色、圆角、字号都在 `styles/global.scss` 里统一施加。

### 8.2 主题化方式

组件内部读 CSS 变量，因此在 `page` 作用域统一覆盖即可全局生效：

```scss
page {
  --brand: #e5342a;
  --brand-grad: linear-gradient(135deg, #ff7a45 0%, #e5342a 100%);
  /* uni-ui x 组件读取的变量 */
  --list-background-color: #ffffff;
  --input-border-color: #e4e6eb;
  --text-color: #1a1d21;
}
```

需要给单个组件换底色时，用**组件所在容器**上的局部变量覆盖（例如搜索框容器写 `--list-background-color: transparent;`），或通过组件的 `externalClass`（`btn-class` / `input-class` / `icon-class` / `badge-class`）定制内部元素。

### 8.3 蒸汽模式 CSS 子集的三个坑（本次踩过）

1. **`display: flex` 默认是竖向**：uni-app x 的 flex 默认 `flex-direction: column`，横向排列必须显式写 `flex-direction: row`（否则订单条目、结算行会全部竖着堆）。
2. **`inline-flex` 不支持**：scroll-view 里的横向胶囊要用 `display: flex; flex-direction: row` + 子项 `flex-shrink: 0`。
3. **价格必须单行**：`.price` 里 `¥` / 整数 / 小数是三个 text，不加 `white-space: nowrap` + flex row 会被挤成三行。

### 8.4 本次视觉改造清单

- 全局设计系统重写：品牌色 `#e5342a`、渐变按钮、圆角/阴影/字号统一，新增 `.chip` / `.icon-badge` 等原子类
- 价格组件化：`.price` 单行显示，`price-lg` 用于合计与详情主价格
- 首页：头图渐变重做（去掉压住搜索框的大光斑）、搜索改为 `uni-easyinput`、分类胶囊改横向 flex、商品封面用「图标 + 品类名」替代生僻汉字
- 详情页：大图封面 + 品类图标、服务保障行加图标、数量改用 `uni-number-box`
- 购物车：行内封面图标化、数量改 `uni-number-box`、删除按钮图标化、结算栏上移避开 tabBar
- 个人中心：入口改为彩色图标底座 + 箭头，新增订单数统计
- 登录/注册：输入框改用 `uni-easyinput`（自带清空与密码显隐）
- 订单 / 结算 / 地址：缩略图改为官方图标，修复订单条目竖排问题
- 导航栏：全局改为白底黑字，首页标题留空由品牌头图承担

> 验证方式：Web 端用无头 Chrome（CDP）逐页截图核对，脚本见仓库根 `scripts/cdp-check.mjs`；相对导入静态校验见 `scripts/check-imports.mjs`。
