document.addEventListener('DOMContentLoaded', () => {
    /* ====== Sticky Navbar ====== */
    const navbar = document.getElementById('navbar');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });

    /* ====== Mobile Menu Toggle ====== */
    const mobileMenuBtn = document.getElementById('mobileMenuBtn');
    const mobileMenu = document.getElementById('mobileMenu');
    const closeBtn = document.getElementById('closeBtn');
    const mobileLinks = mobileMenu.querySelectorAll('.mobile-links a');

    mobileMenuBtn.addEventListener('click', () => {
        mobileMenu.classList.add('active');
        document.body.style.overflow = 'hidden';
    });

    closeBtn.addEventListener('click', () => {
        mobileMenu.classList.remove('active');
        document.body.style.overflow = 'auto';
    });

    mobileLinks.forEach(link => {
        link.addEventListener('click', () => {
            mobileMenu.classList.remove('active');
            document.body.style.overflow = 'auto';
        });
    });

    /* ====== Cart System ====== */
    let cart = [];
    let currentPendingItem = { name: '', price: 0 };
    
    // Inject Add to Cart buttons & Logic
    const cards = document.querySelectorAll('.card');
    cards.forEach(card => {
        const titleEl = card.querySelector('.item-title');
        if(!titleEl) return;
        
        const unitPriceStr = card.dataset.unitPrice;
        if (!unitPriceStr) return; // Only process cards with new unified logic
        
        const unitPrice = parseFloat(unitPriceStr);
        const minusBtn = card.querySelector('.minus');
        const plusBtn = card.querySelector('.plus');
        const qtyInput = card.querySelector('.card-qty-input');
        const priceDisplay = card.querySelector('.item-price');
        const addBtn = card.querySelector('.add-to-cart-direct-btn');
        
        const updatePrice = () => {
            let val = parseFloat(qtyInput.value) || 0;
            if(val < parseFloat(qtyInput.min)) val = parseFloat(qtyInput.min);
            let total = val * unitPrice;
            priceDisplay.textContent = total.toLocaleString();
        };

        if(minusBtn && plusBtn && qtyInput) {
            minusBtn.addEventListener('click', () => {
                let step = parseFloat(qtyInput.step) || 1;
                let val = parseFloat(qtyInput.value) || 0;
                if (val - step >= parseFloat(qtyInput.min)) {
                    qtyInput.value = val - step;
                    updatePrice();
                }
            });
            plusBtn.addEventListener('click', () => {
                let step = parseFloat(qtyInput.step) || 1;
                let val = parseFloat(qtyInput.value) || 0;
                qtyInput.value = val + step;
                updatePrice();
            });
            qtyInput.addEventListener('change', updatePrice);
        }

        if(addBtn) {
            addBtn.addEventListener('click', () => {
                let name = titleEl.textContent.replace(/\s+/g, ' ').trim();
                let val = parseFloat(qtyInput.value) || 1;
                let unitName = card.dataset.unitName || '';
                let finalName = unitName ? `${name} (${val} ${unitName})` : name;
                let total = val * unitPrice;
                
                // Add to cart as 1 bundle of the selected quantity
                addToCart(finalName, total, 1);
                
                // Show floating cart animation
                const floatingCartBtnNav = document.getElementById('floatingCartBtn');
                if(floatingCartBtnNav) {
                    floatingCartBtnNav.style.transform = 'scale(1.1)';
                    setTimeout(() => floatingCartBtnNav.style.transform = 'scale(1)', 300);
                }

                // Temporary visual confirmation
                const originalContent = addBtn.innerHTML;
                const originalBg = addBtn.style.background;
                const originalColor = addBtn.style.color;
                
                addBtn.innerHTML = 'تمت الإضافة <i class="fa-solid fa-check"></i>';
                addBtn.style.background = '#22c55e'; // Theme success green
                addBtn.style.color = '#fff';
                
                setTimeout(() => {
                    addBtn.innerHTML = originalContent;
                    addBtn.style.background = originalBg;
                    addBtn.style.color = originalColor;
                }, 2000);
            });
        }
    });

    // Cart Navigation & Logic
    const cartOverlay = document.getElementById('cartOverlay');
    const cartSidebar = document.getElementById('cartSidebar');
    const floatingCartBtnNav = document.getElementById('floatingCartBtn');
    const closeCartBtn = document.getElementById('closeCartBtn');
    const cartItemsContainer = document.getElementById('cartItemsContainer');
    const cartTotalPrice = document.getElementById('cartTotalPrice');
    const cartBadge = document.getElementById('cartBadge');
    const checkoutBtn = document.getElementById('checkoutBtn');

    function openCart() {
        cartOverlay.classList.add('active');
        cartSidebar.classList.add('active');
        document.body.style.overflow = 'hidden';
    }

    function closeCart() {
        cartOverlay.classList.remove('active');
        cartSidebar.classList.remove('active');
        document.body.style.overflow = 'auto';
    }

    if(floatingCartBtnNav) floatingCartBtnNav.addEventListener('click', openCart);
    closeCartBtn.addEventListener('click', closeCart);
    cartOverlay.addEventListener('click', closeCart);

    function addToCart(name, price, qty) {
        const existingItem = cart.find(item => item.name === name);
        if (existingItem) {
            existingItem.qty += qty;
        } else {
            cart.push({ name, price, qty });
        }
        updateCartUI();
        
        if(floatingCartBtnNav) {
            floatingCartBtnNav.style.transform = 'scale(1.1)';
            setTimeout(() => floatingCartBtnNav.style.transform = 'scale(1)', 300);
        }
    }

    function updateQty(name, change) {
        const item = cart.find(item => item.name === name);
        if (item) {
            item.qty += change;
            if (item.qty <= 0) {
                cart = cart.filter(i => i.name !== name);
            }
            updateCartUI();
        }
    }

    function removeItem(name) {
        cart = cart.filter(item => item.name !== name);
        updateCartUI();
    }

    window.updateQty = updateQty;
    window.removeItem = removeItem;

    function updateCartUI() {
        cartItemsContainer.innerHTML = '';
        let total = 0;
        let totalItems = 0;

        if (cart.length === 0) {
            cartItemsContainer.innerHTML = '<div class="empty-cart-msg">السلة فارغة</div>';
        } else {
            cart.forEach(item => {
                total += item.price * item.qty;
                totalItems += item.qty;
                
                const itemEl = document.createElement('div');
                itemEl.className = 'cart-item';
                itemEl.innerHTML = `
                    <div class="cart-item-info">
                        <h4>${item.name}</h4>
                        <span class="item-price">${(item.price * item.qty).toLocaleString()} SD</span>
                    </div>
                    <div class="cart-item-actions">
                        <div class="qty-controls">
                            <button class="qty-btn" onclick="updateQty('${item.name.replace(/'/g, "\\'")}', -1)"><i class="fa-solid fa-minus"></i></button>
                            <span class="item-qty">${item.qty}</span>
                            <button class="qty-btn" onclick="updateQty('${item.name.replace(/'/g, "\\'")}', 1)"><i class="fa-solid fa-plus"></i></button>
                        </div>
                        <button class="remove-item" onclick="removeItem('${item.name.replace(/'/g, "\\'")}')"><i class="fa-solid fa-trash"></i></button>
                    </div>
                `;
                cartItemsContainer.appendChild(itemEl);
            });
        }

        cartTotalPrice.innerHTML = `${total.toLocaleString()} <span class="currency">SD</span>`;
        if(cartBadge) cartBadge.textContent = totalItems;
    }

    checkoutBtn.addEventListener('click', () => {
        if (cart.length === 0) {
            alert('السلة فارغة! يرجى إضافة بعض الطلبات أولاً.');
            return;
        }

        let message = 'مرحباً مؤسسة تشوين، أود طلب الآتي:%0A%0A';
        let total = 0;
        
        cart.forEach((item, index) => {
            message += `${index + 1}. ${item.name} - الكمية: ${item.qty} (%0A   الإجمالي: ${(item.price * item.qty).toLocaleString()} SD)%0A`;
            total += item.price * item.qty;
        });

        message += `%0A%0Aالإجمالي الكلي: ${total.toLocaleString()} SD`;

        // Assuming you have a default WhatsApp number for Tashween
        const waNumber = '249901713231';
        window.open(`https://wa.me/${waNumber}?text=${message}`, '_blank');
    });
});
