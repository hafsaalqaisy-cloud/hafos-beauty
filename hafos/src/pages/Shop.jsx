import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useStore } from '../store'
import { deleteDoc, doc, setDoc } from 'firebase/firestore'
import { db } from '../firebase'
import { duplicates, conflicts } from '../shelf'
function Picture({ p, big }) {
  const size = big ? 'photo big' : 'photo'
  return p.image ? <img className={size} src={p.image} alt={p.name} />
    : <span className={size + ' empty'}><span className="swatch" style={{ background: p.shade }} /></span>
}
function Heart({ p }) {
  const { user, favorites } = useStore()
  if (!user) return null
  const on = favorites.some(f => f.id === p.id), ref = doc(db, 'users', user.uid, 'favorites', p.id)
  return <button className="heart" aria-pressed={on} aria-label="Favourite" onClick={() => on ? deleteDoc(ref) : setDoc(ref, { name: p.name })}>{on ? '♥' : '♡'}</button>
}
function Card({ p }) {
  const { shelf, rules, dispatch } = useStore()
  const similar = duplicates(p, shelf).length > 0, clash = conflicts(p, shelf, rules).length > 0
  return <div className="card">
    <Link to={`/product/${p.id}`}><Picture p={p} /><small>{p.brand}</small><b>{p.name}</b></Link>
    <strong>${p.price}</strong><Heart p={p} />
    {similar && <span className="warn">You own a similar item</span>}
    {clash && <span className="warn">Check ingredients</span>}
    <button disabled={!p.stock} onClick={() => dispatch({ type: 'add', item: p })}>{p.stock ? 'Add to cart' : 'Out of stock'}</button>
  </div>
}
export function Catalogue() {
  const { products, favorites } = useStore()
  const [sort, setSort] = useState(''), [onlyFav, setOnlyFav] = useState(false)
  const [q, setQ] = useState(''), [cat, setCat] = useState('')
  const shown = products.filter(p => (!cat || p.category === cat) && p.name.toLowerCase().includes(q.toLowerCase()) && (!onlyFav || favorites.some(f => f.id === p.id)))
  if (sort) shown.sort((a, b) => sort === 'low' ? a.price - b.price : b.price - a.price)
  const cats = [...new Set(products.map(p => p.category))]
  return <>
    <header className="hero">
      <div><h1>Beauty that knows your shelf</h1><p>Shop smarter: no duplicates, no expired makeup.</p>
        <a href="#shop">Shop now</a></div>
      <img src="/images/foundation.jpg" alt="Hafos Beauty foundation" />
    </header>
    <div className="cats">{cats.map(c => <button key={c} aria-pressed={cat === c} onClick={() => setCat(cat === c ? '' : c)}>
      <img src={products.find(p => p.category === c).image || '/images/primer.jpg'} alt="" />{c}</button>)}</div>
    <h2 id="shop">{cat || 'All products'}</h2>
    <input placeholder="Search products" value={q} onChange={e => setQ(e.target.value)} />
    <select value={sort} onChange={e => setSort(e.target.value)}><option value="">Sort by</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option></select>
    <label><input type="checkbox" checked={onlyFav} onChange={e => setOnlyFav(e.target.checked)} /> Favourites only</label>
    {!shown.length && <p>No products found.</p>}
    <div className="grid">{shown.map(p => <Card key={p.id} p={p} />)}</div>
  </>
}
export function Product() {
  const { id } = useParams()
  const { products, shelf, rules, dispatch } = useStore()
  const [added, setAdded] = useState(false)
  const p = products.find(x => x.id === id)
  if (!p) return <p>Product not found.</p>
  return <article className="product">
    <Picture p={p} big />
    <div><small>{p.brand}</small><h1>{p.name}</h1><p>{p.category} · ${p.price}</p><p>{p.description}</p>
    <p>Shade: <span className="dot" style={{ background: p.shade }} /></p>
    <p>{p.stock > 0 ? `In stock: ${p.stock}` : 'Out of stock'} · Use within {p.pao} months of opening</p>
    {p.howTo && <><h3>How to use</h3><p>{p.howTo}</p></>}
    <h3>Ingredients</h3><p>{p.ingredients?.join(', ')}</p>
    {duplicates(p, shelf).map(s => <p key={s.id} className="warn">You already own a similar item: {s.name}</p>)}
    {conflicts(p, shelf, rules).map(r => <p key={r.id} className="warn">{r.note} (Source: {r.source})</p>)}
    <button disabled={!p.stock} onClick={() => { dispatch({ type: 'add', item: p }); setAdded(true) }}>
      {!p.stock ? 'Out of stock' : added ? 'Added to cart' : 'Add to cart'}</button> <Heart p={p} /></div>
    {products.some(x => x.id !== p.id) && <section className="related"><h2>Complete your look</h2>
      <div className="grid">{products.filter(x => x.id !== p.id && x.category !== p.category).slice(0, 4).map(x => <Card key={x.id} p={x} />)}</div></section>}
  </article>
}
