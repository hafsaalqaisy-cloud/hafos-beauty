import { useState } from 'react'
import { Link } from 'react-router-dom'
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut } from 'firebase/auth'
import { collection, doc, writeBatch, increment, serverTimestamp } from 'firebase/firestore'
import { auth, db } from '../firebase'
import { useStore } from '../store'
const DELIVERY = 3
export function Cart() {
  const { cart, dispatch, user } = useStore()
  const [msg, setMsg] = useState(''), [busy, setBusy] = useState(false)
  const total = cart.reduce((s, i) => s + i.price * i.qty, 0)
  async function order(e) {
    e.preventDefault(); setBusy(true)
    const { name, address, phone } = Object.fromEntries(new FormData(e.target))
    const b = writeBatch(db)
    b.set(doc(collection(db, 'orders')), { uid: user.uid, name, address, phone, payment: 'Cash on delivery', delivery: DELIVERY, total: total + DELIVERY, items: cart.map(({ id, name, qty, price }) => ({ id, name, qty, price })), createdAt: serverTimestamp() })
    cart.forEach(i => {
      b.update(doc(db, 'products', i.id), { stock: increment(-i.qty) })
      b.set(doc(db, `users/${user.uid}/shelf`, i.id), { name: i.name, category: i.category, shade: i.shade, ingredients: i.ingredients || [], pao: i.pao, openedAt: null })
    })
    try { await b.commit(); dispatch({ type: 'clear' }); setMsg('Order confirmed. Your items are now on your shelf.') }
    catch { setMsg('Order failed. Check the stock and try again.') }
    setBusy(false)
  }
  return <><h1>Your cart</h1><p role="status">{msg}</p>
    {cart.map(i => <p key={i.id}>{i.name} <button aria-label="Less" onClick={() => dispatch({ type: 'dec', item: i })}>−</button> {i.qty}
      <button aria-label="More" onClick={() => dispatch({ type: 'add', item: i })}>+</button> = ${i.price * i.qty} <button onClick={() => dispatch({ type: 'remove', item: i })}>Remove</button></p>)}
    {!cart.length ? <p>Your cart is empty.</p> : !user ? <Link to="/login">Sign in to check out</Link> :
      <form onSubmit={order}><h2>Order summary</h2><p>Products: ${total}<br />Delivery: ${DELIVERY}<br /><b>Total: ${total + DELIVERY}</b></p>
        <fieldset><legend>Payment method</legend>
          <label><input type="radio" name="payment" defaultChecked /> Cash on delivery</label><br />
          <label><input type="radio" name="payment" disabled /> Card (coming soon)</label></fieldset><input name="name" placeholder="Full name" required />
        <input name="address" placeholder="Address" required /><input name="phone" type="tel" placeholder="Phone" required />
        <button disabled={busy}>Place order</button></form>}
  </>
}
export function Login() {
  const { user } = useStore()
  const [isNew, setNew] = useState(false), [error, setError] = useState('')
  async function submit(e) {
    e.preventDefault(); setError('')
    const { email, password } = Object.fromEntries(new FormData(e.target))
    try { await (isNew ? createUserWithEmailAndPassword : signInWithEmailAndPassword)(auth, email, password) }
    catch (err) { setError(err.code) }
  }
  if (user) return <><p>Signed in as {user.email}</p><button onClick={() => signOut(auth)}>Sign out</button></>
  return <form onSubmit={submit}><h1>{isNew ? 'Create account' : 'Sign in'}</h1>
    <input name="email" type="email" placeholder="Email" required />
    <input name="password" type="password" placeholder="Password" minLength="6" required />
    <p role="alert">{error}</p><button>{isNew ? 'Create account' : 'Sign in'}</button>
    <button type="button" onClick={() => setNew(!isNew)}>{isNew ? 'I have an account' : 'New here?'}</button></form>
}
