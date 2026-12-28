import { createContext, useContext, useEffect, useReducer, useState } from 'react'
import { onAuthStateChanged } from 'firebase/auth'
import { collection, doc, onSnapshot } from 'firebase/firestore'
import { auth, db } from './firebase'
const Ctx = createContext()
export const useStore = () => useContext(Ctx)
function cartReducer(cart, a) {
  if (a.type === 'clear') return []
  if (a.type === 'dec') return cart.map(i => i.id === a.item.id ? { ...i, qty: i.qty - 1 } : i).filter(i => i.qty > 0)
  const rest = cart.filter(i => i.id !== a.item.id)
  if (a.type === 'remove') return rest
  const old = cart.find(i => i.id === a.item.id)
  return [...rest, { ...a.item, qty: Math.min((old?.qty || 0) + 1, a.item.stock) }]
}
function useList(path) {
  const [list, set] = useState([])
  useEffect(() => {
    set([])
    if (!path) return
    return onSnapshot(collection(db, path), s => set(s.docs.map(d => ({ ...d.data(), id: d.id }))), console.error)
  }, [path])
  return list
}
export function StoreProvider({ children }) {
  const [user, setUser] = useState(null)
  const [isAdmin, setAdmin] = useState(false)
  const [cart, dispatch] = useReducer(cartReducer, [], () => {
    try { return JSON.parse(localStorage.getItem('cart')) || [] } catch { return [] }
  })
  useEffect(() => localStorage.setItem('cart', JSON.stringify(cart)), [cart])
  useEffect(() => onAuthStateChanged(auth, setUser), [])
  useEffect(() => {
    setAdmin(false)
    if (user) return onSnapshot(doc(db, 'admins', user.uid), d => setAdmin(d.exists()))
  }, [user])
  const products = useList('products'), rules = useList('rules'), shelf = useList(user && `users/${user.uid}/shelf`)
  const favorites = useList(user && `users/${user.uid}/favorites`)
  return <Ctx.Provider value={{ user, isAdmin, cart, dispatch, products, rules, shelf, favorites }}>{children}</Ctx.Provider>
}
