import productSeed from '../data/products.json';
import type {
    CartItem,
    DeliveryOption,
    Order,
    OrderProduct,
    PaymentSummary,
    Product
} from '../types';

type CartRecord = {
    productId: string;
    quantity: number;
    deliveryOptionId: string;
};

type OrderRecord = Omit<Order, 'products'> & {
    products: Omit<OrderProduct, 'product'>[];
};

type StoreState = {
    version: 1;
    cart: CartRecord[];
    orders: OrderRecord[];
};

type ProductSeed = Product & { keywords: string[] };

const storageKey = 'form-and-field-store-v1';
const deliveryOptionSeeds = [
    { id: '1', deliveryDays: 7, priceCents: 0 },
    { id: '2', deliveryDays: 3, priceCents: 499 },
    { id: '3', deliveryDays: 1, priceCents: 999 }
];
const products: ProductSeed[] = productSeed;
const deliveryMillisecondsPerDay = 24 * 60 * 60 * 1000;

export class MockApiError extends Error {
    readonly status: number;

    constructor(message: string, status: number) {
        super(message);
        this.name = 'MockApiError';
        this.status = status;
    }
}

function createInitialState(): StoreState {
    return {
        version: 1,
        cart: [
            {
                productId: 'e43638ce-6aa0-4b85-b27f-e1d07eb678c6',
                quantity: 2,
                deliveryOptionId: '1'
            },
            {
                productId: '15b6fc6f-327a-4ec4-896f-486349e85a3d',
                quantity: 1,
                deliveryOptionId: '2'
            }
        ],
        orders: [
            {
                id: '27cba69d-4c3d-4098-b42d-ac7fa62b7664',
                orderTimeMs: 1723456800000,
                totalCostCents: 3506,
                products: [
                    {
                        productId: 'e43638ce-6aa0-4b85-b27f-e1d07eb678c6',
                        quantity: 1,
                        estimatedDeliveryTimeMs: 1723716000000
                    },
                    {
                        productId: '83d4ca15-0f35-48f5-b7a3-1ea210004f2e',
                        quantity: 2,
                        estimatedDeliveryTimeMs: 1723456800000
                    }
                ]
            },
            {
                id: 'b6b6c212-d30e-4d4a-805d-90b52ce6b37d',
                orderTimeMs: 1718013600000,
                totalCostCents: 4190,
                products: [
                    {
                        productId: '15b6fc6f-327a-4ec4-896f-486349e85a3d',
                        quantity: 2,
                        estimatedDeliveryTimeMs: 1718618400000
                    }
                ]
            }
        ]
    };
}

function isStoreState(value: unknown): value is StoreState {
    if (typeof value !== 'object' || value === null) {
        return false;
    }
    const candidate = value as Record<string, unknown>;
    return candidate.version === 1 &&
        Array.isArray(candidate.cart) &&
        Array.isArray(candidate.orders);
}

function readState(): StoreState {
    try {
        const saved = window.localStorage.getItem(storageKey);
        if (!saved) {
            return createInitialState();
        }

        const parsed: unknown = JSON.parse(saved);
        if (isStoreState(parsed)) {
            return parsed;
        }
        console.warn('Saved store data was invalid; using the demo defaults.');
    } catch (error) {
        console.error('Could not read saved store data; using the demo defaults.', error);
    }
    return createInitialState();
}

let state = readState();

function persist(nextState: StoreState) {
    window.localStorage.setItem(storageKey, JSON.stringify(nextState));
    state = nextState;
}

function waitForResponse<T>(value: T, delayMs = 180): Promise<T> {
    return new Promise((resolve) => {
        window.setTimeout(() => resolve(value), delayMs);
    });
}

function getProduct(productId: string): Product {
    const product = products.find((item) => item.id === productId);
    if (!product) {
        throw new MockApiError(`Product not found: ${productId}`, 404);
    }
    return {
        ...product,
        image: assetUrl(product.image),
        rating: { ...product.rating },
        keywords: [...product.keywords]
    };
}

function expandOrder(order: OrderRecord): Order {
    return {
        ...order,
        products: order.products.map((item) => ({
            ...item,
            product: getProduct(item.productId)
        }))
    };
}

function calculatePaymentSummary(): PaymentSummary {
    let totalItems = 0;
    let productCostCents = 0;
    let shippingCostCents = 0;

    for (const item of state.cart) {
        const product = getProduct(item.productId);
        const deliveryOption = deliveryOptionSeeds.find(
            (option) => option.id === item.deliveryOptionId
        );
        if (!deliveryOption) {
            throw new MockApiError(`Invalid delivery option: ${item.deliveryOptionId}`, 400);
        }
        totalItems += item.quantity;
        productCostCents += product.priceCents * item.quantity;
        shippingCostCents += deliveryOption.priceCents;
    }

    const totalCostBeforeTaxCents = productCostCents + shippingCostCents;
    const taxCents = Math.round(totalCostBeforeTaxCents * 0.1);
    return {
        totalItems,
        productCostCents,
        shippingCostCents,
        totalCostBeforeTaxCents,
        taxCents,
        totalCostCents: totalCostBeforeTaxCents + taxCents
    };
}

export function assetUrl(path: string): string {
    return `${import.meta.env.BASE_URL}${path.replace(/^\/+/, '')}`;
}

export const mockApi = {
    async getProducts(search?: string): Promise<Product[]> {
        await waitForResponse(null);
        const query = search?.trim().toLowerCase();
        return products
            .filter((product) => !query ||
                product.name.toLowerCase().includes(query) ||
                product.keywords.some((keyword) => keyword.toLowerCase().includes(query)))
            .map((product) => getProduct(product.id));
    },

    async getCartItems(): Promise<CartItem[]> {
        await waitForResponse(null);
        return state.cart.map((item) => ({
            ...item,
            product: getProduct(item.productId)
        }));
    },

    async addCartItem(productId: string, quantity: number): Promise<void> {
        await waitForResponse(null);
        getProduct(productId);
        if (!Number.isInteger(quantity) || quantity < 1 || quantity > 10) {
            throw new MockApiError('Quantity must be a number between 1 and 10', 400);
        }

        const existing = state.cart.find((item) => item.productId === productId);
        const cart = existing
            ? state.cart.map((item) => item.productId === productId
                ? { ...item, quantity: item.quantity + quantity }
                : item)
            : [...state.cart, { productId, quantity, deliveryOptionId: '1' }];
        persist({ ...state, cart });
    },

    async updateCartItem(
        productId: string,
        update: { quantity?: number; deliveryOptionId?: string }
    ): Promise<void> {
        await waitForResponse(null);
        const item = state.cart.find((cartItem) => cartItem.productId === productId);
        if (!item) {
            throw new MockApiError('Cart item not found', 404);
        }
        if (update.quantity !== undefined &&
            (!Number.isInteger(update.quantity) || update.quantity < 1)) {
            throw new MockApiError('Quantity must be a number greater than 0', 400);
        }
        if (update.deliveryOptionId !== undefined &&
            !deliveryOptionSeeds.some((option) => option.id === update.deliveryOptionId)) {
            throw new MockApiError('Invalid delivery option', 400);
        }

        const cart = state.cart.map((cartItem) => cartItem.productId === productId
            ? { ...cartItem, ...update }
            : cartItem);
        persist({ ...state, cart });
    },

    async deleteCartItem(productId: string): Promise<void> {
        await waitForResponse(null);
        if (!state.cart.some((item) => item.productId === productId)) {
            throw new MockApiError('Cart item not found', 404);
        }
        persist({
            ...state,
            cart: state.cart.filter((item) => item.productId !== productId)
        });
    },

    async getDeliveryOptions(): Promise<DeliveryOption[]> {
        await waitForResponse(null);
        const now = Date.now();
        return deliveryOptionSeeds.map((option) => ({
            id: option.id,
            priceCents: option.priceCents,
            estimatedDeliveryTimeMs: now + option.deliveryDays * deliveryMillisecondsPerDay
        }));
    },

    async getPaymentSummary(): Promise<PaymentSummary> {
        await waitForResponse(null);
        return calculatePaymentSummary();
    },

    async getOrders(): Promise<Order[]> {
        await waitForResponse(null);
        return [...state.orders]
            .sort((first, second) => second.orderTimeMs - first.orderTimeMs)
            .map(expandOrder);
    },

    async getOrder(orderId: string): Promise<Order> {
        await waitForResponse(null);
        const order = state.orders.find((item) => item.id === orderId);
        if (!order) {
            throw new MockApiError('Order not found', 404);
        }
        return expandOrder(order);
    },

    async createOrder(): Promise<Order> {
        await waitForResponse(null);
        if (state.cart.length === 0) {
            throw new MockApiError('Cart is empty', 400);
        }

        const orderTimeMs = Date.now();
        let totalCostCents = 0;
        const orderProducts = state.cart.map((item) => {
            const deliveryOption = deliveryOptionSeeds.find(
                (option) => option.id === item.deliveryOptionId
            );
            if (!deliveryOption) {
                throw new MockApiError(`Invalid delivery option: ${item.deliveryOptionId}`, 400);
            }
            totalCostCents += getProduct(item.productId).priceCents * item.quantity +
                deliveryOption.priceCents;
            return {
                productId: item.productId,
                quantity: item.quantity,
                estimatedDeliveryTimeMs: orderTimeMs +
                    deliveryOption.deliveryDays * deliveryMillisecondsPerDay
            };
        });

        const order: OrderRecord = {
            id: crypto.randomUUID(),
            orderTimeMs,
            totalCostCents: Math.round(totalCostCents * 1.1),
            products: orderProducts
        };
        persist({
            ...state,
            cart: [],
            orders: [order, ...state.orders]
        });
        return expandOrder(order);
    }
};
