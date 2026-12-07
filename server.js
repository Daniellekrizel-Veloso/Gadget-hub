mkdir -p public/images && touch package.json server.js public/index.html public/styles.css public/app.js && npm init -y && npm install express
You sent
const express = require('express');
const path = require('path');
const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.static(path.join(__dirname, 'public')));
app.use(express.json());

const products = [
  { id: 1, name: 'Wireless Bluetooth Speaker', price: 1499, category: 'Audio', image: 'https://unsplash.com' },
  { id: 2, name: 'Noise Cancelling Headphones', price: 3299, category: 'Audio', image: 'https://unsplash.com' },
  { id: 3, name: 'Smart Fitness Watch', price: 2499, category: 'Wearables', image: 'https://unsplash.com' },
  { id: 4, name: 'Mechanical Gaming Keyboard', price: 2899, category: 'Accessories', image: 'https://unsplash.com' },
  { id: 5, name: 'Ergonomic Wireless Mouse', price: 999, category: 'Accessories', image: 'https://unsplash.com' },
  { id: 6, name: 'Portable Power Bank 20000mAh', price: 1299, category: 'Power', image: 'https://unsplash.com' }
];

app.get('/api/products', (req, res) => {
  res.json(products);
});

app.listen(PORT, () => {
  console.log(Gadget Hub server running on http://localhost:${PORT});
});