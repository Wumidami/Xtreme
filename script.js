// Shopping Cart System with Quantity Management
let cart = JSON.parse(localStorage.getItem('cart')) || [];

// Add to Cart Functionality
function addToCart(productName, price) {
    const existingItem = cart.find(item => item.name === productName);
    
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        const cartItem = {
            name: productName,
            price: parseFloat(price.replace(/[₦,]/g, '')),
            quantity: 1,
            id: Date.now()
        };
        cart.push(cartItem);
    }
    
    localStorage.setItem('cart', JSON.stringify(cart));
    
    // Show success message
    showNotification(`${productName} added to cart!`);
    updateAllCartDisplays();
}

// Update all cart displays (navbar, floating icon, page)
function updateAllCartDisplays() {
    updateCartCount();
    updateFloatingCartCount();
    if (document.getElementById('cartItemsContainer')) {
        renderCartPage();
    }
}

// Update cart count in navbar
function updateCartCount() {
    const cartCount = document.querySelectorAll('.cart-count');
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartCount.forEach(el => {
        el.textContent = totalItems;
    });
}

// Update floating cart count
function updateFloatingCartCount() {
    const floatCount = document.querySelector('.float-cart-count');
    if (floatCount) {
        const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
        floatCount.textContent = totalItems;
    }
}

// Show notification
function showNotification(message) {
    const notification = document.createElement('div');
    notification.className = 'notification';
    notification.textContent = message;
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.classList.add('show');
    }, 100);
    
    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// Calculate totals
function calculateTotals() {
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const shipping = subtotal > 5000000 ? 0 : 5000; // Free shipping over 5M naira
    const tax = subtotal * 0.05; // 5% tax
    const total = subtotal + shipping + tax;
    
    return { subtotal, shipping, tax, total };
}

// Render cart page with items
function renderCartPage() {
    const container = document.getElementById('cartItemsContainer');
    if (!container) return;
    
    if (cart.length === 0) {
        container.innerHTML = '<p class="empty-cart-message">Your cart is empty. <a href="index.html#deals">Continue Shopping</a></p>';
        disablePaymentButtons();
        return;
    }
    
    container.innerHTML = '';
    
    cart.forEach((item, index) => {
        const itemElement = document.createElement('div');
        itemElement.className = 'cart-item-box';
        itemElement.innerHTML = `
            <div class="cart-item-details">
                <div class="cart-item-name">${item.name}</div>
                <div class="cart-item-price">₦${item.price.toLocaleString()}</div>
            </div>
            <div class="cart-item-controls">
                <div class="quantity-control">
                    <button class="quantity-btn" onclick="decrementQuantity(${index})">−</button>
                    <span class="quantity-display">${item.quantity}</span>
                    <button class="quantity-btn" onclick="incrementQuantity(${index})">+</button>
                </div>
                <button class="remove-btn" onclick="removeFromCart(${index})">Remove</button>
            </div>
        `;
        container.appendChild(itemElement);
    });
    
    updateCartTotals();
    enablePaymentButtons();
}

// Increment quantity
function incrementQuantity(index) {
    if (cart[index]) {
        cart[index].quantity += 1;
        localStorage.setItem('cart', JSON.stringify(cart));
        updateAllCartDisplays();
    }
}

// Decrement quantity
function decrementQuantity(index) {
    if (cart[index]) {
        if (cart[index].quantity > 1) {
            cart[index].quantity -= 1;
        } else {
            cart.splice(index, 1);
        }
        localStorage.setItem('cart', JSON.stringify(cart));
        updateAllCartDisplays();
    }
}

// Remove item from cart
function removeFromCart(index) {
    cart.splice(index, 1);
    localStorage.setItem('cart', JSON.stringify(cart));
    updateAllCartDisplays();
    showNotification('Item removed from cart');
}

// Update cart totals on page
function updateCartTotals() {
    const { subtotal, shipping, tax, total } = calculateTotals();
    
    const subtotalEl = document.getElementById('subtotal');
    const shippingEl = document.getElementById('shipping');
    const taxEl = document.getElementById('tax');
    const totalEl = document.getElementById('total');
    
    if (subtotalEl) subtotalEl.textContent = `₦${subtotal.toLocaleString()}`;
    if (shippingEl) shippingEl.textContent = shipping > 0 ? `₦${shipping.toLocaleString()}` : 'FREE';
    if (taxEl) taxEl.textContent = `₦${tax.toLocaleString()}`;
    if (totalEl) totalEl.textContent = `₦${total.toLocaleString()}`;
}

// Disable payment buttons if cart is empty
function disablePaymentButtons() {
    document.querySelectorAll('.payment-btn').forEach(btn => {
        btn.disabled = true;
        btn.style.opacity = '0.5';
        btn.style.cursor = 'not-allowed';
    });
}

// Enable payment buttons
function enablePaymentButtons() {
    document.querySelectorAll('.payment-btn').forEach(btn => {
        btn.disabled = false;
        btn.style.opacity = '1';
        btn.style.cursor = 'pointer';
    });
}

// Flutterwave Payment Integration
function initializePayment() {
    const { total } = calculateTotals();
    
    if (cart.length === 0) {
        alert('Your cart is empty!');
        return;
    }
    
    // Load Flutterwave script
    const script = document.createElement('script');
    script.src = 'https://checkout.flutterwave.com/v3.js';
    document.head.appendChild(script);
    
    script.onload = function() {
        FlutterwaveCheckout({
            public_key: "FLWPUBK_TEST-YOUR_PUBLIC_KEY_HERE",
            tx_ref: "xtreme_deals_" + Date.now(),
            amount: total,
            currency: "NGN",
            payment_options: "card,mobilemoney,ussd",
            customer: {
                email: "customer@xtreme.com",
                phone_number: "2348104412540",
                name: "Xtreme Customer"
            },
            customizations: {
                title: "Xtreme Deals - Phone & Laptop Shop",
                description: `Purchase of ${cart.reduce((sum, item) => sum + item.quantity, 0)} item(s) - Total: ₦${total.toLocaleString()}`,
                logo: "https://via.placeholder.com/100x50/7B2CBF/FFFFFF?text=Xtreme+Deals"
            },
            callback: function(data) {
                console.log(data);
                if (data.status === 'successful') {
                    showNotification('Payment successful! Your order has been confirmed.');
                    cart = [];
                    localStorage.setItem('cart', JSON.stringify(cart));
                    updateAllCartDisplays();
                } else {
                    showNotification('Payment failed. Please try again.');
                }
            },
            onclose: function() {
                showNotification('Payment window closed.');
            }
        });
    };
}

// Paystack Payment Integration
function initializePaystack() {
    const { total } = calculateTotals();
    
    if (cart.length === 0) {
        alert('Your cart is empty!');
        return;
    }
    
    // Load Paystack script
    const script = document.createElement('script');
    script.src = 'https://js.paystack.co/v1/inline.js';
    document.head.appendChild(script);
    
    script.onload = function() {
        const handler = PaystackPop.setup({
            key: 'pk_test_1234567890123456789012345',  // Paystack test public key
            email: 'customer@xtreme.com',
            amount: total * 100,  // Paystack uses kobo (1 naira = 100 kobo)
            ref: 'xtreme_deals_' + Math.floor((Math.random() * 1000000000) + 1),
            currency: 'NGN',
            onClose: function() {
                showNotification('Payment window closed.');
            },
            onSuccess: function(response) {
                showNotification('Payment successful! Your order has been confirmed. Reference: ' + response.reference);
                cart = [];
                localStorage.setItem('cart', JSON.stringify(cart));
                updateAllCartDisplays();
            }
        });
        handler.openIframe();
    };
}

// WhatsApp Payment Integration
function initializeWhatsAppPayment() {
    const { subtotal, shipping, tax, total } = calculateTotals();
    
    if (cart.length === 0) {
        alert('Your cart is empty!');
        return;
    }
    
    // Build order summary
    let orderMessage = `*Xtreme Deals Order Summary*\n\n`;
    orderMessage += `*Order Details:*\n`;
    
    cart.forEach((item, index) => {
        const itemTotal = item.price * item.quantity;
        orderMessage += `${index + 1}. ${item.name}\n   Price: ₦${item.price.toLocaleString()} × ${item.quantity} = ₦${itemTotal.toLocaleString()}\n\n`;
    });
    
    orderMessage += `*Price Breakdown:*\n`;
    orderMessage += `Subtotal: ₦${subtotal.toLocaleString()}\n`;
    if (shipping > 0) {
        orderMessage += `Shipping: ₦${shipping.toLocaleString()}\n`;
    } else {
        orderMessage += `Shipping: FREE (Orders over ₦5M)\n`;
    }
    orderMessage += `Tax (5%): ₦${tax.toLocaleString()}\n`;
    orderMessage += `\n*Total Amount: ₦${total.toLocaleString()}*\n\n`;
    orderMessage += `Please confirm this order and we'll proceed with delivery.\n`;
    orderMessage += `Thank you for shopping with Xtreme Deals!`;
    
    // Encode message for URL
    const encodedMessage = encodeURIComponent(orderMessage);
    
    // WhatsApp Business number for Xtreme Deals
    const whatsappNumber = '2349167647465';
    
    // Open WhatsApp with pre-filled message
    const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodedMessage}`;
    
    window.open(whatsappUrl, '_blank');
    
    // Clear cart after sending
    setTimeout(() => {
        showNotification('Order sent via WhatsApp! Please check your message and confirm with our team.');
        cart = [];
        localStorage.setItem('cart', JSON.stringify(cart));
        updateAllCartDisplays();
    }, 1000);
}

// Add click handlers to all Add to Cart buttons
document.addEventListener('DOMContentLoaded', function() {
    updateAllCartDisplays();
    
    document.querySelectorAll('.product-card .btn-primary').forEach(button => {
        button.addEventListener('click', function(e) {
            e.preventDefault();
            const productCard = this.closest('.product-card');
            const productName = productCard.querySelector('h3').textContent;
            const price = productCard.querySelector('.current-price').textContent;
            addToCart(productName, price);
        });
    });
    
    // Floating cart click to go to cart page
    const floatingCart = document.getElementById('floatingCart');
    if (floatingCart) {
        floatingCart.addEventListener('click', () => {
            window.location.href = 'cart.html';
        });
    }
    
    // Payment button handlers for cart page
    const paystackBtn = document.getElementById('paystackBtn');
    const whatsappBtn = document.getElementById('whatsappBtn');
    const flutterwaveBtn = document.getElementById('flutterwaveBtn');
    
    if (paystackBtn) {
        paystackBtn.addEventListener('click', initializePaystack);
    }
    if (whatsappBtn) {
        whatsappBtn.addEventListener('click', initializeWhatsAppPayment);
    }
    if (flutterwaveBtn) {
        flutterwaveBtn.addEventListener('click', initializePayment);
    }
});

// Show testimonials tab
function showTestimonialTab(tabName) {
    // Hide all tabs
    document.querySelectorAll('.tab-content').forEach(tab => {
        tab.classList.remove('active');
        tab.style.display = 'none';
    });
    
    // Remove active class from all buttons
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    
    // Show selected tab
    const selectedTab = document.getElementById(tabName + '-testimonials');
    if (selectedTab) {
        selectedTab.classList.add('active');
        selectedTab.style.display = 'grid';
    }
    
    // Add active class to clicked button
    event.target.classList.add('active');
}

// Mobile Menu Toggle
const hamburger = document.querySelector('.hamburger');
const navLinks = document.querySelector('.nav-links');

if (hamburger && navLinks) {
    hamburger.addEventListener('click', () => {
        navLinks.classList.toggle('active');
    });

    // Close mobile menu when a link is clicked
    document.querySelectorAll('.nav-links a').forEach(link => {
        link.addEventListener('click', () => {
            navLinks.classList.remove('active');
        });
    });
}

// Smooth scroll offset for fixed navbar
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        const href = this.getAttribute('href');
        if (href !== '#') {
            e.preventDefault();
            const target = document.querySelector(href);
            if (target) {
                const offsetTop = target.offsetTop - 70;
                window.scrollTo({
                    top: offsetTop,
                    behavior: 'smooth'
                });
            }
        }
    });
});

// Contact Form Handler
const contactForm = document.querySelector('.contact-form');
if (contactForm) {
    contactForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        // Get form data
        const data = {
            name: contactForm.querySelector('input[placeholder="Your Name"]').value,
            email: contactForm.querySelector('input[placeholder="Your Email"]').value,
            subject: contactForm.querySelector('input[placeholder="Subject"]').value,
            message: contactForm.querySelector('textarea').value
        };

        // Show success message
        showNotification('Thank you for your message! We will get back to you soon.');
        contactForm.reset();
    });
}

// Navbar scroll effect
let lastScrollTop = 0;
const navbar = document.querySelector('.navbar');

if (navbar) {
    window.addEventListener('scroll', () => {
        let scrollTop = window.pageYOffset || document.documentElement.scrollTop;
        
        if (scrollTop > 50) {
            navbar.style.boxShadow = '0 5px 20px rgba(0, 0, 0, 0.15)';
        } else {
            navbar.style.boxShadow = '0 2px 10px rgba(0, 0, 0, 0.1)';
        }
        
        lastScrollTop = scrollTop <= 0 ? 0 : scrollTop;
    });
}

// Intersection Observer for animations
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -100px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
        }
    });
}, observerOptions);

document.querySelectorAll('.service-card, .testimonial-card, .product-card').forEach(card => {
    card.style.opacity = '0';
    card.style.transform = 'translateY(20px)';
    card.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
    observer.observe(card);
});

// Active nav link highlighting
window.addEventListener('scroll', () => {
    let current = '';
    const sections = document.querySelectorAll('section');
    
    sections.forEach(section => {
        const sectionTop = section.offsetTop;
        const sectionHeight = section.clientHeight;
        if (pageYOffset >= sectionTop - 200) {
            current = section.getAttribute('id');
        }
    });
    
    document.querySelectorAll('.nav-links a').forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === '#' + current) {
            link.style.color = 'var(--primary-color)';
        } else {
            link.style.color = '';
        }
    });
});

