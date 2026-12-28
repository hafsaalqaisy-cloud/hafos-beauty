import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom'
import { StoreProvider, useStore } from './store'
import { Catalogue, Product } from './pages/Shop'
import { Cart, Login } from './pages/Account'
import Shelf from './pages/Shelf'
import Admin from './pages/Admin'
import Match from './pages/Match'
import Orders from './pages/Orders'
import Logo from './Logo'
import './styles.scss'
function Nav() {
  const { cart, isAdmin, user } = useStore()
  return <nav><Link to="/" className="logo" aria-label="Hafos Beauty home"><Logo /></Link><Link to="/match">Find my shade</Link><Link to="/shelf">My Shelf</Link>{user && <Link to="/orders">Orders</Link>}
    <Link to="/cart">Cart ({cart.reduce((n, i) => n + i.qty, 0)})</Link>
    {isAdmin && <Link to="/admin">Admin</Link>}<Link to="/login">{user ? 'Account' : 'Sign in'}</Link></nav>
}
function About() {
  return <><h1>About Hafos Beauty</h1><p>A cosmetics store that keeps track of what you own, so you buy what you need and use it on time.</p>
    <h2>Contact and delivery</h2><p>This is a student  project. No real payments or deliveries are made.</p></>
}
createRoot(document.getElementById('root')).render(
  <StoreProvider><BrowserRouter><Nav /><main><Routes>
    <Route path="/" element={<Catalogue />} /><Route path="/product/:id" element={<Product />} />
    <Route path="/cart" element={<Cart />} /><Route path="/login" element={<Login />} />
    <Route path="/shelf" element={<Shelf />} /><Route path="/about" element={<About />} /><Route path="/orders" element={<Orders />} /><Route path="/match" element={<Match />} /><Route path="/admin" element={<Admin />} />
    </Routes></main><footer><b>Hafos Beauty</b><Link to="/about">About</Link><Link to="/shelf">My Shelf</Link></footer></BrowserRouter></StoreProvider>)