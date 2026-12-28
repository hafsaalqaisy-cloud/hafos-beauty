// "My Makeup Shelf" logic: plain functions, easy to test
export function useBy(openedAt, paoMonths) {
  if (!openedAt || !paoMonths) return null
  const d = new Date(openedAt)
  d.setMonth(d.getMonth() + Number(paoMonths))
  return d
}
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16))
export const closeShade = (a, b) => !!a && !!b && Math.hypot(...rgb(a).map((v, i) => v - rgb(b)[i])) < 60
export const duplicates = (p, shelf) => shelf.filter(s => s.category === p.category && closeShade(s.shade, p.shade))
export function conflicts(p, shelf, rules) {
  const has = (x, i) => (x.ingredients || []).includes(i)
  return rules.filter(r => shelf.some(s => (has(p, r.a) && has(s, r.b)) || (has(p, r.b) && has(s, r.a))))
}
export const ROUTINE = ['Primer', 'Foundation', 'Blush', 'Mascara', 'Lipstick']
export const missing = shelf => ROUTINE.filter(c => !shelf.some(s => s.category === c))
