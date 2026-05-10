// ============================================================
//  UI.JS — Rendering: categories, product cards, modals, toasts
// ============================================================

// ── Toast ──────────────────────────────────────────────────
const Toast = (() => {
  function show(message, type = 'success') {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateX(20px)';
      toast.style.transition = '0.3s ease';
      setTimeout(() => toast.remove(), 300);
    }, 3000);
  }
  return { show };
})();

// ── Modal ──────────────────────────────────────────────────
const Modal = (() => {
  function open() {
    document.getElementById('modal-overlay').classList.add('open');
    document.body.style.overflow = 'hidden';
  }
  function close() {
    document.getElementById('modal-overlay').classList.remove('open');
    document.body.style.overflow = '';
  }
  return { open, close };
})();

// ── Badge color helper ─────────────────────────────────────
function getBadgeClass(badge) {
  if (!badge) return '';
  const b = badge.toLowerCase();
  if (b.includes('sale') || b.includes('hot')) return 'pink';
  if (b.includes('rare') || b.includes('top') || b.includes('best')) return 'gold';
  if (b.includes('limited') || b.includes('bundle')) return 'red';
  if (b.includes('service') || b.includes('new')) return 'green';
  return '';
}

// ── Render all categories & tabs ───────────────────────────
function renderShop() {
  const tabsInner   = document.getElementById('tabs-inner');
  const shopSection = document.getElementById('shop-sections');

  SHOP_CONFIG.categories.forEach((cat, idx) => {
    // Tab button
    const tab = document.createElement('button');
    tab.className = 'tab-btn' + (idx === 0 ? ' active' : '');
    tab.dataset.catId = cat.id;
    tab.innerHTML = `<span class="tab-icon">${cat.icon}</span>${cat.name}`;
    tab.addEventListener('click', () => switchCategory(cat.id));
    tabsInner.appendChild(tab);

    // Category section
    const section = document.createElement('div');
    section.className = 'category-section' + (idx === 0 ? ' active' : '');
    section.id = 'cat-' + cat.id;
    section.innerHTML = renderCategorySection(cat);
    shopSection.appendChild(section);
  });
}

// ── Render one category section ────────────────────────────
function renderCategorySection(cat) {
  const bannerStyle = cat.banner
    ? `background:${cat.banner}`
    : 'background: var(--surface)';

  const productsHtml = cat.products.map(p => renderProductCard(p, cat)).join('');

  return `
    <div class="category-header">
      <div class="category-icon-lg" style="${bannerStyle}">
        ${cat.icon}
      </div>
      <div>
        <h2>${cat.name}</h2>
        <p>${cat.description}</p>
      </div>
      <div class="product-count-badge">${cat.products.length} item${cat.products.length !== 1 ? 's' : ''}</div>
    </div>
    <div class="category-toolbar">
      <div class="search-input-wrap">
        <span class="search-icon">🔍</span>
        <input class="search-input" type="text"
          placeholder="Search ${cat.name} items…"
          oninput="filterProducts('${cat.id}', this.value)"
          id="search-${cat.id}">
      </div>
      <select class="sort-select" id="sort-${cat.id}" onchange="sortProducts('${cat.id}', this.value)">
        <option value="default">Sort: Default</option>
        <option value="price-asc">Price: Low → High</option>
        <option value="price-desc">Price: High → Low</option>
        <option value="name">Name A–Z</option>
      </select>
    </div>
    <div class="product-grid" id="grid-${cat.id}">
      ${productsHtml}
    </div>`;
}

// ── Render one product card ────────────────────────────────
function renderProductCard(product, cat) {
  const isOutOfStock  = product.stock === 0;
  const isLowStock    = product.stock > 0 && product.stock <= 5;
  const stockText     = isOutOfStock  ? 'Out of stock'
    : isLowStock    ? `⚠️ Only ${product.stock} left`
    : product.stock < 999 ? `${product.stock} in stock` : '';
  const stockClass    = isOutOfStock ? 'out' : isLowStock ? 'low' : '';

  const badgeHtml = product.badge
    ? `<div class="product-badge ${getBadgeClass(product.badge)}">${product.badge}</div>`
    : '';

  const originalPriceHtml = product.originalPrice
    ? `<span class="product-original-price">${SHOP_CONFIG.currency}${product.originalPrice.toFixed(2)}</span>`
    : '';

  const imageHtml = product.image
    ? `<img class="product-img" src="${product.image}" alt="${product.name}" loading="lazy"
           onerror="this.parentElement.innerHTML='<div class=\\'product-img-placeholder\\'>${cat.icon}</div>'">`
    : `<div class="product-img-placeholder">${cat.icon}</div>`;

  return `
    <div class="product-card"
         onclick="openProductDetail('${product.id}','${cat.id}')"
         role="button" tabindex="0"
         onkeydown="if(event.key==='Enter')openProductDetail('${product.id}','${cat.id}')">
      ${badgeHtml}
      ${imageHtml}
      <div class="product-body">
        <div class="product-name">${product.name}</div>
        <div class="product-desc">${product.description}</div>
        <div class="product-footer">
          <div class="product-price-block">
            <div class="product-price">${SHOP_CONFIG.currency}${product.price.toFixed(2)}</div>
            ${originalPriceHtml}
            ${stockText ? `<div class="product-stock ${stockClass}">${stockText}</div>` : ''}
          </div>
          <button class="add-to-cart-btn"
                  ${isOutOfStock ? 'disabled' : ''}
                  onclick="event.stopPropagation(); addToCart('${product.id}','${cat.id}')">
            ${isOutOfStock ? 'Sold out' : '+ Add'}
          </button>
        </div>
      </div>
    </div>`;
}

// ── Switch active category ─────────────────────────────────
function switchCategory(catId) {
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.catId === catId);
  });
  document.querySelectorAll('.category-section').forEach(sec => {
    sec.classList.toggle('active', sec.id === 'cat-' + catId);
  });
  // Scroll to shop section smoothly
  document.getElementById('shop').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// ── Product detail modal ───────────────────────────────────
function openProductDetail(productId, catId) {
  const cat     = SHOP_CONFIG.categories.find(c => c.id === catId);
  const product = cat?.products.find(p => p.id === productId);
  if (!product || !cat) return;

  const isOutOfStock = product.stock === 0;

  const imageHtml = product.image
    ? `<img class="modal-product-img" src="${product.image}" alt="${product.name}">`
    : '';

  const badgeHtml = product.badge
    ? `<span style="display:inline-block;background:var(--accent);color:#fff;font-size:0.75rem;font-weight:700;padding:4px 10px;border-radius:999px;margin-bottom:12px">${product.badge}</span>`
    : '';

  const originalHtml = product.originalPrice
    ? `<span style="color:var(--text3);text-decoration:line-through;font-size:1rem;">${SHOP_CONFIG.currency}${product.originalPrice.toFixed(2)}</span>`
    : '';

  const discount = product.originalPrice
    ? Math.round((1 - product.price / product.originalPrice) * 100)
    : null;
  const discountHtml = discount
    ? `<span style="background:var(--green);color:#000;font-size:0.7rem;font-weight:700;padding:3px 8px;border-radius:999px;margin-left:8px">-${discount}% OFF</span>`
    : '';

  document.getElementById('modal-content').innerHTML = `
    <div class="modal" style="position:relative">
      <button class="modal-close" onclick="Modal.close()">✕</button>
      <div class="modal-body" style="padding-top:28px">
        ${imageHtml}
        ${badgeHtml}
        <h3 style="font-size:1.5rem;margin-bottom:8px">${product.name}</h3>
        <p style="margin-bottom:16px">${product.description}</p>

        <div style="display:flex;align-items:center;gap:12px;margin-bottom:20px;flex-wrap:wrap">
          <span style="font-family:var(--font-display);font-size:2rem;font-weight:800">
            ${SHOP_CONFIG.currency}${product.price.toFixed(2)}
          </span>
          ${originalHtml}
          ${discountHtml}
        </div>

        <div style="display:flex;flex-direction:column;gap:8px;font-size:0.85rem;color:var(--text2);margin-bottom:24px">
          <div>🏷️ Category: <strong style="color:var(--text)">${cat.name}</strong></div>
          ${product.stock < 999 && product.stock > 0
            ? `<div>📦 Stock: <strong style="color:${product.stock <= 5 ? 'var(--gold)' : 'var(--text)'}">${product.stock} available</strong></div>`
            : ''}
          ${product.stock === 0 ? `<div style="color:var(--red)">❌ Out of stock</div>` : ''}
        </div>

        <button class="btn btn-primary btn-full btn-lg"
                ${isOutOfStock ? 'disabled style="opacity:.4"' : ''}
                onclick="Modal.close(); addToCart('${product.id}','${cat.id}')">
          ${isOutOfStock ? '❌ Out of Stock' : '🛒 Add to Cart'}
        </button>
      </div>
    </div>`;

  Modal.open();
}

// ── Add to cart helper ─────────────────────────────────────
function addToCart(productId, catId) {
  const cat     = SHOP_CONFIG.categories.find(c => c.id === catId);
  const product = cat?.products.find(p => p.id === productId);
  if (!product || !cat) return;
  Cart.add(product, cat.name);
}

// ── Hero stats ─────────────────────────────────────────────
function renderStats() {
  const totalProducts = SHOP_CONFIG.categories.reduce((s, c) => s + c.products.length, 0);
  const totalGames    = SHOP_CONFIG.categories.length;

  const el = document.getElementById('hero-stats');
  if (!el) return;
  el.innerHTML = `
    <div class="stat">
      <div class="stat-num">${totalGames}</div>
      <div class="stat-label">Games</div>
    </div>
    <div class="stat">
      <div class="stat-num">${totalProducts}+</div>
      <div class="stat-label">Items</div>
    </div>
    <div class="stat">
      <div class="stat-num">24/7</div>
      <div class="stat-label">Support</div>
    </div>
    <div class="stat">
      <div class="stat-num">Fast</div>
      <div class="stat-label">Delivery</div>
    </div>`;

  // Trust badges below stats
  const trustEl = document.getElementById('hero-trust');
  if (trustEl) {
    trustEl.innerHTML = `
      <div class="trust-badge"><span class="trust-badge-icon">🔒</span> Secure Checkout</div>
      <div class="trust-badge"><span class="trust-badge-icon">⚡</span> Fast Delivery</div>
      <div class="trust-badge"><span class="trust-badge-icon">💬</span> Discord Support</div>
      <div class="trust-badge"><span class="trust-badge-icon">🔄</span> Easy Refunds</div>`;
  }
}

// ── Filter products by search query ───────────────────────
function filterProducts(catId, query) {
  const cat  = SHOP_CONFIG.categories.find(c => c.id === catId);
  const grid = document.getElementById('grid-' + catId);
  if (!cat || !grid) return;

  const q = query.toLowerCase().trim();
  const sortEl = document.getElementById('sort-' + catId);
  const sort = sortEl ? sortEl.value : 'default';

  let products = cat.products.filter(p =>
    !q ||
    p.name.toLowerCase().includes(q) ||
    p.description.toLowerCase().includes(q) ||
    (p.badge && p.badge.toLowerCase().includes(q))
  );

  products = _applySortToProducts(products, sort);

  if (products.length === 0) {
    grid.innerHTML = `
      <div class="no-results">
        <div class="no-results-icon">🔍</div>
        <p>No items match "<strong>${query}</strong>"</p>
      </div>`;
    return;
  }

  grid.innerHTML = products.map(p => renderProductCard(p, cat)).join('');
}

// ── Sort products ──────────────────────────────────────────
function sortProducts(catId, sort) {
  const cat  = SHOP_CONFIG.categories.find(c => c.id === catId);
  const grid = document.getElementById('grid-' + catId);
  const searchEl = document.getElementById('search-' + catId);
  if (!cat || !grid) return;

  const q = searchEl ? searchEl.value.toLowerCase().trim() : '';
  let products = cat.products.filter(p =>
    !q ||
    p.name.toLowerCase().includes(q) ||
    p.description.toLowerCase().includes(q)
  );

  products = _applySortToProducts(products, sort);
  grid.innerHTML = products.map(p => renderProductCard(p, cat)).join('');
}

function _applySortToProducts(products, sort) {
  const arr = [...products];
  if (sort === 'price-asc')  return arr.sort((a, b) => a.price - b.price);
  if (sort === 'price-desc') return arr.sort((a, b) => b.price - a.price);
  if (sort === 'name')       return arr.sort((a, b) => a.name.localeCompare(b.name));
  return arr;
}