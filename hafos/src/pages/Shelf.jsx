import { addDoc, collection, deleteDoc, doc, updateDoc } from 'firebase/firestore'
import { db } from '../firebase'
import { useStore } from '../store'
import { useBy, missing, ROUTINE } from '../shelf'
export default function Shelf() {
  const { user, shelf, products } = useStore()
  if (!user) return <p>Sign in to see your shelf.</p>
  const path = `users/${user.uid}/shelf`
  function add(e) {
    e.preventDefault()
    addDoc(collection(db, path), { ...Object.fromEntries(new FormData(e.target)), ingredients: [], openedAt: null })
    e.target.reset()
  }
  return <><h1>My Makeup Shelf</h1>
    <p className="stats"><b>{shelf.length}</b> products · <b>{shelf.filter(s => { const e = useBy(s.openedAt, s.pao); return e && e - Date.now() < 30 * 864e5 }).length}</b> expired or expiring within 30 days</p>
    {missing(shelf).length > 0 && <p>Missing from your routine: {missing(shelf).join(', ')}</p>}
    {!shelf.length && <p>Your shelf is empty. Buy a product or add one below.</p>}
    <div className="grid">{shelf.map(s => {
      const end = useBy(s.openedAt, s.pao)
      const days = end && Math.ceil((end - Date.now()) / 864e5)
      const image = products.find(p => p.id === s.id)?.image
      return <div key={s.id} className="card">
        {image ? <img className="photo" src={image} alt={s.name} /> : <span className="swatch" style={{ background: s.shade }} />}
        <b>{s.name}</b>
        <label>Opened on <input type="date" value={s.openedAt || ''} onChange={e => updateDoc(doc(db, path, s.id), { openedAt: e.target.value })} /></label>
        {end ? <><meter min="0" max={s.pao * 30} low="30" high="60" optimum={s.pao * 30} value={Math.max(days, 0)} />
          <span className={days <= 30 ? 'warn' : ''}>{days < 0 ? 'Expired' : `${days} days left`}</span></> : <span>Not opened yet</span>}
        <button onClick={() => deleteDoc(doc(db, path, s.id))}>Remove</button></div>
    })}</div>
    <form onSubmit={add}><h2>Add a product you own</h2><input name="name" placeholder="Name" required />
      <select name="category">{ROUTINE.map(c => <option key={c}>{c}</option>)}</select>
      <label>Shade <input name="shade" type="color" /></label>
      <input name="pao" type="number" min="1" placeholder="Months after opening (on the package)" required /><button>Add to shelf</button></form>
  </>
}
