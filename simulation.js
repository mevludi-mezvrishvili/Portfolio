
document.addEventListener('DOMContentLoaded', () => {
    // Lenis Smooth Scroll Setup
    const lenis = new Lenis({
        wrapper: document.querySelector('.eco-modal'),
        content: document.querySelector('.container'),
        duration: 1.2,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    });

    function raf(time) {
        lenis.raf(time);
        requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);

    // Hamburger Menu Logic
    const hamburgerBtn = document.getElementById('hamburgerBtn');
    const navLinks = document.getElementById('navLinks');
    function closeMobileNav() {
        navLinks.classList.remove('active');
        hamburgerBtn.classList.remove('open');
    }
    function toggleMobileNav() {
        navLinks.classList.toggle('active');
        hamburgerBtn.classList.toggle('open');
    }
    hamburgerBtn.addEventListener('click', toggleMobileNav);

    // Close mobile nav automatically when a nav link is clicked
    navLinks.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', () => {
            closeMobileNav();
        });
    });

    // Search Logic
    const searchInput = document.getElementById('searchInput');
    searchInput.addEventListener('input', (e) => {
        renderEcoProducts(e.target.value);
    });

    // Initial render
    renderEcoProducts();
    updateEcoCounters();
});


// --- E-Commerce Mini-App Logic (with Search) ---
const ecoProducts = [
    { id: 1, name: 'Premium Wireless Headphones', category: 'Audio', price: 299.99, icon: '🎧' },
    { id: 2, name: 'Mechanical Keyboard v2', category: 'Peripherals', price: 149.50, icon: '⌨️' },
    { id: 3, name: 'Ergonomic Mouse', category: 'Peripherals', price: 79.99, icon: '🖱️' },
    { id: 4, name: '4K Ultra Monitor', category: 'Displays', price: 499.00, icon: '🖥️' },
    { id: 5, name: 'Desk Mat Pro', category: 'Accessories', price: 35.00, icon: '⬛' },
    { id: 6, name: 'USB-C Hub', category: 'Accessories', price: 45.99, icon: '🔌' },
    { id: 7, name: 'Smart Watch Series X', category: 'Wearables', price: 399.00, icon: '⌚' },
    { id: 8, name: 'HD Webcam', category: 'Peripherals', price: 89.99, icon: '📷' }
];

let cart = [];
let favorites = [];

function renderEcoProducts(searchQuery = '') {
    const grid = document.getElementById('ecoProductsGrid');
    if (!grid) return;

    const lowercasedQuery = searchQuery.toLowerCase();
    const filteredProducts = ecoProducts.filter(p =>
        p.name.toLowerCase().includes(lowercasedQuery) ||
        p.category.toLowerCase().includes(lowercasedQuery)
    );

    if (filteredProducts.length === 0) {
        grid.innerHTML = `<p class="text-muted">No products found for "${searchQuery}".</p>`;
        return;
    }

    grid.innerHTML = filteredProducts.map(p => `
        <div class="eco-card">
            <div class="eco-img">${p.icon}</div>
            <div>
                <div class="eco-card-title">${p.name}</div>
                <div class="eco-card-price">$${p.price.toFixed(2)}</div>
            </div>
            <div class="eco-actions">
                <button class="eco-btn ${favorites.includes(p.id) ? 'active' : ''}" onclick="toggleFav(${p.id})">
                    ${favorites.includes(p.id) ? '♥ Favorited' : '♡ Favorite'}
                </button>
                <button class="eco-btn" style="background: hsl(var(--foreground)); color: hsl(var(--background));" onclick="addToCart(${p.id})">
                    Add to Cart
                </button>
            </div>
        </div>
    `).join('');
}

// (The rest of the functions: showToast, switchEcoView, toggleFav, etc. remain the same)
// ფუნქციონალური ინტერაქციები (Toast შეტყობინებები)
function showToast(message) {
    const container = document.getElementById('toastContainer');
    if (!container) return;
    const toast = document.createElement('div');
    toast.className = 'ui-toast';
    toast.textContent = message;
    container.appendChild(toast);

    // მცირე დაყოვნება, რომ ანიმაცია ამუშავდეს
    setTimeout(() => toast.classList.add('show'), 10);

    // წაშლა 3 წამის შემდეგ
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

function showModalNotification(title, message) {
    const modal = document.getElementById('modalNotification');
    if (!modal) return;
    modal.innerHTML = `<strong>${title}</strong><span>${message}</span>`;
    modal.classList.add('show');

    clearTimeout(showModalNotification.timeout);
    showModalNotification.timeout = setTimeout(() => {
        modal.classList.remove('show');
    }, 2600);
}

function switchEcoView(viewName) {
    document.querySelectorAll('.eco-view').forEach(el => el.classList.remove('active'));
    document.getElementById(`view-${viewName}`).classList.add('active');

    // Auto-close mobile nav when navigating
    const navLinks = document.getElementById('navLinks');
    const hamburgerBtn = document.getElementById('hamburgerBtn');
    if (navLinks && hamburgerBtn) {
        navLinks.classList.remove('active');
        hamburgerBtn.classList.remove('open');
    }

    if (viewName === 'favs') renderFavs();
    if (viewName === 'cart') renderCart();
    if (viewName === 'shop') renderEcoProducts(document.getElementById('searchInput').value);
}

function toggleFav(id) {
    const isFavorited = favorites.includes(id);

    if (isFavorited) {
        favorites = favorites.filter(fId => fId !== id);
        showModalNotification('Favorites', 'Item removed from favorites.');
    } else {
        favorites.push(id);
        showModalNotification('Favorites', 'Item added to favorites.');
    }

    updateEcoCounters();

    if (document.getElementById('view-favs').classList.contains('active')) {
        renderFavs();
    }
    renderEcoProducts(document.getElementById('searchInput').value);
}


function addToCart(id) {
    const product = ecoProducts.find(p => p.id === id);
    const existingItem = cart.find(item => item.id === id);

    if (existingItem) {
        existingItem.qty += 1;
        showModalNotification('Quantity Updated', `${product.name} quantity increased to ${existingItem.qty}.`);
    } else {
        cart.push({ ...product, qty: 1 });
        showModalNotification('Item Added', `${product.name} added to your cart.`);
    }
    updateEcoCounters();
    renderCart();
}

function removeFromCart(id) {
    const product = cart.find(item => item.id === id);
    cart = cart.filter(item => item.id !== id);
    renderCart();
    updateEcoCounters();
    if (product) showModalNotification('Removed', `${product.name} removed from cart.`);
}

function adjustCartQty(id, delta) {
    const item = cart.find(i => i.id === id);
    if (!item) return;
    if (delta > 0) {
        item.qty += delta;
    } else {
        item.qty += delta;
        if (item.qty <= 0) {
            removeFromCart(id);
            return;
        }
    }
    updateEcoCounters();
    renderCart();
    showModalNotification('Cart Updated', `${item.name} quantity: ${item.qty}`);
}

function updateEcoCounters() {
    const favCountEl = document.getElementById('favCount');
    const cartCountEl = document.getElementById('cartCount');
    if (favCountEl) favCountEl.textContent = favorites.length;

    const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
    if (cartCountEl) cartCountEl.textContent = totalItems;
}

function renderFavs() {
    const grid = document.getElementById('ecoFavsGrid');
    if (!grid) return;
    const favProducts = ecoProducts.filter(p => favorites.includes(p.id));

    if (favProducts.length === 0) {
        grid.innerHTML = '<p class="text-muted">You have no favorite items yet.</p>';
        return;
    }

    grid.innerHTML = favProducts.map(p => `
        <div class="eco-card">
            <div class="eco-img">${p.icon}</div>
            <div>
                <div class="eco-card-title">${p.name}</div>
                <div class.card-price">$${p.price.toFixed(2)}</div>
            </div>
            <div class="eco-actions">
                <button class="eco-btn active" onclick="toggleFav(${p.id})">♥ Remove</button>
                <button class="eco-btn" style="background: hsl(var(--foreground)); color: hsl(var(--background));" onclick="addToCart(${p.id})">Add to Cart</button>
            </div>
        </div>
    `).join('');
}

function renderCart() {
    const container = document.getElementById('ecoCartItems');
    const totalText = document.getElementById('cartTotalText');
    if (!container || !totalText) return;

    if (cart.length === 0) {
        container.innerHTML = '<p class="text-muted">Your cart is empty.</p>';
        totalText.textContent = 'Total: $0.00';
        return;
    }

    container.innerHTML = cart.map(item => `
        <div class="cart-item">
            <div class="cart-item-main">
                <div class="cart-icon">${item.icon}</div>
                <div>
                    <div style="font-weight: 600;">${item.name}</div>
                    <div class="text-muted">$${item.price.toFixed(2)} each</div>
                </div>
            </div>
            <div class="cart-item-meta">
                <div class="cart-qty-controls">
                    <button class="eco-btn cart-qty-btn" onclick="adjustCartQty(${item.id}, -1)">−</button>
                    <div class="cart-qty-value">${item.qty}</div>
                    <button class="eco-btn cart-qty-btn" onclick="adjustCartQty(${item.id}, 1)">+</button>
                </div>
                <div class="cart-item-price">$${(item.price * item.qty).toFixed(2)}</div>
                <button class="eco-btn cart-item-remove" onclick="removeFromCart(${item.id})">Remove</button>
            </div>
        </div>
    `).join('');

    const total = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
    totalText.textContent = `Total: $${total.toFixed(2)}`;
}

function checkout() {
    if (cart.length === 0) {
        showToast('Your cart is empty!');
        return;
    }
    showToast('Order placed! Thanks for using the simulation.');
    cart = [];
    updateEcoCounters();
    renderCart();
    switchEcoView('home');
}
