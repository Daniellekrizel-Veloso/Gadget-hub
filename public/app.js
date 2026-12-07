const previewProducts = [
  {
    id: 'wireless-earbuds',
    name: 'Wireless earbuds',
    priceCents: 8900,
    stock: 15,
    image: 'images/Wireless-earbuds.jpg',
    description: 'Crisp sound, all-day battery.'
  },
  {
    id: 'smartwatch',
    name: 'Smartwatch',
    priceCents: 24900,
    stock: 8,
    image: 'images/Smartwatch.jpg',
    description: 'Track your day on your wrist.'
  },
  {
    id: 'power-bank',
    name: 'Power Bank',
    priceCents: 3500,
    stock: 20,
    image: 'images/Power-Bank.jpg',
    description: 'Charge anywhere, anytime.'
  },
  {
    id: 'bluetooth-speaker',
    name: 'Bluetooth speaker',
    priceCents: 5900,
    stock: 12,
    image: 'images/Bluetooth-speaker.jpg',
    description: 'Big sound, pocket size.'
  }
];

let products = previewProducts.map(function (product) { return Object.assign({}, product); });
const startingStock = new Map(previewProducts.map(function (product) { return [product.id, product.stock]; }));
const basket = new Map();
let backendReady = false;
let ordering = false;

const productList = document.querySelector('#product-list');
const basketItems = document.querySelector('#basket-items');
const placeOrderButton = document.querySelector('#place-order');
const resetStockButton = document.querySelector('#reset-stock');
const resetStatus = document.querySelector('#reset-status');
const checkoutMessage = document.querySelector('#checkout-message');
const connectionStatus = document.querySelector('#connection-status');
const previewNotice = document.querySelector('#preview-notice');
const receipt = document.querySelector('#receipt');

function formatMoney(cents) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(cents / 100);
}

function findPreview(id) {
  return previewProducts.find(function (item) { return item.id === id; });
}

function renderProducts() {
  productList.replaceChildren.apply(productList, products.map(function (product) {
    const preview = findPreview(product.id);
    const article = document.createElement('article');
    article.className = 'product';

    const image = document.createElement('img');
    image.className = 'product-image';
    image.src = product.image || preview.image;
    image.alt = product.name;
    image.loading = 'lazy';

    const copy = document.createElement('div');
    copy.className = 'product-copy';
    const name = document.createElement('h3');
    name.textContent = product.name;
    const description = document.createElement('p');
    description.textContent = preview ? preview.description : '';
    const meta = document.createElement('div');
    meta.className = 'product-meta';
    const price = document.createElement('span');
    price.textContent = formatMoney(product.priceCents);
    const stock = document.createElement('span');
    stock.textContent = product.stock + ' in stock';
    if (product.stock < 5) stock.className = 'stock-low';
    meta.append(price, stock);
    copy.append(name, description, meta);

    const addButton = document.createElement('button');
    addButton.className = 'add-button';
    addButton.type = 'button';
    addButton.textContent = 'Add to basket';
    addButton.disabled = product.stock === 0 || (basket.get(product.id) || 0) >= product.stock;
    addButton.addEventListener('click', function () {
      basket.set(product.id, (basket.get(product.id) || 0) + 1);
      checkoutMessage.textContent = '';
      receipt.hidden = true;
      render();
    });

    article.append(image, copy, addButton);
    return article;
  }));
}

function renderBasket() {
  const entries = Array.from(basket.entries()).filter(function (entry) { return entry[1] > 0; });
  document.querySelector('#basket-count').textContent = String(entries.reduce(function (sum, entry) { return sum + entry[1]; }, 0));
  const total = entries.reduce(function (sum, entry) {
    const product = products.find(function (item) { return item.id === entry[0]; });
    return sum + product.priceCents * entry[1];
  }, 0);
  document.querySelector('#basket-total').textContent = formatMoney(total);

  if (entries.length === 0) {
    basketItems.innerHTML = '<p class="empty-state">Your basket is empty.</p>';
  } else {
    basketItems.replaceChildren.apply(basketItems, entries.map(function (entry) {
      const id = entry[0];
      const quantity = entry[1];
      const product = products.find(function (item) { return item.id === id; });
      const row = document.createElement('div');
      row.className = 'basket-line';
      const label = document.createElement('div');
      const name = document.createElement('div');
      name.className = 'basket-line-name';
      name.textContent = product.name;
      const subtotal = document.createElement('div');
      subtotal.className = 'basket-line-sub';
      subtotal.textContent = formatMoney(product.priceCents * quantity);
      label.append(name, subtotal);

      const controls = document.createElement('div');
      controls.className = 'quantity-controls';
      const decrement = document.createElement('button');
      decrement.type = 'button';
      decrement.textContent = '-';
      decrement.setAttribute('aria-label', 'Remove one ' + product.name);
      decrement.addEventListener('click', function () { changeQuantity(id, -1); });
      const count = document.createElement('span');
      count.textContent = String(quantity);
      const increment = document.createElement('button');
      increment.type = 'button';
      increment.textContent = '+';
      increment.setAttribute('aria-label', 'Add one ' + product.name);
      increment.disabled = quantity >= product.stock;
      increment.addEventListener('click', function () { changeQuantity(id, 1); });
      controls.append(decrement, count, increment);
      row.append(label, controls);
      return row;
    }));
  }
  placeOrderButton.disabled = !backendReady || ordering || entries.length === 0;
  resetStockButton.disabled = !backendReady || ordering;
}

function changeQuantity(id, change) {
  const next = (basket.get(id) || 0) + change;
  if (next <= 0) basket.delete(id);
  else basket.set(id, next);
  checkoutMessage.textContent = '';
  receipt.hidden = true;
  render();
}

function render() {
  renderProducts();
  renderBasket();
  const sold = products.reduce(function (sum, product) {
    return sum + startingStock.get(product.id) - product.stock;
  }, 0);
  document.querySelector('#items-sold').textContent = String(sold);
}

async function connectToApi() {
  if (window.location.protocol === 'file:') {
    previewNotice.hidden = false;
    previewNotice.textContent = 'Browser-only preview. Checkout is disabled here; open the Codespace app to use the API and GnuCOBOL backend.';
    render();
    return;
  }

  try {
    const responses = await Promise.all([fetch('/api/status'), fetch('/api/products')]);
    const statusResponse = responses[0];
    const productsResponse = responses[1];
    const status = await statusResponse.json();
    const catalog = await productsResponse.json();
    if (Array.isArray(catalog.products)) {
      products = catalog.products.map(function (product) { return Object.assign({}, product); });
    }
    backendReady = statusResponse.ok && status.cobolConnected === true;
    resetStockButton.disabled = !backendReady;
    if (!backendReady) {
      connectionStatus.textContent = (status.error || 'COBOL checkout is unavailable.') + ' ' + (status.fix || 'Build the COBOL program.');
      connectionStatus.hidden = false;
    }
  } catch (error) {
    backendReady = false;
    connectionStatus.textContent = 'Shop API unavailable. Start the server with npm start.';
    connectionStatus.hidden = false;
  }
  render();
}

resetStockButton.addEventListener('click', async function () {
  if (!backendReady || ordering) return;
  ordering = true;
  resetStatus.textContent = '';
  checkoutMessage.textContent = '';
  receipt.hidden = true;
  try {
    const response = await fetch('/api/reset', { method: 'POST' });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || 'Could not reset stock.');
    products = result.products;
    basket.clear();
    resetStatus.textContent = 'Stock restored to starting levels.';
  } catch (error) {
    resetStatus.textContent = 'Stock was not reset. ' + error.message;
  } finally {
    ordering = false;
    render();
  }
});

placeOrderButton.addEventListener('click', async function () {
  if (!backendReady || ordering || basket.size === 0) return;
  ordering = true;
  checkoutMessage.textContent = '';
  receipt.hidden = true;
  renderBasket();
  try {
    const response = await fetch('/api/checkout', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        items: Array.from(basket.entries()).map(function (entry) {
          return { id: entry[0], quantity: entry[1] };
        })
      })
    });
    const result = await response.json();
    if (!response.ok) {
      throw new Error([result.error, result.detail, result.fix].filter(Boolean).join(' '));
    }

    products = result.products.map(function (product) { return Object.assign({}, product); });
    basket.clear();

    const receiptBox = document.querySelector('#receipt-items');
    receiptBox.replaceChildren();
    function addRow(text, cents) {
      const row = document.createElement('div');
      row.className = 'receipt-row';
      const label = document.createElement('span');
      label.textContent = text;
      const amount = document.createElement('span');
      amount.textContent = formatMoney(cents);
      row.append(label, amount);
      receiptBox.append(row);
    }
    result.items.forEach(function (item) {
      addRow(item.name + ' x ' + item.quantity, item.lineTotalCents);
    });
    addRow('Subtotal', result.subtotalCents);
    if (result.discountCents > 0) addRow('10% Discount', -result.discountCents);
    document.querySelector('#receipt-total').textContent = formatMoney(result.totalCents);
    receipt.hidden = false;
  } catch (error) {
    checkoutMessage.textContent = 'Order not placed. ' + error.message + ' Stock has not been changed.';
  } finally {
    ordering = false;
    render();
  }
});

render();
connectToApi();