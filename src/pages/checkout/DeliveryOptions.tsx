import dayjs from "dayjs";
import { useState } from "react";
import { formatMoney } from "../../utils/money";
import type { CartItem, DeliveryOption as DeliveryOptionData, LoadCart } from '../../types';
import { mockApi } from '../../services/mockApi';

type DeliveryOptionsProps = {
    cartItem: CartItem;
    deliveryOptions: DeliveryOptionData[];
    loadCart: LoadCart;
    selectedDeliveryOptionId: string;
    onDeliveryOptionChange: (deliveryOptionId: string) => void;
};

export function DeliveryOptions({
    cartItem,
    deliveryOptions,
    loadCart,
    selectedDeliveryOptionId,
    onDeliveryOptionChange
}: DeliveryOptionsProps) {
    const [isUpdating, setIsUpdating] = useState(false);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);

    const updateDeliveryOption = async (deliveryOptionId: string) => {
        if (deliveryOptionId === selectedDeliveryOptionId || isUpdating) {
            return;
        }

        const previousDeliveryOptionId = selectedDeliveryOptionId;
        onDeliveryOptionChange(deliveryOptionId);
        setErrorMessage(null);
        setIsUpdating(true);

        try {
            try {
                await mockApi.updateCartItem(cartItem.productId, { deliveryOptionId });
            } catch (error) {
                onDeliveryOptionChange(previousDeliveryOptionId);
                setErrorMessage('Could not update the delivery option. Please try again.');
                console.error('Could not update the delivery option.', error);
                return;
            }

            try {
                await loadCart();
            } catch {
                setErrorMessage('Delivery was updated, but checkout could not refresh. Please reload.');
            }
        } finally {
            setIsUpdating(false);
        }
    };

    return (
        <div className="delivery-options" aria-busy={isUpdating}>
            <div className="delivery-options-title">
                Choose a delivery option:
            </div>
            {deliveryOptions.map((deliveryOption) => {
                let priceString = 'FREE Shipping';

                if (deliveryOption.priceCents > 0) {
                    priceString = `${formatMoney(deliveryOption.priceCents)} - Shipping`
                }

                return (
                    <label key={deliveryOption.id} className="delivery-option">
                        <input type="radio"
                            checked={deliveryOption.id === selectedDeliveryOptionId}
                            disabled={isUpdating}
                            onChange={() => {
                                void updateDeliveryOption(deliveryOption.id);
                            }}
                            className="delivery-option-input"
                            name={`delivery-option-${cartItem.productId}`} />
                        <div>
                            <div className="delivery-option-date">
                                {dayjs(deliveryOption.estimatedDeliveryTimeMs).format('dddd, MMMM D')}
                            </div>
                            <div className="delivery-option-price">
                                {priceString}
                            </div>
                        </div>
                    </label>
                );
            })}
            {errorMessage && (
                <div className="delivery-option-error" role="alert">
                    {errorMessage}
                </div>
            )}
        </div>
    );
}