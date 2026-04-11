//API Base URL
const API_URL = 'http://localhost:5000';

// ===== USER =====
let currentUser = JSON.parse(localStorage.getItem('current_user')) || null;

// ===== PRODUCTS =====
const products = [
    { id: 1, name: "Wireless Headphones", price: 79.99, emoji: "🎧" },
    { id: 2, name: "Smart Watch", price: 199.99, emoji: "⌚" },
    { id: 3, name: "Laptop Stand", price: 49.99, emoji: "💻" },
    { id: 4, name: "USB-C Cable", price: 15.99, emoji: "🔌" },
    { id: 5, name: "Power Bank", price: 39.99, emoji: "🔋" }
];

// ===== CART =====
let cart = JSON.parse(localStorage.getItem('cart')) || [];

// ===== INIT =====
document.addEventListener('DOMContentLoaded', () => {
    renderProducts();
    updateCartUI();
    updateUserUI();
});

// ===== PRODUCTS =====
function renderProducts() {
    const grid = document.getElementById('products-grid');
    grid.innerHTML = '';

    products.forEach(p => {
        grid.innerHTML += `
        <div class="product-card">
            <div class="product-image">${p.emoji}</div>
            <div class="product-content">
                <h3>${p.name}</h3>
                <p>$${p.price}</p>
                <button onclick="addToCart(${p.id})">Add to Cart</button>
            </div>
        </div>`;
    });
}

// ===== CART FUNCTIONS =====
function addToCart(id) {
    const product = products.find(p => p.id === id);
    const existing = cart.find(i => i.id === id);

    if (existing) {
        existing.quantity++;
    } else {
        cart.push({ ...product, quantity: 1 });
    }

    saveCart();
    updateCartUI();
    showNotification("Added to cart");
}

function updateCartUI() {
    const count = document.getElementById('cart-count');
    const items = document.getElementById('cart-items');
    const totalEl = document.getElementById('total-price');

    let total = 0;
    let totalItems = 0;

    items.innerHTML = '';

    if (cart.length === 0) {
        items.innerHTML = "<p>Your cart is empty</p>";
    }

    cart.forEach(item => {
        total += item.price * item.quantity;
        totalItems += item.quantity;

        items.innerHTML += `
        <div class="cart-item">
            <p>${item.name} x${item.quantity}</p>
            <button onclick="removeFromCart(${item.id})">Remove</button>
        </div>`;
    });

    count.textContent = totalItems;
    totalEl.textContent = total.toFixed(2);
}

function removeFromCart(id) {
    cart = cart.filter(i => i.id !== id);
    saveCart();
    updateCartUI();
}

function saveCart() {
    localStorage.setItem('cart', JSON.stringify(cart));
}

// ===== WHATSAPP CHECKOUT =====
function checkoutWhatsApp() {
    if (cart.length === 0) {
        showNotification("Cart is empty");
        return;
    }

    let message = "🛍️ *New Order*%0A%0A";

    cart.forEach(item => {
        message += `• ${item.name} x${item.quantity} - $${(item.price * item.quantity).toFixed(2)}%0A`;
    });

    const total = cart.reduce((sum, i) => sum + i.price * i.quantity, 0);

    message += `%0A💰 Total: $${total.toFixed(2)}`;
    message += `%0A👤 Customer: ${currentUser ? currentUser.email : "Guest"}`;
    message += "%0A%0APlease confirm this order 🙏";

    const phone = "2348032081750";

    window.open(`https://wa.me/${phone}?text=${message}`, '_blank');
}

// ===== UI =====
function toggleCart() {
    document.getElementById('cart-sidebar').classList.toggle('active');
}

function showNotification(msg) {
    alert(msg);
}

// ===== USER =====
function updateUserUI() {
    const section = document.getElementById('user-section');

    if (currentUser) {
        section.innerHTML = `
        <button>${currentUser.name}</button>
        <button onclick="logout()">Logout</button>`;
    } else {
        section.innerHTML = `
        <button onclick="login()">Login</button>`;
    }
}

// ===== LOGIN (SIMPLE VERSION) =====
function login() {
    const name = prompt("Enter your name");
    const email = prompt("Enter your email");

    if (!name || !email) return;

    currentUser = { name, email };
    localStorage.setItem('current_user', JSON.stringify(currentUser));

    updateUserUI();
    showNotification("Logged in");
}

function logout() {
    localStorage.removeItem('current_user');
    currentUser = null;
    updateUserUI();
    showNotification("Logged out");
}


/* ===== CONFIG =====
const WHATSAPP_NUMBER = "2348032081750"; // your number (no +)

// ===== STATE =====
let cart = JSON.parse(localStorage.getItem('cart')) || [];

// ===== PRODUCTS =====
const products = [
    { id: 1, name: "Wireless Headphones", price: 79.99, emoji: "🎧" },
    { id: 2, name: "Smart Watch", price: 199.99, emoji: "⌚" },
    { id: 3, name: "Laptop Stand", price: 49.99, emoji: "💻" },
    { id: 4, name: "USB-C Cable", price: 15.99, emoji: "🔌" },
    { id: 5, name: "Power Bank", price: 39.99, emoji: "🔋" },
    { id: 6, name: "Keyboard", price: 69.99, emoji: "⌨️" },
];

// ===== LOAD PAGE =====
document.addEventListener("DOMContentLoaded", () => {
    renderProducts();
    updateCartUI();
});

// ===== RENDER PRODUCTS =====
function renderProducts() {
    const grid = document.getElementById("products-grid");
    grid.innerHTML = "";

    products.forEach(p => {
        grid.innerHTML += `
            <div class="product-card">
                <div class="product-image">${p.emoji}</div>
                <div class="product-content">
                    <h3>${p.name}</h3>
                    <p>$${p.price}</p>
                    <button onclick="addToCart(${p.id})">Add to Cart</button>
                </div>
            </div>
        `;
    });
}

// ===== CART FUNCTIONS =====
function addToCart(id) {
    const product = products.find(p => p.id === id);
    const existing = cart.find(i => i.id === id);

    if (existing) {
        existing.quantity++;
    } else {
        cart.push({ ...product, quantity: 1 });
    }

    saveCart();
    updateCartUI();
    alert(product.name + " added!");
}

function updateCartUI() {
    const container = document.getElementById("cart-items");
    const count = document.getElementById("cart-count");
    const totalEl = document.getElementById("total-price");

    container.innerHTML = "";
    let total = 0;
    let totalItems = 0;

    cart.forEach(item => {
        total += item.price * item.quantity;
        totalItems += item.quantity;

        container.innerHTML += `
            <div>
                ${item.name} x ${item.quantity}
                <button onclick="removeFromCart(${item.id})">❌</button>
            </div>
        `;
    });

    count.textContent = totalItems;
    totalEl.textContent = total.toFixed(2);
}

function removeFromCart(id) {
    cart = cart.filter(i => i.id !== id);
    saveCart();
    updateCartUI();
}

function clearCart() {
    cart = [];
    saveCart();
    updateCartUI();
}

// ===== SAVE =====
function saveCart() {
    localStorage.setItem("cart", JSON.stringify(cart));
}

// ===== TOGGLE CART =====
function toggleCart() {
    document.getElementById("cart-sidebar").classList.toggle("active");
}

// ===== WHATSAPP CHECKOUT =====
function checkout() {
    if (cart.length === 0) {
        alert("Cart is empty!");
        return;
    }

    let message = "Hello, I want to order:\n\n";

    let total = 0;

    cart.forEach(item => {
        message += `${item.name} x ${item.quantity} - $${item.price * item.quantity}\n`;
        total += item.price * item.quantity;
    });

    message += `\nTotal: $${total.toFixed(2)}`;
    message += `\n\nPlease how can I pay?`;

    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;

    window.open(url, "_blank");
}

// ===== CLOSE CART CLICK OUTSIDE =====
document.addEventListener("click", (e) => {
    const cartBox = document.getElementById("cart-sidebar");
    const btn = document.querySelector(".cart-toggle");

    if (!cartBox.contains(e.target) && !btn.contains(e.target)) {
        cartBox.classList.remove("active");
    }
});
*/