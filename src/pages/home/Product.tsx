import { useState, type ChangeEvent } from "react";
import { formatMoney } from "../../utils/money";
import { assetUrl, mockApi } from "../../services/mockApi";
import type { LoadCart, Product as ProductType } from '../../types';

type ProductProps = {
    product: ProductType;
    loadCart: LoadCart;
    onOpenProduct: (product: ProductType) => void;
};

export function Product({ product, loadCart, onOpenProduct }: ProductProps) {
    const [quantity, setQuantity] = useState(1);
    const [cartNotice, setCartNotice] = useState(false);


    const addToCart = async () => {
        await mockApi.addCartItem(product.id, quantity);
        await loadCart();
        setCartNotice(true);
        setTimeout( () => {
            setCartNotice(false);
        }, 2000);
    }

    const selectQuantity = (event: ChangeEvent<HTMLSelectElement>) => {
        const quantitySelected = Number(event.target.value);
        setQuantity(quantitySelected)
    }

    return (
        <div className="product-container">
            <div className="product-image-container">
                <button
                    type="button"
                    className="product-detail-trigger"
                    aria-label={`View details for ${product.name}`}
                    onClick={() => onOpenProduct(product)}
                >
                    <img className="product-image"
                        src={product.image}
                        alt="" />
                </button>
            </div>

            <button
                type="button"
                className="product-name product-detail-name limit-text-to-2-lines"
                onClick={() => onOpenProduct(product)}
            >
                {product.name}
            </button>

            <div className="product-rating-container">
                <img className="product-rating-stars"
                    src={assetUrl(`images/ratings/rating-${product.rating.stars * 10}.png`)} />
                <a className="product-rating-count link-primary" href="javascript:void(0)">
                    {product.rating.count}
                </a>
            </div>

            <div className="product-price">
                {formatMoney(product.priceCents)}
            </div>

            <div className="product-quantity-container">
                <select value={quantity} onChange={selectQuantity}>
                    <option value="1">1</option>
                    <option value="2">2</option>
                    <option value="3">3</option>
                    <option value="4">4</option>
                    <option value="5">5</option>
                    <option value="6">6</option>
                    <option value="7">7</option>
                    <option value="8">8</option>
                    <option value="9">9</option>
                    <option value="10">10</option>
                </select>
            </div>

            <div className="product-spacer"></div>

            <div className="added-to-cart"
                style={{ opacity: cartNotice ? 1:0 }}>
                <img src={assetUrl('images/icons/checkmark.png')} />
                Added
            </div>

            <button className="add-to-cart-button button-primary"
                onClick={addToCart}>
                Add to Cart
            </button>
        </div>
    );
}