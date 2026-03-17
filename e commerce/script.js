/* ============================================
   BREW HAVEN – script.js
   Cart, navigation, product rendering logic
   ============================================ */

// ============================================
// PRODUCT DATA
// ============================================
const products = [
  {
    id: 1,
    name: "Cappuccino",
    category: "coffee",
    price: 120,
    description: "A classic Italian espresso-based drink topped with thick, velvety steamed milk foam. Made with our single-origin Coorg beans, it's rich, balanced, and warming every sip.",
    image: "https://images.unsplash.com/photo-1572442388796-11668a67e53d?w=600&q=80",
    featured: true
  },

  {
    id: 3,
    name: "Espresso",
    category: "coffee",
    price: 100,
    description: "A concentrated shot of pure coffee brilliance. Bold, aromatic, and finished in seconds — the way every great coffee moment starts.",
    image: "https://images.unsplash.com/photo-1510591509098-f4fdc6d0ff04?w=600&q=80",
    featured: false
  },
  {
    id: 4,
    name: "Cold Brew",
    category: "coffee",
    price: 160,
    description: "Steeped for 18 hours in cold water, our cold brew is smooth, low-acid, and intensely flavourful. Served over ice for the perfect slow afternoon.",
    image: "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=600&q=80",
    featured: true
  },
  {
    id: 5,
    name: "Veg Sandwich",
    category: "snacks",
    price: 150,
    description: "Freshly grilled sandwich loaded with seasonal vegetables, melted cheese, and a house-made herb spread. Simple, satisfying, and made to order.",
    image: "https://images.unsplash.com/photo-1528735602780-2552fd46c7af?w=600&q=80",
    featured: false
  },
  {
    id: 7,
    name: "Chocolate Croissant",
    category: "desserts",
    price: 180,
    description: "Baked fresh every morning, our chocolate croissant is flaky, buttery, and filled with Belgian dark chocolate. A moment of pure, simple joy.",
    image: "https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=600&q=80",
    featured: true
  },
  
];

// ============================================
// CART STATE
// ============================================
let cart = JSON.parse(localStorage.getItem('brewhaven_cart')) || [];

function saveCart() {
  localStorage.setItem('brewhaven_cart', JSON.stringify(cart));
}

function getCartCount() {
  return cart.reduce((sum, item) => sum + item.qty, 0);
}

function updateCartBadge() {
  document.getElementById('cartBadge').textContent = getCartCount();
}

// ============================================
// NAVIGATION
// ============================================
function showPage(pageName) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  const target = document.getElementById('page-' + pageName);
  if (target) {
    target.classList.add('active');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // Close mobile nav
  document.getElementById('navLinks').classList.remove('open');

  // Render page-specific content
  if (pageName === 'menu') renderMenu('all');
  if (pageName === 'cart') renderCart();
  if (pageName === 'home') renderFeatured();
}

// Hamburger toggle
document.getElementById('hamburger').addEventListener('click', () => {
  document.getElementById('navLinks').classList.toggle('open');
});

// ============================================
// TOAST
// ============================================
function showToast(msg) {
  const toast = document.getElementById('toast');
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2500);
}

// ============================================
// PRODUCT CARD HTML
// ============================================
function createProductCard(product) {
  const categoryLabel = product.category.charAt(0).toUpperCase() + product.category.slice(1);
  return `
    <div class="product-card" data-category="${product.category}">
      <img src="${product.image}" alt="${product.name}" loading="lazy" />
      <div class="product-card-body">
        <p class="product-category-tag">${categoryLabel}</p>
        <h3>${product.name}</h3>
        <p class="product-price">₹${product.price}</p>
        <div class="card-actions">
          <button class="btn-cart" onclick="addToCart(${product.id})">Add to Cart</button>
          <button class="btn-view" onclick="showProductDetail(${product.id})">View</button>
        </div>
      </div>
    </div>
  `;
}

// ============================================
// FEATURED (HOME)
// ============================================
function renderFeatured() {
  const featured = products.filter(p => p.featured);
  const grid = document.getElementById('featuredGrid');
  if (!grid) return;
  grid.innerHTML = featured.map(createProductCard).join('');
}

// ============================================
// MENU PAGE
// ============================================
function renderMenu(filter) {
  const grid = document.getElementById('productsGrid');
  if (!grid) return;
  const filtered = filter === 'all' ? products : products.filter(p => p.category === filter);
  grid.innerHTML = filtered.map(createProductCard).join('');
}

function filterMenu(category, btn) {
  document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
  btn.classList.add('active');
  renderMenu(category);
}

// ============================================
// PRODUCT DETAIL PAGE
// ============================================
function showProductDetail(id) {
  const product = products.find(p => p.id === id);
  if (!product) return;
  showPage('product');

  const categoryLabel = product.category.charAt(0).toUpperCase() + product.category.slice(1);

  document.getElementById('productDetailContent').innerHTML = `
    <img src="${product.image}" alt="${product.name}" />
    <div class="detail-meta">
      <p class="section-tag">${categoryLabel}</p>
      <h1>${product.name}</h1>
      <p class="detail-price">₹${product.price}</p>
      <p class="detail-desc">${product.description}</p>
      <div class="qty-selector">
        <button class="qty-btn" onclick="changeDetailQty(-1)">−</button>
        <input class="qty-num" id="detailQty" type="number" value="1" min="1" max="20" readonly />
        <button class="qty-btn" onclick="changeDetailQty(1)">+</button>
      </div>
      <button class="btn-primary" onclick="addToCartWithQty(${product.id})">Add to Cart</button>
    </div>
  `;
}

function changeDetailQty(delta) {
  const input = document.getElementById('detailQty');
  if (!input) return;
  const newVal = Math.max(1, parseInt(input.value) + delta);
  input.value = newVal;
}

function addToCartWithQty(id) {
  const qty = parseInt(document.getElementById('detailQty').value) || 1;
  const product = products.find(p => p.id === id);
  if (!product) return;
  const existing = cart.find(i => i.id === id);
  if (existing) {
    existing.qty += qty;
  } else {
    cart.push({ id: product.id, name: product.name, price: product.price, image: product.image, qty });
  }
  saveCart();
  updateCartBadge();
  showToast(`${product.name} added to cart ☕`);
}

// ============================================
// ADD TO CART (from card)
// ============================================
function addToCart(id) {
  const product = products.find(p => p.id === id);
  if (!product) return;
  const existing = cart.find(i => i.id === id);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ id: product.id, name: product.name, price: product.price, image: product.image, qty: 1 });
  }
  saveCart();
  updateCartBadge();
  showToast(`${product.name} added to cart ☕`);
}

// ============================================
// CART PAGE
// ============================================
function renderCart() {
  const itemsEl = document.getElementById('cartItems');
  const summaryEl = document.getElementById('cartSummary');
  if (!itemsEl || !summaryEl) return;

  if (cart.length === 0) {
    itemsEl.innerHTML = `
      <div class="cart-empty">
        <h3>Your cart is empty</h3>
        <p>Looks like you haven't added anything yet.</p>
        <button class="btn-primary" onclick="showPage('menu')">Browse Menu</button>
      </div>
    `;
    summaryEl.innerHTML = '';
    return;
  }

  itemsEl.innerHTML = cart.map(item => `
    <div class="cart-item">
      <img src="${item.image}" alt="${item.name}" />
      <div>
        <p class="cart-item-name">${item.name}</p>
        <p class="cart-item-price">₹${item.price} each</p>
      </div>
      <div class="cart-item-actions">
        <div class="ci-qty">
          <button class="ci-qty-btn" onclick="updateCartQty(${item.id}, -1)">−</button>
          <span class="ci-qty-num">${item.qty}</span>
          <button class="ci-qty-btn" onclick="updateCartQty(${item.id}, 1)">+</button>
        </div>
        <button class="btn-remove" onclick="removeCartItem(${item.id})">✕ Remove</button>
      </div>
    </div>
  `).join('');

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const tax = Math.round(subtotal * 0.05);
  const total = subtotal + tax;

  summaryEl.innerHTML = `
    <h3>Order Summary</h3>
    <div class="summary-row"><span>Subtotal</span><span>₹${subtotal}</span></div>
    <div class="summary-row"><span>GST (5%)</span><span>₹${tax}</span></div>
    <div class="summary-total"><span>Total</span><span>₹${total}</span></div>
    <button class="btn-primary" style="width:100%" onclick="checkout()">Proceed to Checkout</button>
    <p style="text-align:center;font-size:0.75rem;color:var(--muted);margin-top:0.8rem;">Free delivery within 3 km</p>
  `;
}

function updateCartQty(id, delta) {
  const item = cart.find(i => i.id === id);
  if (!item) return;
  item.qty = Math.max(1, item.qty + delta);
  saveCart();
  updateCartBadge();
  renderCart();
}

function removeCartItem(id) {
  cart = cart.filter(i => i.id !== id);
  saveCart();
  updateCartBadge();
  renderCart();
}

function checkout() {
  cart = [];
  saveCart();
  updateCartBadge();
  const cartItems = document.getElementById('cartItems');
  const cartSummary = document.getElementById('cartSummary');
  if (cartItems) cartItems.innerHTML = `
    <div class="cart-empty">
      <h3>Order placed! 🎉</h3>
      <p>Thank you for your order. We'll have it ready shortly.</p>
      <button class="btn-primary" onclick="showPage('home')" style="margin-top:1rem;">Back to Home</button>
    </div>
  `;
  if (cartSummary) cartSummary.innerHTML = '';
}

// ============================================
// CONTACT FORM
// ============================================
function submitContact() {
  const name = document.getElementById('contactName').value.trim();
  const email = document.getElementById('contactEmail').value.trim();
  const msg = document.getElementById('contactMessage').value.trim();

  if (!name || !email || !msg) {
    alert('Please fill in all fields.');
    return;
  }

  document.getElementById('formSuccess').style.display = 'block';
  document.getElementById('contactName').value = '';
  document.getElementById('contactEmail').value = '';
  document.getElementById('contactMessage').value = '';

  setTimeout(() => {
    document.getElementById('formSuccess').style.display = 'none';
  }, 4000);
}

// ============================================
// INIT
// ============================================
document.addEventListener('DOMContentLoaded', () => {
  updateCartBadge();
  renderFeatured();
});
