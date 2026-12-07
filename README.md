# Gadget Hub

An online gadget shop where COBOL does the business calculations.

Flow: Browser UI -> Node.js API -> compiled GnuCOBOL program -> result back to the UI

## Products

| Product | Price | Starting stock |
| --- | --- | --- |
| Wireless earbuds | $89.00 | 15 |
| Smartwatch | $249.00 | 8 |
| Power bank | $35.00 | 20 |
| Bluetooth speaker | $59.00 | 12 |

## How it works

- **UI (index.html, styles.css, app.js):** shows the products, prices and stock. The customer adds items to a basket. When "Place order" is clicked, the basket is sent to the API.
- **API (server.js):** receives POST /api/checkout, checks the request, and passes each product's quantity, price and stock to the COBOL program. It updates stock only after COBOL returns a valid result.
- **COBOL (backend/shop.cbl):** does the business logic.
  - Rejects negative quantities
  - Rejects orders that exceed available stock
  - Rejects an empty basket
  - Calculates the remaining stock and the subtotal
  - Applies a 10% discount when the subtotal is over $200
  - Returns the subtotal, discount and total to the API

## Examples

- 1 Smartwatch: subtotal $249.00, discount $24.90, total $224.10
- 2 Wireless earbuds: subtotal $178.00, no discount, total $178.00

## API routes

- GET /api/status checks that COBOL is connected
- GET /api/products returns the product list
- POST /api/checkout places an order
- POST /api/reset restores the starting stock

## Run it in GitHub Codespaces

npm run build:cobol
npm start

Open port 4173

## Credits

Built from the Corner Shop classroom template by emaximus21. The product catalog, 10% discount rule over $200, and custom Gadget Hub storefront design were customized and implemented by Danielle Krizel S. Veloso.
