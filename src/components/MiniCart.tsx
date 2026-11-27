/* import type { CartItem } from '../types';
import './MiniCart.css';

type MiniCartProps = {
    cart: CartItem[];
    open: boolean;
    onClose: () => void;
};

export function MiniCart({ cart, open, onClose }: MiniCartProps) {
    if (!open) return null;

    return (
        <>
            {/* <button
                className="mini-cart-backdrop"
                aria-label="Close cart"
                onClick={onClose}
            /> }

            <aside className="mini-cart" aria-label="Quick cart">
                <div className="mini-cart-header">
                    <h2>Cart ({cart.length})</h2>
                    <button type="button" onClick={onClose} aria-label="Close">
                        ×
                    </button>
                </div>

                {cart.length === 0 ? (
                    <p>Your cart is empty.</p>
                ) : (
                    <ul className="mini-cart-items">
                        {cart.map((item) => (
                            <li className="mini-cart-item" key={item.productId}>
                                <img src={item.product.image} alt="" />

                                <div className="mini-cart-details">
                                    <div className="mini-cart-name" title={item.product.name}>
                                        {item.product.name}
                                    </div>

                                    <div>Quantity: {item.quantity}</div>

                                    <div className="mini-cart-rating">
                                        <span>★ {item.product.rating.stars}</span>
                                        <a href={`/products/${item.productId}#comments`}>
                                            ({item.product.rating.count} comments)
                                        </a>
                                    </div>
                                </div>
                            </li>
                        ))}
                    </ul>
                )}

                <a className="mini-cart-buy button-primary">
                    Buy
                </a>
            </aside>
        </>
    );
} */

import { useEffect, useState } from 'react';
import type { CartItem, LoadCart, PaymentSummary as PaymentSummaryData } from '../types';
import { formatMoney } from '../utils/money';
import { mockApi } from '../services/mockApi';
import { useCreateOrder } from '../hooks/useCreateOrder';
import './MiniCart.css';

type MiniCartProps = {
    cart: CartItem[];
    open: boolean;
    onClose: () => void;
    totalQuantity: number;
    loadCart: LoadCart;
};

export function MiniCart({ cart, open, onClose, totalQuantity, loadCart }: MiniCartProps) {
    const [paymentSummary, setPaymentSummary] =
        useState<PaymentSummaryData | null>(null);
    const createOrder = useCreateOrder(loadCart);

    useEffect(() => {
        if (!open) return;

        let cancelled = false;

        const fetchPaymentSummary = async () => {
            const summary = await mockApi.getPaymentSummary();
            if (!cancelled) {
                setPaymentSummary(summary);
            }
        };

        void fetchPaymentSummary();

        return () => {
            cancelled = true;
        };
    }, [open, cart]);

    if (!open) return null;

    return (
        <aside className="mini-cart" aria-label="Quick cart">
            <div className="mini-cart-header">
                <h2>Cart ({totalQuantity})</h2>
                <button type="button" onClick={onClose} aria-label="Close">
                    ×
                </button>
            </div>

            {cart.length === 0 ? (
                <p>Your cart is empty.</p>
            ) : (
                <ul className="mini-cart-items">
                    {cart.map((item) => (
                        <li className="mini-cart-item" key={item.productId}>
                            <img src={item.product.image} alt="" />

                            <div className="mini-cart-details">
                                <div className="mini-cart-name" title={item.product.name}>
                                    {item.product.name}
                                </div>

                                <div>Quantity: {item.quantity}</div>

                                <div className="mini-cart-rating">
                                    <span>★ {item.product.rating.stars}</span>
                                    <a href="javascript:void(0)">
                                        ({item.product.rating.count} comments)
                                    </a>
                                </div>
                            </div>
                        </li>
                    ))}
                </ul>
            )}

            <div className="mini-cart-footer">
                <div className="mini-cart-total">
                    <span>Order total:</span>
                    <span>
                        {paymentSummary
                            ? formatMoney(paymentSummary.totalCostCents)
                            : 'Calculating…'}
                    </span>
                </div>

                <button className="mini-cart-buy button-primary" type="button" onClick={createOrder}>
                    Buy
                </button>
            </div>
        </aside>
    );
}

