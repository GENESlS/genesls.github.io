import { Routes, Route } from 'react-router'
import { useState, useEffect } from 'react';
import { HomePage } from './pages/home/HomePage'
import { CheckoutPage } from './pages/checkout/CheckoutPage'
import { OrdersPage } from './pages/orders/OrdersPage'
import { TrackingPage } from './pages/TrackingPage'
import { ContactPage } from './pages/ContactPage'
import Chatbot from './components/Chatbot'
import { mockApi } from './services/mockApi';
import type { CartItem } from './types';
import './App.css'

function App() {
  const [cart, setCart] = useState<CartItem[]>([]);

  const loadCart = async () => {
    const cartItems = await mockApi.getCartItems();
    setCart(cartItems);
  }

  useEffect(() => {
    loadCart();
  }, [])

  return (
    <>
      <Routes>
        <Route index element={<HomePage cart={cart} loadCart={loadCart} />} />
        <Route path="checkout" element={<CheckoutPage cart={cart} loadCart={loadCart}/>} />
        <Route path="orders" element={<OrdersPage cart={cart} loadCart={loadCart} />} />
        <Route path="tracking/:orderId/:productId" element={<TrackingPage cart={cart} />} />
        <Route path="contact" element={<ContactPage cart={cart}  />} />
      </Routes>

      <Chatbot />
    </>
  )
}

export default App
