import { Fragment } from "react";
import dayjs from "dayjs";
import { Link } from "react-router";
import type { LoadCart, Order } from '../../types';
import { assetUrl, mockApi } from '../../services/mockApi';

type OrderDetailsGridProps = {
    order: Order;
    loadCart: LoadCart;
};

export function OrderDetailsGrid({ order, loadCart }: OrderDetailsGridProps) {

    return (
        <div className="order-details-grid">
            {order.products.map((orderProduct) => {
                const totalDeliveryTimeMs = orderProduct.estimatedDeliveryTimeMs - order.orderTimeMs;
                const timePassedMs = dayjs().valueOf() - order.orderTimeMs;
                const deliveryStatus = ((timePassedMs / totalDeliveryTimeMs) * 100) >= 100 ? 'Delivered' : 'Arriving';

                const addToCart = async () => {
                    await mockApi.addCartItem(orderProduct.productId, 1);
                    await loadCart();
                }

                return (
                    <Fragment key={orderProduct.product.id}>
                        <div className="product-image-container">
                            <img src={orderProduct.product.image} />
                        </div>

                        <div className="product-details">
                            <div className="product-name">
                                {orderProduct.product.name}
                            </div>
                            <div className="product-delivery-date">
                                {`${deliveryStatus} on: ${dayjs(orderProduct.estimatedDeliveryTimeMs).format('MMMM D')}`}
                            </div>
                            <div className="product-quantity">
                                Quantity: {orderProduct.quantity}
                            </div>
                            <button className="buy-again-button button-primary"
                             onClick={addToCart}>
                                <img className="buy-again-icon" src={assetUrl('images/icons/buy-again.png')} />
                                <span className="buy-again-message">Add to Cart</span>
                            </button>
                        </div>

                        <div className="product-actions">
                            <Link className="track-package-button button-secondary" to={`/tracking/${order.id}/${orderProduct.product.id}`}>
                                Track package
                            </Link>
                        </div>
                    </Fragment>
                );
            })}
        </div>
    );
}