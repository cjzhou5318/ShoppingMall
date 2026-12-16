/** 商品封面渐变（本地生成，无外链图片），按 id 稳定取色 */
const GRADIENTS = [
  'linear-gradient(135deg,#ff9a9e 0%,#f857a6 100%)',
  'linear-gradient(135deg,#a18cd1 0%,#fbc2eb 100%)',
  'linear-gradient(135deg,#43e97b 0%,#38f9d7 100%)',
  'linear-gradient(135deg,#f6d365 0%,#fda085 100%)',
  'linear-gradient(135deg,#4facfe 0%,#00f2fe 100%)',
  'linear-gradient(135deg,#667eea 0%,#764ba2 100%)',
  'linear-gradient(135deg,#fa709a 0%,#fee140 100%)',
  'linear-gradient(135deg,#30cfd0 0%,#330867 100%)',
];

const SYMBOLS = ['数', '服', '家', '食', '质', '选', '惠', '新', '优', '品', '购', '荐'];

export function gradient(id: number): string {
  return GRADIENTS[Math.abs(id) % GRADIENTS.length];
}

export function symbol(id: number): string {
  return SYMBOLS[Math.abs(id) % SYMBOLS.length];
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
