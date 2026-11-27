import { useState, type KeyboardEvent } from "react";
import { formatMoney } from "../../utils/money";
import type { CartItem, LoadCart } from '../../types';
import { mockApi } from '../../services/mockApi';

type CartItemDetailsProps = {
    cartItem: CartItem;
    loadCart: LoadCart;
};

export function CartItemDetails({ cartItem, loadCart }: CartItemDetailsProps) {
    const [quantityUpdated, setQuantityUpdated] = useState(false);
    const [quantity, setQuantity] = useState(String(cartItem.quantity));

    const deleteCartItem = async () => {
        await mockApi.deleteCartItem(cartItem.productId);
        await loadCart();
    }

    const updateQuantity = async () => {
        if (quantityUpdated) {
            await mockApi.updateCartItem(cartItem.productId, { quantity: Number(quantity) });
            await loadCart();
            setQuantityUpdated(false);
        } else {
            setQuantityUpdated(true);
        }
    }

    const quantityTextUpdate = (event: KeyboardEvent<HTMLInputElement>) => {
        if (event.key === 'Enter') {
            updateQuantity()
        } else if (event.key === 'Escape') {
            setQuantity(String(cartItem.quantity));
            setQuantityUpdated(false);
        }
    }

    return (
        <div className="cart-item-details">
            <div className="product-name">
                {cartItem.product.name}
            </div>
            <div className="product-price">
                {formatMoney(cartItem.product.priceCents)}
            </div>
            <div className="product-quantity">

                <span>
                    Quantity: {quantityUpdated
                        ? <input type="text" 
                            className="quantity-textbox"
                            style={{ width: 50 }}
                            value={quantity}
                            onChange={(event) => { setQuantity(event.target.value) }}
                            onKeyDown={quantityTextUpdate} />
                        : <span className="quantity-label">{cartItem.quantity}</span>
                    }
                </span>
                <span className="update-quantity-link link-primary"
                    onClick={updateQuantity}>
                    Update
                </span>
                <span className="delete-quantity-link link-primary"
                    onClick={deleteCartItem}>
                    Delete
                </span>
            </div>
        </div>
    );
}