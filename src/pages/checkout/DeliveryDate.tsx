import dayjs from "dayjs";
import type { DeliveryOption } from '../../types';

type DeliveryDateProps = {
    selectedDeliveryOption: DeliveryOption | undefined;
};

export function DeliveryDate({ selectedDeliveryOption }: DeliveryDateProps) {
    if (!selectedDeliveryOption) {
        return null;
    }

    return (
        <div className="delivery-date">
            Delivery date: {dayjs(selectedDeliveryOption.estimatedDeliveryTimeMs).format('dddd, MMMM D')}
        </div>
    );
}