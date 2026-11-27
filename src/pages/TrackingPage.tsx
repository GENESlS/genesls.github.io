import dayjs from 'dayjs';
import { useParams } from 'react-router';
import { useState, useEffect } from 'react';
import { Link } from 'react-router';
import { Header } from '../components/Header';
import type { CartItem, Order } from '../types';
import { mockApi } from '../services/mockApi';
import './TrackingPage.css';


type TrackingPageProps = {
    cart: CartItem[];
};

export function TrackingPage({ cart }: TrackingPageProps) {
    const { orderId, productId } = useParams();
    const [order, setOrder] = useState<Order | null>(null);

    useEffect(() => {
        if (!orderId) {
            return;
        }

        const fetchTrackingData = async () => {
            setOrder(await mockApi.getOrder(orderId));
        }
        
        fetchTrackingData();
    }, [orderId]);

    if (!order) {
        return null;
    }
    
    const orderProduct = order.products.find((orderProduct) => {
        return orderProduct.productId === productId;
    });

    if (!orderProduct) {
        return null;
    }

    const totalDeliveryTimeMs = orderProduct.estimatedDeliveryTimeMs - order.orderTimeMs;
    const timePassedMs = dayjs().valueOf()-order.orderTimeMs;
    const deliveryPercent = Math.min((timePassedMs / totalDeliveryTimeMs) * 100, 100);

    const isPreparing = deliveryPercent < 33 ? true : false;
    const isShipped = (deliveryPercent >= 33 && deliveryPercent < 100) ? true : false;
    const isDelivered = deliveryPercent === 100 ? true : false;

    return (
        <>
            <title>Tracking — Form &amp; Field</title>
            
            <Header cart={cart} />

            <main className="tracking-page">
                <div className="order-tracking">
                    <Link className="back-to-orders-link link-primary" to="/orders">
                        ← Back to your orders
                    </Link>

                    <div className="page-eyebrow">DELIVERY UPDATE <span>/</span> IN TRANSIT</div>
                    <div className="delivery-date">
                        {dayjs(orderProduct.estimatedDeliveryTimeMs).format('dddd, MMMM D')}
                    </div>

                    <div className="product-info">
                        {orderProduct.product.name}
                    </div>

                    <div className="product-info">
                        Quantity: {orderProduct.quantity}
                    </div>

                    <img className="product-image" src={orderProduct.product.image} alt={orderProduct.product.name} />

                    <div className="progress-labels-container">
                        <div className={`progress-label ${isPreparing && 'current-status'}`}>
                            Preparing
                        </div>
                        <div className={`progress-label ${isShipped && 'current-status'}`}>
                            Shipped
                        </div>
                        <div className={`progress-label ${isDelivered && 'current-status'}`}>
                            Delivered
                        </div>
                    </div>

                    <div className="progress-bar-container">
                        <div className="progress-bar" style={{ 
                            width: `${deliveryPercent}%` 
                            }}></div>
                    </div>
                </div>
            </main>
        </>
    );
}