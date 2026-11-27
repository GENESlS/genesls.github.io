import { OrderHeader } from "./OrderHeader";
import { OrderDetailsGrid } from "./OrderDetailsGrid";
import type { LoadCart, Order } from '../../types';

type OrdersGridProps = {
    orders: Order[];
    loadCart: LoadCart;
};

export function OrdersGrid({ orders, loadCart }: OrdersGridProps) {
    return (
        <div className="orders-grid">
            {orders.map((order) => {
                return (
                    <div id={`order-${order.id}`} key={order.id} className="order-container">

                        <OrderHeader order={order} />

                        <OrderDetailsGrid order={order} loadCart={loadCart} />
                    </div>
                );
            })}
        </div>
    );
}