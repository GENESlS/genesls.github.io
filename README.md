# Form & Field static storefront

This React + Vite storefront is a frontend-only showcase. The catalog is bundled
with the app, while cart and order changes are stored in the current browser's
`localStorage`. Mock requests are asynchronous so the existing loading and
interaction behavior remains representative without a running API server.

## Run locally

```sh
npm install
npm run dev
```

The app does not require `ecommerce-backend` or any server-side API.

## API behavior replaced

| Former request | Frontend behavior |
| --- | --- |
| `GET /api/products?search=...` | Search bundled product names and keywords |
| `GET /api/cart-items?expand=product` | Load saved cart entries and product details |
| `POST /api/cart-items` | Add to a product quantity in the saved cart |
| `PUT /api/cart-items/:productId` | Save quantity or delivery option changes |
| `DELETE /api/cart-items/:productId` | Remove the item from the saved cart |
| `GET /api/delivery-options?expand=estimatedDeliveryTime` | Return the same three options with computed delivery dates |
| `GET /api/payment-summary` | Calculate item, shipping, tax, and total amounts |
| `GET /api/orders?expand=products` | Load saved orders with catalog product details |
| `POST /api/orders` | Create a local demo order and clear the cart |
| `GET /api/orders/:orderId?expand=products` | Look up a saved order for tracking and chatbot queries |

The backend's `POST /api/reset` endpoint was not used by the frontend and has no
client-side equivalent. The storefront keeps its original sample cart and
orders the first time it is opened; changes persist in that browser until its
site data is cleared.

## GitHub Pages

The repository is `GENESlS/react`, so the Vite base path is configured as
`/react/`. A GitHub Actions workflow builds `ecommerce-project-ts` and deploys
its `dist` directory. Enable **Settings → Pages → Build and deployment →
GitHub Actions** in the repository to publish it. The Pages 404 fallback keeps
BrowserRouter links and direct route visits working.

Build locally with:

```sh
npm run build
```

## Demo limitations

The frontend can demonstrate browsing, cart changes, delivery choices, order
creation, and local order tracking, but it does not process a real payment,
reserve or verify inventory, submit contact messages, send email, or retrieve
carrier tracking updates. Orders and cart data are private to one browser and
are not shared across devices or users. Those functions require a real backend
and appropriate payment, email, inventory, and shipping services.
