// Shopping Cart System
let cart = JSON.parse(localStorage.getItem('cart')) || [];

// Add to Cart Functionality
function addToCart(productName, price) {
    const cartItem = {
        name: productName,
        price: parseFloat(price.replace(/[₦,]/g, '')),
        id: Date.now()
    };
    
    cart.push(cartItem);
    localStorage.setItem('cart', JSON.stringify(cart));
    
    // Show success message
    showNotification(`${productName} added to cart!`);
    updateCartCount();
}

// Update cart count in navbar
function updateCartCount() {
    const cartCount = document.querySelector('.cart-count');
    if (cartCount) {
        cartCount.textContent = cart.length;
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

// Flutterwave Payment Integration
function initializePayment() {
    const totalAmount = cart.reduce((sum, item) => sum + item.price, 0);
    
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
            amount: totalAmount,
            currency: "NGN",
            payment_options: "card,mobilemoney,ussd",
            customer: {
                email: document.querySelector('input[placeholder="Your Email"]')?.value || "customer@xtreme.com",
                phone_number: "2348104412540",
                name: document.querySelector('input[placeholder="Your Name"]')?.value || "Xtreme Customer"
            },
            customizations: {
                title: "Xtreme Deals - Phone & Laptop Shop",
                description: `Purchase of ${cart.length} item(s) - Total: ₦${totalAmount.toLocaleString()}`,
                logo: "https://via.placeholder.com/100x50/7B2CBF/FFFFFF?text=Xtreme+Deals"
            },
            callback: function(data) {
                console.log(data);
                if (data.status === 'successful') {
                    showNotification('Payment successful! Your order has been confirmed.');
                    cart = [];
                    localStorage.setItem('cart', JSON.stringify(cart));
                    updateCartCount();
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
    const totalAmount = cart.reduce((sum, item) => sum + item.price, 0);
    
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
            email: document.querySelector('input[placeholder="Your Email"]')?.value || 'customer@xtreme.com',
            amount: totalAmount * 100,  // Paystack uses kobo (1 naira = 100 kobo)
            ref: 'xtreme_deals_' + Math.floor((Math.random() * 1000000000) + 1),
            currency: 'NGN',
            onClose: function() {
                showNotification('Payment window closed.');
            },
            onSuccess: function(response) {
                showNotification('Payment successful! Your order has been confirmed. Reference: ' + response.reference);
                cart = [];
                localStorage.setItem('cart', JSON.stringify(cart));
                updateCartCount();
            }
        });
        handler.openIframe();
    };
}

// WhatsApp Payment Integration
function initializeWhatsAppPayment() {
    const totalAmount = cart.reduce((sum, item) => sum + item.price, 0);
    const customerName = document.querySelector('input[placeholder="Your Name"]')?.value || 'Customer';
    const customerPhone = document.querySelector('input[placeholder="Your Email"]')?.value || '';
    
    if (cart.length === 0) {
        alert('Your cart is empty!');
        return;
    }
    
    // Build order summary
    let orderMessage = `*Xtreme Deals Order Summary*\n\n`;
    orderMessage += `*Customer Name:* ${customerName}\n`;
    orderMessage += `*Contact:* ${customerPhone}\n\n`;
    orderMessage += `*Order Details:*\n`;
    
    cart.forEach((item, index) => {
        orderMessage += `${index + 1}. ${item.name} - ₦${item.price.toLocaleString()}\n`;
    });
    
    orderMessage += `\n*Total Amount: ₦${totalAmount.toLocaleString()}*\n\n`;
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
        updateCartCount();
    }, 1000);
}

// Add click handlers to all Add to Cart buttons
document.addEventListener('DOMContentLoaded', function() {
    updateCartCount();
    
    document.querySelectorAll('.product-card .btn-primary').forEach(button => {
        button.addEventListener('click', function(e) {
            e.preventDefault();
            const productCard = this.closest('.product-card');
            const productName = productCard.querySelector('h3').textContent;
            const price = productCard.querySelector('.current-price').textContent;
            addToCart(productName, price);
        });
    });
    
    // View Cart button (if exists)
    const viewCartBtn = document.querySelector('.view-cart-btn');
    if (viewCartBtn) {
        viewCartBtn.addEventListener('click', showCartModal);
    }
});

// Show cart modal with items and payment option
function showCartModal() {
    const modal = document.createElement('div');
    modal.className = 'cart-modal';
    modal.id = 'cartModal';
    
    const totalAmount = cart.reduce((sum, item) => sum + item.price, 0);
    
    let cartHTML = `
        <div class="cart-modal-content">
            <div class="cart-modal-header">
                <h2>Shopping Cart</h2>
                <span class="close-modal">&times;</span>
            </div>
            <div class="cart-items">
    `;
    
    if (cart.length === 0) {
        cartHTML += '<p style="text-align: center; padding: 20px;">Your cart is empty</p>';
    } else {
        cart.forEach((item, index) => {
            cartHTML += `
                <div class="cart-item">
                    <span>${item.name}</span>
                    <span>₦${item.price.toLocaleString()}</span>
                    <button class="remove-item" onclick="removeFromCart(${index})">Remove</button>
                </div>
            `;
        });
    }
    
    cartHTML += `
            </div>
            <div class="cart-total">
                <h3>Total: ₦${totalAmount.toLocaleString()}</h3>
            </div>
            <div class="cart-actions">
                <button class="btn btn-primary" onclick="initializePaystack()">Pay with Paystack</button>
                <button class="btn btn-primary" onclick="initializeWhatsAppPayment()" style="background: #25D366;">
                    <i class="fab fa-whatsapp"></i> Pay via WhatsApp
                </button>
                <button class="btn btn-secondary" onclick="closeCartModal()">Cancel</button>
            </div>
        </div>
    `;
    
    modal.innerHTML = cartHTML;
    document.body.appendChild(modal);
    modal.classList.add('show');
    
    document.querySelector('.close-modal').addEventListener('click', closeCartModal);
    modal.addEventListener('click', function(e) {
        if (e.target === modal) closeCartModal();
    });
}

// Remove item from cart
function removeFromCart(index) {
    cart.splice(index, 1);
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartCount();
    
    const modal = document.getElementById('cartModal');
    if (modal) modal.remove();
    showCartModal();
}

// Close cart modal
function closeCartModal() {
    const modal = document.getElementById('cartModal');
    if (modal) {
        modal.classList.remove('show');
        setTimeout(() => modal.remove(), 300);
    }
}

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

hamburger.addEventListener('click', () => {
    navLinks.classList.toggle('active');
});

// Close mobile menu when a link is clicked
document.querySelectorAll('.nav-links a').forEach(link => {
    link.addEventListener('click', () => {
        navLinks.classList.remove('active');
    });
});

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

window.addEventListener('scroll', () => {
    let scrollTop = window.pageYOffset || document.documentElement.scrollTop;
    
    if (scrollTop > 50) {
        navbar.style.boxShadow = '0 5px 20px rgba(0, 0, 0, 0.15)';
    } else {
        navbar.style.boxShadow = '0 2px 10px rgba(0, 0, 0, 0.1)';
    }
    
    lastScrollTop = scrollTop <= 0 ? 0 : scrollTop;
});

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
