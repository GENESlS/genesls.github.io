import { Link } from 'react-router';
import './checkout-header.css';
import type { CartItem } from '../../types';

type CheckoutHeaderProps = {
    cart: CartItem[];
};

export function CheckoutHeader({ cart }: CheckoutHeaderProps) {
    let totalQuantity = 0;

    cart.forEach((cartItem) => {
        totalQuantity += cartItem.quantity;
    });

    return (
        <header className="checkout-header">
            <div className="header-content">
                <Link to="/" className="checkout-brand" aria-label="Form and Field home">
                    <span className="brand-mark" aria-hidden="true">F</span>
                    <span>FORM<span>&amp;</span>FIELD</span>
                </Link>

                <div className="checkout-header-middle-section">
                    <span>CHECKOUT</span>
                    <Link className="return-to-home-link" to="/">
                        {totalQuantity} {totalQuantity === 1 ? 'item' : 'items'}
                    </Link>
                </div>

                <div className="checkout-header-right-section">
                    <span className="checkout-lock-mark" aria-hidden="true">◆</span>
                    <span>SECURE</span>
                </div>
            </div>
        </header>
    );
}