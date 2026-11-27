import { useState } from "react";
import { CartItemDetails } from "./CartItemDetails";
import { DeliveryOptions } from "./DeliveryOptions";
import { DeliveryDate } from "./DeliveryDate";
import type { CartItem, DeliveryOption, LoadCart } from '../../types';

type OrderSummaryProps = {
    deliveryOptions: DeliveryOption[];
    cart: CartItem[];
    loadCart: LoadCart;
};

export function OrderSummary({ deliveryOptions, cart, loadCart }: OrderSummaryProps) {
    const [deliveryOptionOverrides, setDeliveryOptionOverrides] =
        useState<Record<string, string>>({});

    return (
        <div className="order-summary">
            {deliveryOptions.length > 0 && cart.map((cartItem) => {
                const selectedDeliveryOptionId =
                    deliveryOptionOverrides[cartItem.productId] ?? cartItem.deliveryOptionId;
                const selectedDeliveryOption = deliveryOptions
                    .find((deliveryOption) => {
                        return deliveryOption.id === selectedDeliveryOptionId;
                    });

                return (
                    <div key={cartItem.productId} className="cart-item-container">
                        <DeliveryDate selectedDeliveryOption={selectedDeliveryOption} />

                        <div className="cart-item-details-grid">
                            <img className="product-image"
                                src={cartItem.product.image} />

                            <CartItemDetails cartItem={cartItem} loadCart={loadCart}/>
                            <DeliveryOptions
                                cartItem={cartItem}
                                deliveryOptions={deliveryOptions}
                                loadCart={loadCart}
                                selectedDeliveryOptionId={selectedDeliveryOptionId}
                                onDeliveryOptionChange={(deliveryOptionId) => {
                                    setDeliveryOptionOverrides((overrides) => ({
                                        ...overrides,
                                        [cartItem.productId]: deliveryOptionId
                                    }));
                                }}
                            />
                        </div>
                    </div>
                );
            })}
        </div>
    );
}