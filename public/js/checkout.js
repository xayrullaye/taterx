// Checkout Page JavaScript

// Check if user is logged in
if (!checkAuth()) {
    window.location.href = '/signup';
}

// Stripe initialization - Try to load, fallback to demo mode if fails
let stripe = null;
let elements = null;
let cardElement = null;
let stripeAvailable = false;

try {
    // Try to initialize Stripe (will fail if key is invalid)
    const stripeKey = 'pk_test_51xxxxxxxxxxxxx'; // Will be replaced when you get real key
    if (stripeKey && stripeKey !== 'pk_test_51xxxxxxxxxxxxx') {
        stripe = Stripe(stripeKey);
        elements = stripe.elements();
        
        // Create card element
        cardElement = elements.create('card', {
            style: {
                base: {
                    color: '#ffffff',
                    fontFamily: 'Inter, sans-serif',
                    fontSize: '16px',
                    '::placeholder': {
                        color: '#a3a3a3',
                    },
                },
                invalid: {
                    color: '#ef4444',
                },
            },
        });
        
        cardElement.mount('#card-element');
        stripeAvailable = true;
        
        // Handle card errors
        cardElement.on('change', (event) => {
            const displayError = document.getElementById('card-errors');
            if (event.error) {
                displayError.textContent = event.error.message;
            } else {
                displayError.textContent = '';
            }
        });
    }
} catch (error) {
    console.warn('Stripe not configured, using demo mode');
    stripeAvailable = false;
}

// If Stripe not available, show demo card form
if (!stripeAvailable) {
    const cardElementDiv = document.getElementById('card-element');
    if (cardElementDiv) {
        cardElementDiv.innerHTML = `
            <div style="padding: 1rem; background: rgba(255, 255, 255, 0.05); border-radius: 8px;">
                <div style="margin-bottom: 1rem;">
                    <input type="text" id="demo-card" placeholder="4242 4242 4242 4242" 
                           style="width: 100%; padding: 0.75rem; background: rgba(255, 255, 255, 0.1); border: 1px solid rgba(255, 255, 255, 0.2); border-radius: 6px; color: white; font-size: 16px;" 
                           maxlength="19" />
                </div>
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
                    <input type="text" id="demo-expiry" placeholder="MM/YY" 
                           style="padding: 0.75rem; background: rgba(255, 255, 255, 0.1); border: 1px solid rgba(255, 255, 255, 0.2); border-radius: 6px; color: white; font-size: 16px;" 
                           maxlength="5" />
                    <input type="text" id="demo-cvc" placeholder="CVC" 
                           style="padding: 0.75rem; background: rgba(255, 255, 255, 0.1); border: 1px solid rgba(255, 255, 255, 0.2); border-radius: 6px; color: white; font-size: 16px;" 
                           maxlength="3" />
                </div>
            </div>
        `;
        
        // Format card number
        document.getElementById('demo-card')?.addEventListener('input', (e) => {
            let value = e.target.value.replace(/\s/g, '');
            let formattedValue = value.match(/.{1,4}/g)?.join(' ') || value;
            e.target.value = formattedValue;
        });
        
        // Format expiry
        document.getElementById('demo-expiry')?.addEventListener('input', (e) => {
            let value = e.target.value.replace(/\D/g, '');
            if (value.length >= 2) {
                value = value.slice(0, 2) + '/' + value.slice(2, 4);
            }
            e.target.value = value;
        });
    }
}

// Plan Selection
const planOptions = document.querySelectorAll('.plan-option');
const planTypeDisplay = document.getElementById('planType');
const totalPriceDisplay = document.getElementById('totalPrice');

let selectedPlan = 'monthly';
let selectedPrice = 99;

planOptions.forEach(option => {
    option.addEventListener('click', () => {
        const radio = option.querySelector('input[type="radio"]');
        radio.checked = true;
        
        selectedPlan = option.dataset.plan;
        selectedPrice = parseInt(option.dataset.price);
        
        updateSummary();
    });
});

function updateSummary() {
    planTypeDisplay.textContent = selectedPlan === 'monthly' ? 'Monthly' : 'Yearly';
    totalPriceDisplay.textContent = selectedPrice;
}

// Payment Method Tabs
const paymentTabs = document.querySelectorAll('.payment-tab');
const paymentForms = document.querySelectorAll('.payment-form');

paymentTabs.forEach(tab => {
    tab.addEventListener('click', () => {
        const method = tab.dataset.method;
        
        // Update active tab
        paymentTabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        
        // Show corresponding form
        paymentForms.forEach(form => form.classList.remove('active'));
        if (method === 'card') {
            document.getElementById('cardPaymentForm').classList.add('active');
        } else if (method === 'crypto') {
            document.getElementById('cryptoPaymentForm').classList.add('active');
        }
    });
});

// Card Payment Form Submission
const paymentForm = document.getElementById('paymentForm');
const cardPayButton = document.getElementById('cardPayButton');
const buttonText = cardPayButton.querySelector('.button-text');
const buttonLoader = cardPayButton.querySelector('.button-loader');

paymentForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const cardName = document.getElementById('cardName').value;
    const country = document.getElementById('country').value;
    const zipCode = document.getElementById('zipCode').value;

    if (!cardName || !country || !zipCode) {
        showNotification('Please fill in all required fields', 'error');
        return;
    }

    // Show loading
    buttonText.style.display = 'none';
    buttonLoader.style.display = 'inline';
    cardPayButton.disabled = true;

    try {
        // Create payment method
        const { paymentMethod, error } = await stripe.createPaymentMethod({
            type: 'card',
            card: cardElement,
            billing_details: {
                name: cardName,
                address: {
                    country: country,
                    postal_code: zipCode
                }
            }
        });

        if (error) {
            throw new Error(error.message);
        }

        // Send payment to backend
        const response = await apiCall('/api/payment/create-card-payment', 'POST', {
            paymentMethodId: paymentMethod.id,
            plan: selectedPlan,
            amount: selectedPrice
        });

        if (response.success) {
            showNotification('Payment successful! Redirecting to dashboard...', 'success');
            
            // Update user subscription in localStorage
            const user = JSON.parse(localStorage.getItem('user'));
            user.subscription.status = 'active';
            user.subscription.plan = selectedPlan;
            localStorage.setItem('user', JSON.stringify(user));

            setTimeout(() => {
                window.location.href = '/dashboard';
            }, 2000);
        } else {
            throw new Error(response.message || 'Payment failed');
        }
    } catch (error) {
        showNotification(error.message || 'Payment failed. Please try again.', 'error');
        
        // Hide loading
        buttonText.style.display = 'inline';
        buttonLoader.style.display = 'none';
        cardPayButton.disabled = false;
    }
});

// Crypto Payment
const cryptoOptions = document.querySelectorAll('.crypto-option');
const cryptoPaymentDetails = document.getElementById('cryptoPaymentDetails');
const cryptoAmountDisplay = document.getElementById('cryptoAmount');
const cryptoAddressInput = document.getElementById('cryptoAddress');

let selectedCrypto = null;

cryptoOptions.forEach(option => {
    option.addEventListener('click', async () => {
        // Update active option
        cryptoOptions.forEach(opt => opt.classList.remove('active'));
        option.classList.add('active');

        selectedCrypto = option.dataset.crypto;

        try {
            // Request crypto payment details from backend
            const response = await apiCall('/api/payment/create-crypto-payment', 'POST', {
                cryptocurrency: selectedCrypto,
                plan: selectedPlan,
                amount: selectedPrice
            });

            if (response.success) {
                // Display payment details
                cryptoAmountDisplay.textContent = response.cryptoAmount + ' ' + selectedCrypto.toUpperCase();
                cryptoAddressInput.value = response.address;
                
                // Generate QR code (you can use a library like qrcode.js)
                generateQRCode(response.address);
                
                cryptoPaymentDetails.style.display = 'block';
            } else {
                throw new Error(response.message || 'Failed to generate crypto payment');
            }
        } catch (error) {
            showNotification(error.message || 'Failed to initiate crypto payment', 'error');
        }
    });
});

// Copy crypto address
function copyAddress() {
    const addressInput = document.getElementById('cryptoAddress');
    addressInput.select();
    document.execCommand('copy');
    showNotification('Address copied to clipboard!', 'success');
}

// Generate QR Code
function generateQRCode(address) {
    const qrCode = document.getElementById('qrCode');
    qrCode.innerHTML = `<img src="https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${address}" alt="QR Code">`;
}

// Verify Crypto Payment
const cryptoVerifyButton = document.getElementById('cryptoVerifyButton');

if (cryptoVerifyButton) {
    cryptoVerifyButton.addEventListener('click', async () => {
        cryptoVerifyButton.disabled = true;
        cryptoVerifyButton.textContent = 'Verifying...';

        try {
            const response = await apiCall('/api/payment/verify-crypto-payment', 'POST', {
                cryptocurrency: selectedCrypto,
                plan: selectedPlan
            });

            if (response.success && response.confirmed) {
                showNotification('Payment confirmed! Redirecting to dashboard...', 'success');
                
                // Update user subscription
                const user = JSON.parse(localStorage.getItem('user'));
                user.subscription.status = 'active';
                user.subscription.plan = selectedPlan;
                localStorage.setItem('user', JSON.stringify(user));

                setTimeout(() => {
                    window.location.href = '/dashboard';
                }, 2000);
            } else {
                showNotification('Payment not yet confirmed. Please wait a few minutes and try again.', 'info');
                cryptoVerifyButton.disabled = false;
                cryptoVerifyButton.textContent = "I've Sent the Payment";
            }
        } catch (error) {
            showNotification(error.message || 'Failed to verify payment', 'error');
            cryptoVerifyButton.disabled = false;
            cryptoVerifyButton.textContent = "I've Sent the Payment";
        }
    });
}

console.log('Checkout page loaded');
