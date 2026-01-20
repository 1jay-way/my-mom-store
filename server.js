const express = require('express');
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const nodemailer = require('nodemailer');
const cors = require('cors');
const bodyParser = require('body-parser');
require('dotenv').config();

const app = express();

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static('.'));

// Email configuration
const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASSWORD
    }
});

// Transaction storage (in production, use a database)
const transactions = [];

// User storage (in production, use a database)
const users = [];

// Test route
app.get('/api/health', (req, res) => {
    res.json({ status: 'Server is running' });
});

// ===== USER AUTHENTICATION ENDPOINTS =====

// User Signup
app.post('/api/user/signup', async (req, res) => {
    try {
        const { name, email, password } = req.body;

        // Check if user already exists
        if (users.find(u => u.email === email)) {
            return res.json({ success: false, error: 'Email already registered' });
        }

        const userId = 'USER_' + Date.now();
        const newUser = {
            id: userId,
            name: name,
            email: email,
            password: password, // In production, hash this!
            createdAt: new Date()
        };

        users.push(newUser);

        res.json({
            success: true,
            user: {
                id: newUser.id,
                name: newUser.name,
                email: newUser.email,
                createdAt: newUser.createdAt
            }
        });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// User Login
app.post('/api/user/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = users.find(u => u.email === email && u.password === password);

        if (!user) {
            return res.json({ success: false, error: 'Invalid email or password' });
        }

        res.json({
            success: true,
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                createdAt: user.createdAt
            }
        });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// Get user orders
app.get('/api/user/orders/:userId', (req, res) => {
    try {
        const { userId } = req.params;
        const userOrders = transactions.filter(t => t.userId === userId);
        res.json({ orders: userOrders });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// Create payment intent for credit card
app.post('/api/create-payment-intent', async (req, res) => {
    try {
        const { amount, currency = 'USD', description } = req.body;

        const paymentIntent = await stripe.paymentIntents.create({
            amount: Math.round(amount * 100), // Stripe uses cents
            currency: currency.toLowerCase(),
            description: description
        });

        res.json({
            clientSecret: paymentIntent.client_secret,
            paymentIntentId: paymentIntent.id
        });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// Process card payment
app.post('/api/process-card-payment', async (req, res) => {
    try {
        const {
            paymentIntentId,
            cardholderName,
            cardNumber,
            cardExpiry,
            cardCVV,
            amount,
            customerEmail,
            items
        } = req.body;

        // Confirm payment intent
        const paymentIntent = await stripe.paymentIntents.confirm(paymentIntentId, {
            payment_method: {
                type: 'card',
                card: {
                    number: cardNumber.replace(/\s/g, ''),
                    exp_month: parseInt(cardExpiry.split('/')[0]),
                    exp_year: parseInt('20' + cardExpiry.split('/')[1]),
                    cvc: cardCVV
                },
                billing_details: {
                    name: cardholderName,
                    email: customerEmail
                }
            }
        });

        if (paymentIntent.status === 'succeeded') {
            // Store transaction
            const transaction = {
                id: paymentIntent.id,
                amount: amount,
                method: 'Credit Card',
                status: 'success',
                customerEmail: customerEmail,
                items: items,
                timestamp: new Date(),
                cardholderName: cardholderName,
                last4Digits: cardNumber.slice(-4)
            };

            transactions.push(transaction);

            // Send confirmation email to customer
            await sendCustomerEmail(customerEmail, transaction);

            // Send notification to merchant
            await sendMerchantEmail(transaction);

            res.json({
                success: true,
                transactionId: transaction.id,
                message: 'Payment successful'
            });
        } else {
            res.status(400).json({
                success: false,
                message: 'Payment failed'
            });
        }
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// Process PayPal payment
app.post('/api/process-paypal-payment', async (req, res) => {
    try {
        const { amount, customerEmail, customerName, items } = req.body;

        const transaction = {
            id: 'PAYPAL_' + Date.now(),
            amount: amount,
            method: 'PayPal',
            status: 'pending',
            customerEmail: customerEmail,
            customerName: customerName,
            items: items,
            timestamp: new Date()
        };

        transactions.push(transaction);

        // Send emails
        await sendCustomerEmail(customerEmail, transaction);
        await sendMerchantEmail(transaction);

        res.json({
            success: true,
            transactionId: transaction.id,
            redirectUrl: 'https://www.paypal.com/signin',
            message: 'Redirecting to PayPal...'
        });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// Process Bank Transfer
app.post('/api/process-bank-transfer', async (req, res) => {
    try {
        const { amount, customerEmail, customerName, items } = req.body;

        const transaction = {
            id: 'BANK_' + Date.now(),
            amount: amount,
            method: 'Bank Transfer',
            status: 'pending_confirmation',
            customerEmail: customerEmail,
            customerName: customerName,
            items: items,
            timestamp: new Date(),
            bankDetails: {
                bankName: 'OPAY LTD',
                accountHolder: 'SANNI VICTORIA',
                accountNumber: '8073838927',
                routingNumber: '021000021',
                swiftCode: 'GCBKUS33'
            }
        };

        transactions.push(transaction);

        // Send bank details to customer
        await sendBankTransferEmail(customerEmail, transaction);

        // Notify merchant
        await sendMerchantEmail(transaction);

        res.json({
            success: true,
            transactionId: transaction.id,
            message: 'Bank transfer details sent to your email'
        });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// Process Apple Pay / Google Pay
app.post('/api/process-digital-payment', async (req, res) => {
    try {
        const { paymentMethod, amount, customerEmail, customerName, items } = req.body;

        const transaction = {
            id: paymentMethod.toUpperCase() + '_' + Date.now(),
            amount: amount,
            method: paymentMethod,
            status: 'success',
            customerEmail: customerEmail,
            customerName: customerName,
            items: items,
            timestamp: new Date()
        };

        transactions.push(transaction);

        // Send confirmation emails
        await sendCustomerEmail(customerEmail, transaction);
        await sendMerchantEmail(transaction);

        res.json({
            success: true,
            transactionId: transaction.id,
            message: `${paymentMethod} payment successful`
        });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// Get all transactions (for admin dashboard)
app.get('/api/admin/orders', (req, res) => {
    res.json({ orders: transactions });
});

// Confirm payment (admin marks as paid)
app.post('/api/admin/confirm-payment', (req, res) => {
    try {
        const { orderId } = req.body;
        const transaction = transactions.find(t => t.id === orderId);
        
        if (transaction) {
            transaction.status = 'confirmed';
            res.json({ success: true, message: 'Payment confirmed' });
        } else {
            res.status(404).json({ error: 'Order not found' });
        }
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// Send email to customer
async function sendCustomerEmail(email, transaction) {
    const itemsList = transaction.items
        .map(item => `<li>${item.name} x ${item.quantity} = $${(item.price * item.quantity).toFixed(2)}</li>`)
        .join('');

    const mailOptions = {
        from: process.env.EMAIL_USER,
        to: email,
        subject: '✓ Payment Confirmation - Tessy Store Order #' + transaction.id,
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 2rem; text-align: center; border-radius: 8px 8px 0 0;">
                    <h2 style="margin: 0;">Payment Successful! ✓</h2>
                    <p style="margin: 0.5rem 0 0 0;">Thank you for your purchase</p>
                </div>
                
                <div style="padding: 2rem; background: #f7fafc; border: 1px solid #e2e8f0;">
                    <h3>Order Details</h3>
                    <p><strong>Order ID:</strong> ${transaction.id}</p>
                    <p><strong>Date:</strong> ${new Date(transaction.timestamp).toLocaleString()}</p>
                    <p><strong>Payment Method:</strong> ${transaction.method}</p>
                    
                    <h4 style="margin-top: 1.5rem;">Items Ordered:</h4>
                    <ul style="list-style: none; padding: 0;">
                        ${itemsList}
                    </ul>
                    
                    <div style="background: white; padding: 1rem; border-radius: 6px; margin-top: 1rem; border: 2px solid #667eea;">
                        <h4 style="margin: 0 0 0.5rem 0;">Total Amount</h4>
                        <h2 style="margin: 0; color: #667eea;">$${transaction.amount.toFixed(2)}</h2>
                    </div>
                </div>
                
                <div style="padding: 2rem; background: white; border: 1px solid #e2e8f0; border-top: none;">
                    <p style="color: #718096; margin: 0;">If you have any questions, please contact us at oluwafizzyjay@gmail.com or +2348032081750</p>
                    <p style="color: #a0aec0; font-size: 0.9rem; margin-top: 1rem;">Tessy Store © 2026. All rights reserved.</p>
                </div>
            </div>
        `
    };

    return transporter.sendMail(mailOptions);
}

// Send email to merchant
async function sendMerchantEmail(transaction) {
    const itemsList = transaction.items
        .map(item => `<li>${item.name} x ${item.quantity} = $${(item.price * item.quantity).toFixed(2)}</li>`)
        .join('');

    const mailOptions = {
        from: process.env.EMAIL_USER,
        to: process.env.EMAIL_USER,
        subject: '💰 New Payment Received - Order #' + transaction.id,
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                <div style="background: #48bb78; color: white; padding: 2rem; text-align: center; border-radius: 8px 8px 0 0;">
                    <h2 style="margin: 0;">💰 New Payment Received</h2>
                </div>
                
                <div style="padding: 2rem; background: #f7fafc; border: 1px solid #e2e8f0;">
                    <h3>Payment Details</h3>
                    <p><strong>Transaction ID:</strong> ${transaction.id}</p>
                    <p><strong>Amount:</strong> $${transaction.amount.toFixed(2)}</p>
                    <p><strong>Payment Method:</strong> ${transaction.method}</p>
                    <p><strong>Status:</strong> <span style="color: ${transaction.status === 'success' ? '#48bb78' : '#f59e0b'}; font-weight: bold;">${transaction.status.toUpperCase()}</span></p>
                    <p><strong>Customer Name:</strong> ${transaction.customerName}</p>
                    <p><strong>Customer Email:</strong> ${transaction.customerEmail}</p>
                    <p><strong>Date:</strong> ${new Date(transaction.timestamp).toLocaleString()}</p>
                    
                    <h4 style="margin-top: 1.5rem;">Items Ordered:</h4>
                    <ul style="list-style: none; padding: 0;">
                        ${itemsList}
                    </ul>
                </div>
            </div>
        `
    };

    return transporter.sendMail(mailOptions);
}

// Send bank transfer details email
async function sendBankTransferEmail(email, transaction) {
    const mailOptions = {
        from: process.env.EMAIL_USER,
        to: email,
        subject: '🏦 Bank Transfer Instructions - Tessy Store',
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 2rem; text-align: center; border-radius: 8px 8px 0 0;">
                    <h2 style="margin: 0;">Bank Transfer Instructions</h2>
                </div>
                
                <div style="padding: 2rem; background: #f7fafc; border: 1px solid #e2e8f0;">
                    <p>Please transfer <strong>$${transaction.amount.toFixed(2)}</strong> to the following bank account:</p>
                    
                    <div style="background: white; padding: 1.5rem; border-radius: 6px; margin: 1.5rem 0; border-left: 4px solid #667eea;">
                        <p><strong>Bank Name:</strong> OPAY LTD</p>
                        <p><strong>Account Holder:</strong> SANNI VICTORIA</p>
                        <p><strong>Account Number:</strong> 8073838927</p>
                        <p><strong>Routing Number:</strong> 021000021</p>
                        <p><strong>SWIFT Code:</strong> GCBKUS33</p>
                    </div>
                    
                    <p style="background: #fef3c7; padding: 1rem; border-radius: 6px; color: #92400e;">
                        <strong>⚠️ Important:</strong> Please include your Order ID (${transaction.id}) in the transfer reference/memo so we can identify your payment.
                    </p>
                    
                    <p style="margin-top: 1rem;">Once we receive your payment, we will confirm your order and process your shipment.</p>
                </div>
                
                <div style="padding: 2rem; background: white; border: 1px solid #e2e8f0; border-top: none;">
                    <p style="color: #718096; margin: 0;">If you have any questions, contact us at oluwafizzyjay@gmail.com or +2348032081750</p>
                </div>
            </div>
        `
    };

    return transporter.sendMail(mailOptions);
}

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`✓ Tessy Store Backend running on http://localhost:${PORT}`);
    console.log(`✓ Email notifications enabled`);
    console.log(`✓ Stripe integration active`);
});
