import { useEffect, useRef, useState, type ChangeEvent, type MouseEvent } from 'react';
import type { LoadCart, Product } from '../../types';
import { formatMoney } from '../../utils/money';
import { productDescriptions } from './productDescriptions';
import { assetUrl, mockApi } from '../../services/mockApi';
import './ProductDetailsModal.css';

type ProductDetailsModalProps = {
    product: Product;
    loadCart: LoadCart;
    onClose: () => void;
    topOffset: number;
};

export function ProductDetailsModal({ product, loadCart, onClose, topOffset }: ProductDetailsModalProps) {
    const [quantity, setQuantity] = useState(1);
    const [cartNotice, setCartNotice] = useState(false);
    const [isFavorite, setIsFavorite] = useState(false);
    const dialogRef = useRef<HTMLElement>(null);

    useEffect(() => {
        dialogRef.current?.focus();

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                onClose();
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [onClose]);

    const addToCart = async () => {
        await mockApi.addCartItem(product.id, quantity);
        await loadCart();
        setCartNotice(true);
    };

    const handleBackdropClick = (event: MouseEvent<HTMLDivElement>) => {
        if (event.target === event.currentTarget) {
            onClose();
        }
    };

    const description = productDescriptions[product.name];

    return (
        <div
            className="product-details-backdrop"
            style={{ top: topOffset }}
            onClick={handleBackdropClick}
        >
            <section
                className="product-details-dialog"
                role="dialog"
                aria-modal="true"
                aria-labelledby="product-details-title"
                tabIndex={-1}
                ref={dialogRef}
            >
                <button
                    className="product-details-close"
                    type="button"
                    aria-label="Close product details"
                    onClick={onClose}
                >
                    ×
                </button>

                <div className="product-details-image-wrap">
                    <img className="product-details-image" src={product.image} alt={product.name} />
                </div>

                <div className="product-details-content">
                    <span className="product-details-eyebrow">THE EVERYDAY EDIT</span>
                    <h2 id="product-details-title">{product.name}</h2>

                    <div className="product-details-rating">
                        <img
                            src={assetUrl(`images/ratings/rating-${product.rating.stars * 10}.png`)}
                            alt={`${product.rating.stars} out of 5 stars`}
                        />
                        <button type="button" className="product-details-comments">
                            {product.rating.count} comments
                        </button>
                    </div>

                    <p className="product-details-price">{formatMoney(product.priceCents)}</p>

                    <div className="product-details-description">
                        <h3>About this object</h3>
                        <ul>
                            {(description ?? ['Details coming soon.']).map((detail) => (
                                <li key={detail}>{detail}</li>
                            ))}
                        </ul>
                    </div>

                    <div className="product-details-actions">
                        <label htmlFor="product-details-quantity">Quantity</label>
                        <select
                            id="product-details-quantity"
                            value={quantity}
                            onChange={(event: ChangeEvent<HTMLSelectElement>) => {
                                setQuantity(Number(event.target.value));
                                setCartNotice(false);
                            }}
                        >
                            {Array.from({ length: 10 }, (_, index) => index + 1).map((count) => (
                                <option key={count} value={count}>{count}</option>
                            ))}
                        </select>

                        <button
                            type="button"
                            className="product-details-buy button-primary"
                            onClick={addToCart}
                        >
                            {cartNotice ? 'Added to bag' : 'Add to bag'}
                        </button>

                        <button
                            type="button"
                            className={`product-details-heart${isFavorite ? ' is-favorite' : ''}`}
                            aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
                            aria-pressed={isFavorite}
                            onClick={() => setIsFavorite((favorite) => !favorite)}
                        >
                            <svg viewBox="0 0 24 24" aria-hidden="true">
                                <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z" />
                            </svg>
                        </button>
                    </div>
                </div>
            </section>
        </div>
    );
}
