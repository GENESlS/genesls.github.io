import { useState, useEffect } from 'react';
import { useLocation } from 'react-router';
import { Header } from '../../components/Header';
import { OrdersGrid } from './OrdersGrid';
import type { CartItem, LoadCart, Order } from '../../types';
import { mockApi } from '../../services/mockApi';
import './OrdersPage.css';


type OrdersPageProps = {
    cart: CartItem[];
    loadCart: LoadCart;
};

export function OrdersPage({ cart, loadCart }: OrdersPageProps) {
    const [orders, setOrders] = useState<Order[]>([]);
    const { hash } = useLocation();

    useEffect(() => {
        const fetchOrderData = async () => {
            setOrders(await mockApi.getOrders());
        }

        fetchOrderData();
    }, []);

    useEffect(() => {
        if (hash && orders.length > 0) {
            document.getElementById(decodeURIComponent(hash.slice(1)))?.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    }, [hash, orders]);

    return (
        <>
            <title>Orders — Form &amp; Field</title>

            <Header cart={cart} />

            <main className="orders-page">
                <div className="page-eyebrow">ACCOUNT <span>/</span> PURCHASE HISTORY</div>
                <h1 className="page-title">Your orders<span>.</span></h1>
                <p className="page-intro">Every purchase, gathered in one place.</p>

                <OrdersGrid orders={orders} loadCart={loadCart}/>
            </main>

        </>
    );
}