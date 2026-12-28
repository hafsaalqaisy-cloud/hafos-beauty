import { useState } from 'react'
import { addDoc, collection, deleteDoc, doc, setDoc } from 'firebase/firestore'
import { db } from '../firebase'
import { useStore } from '../store'
import { ROUTINE } from '../shelf'
export default function Admin() {
  const { isAdmin, products, rules } = useStore()
  const [edit, setEdit] = useState(null)
  if (!isAdmin) return <p>Admins only.</p>
  async function save(e) {
    e.preventDefault()
    const f = Object.fromEntries(new FormData(e.target))
    const data = { ...f, price: +f.price, stock: +f.stock, pao: +f.pao, ingredients: f.ingredients.split(',').map(s => s.trim().toLowerCase()).filter(Boolean) }
    await (edit ? setDoc(doc(db, 'products', edit.id), data) : addDoc(collection(db, 'products'), data))
    setEdit(null); e.target.reset()
  }
  function addRule(e) {
    e.preventDefault()
    const f = Object.fromEntries(new FormData(e.target))
    addDoc(collection(db, 'rules'), { ...f, a: f.a.trim().toLowerCase(), b: f.b.trim().toLowerCase() }); e.target.reset()
  }
  const field = (n, type = 'text', optional) => <input name={n} type={type} placeholder={n} step="any" min="0" required={!optional} defaultValue={edit ? String(edit[n] ?? '') : ''} />
  return <><h1>Products and stock</h1>
    <form key={edit?.id || 'new'} onSubmit={save}>{field('name')}{field('brand', 'text', true)}{field('image', 'text', true)}{field('howTo', 'text', true)}{field('suits', 'text', true)}{field('description')}{field('price', 'number')}{field('stock', 'number')}{field('pao', 'number')}{field('ingredients')}
      <select name="category" defaultValue={edit?.category}>{ROUTINE.map(c => <option key={c}>{c}</option>)}</select>
      <input name="shade" type="color" defaultValue={edit?.shade || '#b04a5a'} /><button>{edit ? 'Save changes' : 'Add product'}</button></form>
    {products.map(p => <p key={p.id}>{p.name} (stock {p.stock}) <button onClick={() => setEdit(p)}>Edit</button> <button onClick={() => deleteDoc(doc(db, 'products', p.id))}>Delete</button></p>)}
    <form onSubmit={addRule}><h2>Ingredient rules</h2>{['a', 'b', 'note', 'source'].map(n => <input key={n} name={n} placeholder={{ a: 'Ingredient A', b: 'Ingredient B', note: 'Warning text', source: 'Source' }[n]} required />)}<button>Add rule</button></form>
    {rules.map(r => <p key={r.id}>{r.a} + {r.b} <button onClick={() => deleteDoc(doc(db, 'rules', r.id))}>Delete</button></p>)}
  </>
}
