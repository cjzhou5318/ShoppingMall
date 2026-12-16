/**
 * 蒸汽模式 CSS 适配脚本（一次性迁移工具）
 * 处理 uni-app x 蒸汽模式 App 端不支持的 CSS：
 *  - filter/backdrop-filter blur
 *  - 伪元素 ::before / ::after 与 :active/:last-child/:first-child 伪类
 *  - text-shadow
 *  - display:grid 双列 → flex wrap
 *  - -webkit-line-clamp
 * 仅作用于 <style> 段，保留 template/script 不动。
 */
const fs = require('fs')
const path = require('path')

const ROOT = path.join(__dirname, '..')

function files(dir, out = []) {
  for (const name of fs.readdirSync(dir)) {
    const p = path.join(dir, name)
    const st = fs.statSync(p)
    if (st.isDirectory()) files(p, out)
    else if (name.endsWith('.uvue')) out.push(p)
  }
  return out
}

function adaptStyle(css) {
  let s = css

  // 删除含 blur 的 filter 行（整行）
  s = s.replace(/^\s*(?:-webkit-)?filter:\s*blur\([^;]*\);\s*$/gm, '')
  s = s.replace(/^\s*backdrop-filter:\s*[^;]*;\s*$/gm, '')

  // 删除 text-shadow 行
  s = s.replace(/^\s*text-shadow:\s*[^;]*;\s*$/gm, '')

  // 删除伪元素规则块 .x::before / .x::after { ... }
  s = s.replace(/[^\s{}]+\s*::(?:before|after)\s*\{[^}]*\}/g, '')

  // 删除 :active / :last-child / :first-child 规则块（形如 .a:active { ... }）
  s = s.replace(/[^\s{}]+:(?:active|last-child|first-child)\s*\{[^}]*\}/g, '')

  // clamp-2 简化：去掉 -webkit-line-clamp 相关声明
  s = s.replace(/^\s*(?:-webkit-line-clamp|-webkit-box-orient|display:\s*-webkit-box)[^;]*;\s*$/gm, '')

  // 双列 grid → flex wrap（配合 product-grid 子项宽度在页面内补 .product-grid > * { width: ... }）
  s = s.replace(/display:\s*grid;\s*grid-template-columns:\s*repeat\(2,\s*minmax\(0,\s*1fr\)\);/g,
    'display: flex; flex-direction: row; flex-wrap: wrap;')

  return s
}

let changed = 0
for (const file of files(ROOT)) {
  const src = fs.readFileSync(file, 'utf8')
  const m = src.match(/(<style[^>]*>)([\s\S]*?)(<\/style>)/)
  if (!m) continue
  const newStyle = adaptStyle(m[2])
  if (newStyle !== m[2]) {
    const out = src.replace(/(<style[^>]*>)([\s\S]*?)(<\/style>)/, (_, a, _b, c) => a + newStyle + c)
    fs.writeFileSync(file, out)
    changed++
    console.log('adapted:', path.relative(ROOT, file))
  }
}
console.log('total adapted:', changed)
