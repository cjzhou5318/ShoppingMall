/** 商品封面渐变（本地生成，无外链图片），按 id 稳定取色 */
const GRADIENTS = [
  'linear-gradient(135deg,#ff9a8b 0%,#e5342a 100%)',
  'linear-gradient(135deg,#a18cd1 0%,#6a5acd 100%)',
  'linear-gradient(135deg,#7ee8ba 0%,#16a34a 100%)',
  'linear-gradient(135deg,#ffd88a 0%,#f08a24 100%)',
  'linear-gradient(135deg,#8ad6ff 0%,#2b7fff 100%)',
  'linear-gradient(135deg,#7f9cf5 0%,#5b3fd1 100%)',
  'linear-gradient(135deg,#ff9ab5 0%,#e8447f 100%)',
  'linear-gradient(135deg,#6fd6d6 0%,#12928f 100%)',
];

/** 分类 → uni-icons 图标名（uni-ui x 官方图标集） */
const CATEGORY_ICONS: Record<string, string> = {
  数码电子: 'camera',
  服饰鞋包: 'star',
  家居生活: 'home',
  食品生鲜: 'heart',
  运动户外: 'paperplane',
  图书音像: 'list',
  美妆个护: 'gift',
  母婴玩具: 'star-filled',
};

export function gradient(id: number): string {
  return GRADIENTS[Math.abs(id) % GRADIENTS.length];
}

/** 按分类返回官方图标名，未匹配时按 id 稳定回退 */
export function categoryIcon(category: string, id: number): string {
  if (CATEGORY_ICONS[category]) return CATEGORY_ICONS[category];
  const fallback = ['images', 'camera', 'star', 'home', 'heart', 'paperplane', 'list', 'gift'];
  return fallback[Math.abs(id) % fallback.length];
}

/** 订单状态中文映射 */
export const STATUS_LABEL: Record<string, string> = {
  pending: '待处理',
  confirmed: '已确认',
  shipped: '已发货',
  delivered: '已完成',
  cancelled: '已取消',
};

export function statusLabel(status: string): string {
  return STATUS_LABEL[status] ?? status;
}

export function money(value: number): string {
  return Number(value).toFixed(2);
}

export function formatDate(value: string): string {
  const d = new Date(value);
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
}
