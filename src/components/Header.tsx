import { useState, type FormEvent, type KeyboardEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router';
import type { CartItem } from '../types';
import './header.css';


type HeaderProps = {
    cart?: CartItem[];
    onToggleQuickBuy?: () => void;
    quickBuyOpen?: boolean;
    totalQuantity?: number;
};

export function Header({ cart, onToggleQuickBuy, quickBuyOpen = false, totalQuantity }: HeaderProps) {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const searchText = searchParams.get('search');
    const [search, setSearch] = useState(searchText || '');
    const cartQuantity = totalQuantity ?? cart?.reduce(
        (quantity, item) => quantity + item.quantity,
        0
    ) ?? 0;

    const submitSearch = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const searchTerm = search.trim();
        navigate(searchTerm ? `/?search=${encodeURIComponent(searchTerm)}` : '/');
    };

    const handleSearchKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
        if (event.key === 'Escape') {
            event.currentTarget.blur();
        }
    }

    return (
        <header className="header">
            <div className="header-topline">
                <span>FORM &amp; FIELD <span className="topline-divider">/</span> OBJECTS FOR EVERYDAY</span>
                <span>Good things, thoughtfully chosen.</span>
            </div>

            <div className="header-main">
                <Link to="/" className="header-brand" aria-label="Form and Field home">
                    <span className="brand-mark" aria-hidden="true">F</span>
                    <span className="brand-name">FORM<span>&amp;</span>FIELD</span>
                </Link>

                <form className="middle-section" role="search" onSubmit={submitSearch}>
                    <label className="visually-hidden" htmlFor="store-search">Search products</label>
                    <input
                        id="store-search"
                        className="search-bar"
                        type="search"
                        placeholder="Find something good"
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                        onKeyDown={handleSearchKeyDown}
                    />

                    <button className="search-button" type="submit" aria-label="Search products">
                        <svg viewBox="0 0 24 24" aria-hidden="true">
                            <circle cx="10.8" cy="10.8" r="6.3" />
                            <path d="m15.4 15.4 4.1 4.1" />
                        </svg>
                    </button>
                </form>

                <nav className="right-section" aria-label="Main navigation">
                    <Link
                        className="header-nav-link header-shop-link"
                        to="/contact"
                        onClick={() => window.scrollTo({ top: 0, left: 0 })}
                    >
                        Contact
                    </Link>
                    <Link className="header-nav-link" to="/orders">Orders</Link>
                    {/*<Link className="header-nav-link header-contact-link" to="/contact">Contact</Link>*/}
                    <div className="cart-hover-area">
                        <Link className="cart-link" to="/checkout" aria-label={`Shopping bag, ${cartQuantity} items`}>
                            <span>Bag</span>
                            <span className="cart-quantity">{String(cartQuantity).padStart(2, '0')}</span>
                        </Link>
                        {onToggleQuickBuy && (
                            <button
                                type="button"
                                className="quick-buy-toggle"
                                aria-expanded={quickBuyOpen}
                                onClick={onToggleQuickBuy}
                            >
                                Quick view
                            </button>
                        )}
                    </div>
                </nav>
            </div>
        </header>
    );
}