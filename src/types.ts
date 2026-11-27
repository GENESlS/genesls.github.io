export type LoadCart = () => Promise<void>;

export type Product = {
    id: string;
    name: string;
    image: string;
    priceCents: number;
    rating: {
        stars: number;
        count: number;
    };
    keywords: string[];
};

export type CartItem = {
    productId: string;
    quantity: number;
    deliveryOptionId: string;
    product: Product;
};

export type DeliveryOption = {
    id: string;
    priceCents: number;
    estimatedDeliveryTimeMs: number;
};

export type OrderProduct = {
    productId: string;
    quantity: number;
    estimatedDeliveryTimeMs: number;
    product: Product;
};

export type Order = {
    id: string;
    orderTimeMs: number;
    totalCostCents: number;
    products: OrderProduct[];
};

export type PaymentSummary = {
    totalItems: number;
    productCostCents: number;
    shippingCostCents: number;
    totalCostBeforeTaxCents: number;
    taxCents: number;
    totalCostCents: number;
};
