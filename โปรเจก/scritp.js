let isLogin = false;
let isRegisterMode = false;
let currentUser = null;
let cart = [];
let selectedPaymentMethod = 'credit';

// Navbar scroll effect
window.addEventListener('scroll', () => {
    const navbar = document.getElementById('navbar');
    if (window.scrollY > 50) {
        navbar.classList.add('scrolled');
    } else {
        navbar.classList.remove('scrolled');
    }
});

// Smooth scrolling
document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });

    // Initialize
    updateUserUI();
    updateCartUI();
    createParticles();

    // Add hover effect to product cards
    document.querySelectorAll('.product-card').forEach(card => {
        card.addEventListener('mouseenter', function() {
            this.style.background = 'linear-gradient(135deg, rgba(102, 126, 234, 0.1) 0%, rgba(118, 75, 162, 0.1) 100%)';
        });
        card.addEventListener('mouseleave', function() {
            this.style.background = '#111';
        });
    });
});

// Auth Functions
function openLoginModal() {
    document.getElementById('loginModal').classList.add('active');
}

function closeLoginModal() {
    document.getElementById('loginModal').classList.remove('active');
}

function toggleAuthMode() {
    isRegisterMode = !isRegisterMode;
    const title = document.getElementById('authTitle');
    const nameGroup = document.getElementById('nameGroup');
    const authBtn = document.getElementById('authBtn');
    const switchText = document.getElementById('switchText');
    
    if (isRegisterMode) {
        title.textContent = 'สมัครสมาชิก';
        nameGroup.style.display = 'block';
        authBtn.textContent = 'สมัครสมาชิก';
        switchText.textContent = 'มีบัญชีอยู่แล้ว?';
        document.querySelector('.switch-mode a').textContent = 'เข้าสู่ระบบ';
    } else {
        title.textContent = 'เข้าสู่ระบบ';
        nameGroup.style.display = 'none';
        authBtn.textContent = 'เข้าสู่ระบบ';
        switchText.textContent = 'ยังไม่มีบัญชี?';
        document.querySelector('.switch-mode a').textContent = 'สมัครสมาชิก';
    }
}

function handleAuth(e) {
    e.preventDefault();
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const fullName = document.getElementById('fullName').value;

    if (isRegisterMode) {
        // Register
        currentUser = {
            name: fullName,
            email: email
        };
        alert('สมัครสมาชิกสำเร็จ! กรุณาเข้าสู่ระบบ');
        toggleAuthMode();
    } else {
        // Login
        currentUser = {
            name: email.split('@')[0],
            email: email
        };
        isLogin = true;
        updateUserUI();
        closeLoginModal();
        showNotification('เข้าสู่ระบบสำเร็จ!');
    }
    
    document.getElementById('authForm').reset();
}

function updateUserUI() {
    if (isLogin && currentUser) {
        document.getElementById('loginBtn').style.display = 'none';
        document.getElementById('userInfo').classList.add('active');
        document.getElementById('userName').textContent = currentUser.name;
    } else {
        document.getElementById('loginBtn').style.display = 'block';
        document.getElementById('userInfo').classList.remove('active');
    }
}

function logout() {
    isLogin = false;
    currentUser = null;
    cart = [];
    updateUserUI();
    updateCartUI();
    showNotification('ออกจากระบบสำเร็จ');
}

// Cart Functions
function addToCart(name, price) {
    if (!isLogin) {
        alert('กรุณาเข้าสู่ระบบก่อนสั่งซื้อสินค้า');
        openLoginModal();
        return;
    }

    const existingItem = cart.find(item => item.name === name);
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({ name, price, quantity: 1 });
    }
    
    updateCartUI();
    showNotification('✅ เพิ่มสินค้าลงตะกร้าแล้ว!');
    
    // Animate cart count
    const cartCount = document.getElementById('cartCount');
    cartCount.classList.add('animate-count');
    setTimeout(() => {
        cartCount.classList.remove('animate-count');
    }, 500);
}

function removeFromCart(index) {
    cart.splice(index, 1);
    updateCartUI();
}

function updateQuantity(index, change) {
    if (cart[index]) {
        cart[index].quantity += change;
        if (cart[index].quantity < 1) {
            cart[index].quantity = 1;
        }
        updateCartUI();
    }
}

function setQuantity(index, value) {
    const qty = parseInt(value);
    if (cart[index] && qty > 0) {
        cart[index].quantity = qty;
        updateCartUI();
    }
}

function updateCartUI() {
    const cartCount = document.getElementById('cartCount');
    const cartItems = document.getElementById('cartItems');
    const cartTotal = document.getElementById('cartTotal');
    const totalAmount = document.getElementById('totalAmount');
    const checkoutBtn = document.getElementById('checkoutBtn');

    // Update cart count
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartCount.textContent = totalItems;

    // Update cart items
    if (cart.length === 0) {
        cartItems.innerHTML = '<div class="empty-cart">ตะกร้าสินค้าว่างเปล่า</div>';
        cartTotal.style.display = 'none';
        checkoutBtn.style.display = 'none';
    } else {
        let itemsHTML = '';
        let total = 0;
        
        cart.forEach((item, index) => {
            const itemTotal = item.price * item.quantity;
            total += itemTotal;
            itemsHTML += `
                <div class="cart-item">
                    <div class="cart-item-info">
                        <h3>${item.name}</h3>
                        <p>฿${item.price.toLocaleString()}</p>
                        <div class="quantity-control">
                            <button class="qty-btn" onclick="updateQuantity(${index}, -1)">-</button>
                            <input type="number" class="qty-input" value="${item.quantity}" min="1" onchange="setQuantity(${index}, this.value)" readonly>
                            <button class="qty-btn" onclick="updateQuantity(${index}, 1)">+</button>
                            <span style="margin-left: 10px; color: #667eea; font-weight: bold;">฿${itemTotal.toLocaleString()}</span>
                        </div>
                    </div>
                    <button class="remove-item" onclick="removeFromCart(${index})">ลบ</button>
                </div>
            `;
        });
        
        cartItems.innerHTML = itemsHTML;
        totalAmount.textContent = '฿' + total.toLocaleString();
        cartTotal.style.display = 'block';
        checkoutBtn.style.display = 'block';
    }
}

function openCart() {
    document.getElementById('cartModal').classList.add('active');
}

function closeCart() {
    document.getElementById('cartModal').classList.remove('active');
}

function proceedToCheckout() {
    if (cart.length === 0) {
        alert('กรุณาเพิ่มสินค้าลงตะกร้าก่อน');
        return;
    }
    
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    document.getElementById('checkoutTotal').textContent = '฿' + total.toLocaleString();
    
    closeCart();
    document.getElementById('checkoutModal').classList.add('active');
}

function closeCheckoutModal() {
    document.getElementById('checkoutModal').classList.remove('active');
}

function confirmCheckout(e) {
    e.preventDefault();
    closeCheckoutModal();
    openPaymentModal();
}

// Payment Functions
function openPaymentModal() {
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    document.getElementById('paymentTotal').textContent = '฿' + total.toLocaleString();
    document.getElementById('promptpayAmount').textContent = '฿' + total.toLocaleString();
    document.getElementById('bankTransferAmount').textContent = '฿' + total.toLocaleString();
    
    // Update QR Code with amount
    const qrCode = document.getElementById('qrCode');
    qrCode.src = `https://promptpay.io/0821867812/${total}.png`;
    
    document.getElementById('paymentModal').classList.add('active');
}

function closePaymentModal() {
    document.getElementById('paymentModal').classList.remove('active');
}

function selectPayment(element, method) {
    document.querySelectorAll('.payment-method').forEach(el => {
        el.classList.remove('active');
    });
    element.classList.add('active');
    selectedPaymentMethod = method;

    const creditCardForm = document.getElementById('creditCardForm');
    const promptpayForm = document.getElementById('promptpayForm');
    const bankTransferForm = document.getElementById('bankTransferForm');
    
    // Hide all forms
    creditCardForm.style.display = 'none';
    promptpayForm.style.display = 'none';
    bankTransferForm.style.display = 'none';

    // Show selected form
    if (method === 'credit') {
        creditCardForm.style.display = 'block';
    } else if (method === 'promptpay') {
        promptpayForm.style.display = 'block';
    } else if (method === 'bank') {
        bankTransferForm.style.display = 'block';
    }
}

function handleFileUpload(input) {
    const labelId = input.id === 'slipUpload' ? 'fileLabel' : 'bankFileLabel';
    const label = document.getElementById(labelId);
    
    if (input.files && input.files[0]) {
        const fileName = input.files[0].name;
        label.textContent = `✅ ${fileName}`;
        label.classList.add('has-file');
    } else {
        label.textContent = '📎 คลิกเพื่ออัปโหลดสลิป';
        label.classList.remove('has-file');
    }
}

function processPayment(e) {
    e.preventDefault();
    
    showLoading();
    
    setTimeout(() => {
        hideLoading();
        
        const receiverName = document.getElementById('receiverName').value;
        const phone = document.getElementById('phone').value;
        const address = document.getElementById('address').value;
        const subdistrict = document.getElementById('subdistrict').value;
        const district = document.getElementById('district').value;
        const province = document.getElementById('province').value;
        const zipcode = document.getElementById('zipcode').value;
        const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

        let paymentInfo = '';
        let requireSlip = false;

        if (selectedPaymentMethod === 'credit') {
            const cardNumber = document.getElementById('cardNumber').value;
            if (!cardNumber || cardNumber.replace(/\s/g, '').length !== 16) {
                alert('กรุณากรอกหมายเลขบัตรให้ครบถ้วน');
                return;
            }
            const cardName = document.getElementById('cardName').value;
            const expiry = document.getElementById('expiry').value;
            const cvv = document.getElementById('cvv').value;
            
            if (!cardName || !expiry || !cvv) {
                alert('กรุณากรอกข้อมูลบัตรให้ครบถ้วน');
                return;
            }
            paymentInfo = `บัตรเครดิต (**** **** **** ${cardNumber.slice(-4)})`;
        } else if (selectedPaymentMethod === 'promptpay') {
            const slipUpload = document.getElementById('slipUpload');
            if (!slipUpload.files || !slipUpload.files[0]) {
                alert('กรุณาอัปโหลดสลิปการโอนเงิน');
                return;
            }
            paymentInfo = 'พร้อมเพย์ (082-186-7812)';
            requireSlip = true;
        } else if (selectedPaymentMethod === 'bank') {
            const bankSlipUpload = document.getElementById('bankSlipUpload');
            if (!bankSlipUpload.files || !bankSlipUpload.files[0]) {
                alert('กรุณาอัปโหลดสลิปการโอนเงิน');
                return;
            }
            paymentInfo = 'โอนผ่านธนาคาร';
            requireSlip = true;
        }

        const fullAddress = `${address} ${subdistrict} ${district} ${province} ${zipcode}`;
        
        showSuccess();
        
        setTimeout(() => {
            let message = `✅ การชำระเงินสำเร็จ!\n\n`;
            message += `📦 รายละเอียดการสั่งซื้อ:\n`;
            message += `ชื่อผู้รับ: ${receiverName}\n`;
            message += `เบอร์โทร: ${phone}\n`;
            message += `ที่อยู่จัดส่ง: ${fullAddress}\n\n`;
            message += `💳 วิธีชำระเงิน: ${paymentInfo}\n`;
            message += `💰 ยอดรวม: ฿${total.toLocaleString()}\n\n`;
            
            if (requireSlip) {
                message += `เราได้รับสลิปการโอนเงินของคุณแล้ว\n`;
                message += `จะตรวจสอบและดำเนินการจัดส่งภายใน 24 ชั่วโมง\n\n`;
            }
            
            message += `🎉 ขอบคุณที่ใช้บริการ BREAKER`;
            
            alert(message);
            
            // Clear cart
            cart = [];
            updateCartUI();
            closePaymentModal();
            
            // Reset forms
            document.querySelector('#paymentModal form').reset();
            document.querySelector('#checkoutModal form').reset();
            document.getElementById('fileLabel').textContent = '📎 คลิกเพื่ออัปโหลดสลิป';
            document.getElementById('fileLabel').classList.remove('has-file');
            document.getElementById('bankFileLabel').textContent = '📎 คลิกเพื่ออัปโหลดสลิป';
            document.getElementById('bankFileLabel').classList.remove('has-file');
        }, 2000);
    }, 1500);
}

// Format card number
document.addEventListener('DOMContentLoaded', () => {
    const cardNumberInput = document.getElementById('cardNumber');
    if (cardNumberInput) {
        cardNumberInput.addEventListener('input', function(e) {
            let value = e.target.value.replace(/\s/g, '');
            let formattedValue = value.match(/.{1,4}/g)?.join(' ') || value;
            e.target.value = formattedValue;
        });
    }

    // Format expiry date
    const expiryInput = document.getElementById('expiry');
    if (expiryInput) {
        expiryInput.addEventListener('input', function(e) {
            let value = e.target.value.replace(/\D/g, '');
            if (value.length >= 2) {
                value = value.slice(0, 2) + '/' + value.slice(2, 4);
            }
            e.target.value = value;
        });
    }

    // Only numbers for CVV
    const cvvInput = document.getElementById('cvv');
    if (cvvInput) {
        cvvInput.addEventListener('input', function(e) {
            e.target.value = e.target.value.replace(/\D/g, '');
        });
    }
});

// Create particles
function createParticles() {
    const particlesContainer = document.getElementById('particles');
    const particleCount = 30;
    
    for (let i = 0; i < particleCount; i++) {
        const particle = document.createElement('div');
        particle.className = 'particle';
        particle.style.left = Math.random() * 100 + '%';
        particle.style.top = Math.random() * 100 + '%';
        particle.style.animationDelay = Math.random() * 15 + 's';
        particle.style.animationDuration = (Math.random() * 10 + 10) + 's';
        particlesContainer.appendChild(particle);
    }
}

// Filter products
function filterProducts(category) {
    const products = document.querySelectorAll('.product-card');
    const buttons = document.querySelectorAll('.filter-btn');
    
    buttons.forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');
    
    products.forEach(product => {
        if (category === 'all' || product.dataset.category === category || product.dataset.category === 'all') {
            product.style.display = 'block';
            setTimeout(() => {
                product.style.animation = 'fadeInUp 0.5s ease';
            }, 100);
        } else {
            product.style.display = 'none';
        }
    });
}

// Toggle wishlist
function toggleWishlist(button) {
    button.classList.toggle('active');
    if (button.classList.contains('active')) {
        button.textContent = '❤️';
        showNotification('เพิ่มลงรายการโปรด');
    } else {
        button.textContent = '🤍';
        showNotification('ลบออกจากรายการโปรด');
    }
}

// Show notification
function showNotification(message) {
    const badge = document.getElementById('notificationBadge');
    badge.textContent = message;
    badge.classList.add('active');
    
    setTimeout(() => {
        badge.classList.remove('active');
    }, 3000);
}

// Show loading
function showLoading() {
    document.getElementById('loadingOverlay').classList.add('active');
}

// Hide loading
function hideLoading() {
    document.getElementById('loadingOverlay').classList.remove('active');
}

// Show success message
function showSuccess() {
    const success = document.getElementById('successMessage');
    success.classList.add('active');
    
    setTimeout(() => {
        success.classList.remove('active');
    }, 2000);
}

// Scroll to top
function scrollToTop() {
    window.scrollTo({
        top: 0,
        behavior: 'smooth'
    });
}

// Show/hide scroll to top button
window.addEventListener('scroll', () => {
    const scrollTop = document.getElementById('scrollTop');
    if (window.scrollY > 300) {
        scrollTop.classList.add('active');
    } else {
        scrollTop.classList.remove('active');
    }
});