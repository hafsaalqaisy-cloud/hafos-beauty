import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useStore } from '../store'
import { SKIN, TONES, LASHES, SKIN_TYPES, recommend, suited } from '../match'
export default function Match() {
  const { products } = useStore()
  const [skin, setSkin] = useState(''), [tone, setTone] = useState('Neutral')
  const [lashes, setLashes] = useState(''), [type, setType] = useState('')
  const choose = (label, options, value, set) => <label>{label} <select value={value} onChange={e => set(e.target.value)}>
    <option value="">Choose</option>{Object.entries(options).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
  return <><h1>Find my shade</h1><p>Pick the colour closest to your skin in daylight.</p>
    <div className="cats">{Object.entries(SKIN).map(([name, colour]) => <button key={name} aria-pressed={skin === name} onClick={() => setSkin(name)}>
      <span className="swatch" style={{ background: colour }} />{name}</button>)}</div>
    <label>Undertone <select value={tone} onChange={e => setTone(e.target.value)}>{Object.keys(TONES).map(t => <option key={t}>{t}</option>)}</select></label>
    {choose('Lashes', LASHES, lashes, setLashes)}{choose('Skin type', SKIN_TYPES, type, setType)}
    {[['Mascara', lashes], ['Primer', type]].filter(([, v]) => v).map(([category, v]) => {
      const items = suited(products, category, v)
      return <section key={category}><h2>{category}</h2>{!items.length && <p>No matching product yet.</p>}
        <div className="grid">{items.map(p => <Link key={p.id} to={`/product/${p.id}`} className="card">
          {p.image && <img className="photo" src={p.image} alt={p.name} />}<b>{p.name}</b><span>${p.price}</span></Link>)}</div></section>
    })}
    <p>Not sure? Gold jewellery suits warm, silver suits cool, both suit neutral.</p>
    {skin && recommend(products, skin, tone).map(r => <section key={r.category}><h2>{r.category}</h2>
      {!r.items.length && <p>No products in this category yet.</p>}
      <div className="grid">{r.items.map(p => <Link key={p.id} to={`/product/${p.id}`} className="card">
        {p.image && <img className="photo" src={p.image} alt={p.name} />}<b>{p.name}</b>
        <span><span className="dot" style={{ background: p.shade }} /> ${p.price}</span></Link>)}</div></section>)}
    <p>Screen colours are approximate. Check the shade on your skin before relying on it.</p>
  </>
}
