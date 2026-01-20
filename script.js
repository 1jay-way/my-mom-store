// API Base URL
const API_URL = 'http://localhost:5000';

// Current logged-in user
let currentUser = null;

// Product database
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

// Initialize cart from localStorage
let cart = JSON.parse(localStorage.getItem('cart')) || [];

// Check if user is logged in on page load
document.addEventListener('DOMContentLoaded', () => {
    renderProducts();
    updateCartUI();
    
    // Check for stored user session
    const storedUser = localStorage.getItem('current_user');
    if (storedUser) {
        currentUser = JSON.parse(storedUser);
        updateUserUI();
    } else {
        showLoginPrompt();
    }
});

// Show login prompt on startup
function showLoginPrompt() {
    setTimeout(() => {
        openAuthModal();
    }, 500);
}



// Render products to the grid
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

// Add product to cart
function addToCart(productId) {
    const product = products.find(p => p.id === productId);
    
    // Check if product already in cart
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

// Update cart UI
function updateCartUI() {
    const cartCount = document.getElementById('cart-count');
    const cartItemsContainer = document.getElementById('cart-items');
    const totalPrice = document.getElementById('total-price');
    
    // Update cart count
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartCount.textContent = totalItems;
    
    // Update cart items display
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
                <div class="cart-item-price">$${item.price.toFixed(2)} x ${item.quantity} = $${itemTotal.toFixed(2)}</div>
                <div class="cart-item-quantity">
                    <button class="quantity-btn" onclick="decreaseQuantity(${item.id})">−</button>
                    <span>${item.quantity}</span>
                    <button class="quantity-btn" onclick="increaseQuantity(${item.id})">+</button>
                </div>
            </div>
            <button class="remove-btn" onclick="removeFromCart(${item.id})">Remove</button>
        `;
        cartItemsContainer.appendChild(cartItem);
    });
    
    totalPrice.textContent = total.toFixed(2);
}

// Increase quantity
function increaseQuantity(productId) {
    const item = cart.find(item => item.id === productId);
    if (item) {
        item.quantity += 1;
        saveCart();
        updateCartUI();
    }
}

// Decrease quantity
function decreaseQuantity(productId) {
    const item = cart.find(item => item.id === productId);
    if (item && item.quantity > 1) {
        item.quantity -= 1;
        saveCart();
        updateCartUI();
    }
}

// Remove from cart
function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    saveCart();
    updateCartUI();
    showNotification('Item removed from cart');
}

// Clear cart
function clearCart() {
    if (cart.length === 0) {
        showNotification('Cart is already empty');
        return;
    }
    
    if (confirm('Are you sure you want to clear the entire cart?')) {
        cart = [];
        saveCart();
        updateCartUI();
        showNotification('Cart cleared');
    }
}

// Toggle cart sidebar
function toggleCart() {
    const cartSidebar = document.getElementById('cart-sidebar');
    cartSidebar.classList.toggle('active');
}

// Checkout - Open payment modal
function checkout() {
    if (cart.length === 0) {
        showNotification('Your cart is empty!');
        return;
    }
    
    openPaymentModal();
}

// Open payment modal
function openPaymentModal() {
    const modal = document.getElementById('payment-modal');
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    
    // Generate Order ID
    const orderId = 'ORD-' + Date.now();
    
    document.getElementById('order-id').textContent = orderId;
    document.getElementById('summary-items').textContent = totalItems;
    document.getElementById('summary-total').textContent = '$' + total.toFixed(2);
    
    modal.classList.add('active');
    document.getElementById('cart-sidebar').classList.remove('active');
}

// Close payment modal
function closePaymentModal() {
    document.getElementById('payment-modal').classList.remove('active');
    clearPaymentForm();
}

// Handle payment method change
document.addEventListener('DOMContentLoaded', () => {
    renderProducts();
    updateCartUI();
    
    const paymentOptions = document.querySelectorAll('input[name="payment"]');
    paymentOptions.forEach(option => {
        option.addEventListener('change', (e) => {
            // Bank transfer only mode - no need to show/hide anything
        });
    });
    
    // Format card number input - NOT NEEDED IN BANK TRANSFER ONLY MODE
    const cardInput = document.getElementById('card-number');
    if (cardInput) {
        cardInput.addEventListener('input', (e) => {
            let value = e.target.value.replace(/\s/g, '');
            let formattedValue = value.replace(/(\d{4})(?=\d)/g, '$1 ');
            e.target.value = formattedValue;
        });
    }
    
    // Format expiry date - NOT NEEDED IN BANK TRANSFER ONLY MODE
    const expiry = document.getElementById('card-expiry');
    if (expiry) {
        expiry.addEventListener('input', (e) => {
            let value = e.target.value.replace(/\D/g, '');
            if (value.length >= 2) {
                value = value.slice(0, 2) + '/' + value.slice(2, 4);
            }
            e.target.value = value;
        });
    }
});

// Clear payment form
function clearPaymentForm() {
    // No card details to clear in bank transfer only mode
}

// Process payment - Bank Transfer Only
function processPayment() {
    if (!currentUser) {
        showNotification('Please login first');
        openAuthModal();
        return;
    }
    
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    
    if (cart.length === 0) {
        showNotification('Your cart is empty!');
        return;
    }
    
    // Get Order ID from modal
    const orderId = document.getElementById('order-id').textContent;
    
    // Show processing message
    showNotification('Processing your order...');
    
    // Prepare payment data
    const paymentData = {
        userId: currentUser.id,
        orderId: orderId,
        amount: total,
        customerEmail: currentUser.email,
        customerName: currentUser.name,
        items: cart
    };
    
    // Process bank transfer
    processBankTransfer(paymentData);
}

// Process credit card payment
async function processCardPayment(paymentData) {
    try {
        // First, create payment intent
        const intentResponse = await fetch(`${API_URL}/api/create-payment-intent`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                amount: paymentData.amount,
                currency: 'USD',
                description: `Tessy Store Order - ${paymentData.items.length} items`
            })
        });
        
        const intentData = await intentResponse.json();
        
        // Then process the payment
        const cardNumber = document.getElementById('card-number').value.replace(/\s/g, '');
        const cardExpiry = document.getElementById('card-expiry').value;
        const cardCVV = document.getElementById('card-cvv').value;
        const cardholderName = document.getElementById('cardholder-name').value;
        
        const response = await fetch(`${API_URL}/api/process-card-payment`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                paymentIntentId: intentData.paymentIntentId,
                cardholderName: cardholderName,
                cardNumber: cardNumber,
                cardExpiry: cardExpiry,
                cardCVV: cardCVV,
                amount: paymentData.amount,
                customerEmail: paymentData.customerEmail,
                items: paymentData.items
            })
        });
        
        const result = await response.json();
        
        if (result.success) {
            showNotification(`✓ Payment successful! (Credit Card)`);
            showOrderConfirmation('Credit Card', paymentData.amount, result.transactionId);
            
            setTimeout(() => {
                cart = [];
                saveCart();
                updateCartUI();
                closePaymentModal();
            }, 1500);
        } else {
            showNotification('Payment failed: ' + result.error);
        }
    } catch (error) {
        console.error('Payment error:', error);
        showNotification('Error processing payment: ' + error.message);
    }
}

// Process PayPal payment
async function processPayPalPayment(paymentData) {
    try {
        const response = await fetch(`${API_URL}/api/process-paypal-payment`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(paymentData)
        });
        
        const result = await response.json();
        
        if (result.success) {
            showNotification('✓ PayPal payment initiated');
            showOrderConfirmation('PayPal', paymentData.amount, result.transactionId);
            
            setTimeout(() => {
                cart = [];
                saveCart();
                updateCartUI();
                closePaymentModal();
            }, 1500);
        } else {
            showNotification('Error: ' + result.error);
        }
    } catch (error) {
        console.error('PayPal error:', error);
        showNotification('Error processing PayPal payment: ' + error.message);
    }
}

// Process Bank Transfer
async function processBankTransfer(paymentData) {
    try {
        const response = await fetch(`${API_URL}/api/process-bank-transfer`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(paymentData)
        });
        
        const result = await response.json();
        
        if (result.success) {
            showNotification('✓ Order received! Bank details sent to your email');
            showBankTransferConfirmation(paymentData.amount, result.transactionId);
            
            setTimeout(() => {
                cart = [];
                saveCart();
                updateCartUI();
                closePaymentModal();
            }, 2000);
        } else {
            showNotification('Error: ' + result.error);
        }
    } catch (error) {
        console.error('Bank transfer error:', error);
        showNotification('Error processing order: ' + error.message);
    }
}

// Process Digital Payment (Apple Pay, Google Pay, Crypto) - REMOVED
async function processDigitalPayment(method, paymentData) {
    // This function is no longer used in bank transfer only mode
}

// Show order confirmation
function showOrderConfirmation(paymentMethod, total, transactionId) {
    const confirmationHTML = `
        <div style="
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            background: white;
            padding: 2rem;
            border-radius: 12px;
            box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
            z-index: 3000;
            text-align: center;
            min-width: 300px;
        ">
            <div style="font-size: 3rem; margin-bottom: 1rem;">✓</div>
            <h3 style="margin: 0 0 1rem 0; color: #48bb78;">Order Confirmed!</h3>
            <p style="color: #718096; margin-bottom: 1rem;">Thank you for your purchase</p>
            <div style="background: #f7fafc; padding: 1rem; border-radius: 8px; margin-bottom: 1rem;">
                <p style="margin: 0.5rem 0;"><strong>Payment Method:</strong> ${paymentMethod}</p>
                <p style="margin: 0.5rem 0;"><strong>Total Amount:</strong> $${total.toFixed(2)}</p>
                <p style="margin: 0.5rem 0;"><strong>Transaction ID:</strong> ${transactionId}</p>
            </div>
            <p style="color: #718096; font-size: 0.9rem;">A confirmation email has been sent to your email address.</p>
        </div>
    `;
    
    const confirmDiv = document.createElement('div');
    confirmDiv.innerHTML = confirmationHTML;
    document.body.appendChild(confirmDiv);
    
    // Remove confirmation after 5 seconds
    setTimeout(() => {
        confirmDiv.remove();
    }, 5000);
}

// Show bank transfer confirmation
function showBankTransferConfirmation(total, transactionId) {
    const confirmationHTML = `
        <div style="
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            background: white;
            padding: 2rem;
            border-radius: 12px;
            box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
            z-index: 3000;
            text-align: center;
            min-width: 300px;
        ">
            <div style="font-size: 3rem; margin-bottom: 1rem;">🏦</div>
            <h3 style="margin: 0 0 1rem 0; color: #667eea;">Bank Transfer Instructions Sent</h3>
            <p style="color: #718096; margin-bottom: 1rem;">Check your email for payment details</p>
            <div style="background: #f7fafc; padding: 1rem; border-radius: 8px; margin-bottom: 1rem;">
                <p style="margin: 0.5rem 0;"><strong>Amount to Transfer:</strong> $${total.toFixed(2)}</p>
                <p style="margin: 0.5rem 0;"><strong>Reference ID:</strong> ${transactionId}</p>
            </div>
            <p style="color: #718096; font-size: 0.9rem;">Complete your payment within 24 hours to confirm your order.</p>
        </div>
    `;
    
    const confirmDiv = document.createElement('div');
    confirmDiv.innerHTML = confirmationHTML;
    document.body.appendChild(confirmDiv);
    
    // Remove confirmation after 6 seconds
    setTimeout(() => {
        confirmDiv.remove();
    }, 6000);
}

// Save cart to localStorage
function saveCart() {
    localStorage.setItem('cart', JSON.stringify(cart));
}

// Show notification
function showNotification(message) {
    // Create notification element
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        color: white;
        padding: 1rem 1.5rem;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        z-index: 2000;
        animation: slideIn 0.3s ease;
        font-weight: 600;
    `;
    notification.textContent = message;
    document.body.appendChild(notification);
    
    // Remove notification after 3 seconds
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// Add animations
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(400px);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(400px);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

// Close cart when clicking outside
document.addEventListener('click', (e) => {
    const cartSidebar = document.getElementById('cart-sidebar');
    const cartToggle = document.querySelector('.cart-toggle');
    
    if (!cartSidebar.contains(e.target) && !cartToggle.contains(e.target)) {
        cartSidebar.classList.remove('active');
    }
});

// ===== USER AUTHENTICATION FUNCTIONS =====

// Open auth modal
function openAuthModal() {
    document.getElementById('auth-modal').classList.add('active');
}

// Close auth modal
function closeAuthModal() {
    document.getElementById('auth-modal').classList.remove('active');
    clearAuthForm();
}


// Show auth error
function showAuthError(message) {
    const errorEl = document.getElementById('auth-error');
    errorEl.textContent = message;
    errorEl.style.display = 'block';
}

// Clear auth form
function clearAuthForm() {
    document.getElementById('login-email').value = '';
    document.getElementById('login-password').value = '';
    document.getElementById('signup-name').value = '';
    document.getElementById('signup-email').value = '';
    document.getElementById('signup-password').value = '';
    document.getElementById('signup-confirm').value = '';
    document.getElementById('auth-error').style.display = 'none';
}

// Update UI based on user login status
function updateUserUI() {
    const userSection = document.getElementById('user-section');
    if (currentUser) {
        userSection.innerHTML = `
            <button class="user-btn" onclick="toggleUserMenu()">👤 ${currentUser.name}</button>
            <div class="user-menu" id="user-menu">
                <button onclick="viewProfile()">My Profile</button>
                <button onclick="viewMyOrders()">My Orders</button>
                <button onclick="logout()">Logout</button>
            </div>
        `;
    }
}

// Toggle user menu
function toggleUserMenu() {
    const menu = document.getElementById('user-menu');
    if (menu) {
        menu.classList.toggle('active');
    }
}

// View profile
function viewProfile() {
    document.getElementById('profile-name').textContent = currentUser.name;
    document.getElementById('profile-email').textContent = currentUser.email;
    document.getElementById('profile-date').textContent = new Date(currentUser.createdAt).toLocaleDateString();
    document.getElementById('profile-modal').classList.add('active');
    toggleUserMenu();
}

// Close profile modal
function closeProfileModal() {
    document.getElementById('profile-modal').classList.remove('active');
}

// View my orders
async function viewMyOrders() {
    try {
        const response = await fetch(`${API_URL}/api/user/orders/${currentUser.id}`);
        const data = await response.json();
        
        const ordersBody = document.getElementById('orders-body');
        
        if (data.orders && data.orders.length > 0) {
            let html = '';
            data.orders.forEach(order => {
                const date = new Date(order.timestamp).toLocaleDateString();
                const status = order.status === 'confirmed' ? '✅ Confirmed' : '⏳ Pending';
                html += `
                    <div class="order-card">
                        <h4>Order #${order.id}</h4>
                        <p><strong>Date:</strong> ${date}</p>
                        <p><strong>Total:</strong> $${order.amount.toFixed(2)}</p>
                        <p><strong>Status:</strong> ${status}</p>
                    </div>
                `;
            });
            ordersBody.innerHTML = html;
        } else {
            ordersBody.innerHTML = '<p style="text-align: center; color: #718096;">You have no orders yet</p>';
        }
        
        document.getElementById('orders-modal').classList.add('active');
        toggleUserMenu();
    } catch (error) {
        showNotification('Error loading orders');
    }
}

// Close orders modal
function closeOrdersModal() {
    document.getElementById('orders-modal').classList.remove('active');
}


