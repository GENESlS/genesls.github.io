import { useCallback, useEffect, useState } from 'react';
import { useLocation, useSearchParams } from 'react-router';
import { Header } from '../../components/Header';
import { MiniCart } from '../../components/MiniCart';
import { ProductsGrid } from './ProductsGrid';
import { ProductDetailsModal } from './ProductDetailsModal';
import { mockApi } from '../../services/mockApi';
import type { CartItem, LoadCart, Product } from '../../types';
import './HomePage.css';


type HomePageProps = {
    cart: CartItem[];
    loadCart: LoadCart;
};

export function HomePage({ cart, loadCart }: HomePageProps) {
    const [products, setProducts] = useState<Product[]>([]);
    const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
    const [productDetailsTop, setProductDetailsTop] = useState(0);

    const [searchParams] = useSearchParams();
    const location = useLocation();
    const search = searchParams.get('search');

    useEffect(() => {
        if (location.pathname === '/' && location.hash === '#collection') {
            document.getElementById('collection')?.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    }, [location.hash, location.pathname, products.length]);

    useEffect(() => {
        const getHomeData = async () => {
            const foundProducts = await mockApi.getProducts(search ?? undefined);
            setProducts(foundProducts);
        };

        getHomeData();
    }, [search])

    const [quickBuyOpen, setQuickBuyOpen] = useState(false);
    const closeProductDetails = useCallback(() => setSelectedProduct(null), []);
    const openProductDetails = useCallback((product: Product) => {
        const header = document.querySelector<HTMLElement>('header.header');
        setProductDetailsTop(header?.getBoundingClientRect().bottom ?? 0);
        setSelectedProduct(product);
    }, []);

    let totalQuantity = 0;
    
        cart.forEach((cartItem) => {
            totalQuantity += cartItem.quantity;
        })

    return (
        <>
            <title>Form &amp; Field — Thoughtful everyday goods</title>

            <Header
                //cart = { cart }
                quickBuyOpen={quickBuyOpen}
                onToggleQuickBuy={() => setQuickBuyOpen(open => !open)}
                totalQuantity={totalQuantity}
            />

            <main className="home-page">
                <section className="storefront-hero" aria-labelledby="storefront-title">
                    <div className="hero-kicker">
                        <span className="hero-kicker-number">01</span>
                        <span>THE EVERYDAY EDIT</span>
                    </div>

                    <div className="hero-main">
                        <div className="hero-copy">
                            <h1 id="storefront-title">Good things,<br /><em>well chosen.</em></h1>
                            <p>Useful finds, small upgrades, and everyday favorites. Nothing more than what you need; nothing less than what you love.</p>
                            <a className="hero-link" href="#collection">
                                Explore the collection <span aria-hidden="true">↓</span>
                            </a>
                        </div>

                        <div className="hero-art" aria-hidden="true">
                            <span className="hero-art-letter">F</span>
                            <span className="hero-art-caption">OBJECTS<br />WITH INTENTION</span>
                            <span className="hero-art-index">F&amp;F / 001</span>
                        </div>
                    </div>

                    <div className="hero-footnote">
                        <span>Considered for daily life</span>
                        <span>Est. 2025 <span aria-hidden="true">—</span> Made to be used</span>
                    </div>
                </section>

                <section className="collection-heading" id="collection" aria-labelledby="collection-title">
                    <div>
                        <div className="section-eyebrow">01 <span>/</span> THE SHOP</div>
                        <h2 id="collection-title">{search ? `Results for “${search}”` : 'Considered essentials'}</h2>
                    </div>
                    <div className="collection-count">
                        <span>{String(products.length).padStart(2, '0')}</span>
                        <span>{products.length === 1 ? 'OBJECT' : 'OBJECTS'}</span>
                    </div>
                </section>

                {products.length > 0 ? (
                <ProductsGrid
                    products={products}
                    loadCart={loadCart}
                    onOpenProduct={openProductDetails}
                />
                ) : (
                    <div className="empty-collection">
                        <span className="empty-mark" aria-hidden="true">—</span>
                        <p>No objects found.</p>
                        <span>Try another search and see what turns up.</span>
                    </div>
                )}
            </main>

            {selectedProduct && (
                <ProductDetailsModal
                    product={selectedProduct}
                    loadCart={loadCart}
                    onClose={closeProductDetails}
                    topOffset={productDetailsTop}
                />
            )}

            <MiniCart
                cart={cart}
                open={quickBuyOpen}
                onClose={() => setQuickBuyOpen(false)}
                totalQuantity={totalQuantity}
                loadCart={loadCart}
            />

        </>
    );
}