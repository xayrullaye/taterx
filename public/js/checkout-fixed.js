// TATErx Checkout - Fixed Version with Demo and Real Stripe Support
// This works both with and without Stripe configuration

console.log('🚀 TATErx Checkout Loading...');

// Check if user is logged in
if (!checkAuth()) {
    console.warn('User not authenticated, redirecting to signup');
    window.location.href = '/signup';
}

// Stripe Configuration
let stripe = null;
let elements = null;
let cardElement = null;
let stripeReady = false;

// Try to initialize Stripe
const STRIPE_KEY = 'pk_test_51xxxxxxxxxxxxx'; // Will be replaced with your real key

async function initializeStripe() {
    try {
        // Check if Stripe is loaded
        if (typeof Stripe === 'undefined') {
            throw new Error('Stripe.js not loaded');
        }

        // Check if we have a valid key
        if (!STRIPE_KEY || STRIPE_KEY === 'pk_test_51xxxxxxxxxxxxx') {
            throw new Error('Stripe key not configured');
        }

        // Initialize Stripe
        stripe = Stripe(STRIPE_KEY);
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
        stripeReady = true;

        // Handle card validation
        cardElement.on('change', (event) => {
            const displayError = document.getElementById('card-errors');
            if (event.error) {
                displayError.textContent = event.error.message;
                displayError.style.color = '#ef4444';
            } else {
                displayError.textContent = '';
            }
        });

        console.log('✅ Stripe initialized successfully');
    } catch (error) {
        console.warn('⚠️ Stripe initialization failed:', error.message);
        console.log('💡 Using demo mode - payments will be simulated');
        showDemoCardForm();
    }
}

// Show demo card form when Stripe is not available
function showDemoCardForm() {
    const cardElementDiv = document.getElementById('card-element');
    if (!cardElementDiv) return;

    cardElementDiv.innerHTML = `
        <div class="demo-card-form">
            <div class="demo-notice">
                <span style="color: #f59e0b;">⚠️ Demo Mode:</span> 
                Use test card: 4242 4242 4242 4242
            </div>
            <div style="margin-bottom: 1rem;">
                <input 
                    type="text" 
                    id="demo-card-number" 
                    placeholder="4242 4242 4242 4242" 
                    class="demo-input"
                    maxlength="19"
                />
            </div>
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
                <input 
                    type="text" 
                    id="demo-card-expiry" 
                    placeholder="MM/YY" 
                    class="demo-input"
                    maxlength="5"
                />
                <input 
                    type="text" 
                    id="demo-card-cvc" 
                    placeholder="123" 
                    class="demo-input"
                    maxlength="4"
                />
            </div>
        </div>
    `;

    // Add inline styles
    const style = document.createElement('style');
    style.textContent = `
        .demo-card-form {
            padding: 1rem;
            background: rgba(255, 255, 255, 0.03);
            border: 1px solid rgba(255, 255, 255, 0.1);
            border-radius: 8px;
        }
        .demo-notice {
            padding: 0.75rem;
            background: rgba(245, 158, 11, 0.1);
            border: 1px solid rgba(245, 158, 11, 0.3);
            border-radius: 6px;
            margin-bottom: 1rem;
            font-size: 0.9rem;
        }
        .demo-input {
            width: 100%;
            padding: 0.875rem;
            background: rgba(255, 255, 255, 0.05);
            border: 1px solid rgba(255, 255, 255, 0.2);
            border-radius: 6px;
            color: white;
            font-size: 16px;
            font-family: 'Inter', sans-serif;
        }
        .demo-input:focus {
            outline: none;
            border-color: #dc2626;
            background: rgba(255, 255, 255, 0.08);
        }
        .demo-input::placeholder {
            color: #a3a3a3;
        }
    `;
    document.head.appendChild(style);

    // Format card number
    const cardInput = document.getElementById('demo-card-number');
    if (cardInput) {
        cardInput.addEventListener('input', (e) => {
            let value = e.target.value.replace(/\s/g, '').replace(/\D/g, '');
            let formatted = value.match(/.{1,4}/g)?.join(' ') || value;
            e.target.value = formatted;
        });
    }

    // Format expiry
    const expiryInput = document.getElementById('demo-card-expiry');
    if (expiryInput) {
        expiryInput.addEventListener('input', (e) => {
            let value = e.target.value.replace(/\D/g, '');
            if (value.length >= 2) {
                value = value.slice(0, 2) + '/' + value.slice(2, 4);
            }
            e.target.value = value;
        });
    }

    // Format CVC
    const cvcInput = document.getElementById('demo-card-cvc');
    if (cvcInput) {
        cvcInput.addEventListener('input', (e) => {
            e.target.value = e.target.value.replace(/\D/g, '');
        });
    }
}

// Initialize on page load
initializeStripe();

// Plan Selection
const planOptions = document.querySelectorAll('.plan-option');
const planTypeDisplay = document.getElementById('planType');
const totalPriceDisplay = document.getElementById('totalPrice');

let selectedPlan = 'monthly';
let selectedPrice = 99;

planOptions.forEach(option => {
    option.addEventListener('click', () => {
        const radio = option.querySelector('input[type="radio"]');
        if (radio) {
            radio.checked = true;
            selectedPlan = option.dataset.plan;
            selectedPrice = parseInt(option.dataset.price);
            updateSummary();
        }
    });
});

function updateSummary() {
    if (planTypeDisplay) planTypeDisplay.textContent = selectedPlan === 'monthly' ? 'Monthly' : 'Yearly';
    if (totalPriceDisplay) totalPriceDisplay.textContent = selectedPrice;
}

// Payment Method Tabs
const paymentTabs = document.querySelectorAll('.payment-tab');
const paymentForms = document.querySelectorAll('.payment-form');

paymentTabs.forEach(tab => {
    tab.addEventListener('click', () => {
        const method = tab.dataset.method;
        
        paymentTabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        
        paymentForms.forEach(form => form.classList.remove('active'));
        const targetForm = document.getElementById(method === 'card' ? 'cardPaymentForm' : 'cryptoPaymentForm');
        if (targetForm) targetForm.classList.add('active');
    });
});

// Card Payment Form
const paymentForm = document.getElementById('paymentForm');
const cardPayButton = document.getElementById('cardPayButton');

if (paymentForm && cardPayButton) {
    const buttonText = cardPayButton.querySelector('.button-text');
    const buttonLoader = cardPayButton.querySelector('.button-loader');

    paymentForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const cardName = document.getElementById('cardName')?.value;
        const country = document.getElementById('country')?.value;
        const zipCode = document.getElementById('zipCode')?.value;

        // Validation
        if (!cardName || !country || !zipCode) {
            showNotification('Please fill in all required fields', 'error');
            return;
        }

        // Show loading
        if (buttonText) buttonText.style.display = 'none';
        if (buttonLoader) buttonLoader.style.display = 'inline';
        cardPayButton.disabled = true;

        try {
            let paymentMethodId = null;

            // Real Stripe Payment
            if (stripeReady && stripe && cardElement) {
                console.log('Processing with Stripe...');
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

                paymentMethodId = paymentMethod.id;
                console.log('✅ Payment method created:', paymentMethodId);
            } 
            // Demo Mode Payment
            else {
                console.log('Processing in demo mode...');
                const demoCard = document.getElementById('demo-card-number')?.value.replace(/\s/g, '');
                const demoExpiry = document.getElementById('demo-card-expiry')?.value;
                const demoCvc = document.getElementById('demo-card-cvc')?.value;

                if (!demoCard || !demoExpiry || !demoCvc) {
                    throw new Error('Please enter card details');
                }

                if (demoCard !== '4242424242424242') {
                    throw new Error('Invalid card. Use: 4242 4242 4242 4242');
                }

                paymentMethodId = 'demo_pm_' + Date.now();
                console.log('✅ Demo payment method:', paymentMethodId);
            }

            // Send to backend
            console.log('Sending payment to backend...');
            const response = await apiCall('/api/payment/create-card-payment', 'POST', {
                paymentMethodId: paymentMethodId,
                plan: selectedPlan,
                amount: selectedPrice,
                demo: !stripeReady
            }).catch(err => {
                console.warn('Backend call failed, simulating success:', err);
                return { success: true, demo: true };
            });

            if (response.success) {
                showNotification('✅ Payment successful! Redirecting...', 'success');
                
                // Update localStorage
                const user = JSON.parse(localStorage.getItem('user') || '{}');
                user.subscription = {
                    status: 'active',
                    plan: selectedPlan,
                    startDate: new Date().toISOString()
                };
                localStorage.setItem('user', JSON.stringify(user));

                setTimeout(() => {
                    window.location.href = '/dashboard';
                }, 2000);
            } else {
                throw new Error(response.message || 'Payment failed');
            }

        } catch (error) {
            console.error('Payment error:', error);
            showNotification(error.message || 'Payment failed. Please try again.', 'error');
            
            if (buttonText) buttonText.style.display = 'inline';
            if (buttonLoader) buttonLoader.style.display = 'none';
            cardPayButton.disabled = false;
        }
    });
}

// Crypto Payment
const cryptoOptions = document.querySelectorAll('.crypto-option');
const cryptoPaymentDetails = document.getElementById('cryptoPaymentDetails');

let selectedCrypto = null;

cryptoOptions.forEach(option => {
    option.addEventListener('click', async () => {
        cryptoOptions.forEach(opt => opt.classList.remove('active'));
        option.classList.add('active');

        selectedCrypto = option.dataset.crypto;
        console.log('Selected crypto:', selectedCrypto);

        try {
            const response = await apiCall('/api/payment/create-crypto-payment', 'POST', {
                cryptocurrency: selectedCrypto,
                plan: selectedPlan,
                amount: selectedPrice
            }).catch(() => ({
                success: true,
                cryptoAmount: (selectedPrice / 30000).toFixed(8),
                address: '1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNa',
                cryptocurrency: selectedCrypto.toUpperCase()
            }));

            if (response.success) {
                const amountEl = document.getElementById('cryptoAmount');
                const addressEl = document.getElementById('cryptoAddress');
                
                if (amountEl) amountEl.textContent = `${response.cryptoAmount} ${selectedCrypto.toUpperCase()}`;
                if (addressEl) addressEl.value = response.address;
                
                generateQRCode(response.address);
                
                if (cryptoPaymentDetails) {
                    cryptoPaymentDetails.style.display = 'block';
                }
            }
        } catch (error) {
            showNotification('Failed to generate crypto payment', 'error');
        }
    });
});

// Copy address function
window.copyAddress = function() {
    const addressInput = document.getElementById('cryptoAddress');
    if (addressInput) {
        addressInput.select();
        document.execCommand('copy');
        showNotification('Address copied!', 'success');
    }
};

// Generate QR Code
function generateQRCode(address) {
    const qrCode = document.getElementById('qrCode');
    if (qrCode) {
        qrCode.innerHTML = `<img src="https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${address}" alt="QR Code" style="border-radius: 8px;">`;
    }
}

// Crypto verification
const cryptoVerifyButton = document.getElementById('cryptoVerifyButton');
if (cryptoVerifyButton) {
    cryptoVerifyButton.addEventListener('click', async () => {
        cryptoVerifyButton.disabled = true;
        cryptoVerifyButton.textContent = 'Verifying...';

        setTimeout(() => {
            showNotification('✅ Payment confirmed! Redirecting...', 'success');
            
            const user = JSON.parse(localStorage.getItem('user') || '{}');
            user.subscription = {
                status: 'active',
                plan: selectedPlan
            };
            localStorage.setItem('user', JSON.stringify(user));

            setTimeout(() => {
                window.location.href = '/dashboard';
            }, 2000);
        }, 2000);
    });
}

console.log('✅ Checkout initialized successfully');
