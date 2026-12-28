// Rule-based shade matching: compares colours, no AI
export const SKIN = { Fair: '#f3d5c0', Light: '#e8bf9f', Medium: '#d4a07a', Tan: '#b98059', Deep: '#8a5a3c', Rich: '#5c3a28' }
export const TONES = { Warm: { Lipstick: '#b4492f', Blush: '#e58a6a' }, Cool: { Lipstick: '#a81f55', Blush: '#d9708f' }, Neutral: { Lipstick: '#b0485a', Blush: '#d67f80' } }
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16))
export const distance = (a, b) => Math.hypot(...rgb(a).map((v, i) => v - rgb(b)[i]))
export function recommend(products, skin, tone) {
  const targets = { Foundation: SKIN[skin], ...TONES[tone] }
  return Object.entries(targets).map(([category, target]) => ({
    category,
    items: products.filter(p => p.category === category && p.shade)
      .sort((a, b) => distance(a.shade, target) - distance(b.shade, target)).slice(0, 2)
  }))
}
// Mascara and primer: the admin writes what each product suits
export const LASHES = { short: 'Short (lengthening)', thin: 'Thin (volumising)', straight: 'Straight (curling)' }
export const SKIN_TYPES = { oily: 'Oily', dry: 'Dry', combination: 'Combination', sensitive: 'Sensitive' }
export const suited = (products, category, value) =>
  products.filter(p => p.category === category && (p.suits || '').toLowerCase().split(',').map(s => s.trim()).includes(value))
