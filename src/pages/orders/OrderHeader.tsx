import dayjs from "dayjs";
import { formatMoney } from "../../utils/money";
import type { Order } from '../../types';

type OrderHeaderProps = {
    order: Order;
};

export function OrderHeader({ order }: OrderHeaderProps) {
    const reportProblemDisabled = dayjs().isAfter(
        dayjs(order.orderTimeMs).add(3, 'month')
    );

    return (
        <div className="order-header">
            <div className="order-header-left-section">
                <div className="order-date">
                    <div className="order-header-label">Order Placed:</div>
                    <div>{dayjs(order.orderTimeMs).format('MMMM D')}</div>
                </div>
                <div className="order-total">
                    <div className="order-header-label">Total:</div>
                    <div>{formatMoney(order.totalCostCents)}</div>
                </div>
            </div>

            <div className="order-header-right-section">
                <div className="order-id">
                    <div className="order-header-label">Order ID:</div>
                    <div>{order.id}</div>
                </div>
                <span
                    className="report-problem-tooltip"
                    title={reportProblemDisabled
                        ? "Too much time had passed, if you still have a problem, please contact us using the contact page."
                        : undefined}
                >
                    <button
                        className="report-problem-button"
                        disabled={reportProblemDisabled}
                        type="button"
                    >
                        Report Problem
                    </button>
                </span>
            </div>
        </div>
    );
}