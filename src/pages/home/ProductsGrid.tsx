import { Product } from "./Product";
import type { LoadCart, Product as ProductType } from '../../types';

type ProductsGridProps = {
    products: ProductType[];
    loadCart: LoadCart;
    onOpenProduct: (product: ProductType) => void;
};

export function ProductsGrid({ products, loadCart, onOpenProduct }: ProductsGridProps) {
    return (
        <div className="products-grid">
            {products.map((product) => {
                return (
                    <Product
                        key={product.id}
                        product={product}
                        loadCart={loadCart}
                        onOpenProduct={onOpenProduct}
                    />
                );
            })}
        </div>
    );
}