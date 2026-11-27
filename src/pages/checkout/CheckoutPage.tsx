import { useState, useEffect } from 'react';
import { OrderSummary } from './OrderSummary';
import { PaymentSummary } from './PaymentSummary';
import { CheckoutHeader } from './CheckoutHeader';
import type { CartItem, DeliveryOption, LoadCart, PaymentSummary as PaymentSummaryData } from '../../types';
import { mockApi } from '../../services/mockApi';
import './CheckoutPage.css';


type CheckoutPageProps = {
    cart: CartItem[];
    loadCart: LoadCart;
};

export function CheckoutPage({ cart, loadCart }: CheckoutPageProps) {
    const [deliveryOptions, setDeliveryOptions] = useState<DeliveryOption[]>([]);
    const [paymentSummary, setPaymentSummary] = useState<PaymentSummaryData | null>(null);

    useEffect(() => {
        const fetchCheckoutData = async () => {
            setDeliveryOptions(await mockApi.getDeliveryOptions());
        }

        fetchCheckoutData();    
    }, []);

    useEffect(() => {
        const fetchPaymentData = async () => {
            setPaymentSummary(await mockApi.getPaymentSummary());
        }

        fetchPaymentData();
    }, [cart]);

    return (
        <>
            <title>Checkout — Form &amp; Field</title>

            <CheckoutHeader cart={cart} />

            <div className="checkout-page">
                <div className="page-title">Review your order</div>

                <div className="checkout-grid">
                    <OrderSummary cart={cart} deliveryOptions={deliveryOptions} loadCart={loadCart} />

                    <PaymentSummary paymentSummary={paymentSummary} loadCart={loadCart} />
                </div>
            </div>

        </>
    );
}