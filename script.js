/* -------------------------
        Product data 
   ------------------------- */

const products = [
  /* ------------------- VINYLS ------------------- */
  { 
    id: 'bleach-v1', 
    title: 'Bleach OST — Vinyl', 
    anime: 'Bleach', 
    type:'vinyl', 
    price:45.00, 
    img:'Assets/Bleach All OST.png' 
  },
  { 
    id: 'jojo-v1', 
    title: 'JoJo Part 5 — O.S.T Overture', 
    anime: 'JoJo', 
    type:'vinyl', 
    price:59.99, 
    img:'Assets/JOJO PART 5 ALL OST.webp' 
  },
  { 
    id: 'naruto-v1', 
    title: 'Naruto Symphonic Experience — Vinyl', 
    anime: 'Naruto', 
    type:'vinyl', 
    price:39.99, 
    img:'Assets/Naruto All OST.webp' 
  },
  { 
    id: 'jjk-v1', 
    title: 'Jujutsu Kaisen — Deluxe OST (5xLP)', 
    anime: 'Jujutsu Kaisen', 
    type:'vinyl', 
    price:129.00, 
    img:'Assets/JJK OST.webp' 
  },

  /* ------------------- CDs ------------------- */
  { 
    id: 'hxh-cd1', 
    title: 'Hunter x Hunter — OST CD', 
    anime: 'Hunter x Hunter', 
    type:'cd', 
    price:22.00, 
    img:'Assets/HunterXHunter CD.jpg' 
  },
  { 
    id: 'aot-cd1', 
    title: 'Attack on Titan — OST CD', 
    anime: 'Attack on Titan', 
    type:'cd', 
    price:25.00, 
    img:'Assets/AOT CD.jpg'
  },
  { 
    id: 'ds-cd1', 
    title: 'Demon Slayer — OST CD', 
    anime: 'Demon Slayer', 
    type:'cd', 
    price:24.00, 
    img:'Assets/Demon Slayer CD.jpg' 
  },

  /* ------------------- COLLECTIBLES ------------------- */
  { 
    id: 'mha-fig1', 
    title: 'My Hero Academia — Deku Figurine', 
    anime: 'My Hero Academia', 
    type:'collectible', 
    price:55.00, 
    img:'Assets/My Hero Deku Figurine.jpg' 
  },
  { 
    id: 'naruto-lee-fig1', 
    title: 'Naruto — Rock Lee Figurine', 
    anime: 'Naruto', 
    type:'collectible', 
    price:48.00, 
    img:'Assets/Naruto Rock Lee Figurine.jpg' 
  }
];

/* Persisted cart (localStorage) */
let cart = JSON.parse(localStorage.getItem('sg_cart') || '[]');
function saveCart(){ localStorage.setItem('sg_cart', JSON.stringify(cart)); updateCartCount(); }

/* Update footer year */
document.querySelectorAll('#year, #year2').forEach(el => el && (el.textContent = new Date().getFullYear()));

/* On DOM ready */
document.addEventListener('DOMContentLoaded', () => {
  updateCartCount();
  if (document.getElementById('products-grid')) renderProducts();
  if (document.getElementById('cart-items')) renderCart();
  if (document.getElementById('checkout-items')) renderCheckoutSummary();
  bindCommonEvents();
});

/* Update cart count in header (reads across pages) */
function updateCartCount(){
  const count = cart.reduce((acc, it) => acc + it.qty, 0);
  document.querySelectorAll('#cart-count, #cart-count-2').forEach(el => el && (el.textContent = count));
}

/* Render products on products.html */
function renderProducts(){
  const grid = document.getElementById('products-grid');
  if (!grid) return;
  grid.innerHTML = '';
  products.forEach(p => {
    const card = document.createElement('article');
    card.className = 'product-card';
    card.innerHTML = `
      <img src="${p.img}" alt="${p.title} cover" onerror="this.src='https://via.placeholder.com/400x300?text=Image+missing'">
      <h4>${p.title}</h4>
      <p class="muted">${p.anime} — ${p.type.toUpperCase()}</p>
      <p>$${p.price.toFixed(2)}</p>
      <div class="product-actions">
        <button class="btn add-to-cart" data-id="${p.id}">Add to Cart</button>
        <button class="btn alt details-btn" data-id="${p.id}">Details</button>
      </div>
    `;
    grid.appendChild(card);
  });

  // DETAILS BUTTON HANDLING
grid.addEventListener("click", (e) => {
  if (e.target && e.target.matches(".details-btn")) {
    const id = e.target.dataset.id;
    const product = products.find(p => p.id === id);
    openProductModal(product);
  }
});

  // Event delegation: add to cart
  grid.addEventListener('click', (e) => {
    if (e.target && e.target.matches('.add-to-cart')){
      const id = e.target.dataset.id;
      addToCart(id);
    }
  });

  // Filters
  const search = document.getElementById('search');
  const typeFilter = document.getElementById('type-filter');
  if (search) search.addEventListener('input', applyFilters);
  if (typeFilter) typeFilter.addEventListener('change', applyFilters);
}

/* Apply simple search/type filters */
function applyFilters(){
  const q = (document.getElementById('search')?.value || '').toLowerCase();
  const type = document.getElementById('type-filter')?.value || 'all';
  const filtered = products.filter(p => {
    const matchQ = p.title.toLowerCase().includes(q) || p.anime.toLowerCase().includes(q);
    const matchType = type === 'all' || p.type === type;
    return matchQ && matchType;
  });
  const grid = document.getElementById('products-grid');
  if (!grid) return;
  grid.innerHTML = '';
  filtered.forEach(p => {
    const card = document.createElement('article');
    card.className = 'product-card';
    card.innerHTML = `
      <img src="${p.img}" alt="${p.title} cover" onerror="this.src='https://via.placeholder.com/400x300?text=Image+missing'">
      <h4>${p.title}</h4>
      <p class="muted">${p.anime} — ${p.type.toUpperCase()}</p>
      <p>$${p.price.toFixed(2)}</p>
      <div class="product-actions">
        <button class="btn add-to-cart" data-id="${p.id}">Add to Cart</button>
        <a class="btn alt" href="products.html#">Details</a>
      </div>
    `;
    grid.appendChild(card);
  });
}

/* Add to cart */
function addToCart(id){
  const prod = products.find(p => p.id === id);
  if (!prod) return;
  const existing = cart.find(item => item.id === id);
  if (existing) existing.qty++;
  else cart.push({ id, title: prod.title, price: prod.price, qty: 1 });
  saveCart();
  showToast(`${prod.title} added to cart.`);
}

/* Toast message */
function showToast(msg){
  const s = document.createElement('div');
  s.textContent = msg;
  s.style.position = 'fixed';
  s.style.right = '1rem';
  s.style.bottom = '1rem';
  s.style.background = '#222';
  s.style.color = '#fff';
  s.style.padding = '0.5rem 1rem';
  s.style.borderRadius = '8px';
  s.style.zIndex = '9999';
  document.body.appendChild(s);
  setTimeout(()=> s.remove(), 1800);
}

/* Render cart page */
function renderCart(){
  const tbody = document.getElementById('cart-items');
  if (!tbody) return;
  tbody.innerHTML = '';
  cart.forEach(item => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${item.title}</td>
      <td>$${item.price.toFixed(2)}</td>
      <td><input class="qty" data-id="${item.id}" type="number" min="1" value="${item.qty}"></td>
      <td>$${(item.price * item.qty).toFixed(2)}</td>
      <td><button class="btn remove-item" data-id="${item.id}">Remove</button></td>
    `;
    tbody.appendChild(tr);
  });

  // Quantity change handler
  tbody.addEventListener('input', (e) => {
    if (e.target && e.target.matches('.qty')){
      const id = e.target.dataset.id;
      const val = parseInt(e.target.value, 10);
      if (Number.isNaN(val) || val < 1) return;
      const item = cart.find(i => i.id === id);
      if (item) item.qty = val;
      saveCart();
      renderCart();
    }
  });

  // Remove item handler
  tbody.addEventListener('click', (e) => {
    if (e.target && e.target.matches('.remove-item')){
      const id = e.target.dataset.id;
      cart = cart.filter(i => i.id !== id);
      saveCart();
      renderCart();
    }
  });

  // Clear cart button
  const clearBtn = document.getElementById('clear-cart');
  clearBtn && clearBtn.addEventListener('click', () => {
    cart = [];
    saveCart();
    renderCart();
  });

  calculateTotals();
}

/* Calculate totals */
function calculateTotals(){
  const subtotal = cart.reduce((s, it) => +(s + it.price * it.qty).toFixed(2), 0.00);
  let discount = 0;
  if (subtotal >= 100) discount = +(subtotal * 0.10).toFixed(2);
  const taxable = +(subtotal - discount).toFixed(2);
  const taxRate = 0.075;
  const tax = +(taxable * taxRate).toFixed(2);
  const total = +(taxable + tax).toFixed(2);

  const subEl = document.getElementById('subtotal');
  const discEl = document.getElementById('discount');
  const taxEl = document.getElementById('tax');
  const totEl = document.getElementById('total');

  subEl && (subEl.textContent = subtotal.toFixed(2));
  discEl && (discEl.textContent = discount.toFixed(2));
  taxEl && (taxEl.textContent = tax.toFixed(2));
  totEl && (totEl.textContent = total.toFixed(2));

  localStorage.setItem('sg_cart_totals', JSON.stringify({ subtotal, discount, tax, total }));
}

/* Render checkout summary */
function renderCheckoutSummary(){
  const container = document.getElementById('checkout-items');
  if (!container) return;
  const totals = JSON.parse(localStorage.getItem('sg_cart_totals') || '{"subtotal":0,"discount":0,"tax":0,"total":0}');
  container.innerHTML = `
    <p>Items in cart: ${cart.reduce((acc,it)=>acc+it.qty,0)}</p>
    <p>Subtotal: $${totals.subtotal.toFixed(2)}</p>
    <p>Discount: $${totals.discount.toFixed(2)}</p>
    <p>Tax: $${totals.tax.toFixed(2)}</p>
    <p class="total">Total: $${totals.total.toFixed(2)}</p>
  `;
}

/* Common event bindings (checkout, login, register) */
function bindCommonEvents(){
  // Checkout confirm
  const confirmBtn = document.getElementById('confirm-btn');
  const cancelBtn = document.getElementById('cancel-btn');
  if (confirmBtn){
    confirmBtn.addEventListener('click', () => {
      const name = document.getElementById('ship-name').value.trim();
      const address = document.getElementById('ship-address').value.trim();
      const email = document.getElementById('ship-email').value.trim();
      const feedback = document.getElementById('checkout-feedback');

      if (!name || !address || !isValidEmail(email)) {
        feedback.textContent = 'Please fill in all required fields with valid information.';
        feedback.style.color = 'red';
        return;
      }
      feedback.style.color = 'green';
      feedback.textContent = 'Order confirmed! Thank you — a confirmation email will be sent shortly.';
      cart = [];
      saveCart();
      localStorage.setItem('sg_cart_totals', JSON.stringify({ subtotal:0, discount:0, tax:0, total:0 }));
      setTimeout(()=> window.location.href = 'index.html', 1800);
    });
  }
  if (cancelBtn){
    cancelBtn.addEventListener('click', () => {
      document.getElementById('checkout-form').reset();
      document.getElementById('checkout-feedback').textContent = 'Checkout cancelled.';
    });
  }

  // Login form (demo)
  const loginBtn = document.getElementById('login-btn');
  if (loginBtn) loginBtn.addEventListener('click', () => {
    const u = document.getElementById('login-username').value.trim();
    const p = document.getElementById('login-password').value.trim();
    const fb = document.getElementById('login-feedback');
    if (!u || !p) { fb.textContent = 'Username and password are required.'; fb.style.color = 'red'; return; }
    fb.style.color = 'green';
    fb.textContent = `Welcome back, ${u}!`;
    setTimeout(()=> window.location.href = 'index.html', 900);
  });

  // Register (demo validation)
  const regBtn = document.getElementById('register-btn');
  if (regBtn) regBtn.addEventListener('click', () => {
    const name = document.getElementById('reg-name').value.trim();
    const email = document.getElementById('reg-email').value.trim();
    const user = document.getElementById('reg-username').value.trim();
    const pw = document.getElementById('reg-password').value;
    const pwc = document.getElementById('reg-password-confirm').value;
    const fb = document.getElementById('register-feedback');

    if (!name || !isValidEmail(email) || !user || !pw) { fb.textContent = 'Please complete all required fields correctly.'; fb.style.color = 'red'; return; }
    if (pw !== pwc) { fb.textContent = 'Passwords do not match.'; fb.style.color = 'red'; return; }
    fb.style.color = 'green';
    fb.textContent = `Account created for ${user} (demo). Redirecting...`;
    setTimeout(()=> window.location.href = 'index.html', 900);
  });

  // Mobile menu toggle (basic)
  const mobileBtn = document.getElementById('mobile-menu-btn');
  if (mobileBtn){
    mobileBtn.addEventListener('click', () => {
      const nav = document.querySelector('.main-nav');
      if (!nav) return;
      if (nav.style.display === 'block') nav.style.display = '';
      else nav.style.display = 'block';
    });
  }
}

/* ============================
   PRODUCT DETAILS MODAL SYSTEM
   ============================ */

function openProductModal(product) {
  const modal = document.getElementById("product-modal");
  document.getElementById("modal-img").src = product.img;
  document.getElementById("modal-title").textContent = product.title;
  document.getElementById("modal-anime").textContent = `Anime: ${product.anime}`;
  document.getElementById("modal-price").textContent = `$${product.price.toFixed(2)}`;
  document.getElementById("modal-desc").textContent = product.description || "A premium-quality anime soundtrack / collectible item perfect for fans.";

  // Add-to-cart inside modal
  document.getElementById("modal-add-btn").onclick = () => {
    addToCart(product.id);
    closeProductModal();
  };

  modal.style.display = "flex";
}

function closeProductModal() {
  document.getElementById("product-modal").style.display = "none";
}

// Close modal when clicking X
document.addEventListener("DOMContentLoaded", () => {
  const closeBtn = document.getElementById("modal-close");
  closeBtn && closeBtn.addEventListener("click", closeProductModal);
});

// Close when clicking outside content
window.addEventListener("click", (e) => {
  const modal = document.getElementById("product-modal");
  if (e.target === modal) closeProductModal();
});


/* Basic email validation */
function isValidEmail(email){
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}
