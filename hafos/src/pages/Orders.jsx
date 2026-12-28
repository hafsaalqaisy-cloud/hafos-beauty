import { useEffect, useState } from 'react'
import { collection, onSnapshot, query, where } from 'firebase/firestore'
import { db } from '../firebase'
import { useStore } from '../store'
export default function Orders() {
  const { user } = useStore()
  const [orders, setOrders] = useState([])
  useEffect(() => {
    if (!user) return setOrders([])
    return onSnapshot(query(collection(db, 'orders'), where('uid', '==', user.uid)),
      s => setOrders(s.docs.map(d => ({ ...d.data(), id: d.id })).sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0))), console.error)
  }, [user])
  if (!user) return <p>Sign in to see your orders.</p>
  return <><h1>My orders</h1>{!orders.length && <p>No orders yet.</p>}
    {orders.map(o => <section key={o.id} className="card">
      <b>Order #{o.id.slice(0, 6)}</b><span>{o.createdAt?.toDate().toLocaleDateString('en-GB')}</span>
      {o.items.map(i => <span key={i.id}>{i.name} × {i.qty}</span>)}<strong>Total: ${o.total}</strong></section>)}
  </>
}
