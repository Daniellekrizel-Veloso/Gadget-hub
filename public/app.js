let allProducts = [];
let cart = [];

const productGrid = document.getElementById('product-grid');
const filterBtns = document.querySelectorAll('.filter-btn');
const cartBtn = document.getElementById('cart-btn');
const cartModal = document.getElementById('cart-modal');
const closeCart = document.getElementById('close-cart');
const cartItemsEl = document.getElementById('cart-items');
const cartCountEl = document.getElementById('cart-count');
const cartTotalEl = document.getElementById('cart-total');
const checkoutBtn = document.getElementById('checkout-btn');

async function loadProducts() {
  const res = await fetch('/api/products');
  allProducts = await res.json();
  renderProducts(allProducts);
}

function renderProducts(products) {
  productGrid.innerHTML = products.map(product => `
    <div class="card">
      <img src="${product.image}" alt="${product.name}" />
      <div class="card-body">
        <span class="category">${product.category}</span>
        <h3>${product.name}</h3>
        <p class="price">₱${product.price.toLocaleString()}</p>
        <button class="add-btn" onclick="addToCart(${product.id})">Add to Cart</button>
      </div>
    </div>
  `).join('');
}

filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    filterBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const category = btn.dataset.category;
    if (category === 'All') {
      renderProducts(allProducts);
    } else {
      renderProducts(allProducts.filter(p => p.category === category));
    }
  });
});

function addToCart(id) {
  const item = allProducts.find(p => p.id === id);
  if (item) {
    cart.push(item);
    updateCartUI();
  }
}

function removeFromCart(index) {
  cart.splice(index, 1);
  updateCartUI();
}

function updateCartUI() {
  cartCountEl.textContent = cart.length;
  const total = cart.reduce((sum, item) => sum + item.price, 0);
  cartTotalEl.textContent = total.toLocaleString();

  if (cart.length === 0) {
    cartItemsEl.innerHTML = '<p>Your cart is empty.</p>';
  } else {
    cartItemsEl.innerHTML = cart.map((item, idx) => `
      <div class="cart-item">
        <div>
          <strong>${item.name}</strong><br />
          <small>₱${item.price.toLocaleString()}</small>
        </div>
        <button class="remove-btn" onclick="removeFromCart(${idx})">Remove</button>
      </div>
    `).join('');
  }
}

cartBtn.addEventListener('click', () => cartModal.classList.remove('hidden'));
closeCart.addEventListener('click', () => cartModal.classList.add('hidden'));

checkoutBtn.addEventListener('click', () => {
  if (cart.length === 0) {
    alert('Your cart is empty!');
    return;
  }
  alert('Thank you for shopping at Gadget Hub! Order placed.');
  cart = [];
  updateCartUI();
  cartModal.classList.add('hidden');
});

loadProducts();