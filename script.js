const API_URL = 'http://localhost:5000';

let currentUser = null;

const products = [
    {
        id: 1,
        name: "Wireless Headphones",
        category: "Electronics",
        price: 79.99,
        description: "High-quality wireless headphones with noise cancellation",
        emoji: "🎧"
    },
    {
        id: 2,
        name: "Smart Watch",
        category: "Electronics",
        price: 199.99,
        description: "Track your fitness and stay connected",
        emoji: "⌚"
    },
    {
        id: 3,
        name: "Laptop Stand",
        category: "Accessories",
        price: 49.99,
        description: "Ergonomic laptop stand for better posture",
        emoji: "💻"
    },
    {
        id: 4,
        name: "USB-C Cable",
        category: "Cables",
        price: 15.99,
        description: "Fast charging and data transfer USB-C cable",
        emoji: "🔌"
    },
    {
        id: 5,
        name: "Portable Power Bank",
        category: "Electronics",
        price: 39.99,
        description: "20000mAh portable battery for your devices",
        emoji: "🔋"
    },
    {
        id: 6,
        name: "Wireless Keyboard",
        category: "Electronics",
        price: 69.99,
        description: "Compact wireless keyboard for productivity",
        emoji: "⌨️"
    },
    {
        id: 7,
        name: "Mouse Pad",
        category: "Accessories",
        price: 19.99,
        description: "Large gaming mouse pad with non-slip base",
        emoji: "🖱️"
    },
    {
        id: 8,
        name: "Phone Case",
        category: "Accessories",
        price: 24.99,
        description: "Durable and stylish protective phone case",
        emoji: "📱"
    },
    {
        id: 9,
        name: "Screen Protector",
        category: "Accessories",
        price: 9.99,
        description: "Tempered glass screen protector for smartphones",
        emoji: "🛡️"
    },
    {
        id: 10,
        name: "Webcam HD",
        category: "Electronics",
        price: 59.99,
        description: "1080p HD webcam for video calls and streaming",
        emoji: "📷"
    },
    {
        id: 11,
        name: "Desktop Lamp",
        category: "Accessories",
        price: 34.99,
        description: "LED desk lamp with adjustable brightness",
        emoji: "💡"
    },
    {
        id: 12,
        name: "Phone Stand",
        category: "Accessories",
        price: 12.99,
        description: "Adjustable phone stand for desk or table",
        emoji: "📲"
    }
];

let cart = JSON.parse(localStorage.getItem('cart')) || [];

document.addEventListener('DOMContentLoaded', () => {
    renderProducts();
    updateCartUI();

    const storedUser = localStorage.getItem('current_user');
    if (storedUser) {
        currentUser = JSON.parse(storedUser);
        updateUserUI();
    } else {
        showLoginPrompt();
    }
});

function showLoginPrompt() {
    setTimeout(() => {
        openAuthModal();
    }, 500);
}

function renderProducts() {
    const productsGrid = document.getElementById('products-grid');
    productsGrid.innerHTML = '';

    products.forEach(product => {
        const productCard = document.createElement('div');
        productCard.className = 'product-card';
        productCard.innerHTML = `
            <div class="product-image">${product.emoji}</div>
            <div class="product-content">
                <h3 class="product-name">${product.name}</h3>
                <p class="product-category">${product.category}</p>
                <p class="product-description">${product.description}</p>
                <div class="product-price">$${product.price.toFixed(2)}</div>
                <button class="add-to-cart-btn" onclick="addToCart(${product.id})">
                    Add to Cart
                </button>
            </div>
        `;
        productsGrid.appendChild(productCard);
    });
}

function addToCart(productId) {
    const product = products.find(p => p.id === productId);

    const existingItem = cart.find(item => item.id === productId);

    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            ...product,
            quantity: 1
        });
    }

    saveCart();
    updateCartUI();
    showNotification(`${product.name} added to cart!`);
}

function updateCartUI() {
    const cartCount = document.getElementById('cart-count');
    const cartItemsContainer = document.getElementById('cart-items');
    const totalPrice = document.getElementById('total-price');

    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartCount.textContent = totalItems;

    if (cart.length === 0) {
        cartItemsContainer.innerHTML = '<p class="empty-cart">Your cart is empty</p>';
        totalPrice.textContent = '0.00';
        return;
    }

    cartItemsContainer.innerHTML = '';
    let total = 0;

    cart.forEach(item => {
        const itemTotal = item.price * item.quantity;
        total += itemTotal;

        const cartItem = document.createElement('div');
        cartItem.className = 'cart-item';
        cartItem.innerHTML = `
            <div class="cart-item-info">
                <div class="cart-item-name">${item.name}</div>
                <div class="cart-item-price">$${item.price.toFixed(2)} x ${item.quantity}</div>
            </div>
            <button onclick="removeFromCart(${item.id})">Remove</button>
        `;
        cartItemsContainer.appendChild(cartItem);
    });

    totalPrice.textContent = total.toFixed(2);
}

function toggleCart() {
    document.getElementById('cart-sidebar').classList.toggle('active');
}

function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    saveCart();
    updateCartUI();
}

function clearCart() {
    cart = [];
    saveCart();
    updateCartUI();
}

function checkout() {
    if (cart.length === 0) {
        alert("Cart is empty!");
        return;
    }
    openPaymentModal();
}

function openPaymentModal() {
    document.getElementById('payment-modal').classList.add('active');
}

function closePaymentModal() {
    document.getElementById('payment-modal').classList.remove('active');
}

function processPayment() {
    if (!currentUser) {
        alert("Please login first");
        openAuthModal();
        return;
    }

    const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

    const paymentData = {
        userId: currentUser.id,
        amount: total,
        items: cart
    };

    processBankTransfer(paymentData);
}

async function processBankTransfer(paymentData) {
    const res = await fetch(`${API_URL}/api/process-bank-transfer`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(paymentData)
    });

    const data = await res.json();

    if (data.success) {
        alert("Order sent successfully!");
        cart = [];
        saveCart();
        updateCartUI();
        closePaymentModal();
    } else {
        alert("Error processing order");
    }
}

function saveCart() {
    localStorage.setItem('cart', JSON.stringify(cart));
}

function showNotification(message) {
    alert(message);
}