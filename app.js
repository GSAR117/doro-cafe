// Variables y Selectores Principales
const cartSidebar = document.getElementById('cart-sidebar');
const closeCartBtn = document.getElementById('close-cart');
const cartTrigger = document.getElementById('cart-trigger');
const cartItemsContainer = document.getElementById('cart-items');
const cartTotalPrice = document.getElementById('cart-total-price');
const cartCount = document.getElementById('cart-count');
const btnCheckout = document.getElementById('btn-checkout');
const toastContainer = document.getElementById('toast-container');

// Selectores Quick View
const quickViewModal = document.getElementById('quick-view-modal');
const closeQuickView = document.getElementById('close-quick-view');
const qvImg = document.getElementById('qv-img');
const qvTitle = document.getElementById('qv-title');
const qvPrice = document.getElementById('qv-price');
const qvAddCart = document.getElementById('qv-add-cart');
const qvSizeSelect = document.getElementById('qv-size-select');

// Selectores Auth y Paneles
const userTrigger = document.getElementById('user-trigger');
const userIcon = document.getElementById('user-icon');
const userNameSpan = document.getElementById('user-name');
const authModal = document.getElementById('auth-modal');
const closeAuth = document.getElementById('close-auth');
const footerLoginBtn = document.getElementById('footer-login-btn');

const loginContainer = document.getElementById('login-container');
const registerContainer = document.getElementById('register-container');
const profileContainer = document.getElementById('profile-container');
const goToRegister = document.getElementById('go-to-register');
const goToLogin = document.getElementById('go-to-login');
const loginForm = document.getElementById('login-form');
const registerForm = document.getElementById('register-form');
const btnLogout = document.getElementById('btn-logout');
const profileName = document.getElementById('profile-name');

// Selectores Panel Usuario
const menuPayments = document.getElementById('menu-payments');
const paymentsContainer = document.getElementById('payments-container');
const btnBackPayments = document.getElementById('btn-back-payments');
const addCardForm = document.getElementById('add-card-form');
const cardsList = document.getElementById('cards-list');

const menuOrders = document.getElementById('menu-orders');
const ordersContainer = document.getElementById('orders-container');
const btnBackOrders = document.getElementById('btn-back-orders');
const ordersList = document.getElementById('orders-list');

const menuWishlist = document.getElementById('menu-wishlist');
const wishlistContainer = document.getElementById('wishlist-container');
const btnBackWishlist = document.getElementById('btn-back-wishlist');
const wishlistList = document.getElementById('wishlist-list');

// Selectores Panel Admin
const adminContainer = document.getElementById('admin-container');
const adminName = document.getElementById('admin-name');
const menuAdminInventory = document.getElementById('menu-admin-inventory');
const menuAdminUsers = document.getElementById('menu-admin-users');
const btnAdminLogout = document.getElementById('btn-admin-logout');

const adminInventoryContainer = document.getElementById('admin-inventory-container');
const btnBackInventory = document.getElementById('btn-back-inventory');
const addProductForm = document.getElementById('add-product-form');
const adminProductsList = document.getElementById('admin-products-list');

const adminUsersContainer = document.getElementById('admin-users-container');
const btnBackUsers = document.getElementById('btn-back-users');
const adminUsersList = document.getElementById('admin-users-list');

// Arreglos Globales
let cart = [];
let currentQuickViewProduct = null;

// ==========================================
// INICIALIZACIÓN
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
    seedData(); // Siembra admin y productos en localStorage
    setupCategories();
    updateAuthUI();
    initGSAPAnimations();

    // ==========================================
    // Eventos Carrito
    // ==========================================
    const cartOverlay = document.getElementById('cart-overlay');

    function openCart() {
        cartSidebar.classList.add('open');
        if (cartOverlay) cartOverlay.classList.add('active');
        document.body.style.overflow = 'hidden';
        updateCartUI();
    }

    function closeCart() {
        cartSidebar.classList.remove('open');
        if (cartOverlay) cartOverlay.classList.remove('active');
        document.body.style.overflow = '';
    }

    cartTrigger.addEventListener('click', openCart);
    closeCartBtn.addEventListener('click', closeCart);
    if (cartOverlay) cartOverlay.addEventListener('click', closeCart);

    btnCheckout.addEventListener('click', () => {
        if (cart.length > 0) {
            document.getElementById('checkout-modal').classList.add('active');
            cartSidebar.classList.remove('open');
            // document.body.style.overflow = 'hidden'; (ya se maneja en el overlay si es necesario)
        } else {
            showToast('El carrito está vacío', 'fa-solid fa-circle-exclamation');
        }
    });

    const checkoutForm = document.getElementById('checkout-form');
    const closeCheckout = document.getElementById('close-checkout');
    if (closeCheckout) {
        closeCheckout.addEventListener('click', () => {
            document.getElementById('checkout-modal').classList.remove('active');
            document.body.style.overflow = '';
        });
    }

    // Toggle Payment Method
    const paymentMethods = document.querySelectorAll('input[name="payment-method"]');
    const cardDetails = document.getElementById('card-details');
    const cardInputs = cardDetails ? cardDetails.querySelectorAll('input') : [];
    
    paymentMethods.forEach(radio => {
        radio.addEventListener('change', (e) => {
            if(e.target.value === 'efectivo') {
                if(cardDetails) cardDetails.style.display = 'none';
                cardInputs.forEach(input => input.removeAttribute('required'));
            } else {
                if(cardDetails) cardDetails.style.display = 'block';
                cardInputs.forEach(input => input.setAttribute('required', 'true'));
            }
        });
    });

    // Toggle Invoice
    const requireInvoice = document.getElementById('require-invoice');
    const invoiceDetails = document.getElementById('invoice-details');
    const invoiceInputs = invoiceDetails ? invoiceDetails.querySelectorAll('input') : [];
    
    if (requireInvoice) {
        const toggleInvoiceFields = (isChecked) => {
            if(isChecked) {
                if(invoiceDetails) invoiceDetails.style.display = 'block';
                invoiceInputs.forEach(input => {
                    input.setAttribute('required', 'true');
                    input.removeAttribute('disabled');
                });
            } else {
                if(invoiceDetails) invoiceDetails.style.display = 'none';
                invoiceInputs.forEach(input => {
                    input.removeAttribute('required');
                    input.setAttribute('disabled', 'true');
                });
            }
        };

        requireInvoice.addEventListener('change', (e) => {
            toggleInvoiceFields(e.target.checked);
        });

        // Asegurar el estado inicial correcto al cargar
        toggleInvoiceFields(requireInvoice.checked);
    }

    if (checkoutForm) {
        checkoutForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const whatsapp = document.getElementById('checkout-whatsapp').value;
            const paymentMethodInput = document.querySelector('input[name="payment-method"]:checked');
            const paymentMethod = paymentMethodInput ? paymentMethodInput.value : 'tarjeta';
            const wantsInvoice = document.getElementById('require-invoice') ? document.getElementById('require-invoice').checked : false;
            const invoiceEmail = wantsInvoice && document.getElementById('invoice-email') ? document.getElementById('invoice-email').value : '';
            
            const total = cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);
            
            let currentUser = JSON.parse(localStorage.getItem('currentUser'));
            if(currentUser) {
                if(!currentUser.orders) currentUser.orders = [];
                const order = {
                    date: new Date().toLocaleDateString(),
                    timestamp: Date.now(), // Para el temporizador de 2 horas
                    items: cart.length,
                    total: total,
                    details: [...cart]
                };
                currentUser.orders.push(order);
                localStorage.setItem('currentUser', JSON.stringify(currentUser));
                
                let users = JSON.parse(localStorage.getItem('users'));
                let uIndex = users.findIndex(u => u.email === currentUser.email);
                if(uIndex > -1) {
                    users[uIndex] = currentUser;
                    localStorage.setItem('users', JSON.stringify(users));
                }
            }

            // Generar HTML del Ticket
            const dateStr = new Date().toLocaleString();
            const ticketId = Math.floor(Math.random() * 1000000).toString().padStart(6, '0');
            
            const clientName = wantsInvoice ? (document.getElementById('invoice-name').value || 'Público General') : 'Público General';
            const clientRfc = wantsInvoice ? (document.getElementById('invoice-rfc').value || 'XAXX010101000') : 'XAXX010101000';

            document.getElementById('ticket-date').textContent = dateStr;
            if(document.getElementById('ticket-id')) document.getElementById('ticket-id').textContent = ticketId;
            if(document.getElementById('ticket-client-name')) document.getElementById('ticket-client-name').textContent = clientName;
            if(document.getElementById('ticket-client-rfc')) document.getElementById('ticket-client-rfc').textContent = clientRfc;
            if(document.getElementById('ticket-payment-method')) {
                document.getElementById('ticket-payment-method').textContent = paymentMethod === 'tarjeta' ? 'Tarjeta Bancaria' : 'Efectivo';
            }
            
            let itemsHtml = '';
            let waItemsText = '';
            cart.forEach(item => {
                const sub = (item.price * item.quantity).toFixed(2);
                itemsHtml += `<div class="ticket-item-row"><span class="qty">${item.quantity}</span><span class="desc">${item.title}</span><span class="price">$${sub}</span></div>`;
                waItemsText += `%0A- ${item.quantity}x ${item.title} ($${sub})`;
            });
            document.getElementById('ticket-items').innerHTML = itemsHtml;
            
            const subtotal = total / 1.16;
            const tax = total - subtotal;
            
            if(document.getElementById('ticket-subtotal')) document.getElementById('ticket-subtotal').textContent = `$${subtotal.toFixed(2)}`;
            if(document.getElementById('ticket-tax')) document.getElementById('ticket-tax').textContent = `$${tax.toFixed(2)}`;
            document.getElementById('ticket-total').textContent = `$${total.toFixed(2)}`;

            let waMsg = `¡Hola! Somos de la cafetería D'oro. Hemos recibido tu orden y queremos confirmarla.%0A%0AFecha: ${dateStr}%0A%0ADetalles:${waItemsText}%0A%0ATotal: $${total.toFixed(2)}%0APago: ${paymentMethod === 'tarjeta' ? 'Tarjeta Bancaria' : 'Efectivo'}`;
            if(wantsInvoice) {
                waMsg += `%0A(Factura solicitada)`;
            }
            waMsg += `%0A%0A¡Gracias por tu preferencia!`;

            const waUrl = `https://wa.me/${whatsapp.replace(/[^a-zA-Z0-9]/g, '')}?text=${waMsg}`;
            
            // Open window synchronously to avoid popup blockers
            window.open(waUrl, '_blank');

            const proceedWithPostCheckout = () => {
                window.print();
                cart = [];
                updateCartUI();
                checkoutForm.reset();
                document.getElementById('checkout-modal').classList.remove('active');
                document.body.style.overflow = '';
            };

            if(wantsInvoice && invoiceEmail) {
                const templateParams = {
                    to_email: invoiceEmail,
                    to_name: document.getElementById('invoice-name').value || 'Cliente',
                    rfc: document.getElementById('invoice-rfc').value || 'XAXX010101000',
                    ticket_id: ticketId,
                    total: total.toFixed(2),
                    date: dateStr,
                    message: waItemsText.replace(/%0A/g, '\n') // Formatear texto para el correo
                };

                try {
                    emailjs.send('service_7f2m0ld', 'template_bvkwmut', templateParams, 'wTXY2QRHDmfbwObis')
                        .then(function(response) {
                            showToast(`Factura enviada con éxito a: ${invoiceEmail}`, 'fa-solid fa-envelope');
                            setTimeout(proceedWithPostCheckout, 500);
                        }).catch(function(error) {
                            alert("ERROR DE EMAILJS: " + JSON.stringify(error));
                            showToast(`Error al enviar factura. Revisa consola.`, 'fa-solid fa-circle-exclamation');
                            console.error("EmailJS Promise Error:", error);
                            setTimeout(proceedWithPostCheckout, 500);
                        });
                } catch (e) {
                    alert("ERROR INTERNO EMAILJS: " + e.message);
                    showToast('Error interno EmailJS. Revisa consola.', 'fa-solid fa-circle-exclamation');
                    console.error("EmailJS Catch Error:", e);
                    setTimeout(proceedWithPostCheckout, 500);
                }
            } else {
                showToast('Compra procesada con éxito', 'fa-solid fa-check');
                setTimeout(proceedWithPostCheckout, 500);
            }
        });
    }

    // ==========================================
    // Delegación de eventos para los productos
    // ==========================================
    document.body.addEventListener('click', (e) => {
        const addCartBtn = e.target.closest('.add-cart');
        if (addCartBtn) {
            addToCart(addCartBtn.closest('.card-product'));
            return;
        }

        const eyeBtn = e.target.closest('.fa-eye');
        if (eyeBtn) {
            openQuickView(eyeBtn.closest('.card-product'));
            return;
        }

        const heartBtn = e.target.closest('.fa-heart');
        if (heartBtn) {
            const card = heartBtn.closest('.card-product');
            const title = card.querySelector('h3').textContent;
            const img = card.querySelector('.container-img img').src;
            const priceText = card.querySelector('.price').childNodes[0].textContent.trim();
            const price = parseFloat(priceText.replace('$', ''));

            let currentUser = JSON.parse(localStorage.getItem('currentUser'));
            if(currentUser) {
                if(!currentUser.wishlist) currentUser.wishlist = [];
                const existingIndex = currentUser.wishlist.findIndex(w => w.title === title);
                
                if (existingIndex > -1) {
                    // Ya existe, quitarlo
                    currentUser.wishlist.splice(existingIndex, 1);
                    heartBtn.classList.replace('fa-solid', 'fa-regular');
                    showToast('Eliminado de tus favoritos', 'fa-regular fa-heart');
                } else {
                    // Añadirlo
                    currentUser.wishlist.push({title, price, img});
                    heartBtn.classList.replace('fa-regular', 'fa-solid');
                    showToast('Añadido a tus favoritos', 'fa-solid fa-heart');
                }

                localStorage.setItem('currentUser', JSON.stringify(currentUser));
                let users = JSON.parse(localStorage.getItem('users'));
                let uIndex = users.findIndex(u => u.email === currentUser.email);
                if(uIndex > -1) {
                    users[uIndex] = currentUser;
                    localStorage.setItem('users', JSON.stringify(users));
                }
            } else {
                // Funcionalidad visual sin sesión
                if (heartBtn.classList.contains('fa-regular')) {
                    heartBtn.classList.replace('fa-regular', 'fa-solid');
                    showToast('Añadido a tus favoritos (Inicia sesión para guardar)', 'fa-solid fa-heart');
                } else {
                    heartBtn.classList.replace('fa-solid', 'fa-regular');
                    showToast('Eliminado de tus favoritos', 'fa-regular fa-heart');
                }
            }
            return;
        }

        const compareBtn = e.target.closest('.fa-code-compare');
        if (compareBtn) {
            showToast('Producto añadido a la comparación', 'fa-solid fa-code-compare');
            return;
        }
    });

    // ==========================================
    // Eventos Vista Rápida
    // ==========================================
    closeQuickView.addEventListener('click', () => {
        quickViewModal.classList.remove('active');
        document.body.style.overflow = '';
    });
    quickViewModal.addEventListener('click', (e) => {
        if (e.target === quickViewModal) {
            quickViewModal.classList.remove('active');
            document.body.style.overflow = '';
        }
    });

    if (qvSizeSelect) {
        qvSizeSelect.addEventListener('change', (e) => {
            if (!currentQuickViewProduct) return;
            let extra = 0;
            if (e.target.value === 'mediano') extra = 1.50;
            else if (e.target.value === 'grande') extra = 3.00;
            
            const newPrice = currentQuickViewProduct.basePrice + extra;
            qvPrice.textContent = `$${newPrice.toFixed(2)}`;
            currentQuickViewProduct.price = newPrice;
            currentQuickViewProduct.size = e.target.options[e.target.selectedIndex].text.split(' ')[0];
        });
    }

    qvAddCart.addEventListener('click', () => {
        if (currentQuickViewProduct) {
            let finalTitle = currentQuickViewProduct.title;
            if(currentQuickViewProduct.size && currentQuickViewProduct.size !== 'Pequeño') {
                finalTitle += ` (${currentQuickViewProduct.size})`;
            }
            addToCartData(finalTitle, currentQuickViewProduct.price, currentQuickViewProduct.img);
            quickViewModal.classList.remove('active');
            document.body.style.overflow = '';
        }
    });

    // ==========================================
    // Eventos Buscador y Filtros
    // ==========================================
    const searchForm = document.getElementById('search-form');
    const searchInput = document.getElementById('search-input');
    searchForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const query = searchInput.value.toLowerCase().trim();
        const allProducts = document.querySelectorAll('.card-product');
        let count = 0;

        allProducts.forEach(product => {
            const title = product.querySelector('h3').textContent.toLowerCase();
            if (title.includes(query)) {
                product.style.display = ''; 
                count++;
            } else {
                product.style.display = 'none';
            }
        });

        if (query.length > 0) {
            document.getElementById('top-products').scrollIntoView({ behavior: 'smooth' });
            showToast(`Se encontraron ${count} productos`, 'fa-solid fa-magnifying-glass');
        } else {
            document.querySelector('#filter-options .active').click();
        }
    });

    const filterOptions = document.querySelectorAll('#filter-options span');
    filterOptions.forEach(option => {
        option.addEventListener('click', function() {
            filterOptions.forEach(opt => opt.classList.remove('active'));
            this.classList.add('active');

            const filter = this.getAttribute('data-filter');
            const topProducts = document.querySelectorAll('#top-products-container .card-product');

            // Primero mostrar todos para que el layout no quede roto
            topProducts.forEach(product => product.style.display = '');
            // Luego ocultar los que no corresponden
            let visibleProducts = [];
            topProducts.forEach(product => {
                if (product.getAttribute('data-category') !== filter) {
                    product.style.display = 'none';
                } else {
                    visibleProducts.push(product);
                }
            });

            if (typeof gsap !== 'undefined') {
                gsap.fromTo(visibleProducts, 
                    { y: 30, opacity: 0 },
                    { y: 0, opacity: 1, duration: 0.4, stagger: 0.1, ease: "power2.out", clearProps: "all" }
                );
            }
        });
    });

    const categoryLinks = document.querySelectorAll('.card-category span');
    categoryLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            let categoryName = e.target.parentElement.querySelector('p').textContent;
            if (categoryName.toLowerCase().includes('moca')) categoryName = 'Moca';
            else if (categoryName.toLowerCase().includes('expreso')) categoryName = 'Expreso';
            else if (categoryName.toLowerCase().includes('capuchino')) categoryName = 'Capuchino';

            // Mostrar TODOS los productos antes de buscar (sin filtro de tab activo)
            document.querySelectorAll('.card-product').forEach(p => p.style.display = '');
            filterOptions.forEach(opt => opt.classList.remove('active'));

            searchInput.value = categoryName;
            searchForm.dispatchEvent(new Event('submit'));
        });
    });

    const topMenuLinks = document.querySelectorAll('#top-menu a[data-search]');
    topMenuLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const searchTerm = link.getAttribute('data-search');
            searchInput.value = searchTerm;
            searchForm.dispatchEvent(new Event('submit'));
        });
    });

    const btnShowAll = document.getElementById('btn-show-all');
    if (btnShowAll) {
        btnShowAll.addEventListener('click', (e) => {
            e.preventDefault();
            searchInput.value = '';
            document.querySelectorAll('#filter-options span').forEach(opt => opt.classList.remove('active'));
            
            document.querySelectorAll('#top-products-container .card-product').forEach(p => p.style.display = '');
            document.querySelectorAll('.card-product').forEach(p => p.style.display = '');
            
            document.getElementById('top-products').scrollIntoView({ behavior: 'smooth' });
            showToast('Mostrando todos los productos', 'fa-solid fa-mug-hot');
        });
    }

    // ==========================================
    // Eventos Auth y Modales
    // ==========================================
    if (userTrigger) {
        userTrigger.addEventListener('click', () => {
            updateAuthModalState();
            authModal.classList.add('active');
            document.body.style.overflow = 'hidden';
        });
    }

    if (footerLoginBtn) {
        footerLoginBtn.addEventListener('click', (e) => {
            e.preventDefault();
            updateAuthModalState();
            authModal.classList.add('active');
            document.body.style.overflow = 'hidden';
        });
    }

    if (closeAuth) {
        closeAuth.addEventListener('click', () => {
            authModal.classList.remove('active');
            document.body.style.overflow = '';
        });
    }
    
    authModal.addEventListener('click', (e) => {
        if (e.target === authModal) {
            authModal.classList.remove('active');
            document.body.style.overflow = '';
        }
    });

    if (goToRegister) {
        goToRegister.addEventListener('click', () => {
            loginContainer.style.display = 'none';
            registerContainer.style.display = 'block';
        });
    }

    if (goToLogin) {
        goToLogin.addEventListener('click', () => {
            registerContainer.style.display = 'none';
            loginContainer.style.display = 'block';
        });
    }

    if (registerForm) {
        registerForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const name = document.getElementById('reg-name').value.trim();
            const email = document.getElementById('reg-email').value.trim();
            const address = document.getElementById('reg-address').value.trim();
            const password = document.getElementById('reg-password').value.trim();
            
            if (registerUser(name, email, address, password)) {
                registerForm.reset();
                authModal.classList.remove('active');
                document.body.style.overflow = '';
            }
        });
    }

    if (loginForm) {
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const email = document.getElementById('login-email').value.trim();
            const password = document.getElementById('login-password').value.trim();
            
            if (loginUser(email, password)) {
                loginForm.reset();
                authModal.classList.remove('active');
                document.body.style.overflow = '';
            }
        });
    }

    if (btnLogout) {
        btnLogout.addEventListener('click', () => {
            logoutUser();
            authModal.classList.remove('active');
            document.body.style.overflow = '';
        });
    }

    // Eventos Admin
    if (btnAdminLogout) {
        btnAdminLogout.addEventListener('click', () => {
            logoutUser();
            authModal.classList.remove('active');
            document.body.style.overflow = '';
        });
    }

    if (menuAdminInventory) {
        menuAdminInventory.addEventListener('click', () => {
            adminContainer.style.display = 'none';
            adminInventoryContainer.style.display = 'block';
            renderAdminInventory();
        });
    }

    if (btnBackInventory) {
        btnBackInventory.addEventListener('click', () => {
            adminInventoryContainer.style.display = 'none';
            adminContainer.style.display = 'block';
        });
    }

    if (menuAdminUsers) {
        menuAdminUsers.addEventListener('click', () => {
            adminContainer.style.display = 'none';
            adminUsersContainer.style.display = 'block';
            renderAdminUsers();
        });
    }

    if (btnBackUsers) {
        btnBackUsers.addEventListener('click', () => {
            adminUsersContainer.style.display = 'none';
            adminContainer.style.display = 'block';
        });
    }

    if (addProductForm) {
        addProductForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const title = document.getElementById('prod-title').value.trim();
            const price = parseFloat(document.getElementById('prod-price').value);
            const category = document.getElementById('prod-category').value;
            // Solo tomamos el nombre del archivo y armamos la ruta
            const rawImg = document.getElementById('prod-img').value.trim();
            const img = rawImg.includes('/') ? rawImg : 'img/' + rawImg;

            let products = JSON.parse(localStorage.getItem('products')) || [];
            products.push({ title, price, category, img });
            localStorage.setItem('products', JSON.stringify(products));

            addProductForm.reset();
            renderAdminInventory();
            setupCategories(); 
            showToast('Producto añadido al inventario', 'fa-solid fa-check');
        });
    }

    // ==========================================
    // Eventos Cliente (Pagos, Órdenes, Deseos)
    // ==========================================
    if (menuPayments) {
        menuPayments.addEventListener('click', () => {
            profileContainer.style.display = 'none';
            paymentsContainer.style.display = 'block';
            renderCards();
        });
    }

    if (btnBackPayments) {
        btnBackPayments.addEventListener('click', () => {
            paymentsContainer.style.display = 'none';
            profileContainer.style.display = 'block';
        });
    }

    if (addCardForm) {
        addCardForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const number = document.getElementById('card-number').value.replace(/\s+/g, '');
            const expiry = document.getElementById('card-expiry').value;
            
            let currentUser = JSON.parse(localStorage.getItem('currentUser'));
            if (!currentUser.cards) currentUser.cards = [];
            
            // Guardamos solo los ultimos 4 digitos por seguridad
            currentUser.cards.push({ 
                number: number.slice(-4), 
                expiry 
            });
            
            localStorage.setItem('currentUser', JSON.stringify(currentUser));
            
            // Reflejar en la db de users
            let users = JSON.parse(localStorage.getItem('users'));
            let uIndex = users.findIndex(u => u.email === currentUser.email);
            if(uIndex > -1) {
                users[uIndex] = currentUser;
                localStorage.setItem('users', JSON.stringify(users));
            }

            addCardForm.reset();
            renderCards();
            showToast('Tarjeta guardada', 'fa-solid fa-credit-card');
        });
    }

    // Historial
    if (menuOrders) {
        menuOrders.addEventListener('click', () => {
            profileContainer.style.display = 'none';
            ordersContainer.style.display = 'block';
            renderOrders();
        });
    }
    if (btnBackOrders) {
        btnBackOrders.addEventListener('click', () => {
            ordersContainer.style.display = 'none';
            profileContainer.style.display = 'block';
        });
    }

    // Favoritos
    if (menuWishlist) {
        menuWishlist.addEventListener('click', () => {
            profileContainer.style.display = 'none';
            wishlistContainer.style.display = 'block';
            renderWishlist();
        });
    }
    if (btnBackWishlist) {
        btnBackWishlist.addEventListener('click', () => {
            wishlistContainer.style.display = 'none';
            profileContainer.style.display = 'block';
        });
    }

});

// ==========================================
// SEMILLAS DE DATOS (SEEDING)
// ==========================================
function seedData() {
    // 1. Admin User
    let users = JSON.parse(localStorage.getItem('users')) || [];
    if (!users.find(u => u.email === 'waljon3116@gmail.com')) {
        users.push({
            name: 'Jonatan',
            email: 'waljon3116@gmail.com',
            password: 'alb1016',
            role: 'admin'
        });
        localStorage.setItem('users', JSON.stringify(users));
    }

    // 2. Productos Originales de D'oro (Café)
    // IMPORTANTE: Siempre forzamos el inventario de café para evitar
    // que datos de otros proyectos (ej. Blackwing Motors) contaminen
    // este localStorage compartido en entorno de archivos locales (file://).
    const coffeeProducts = [
        // Destacados
        { title: 'Cappuccino', price: 65.00, img: 'img/cafe-irish.jpg', category: 'destacados', oldPrice: '$75.00', discount: '-13%' },
        { title: 'Espresso', price: 45.00, img: 'img/cafe-ingles.jpg', category: 'destacados', oldPrice: '$55.00', discount: '-18%' },
        { title: 'Café Helado', price: 70.00, img: 'img/cafe-helado.jpg', category: 'destacados' },
        { title: 'Mocha Helado', price: 85.00, img: 'img/cafe-helado.jpg', category: 'destacados', oldPrice: '$100.00', discount: '-15%' },
        
        // Recientes
        { title: 'Cafe Liqueurs', price: 95.00, img: 'img/cafe-liqueurs.jpg', category: 'recientes' },
        { title: 'Cafe Viena', price: 75.00, img: 'img/cafe-viena.jpg', category: 'recientes', oldPrice: '$95.00', discount: '-21%' },
        { title: 'Expreso Especial', price: 55.00, img: 'img/cafe-australiano.jpg', category: 'recientes' },
        { title: 'Latte Vainilla', price: 70.00, img: 'img/cafe-ingles.jpg', category: 'recientes' },
        
        // Vendidos
        { title: 'Capuchino Especial', price: 80.00, img: 'img/cafe-irish.jpg', category: 'vendidos' },
        { title: 'Café Moca', price: 80.00, img: 'img/cafe-ingles.jpg', category: 'vendidos' },
        { title: 'Expreso Americano', price: 40.00, img: 'img/cafe-australiano.jpg', category: 'vendidos' },
        { title: 'Frappe Caramelo', price: 90.00, img: 'img/cafe-helado.jpg', category: 'vendidos' }
    ];

    // Siempre sobreescribir los productos para actualizar los precios
    localStorage.setItem('products', JSON.stringify(coffeeProducts));
    // Siempre actualizar la versión para que futuras semillas de otros proyectos sean detectadas
    localStorage.setItem('dataVersion', 'doro-v6');
}

// ==========================================
// RENDERIZADO DE PRODUCTOS EN PANTALLA
// ==========================================
function setupCategories() {
    const container = document.getElementById('top-products-container');
    if (!container) return;
    
    const productsData = JSON.parse(localStorage.getItem('products')) || [];
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    const wishlistTitles = currentUser && currentUser.wishlist ? currentUser.wishlist.map(w => w.title) : [];

    container.innerHTML = '';

    productsData.forEach(p => {
        const div = document.createElement('div');
        div.classList.add('card-product');
        div.setAttribute('data-category', p.category);
        
        // Solo mostrar los destacados por defecto
        if (p.category !== 'destacados') {
            div.style.display = 'none';
        }

        const isFav = wishlistTitles.includes(p.title);

        div.innerHTML = `
            <div class="container-img">
                <img src="${p.img}" alt="${p.title}" />
                ${p.discount ? `<span class="discount">${p.discount}</span>` : ''}
                <div class="button-group">
                    <span><i class="fa-regular fa-eye"></i></span>
                    <span><i class="${isFav ? 'fa-solid' : 'fa-regular'} fa-heart"></i></span>
                    <span><i class="fa-solid fa-code-compare"></i></span>
                </div>
            </div>
            <div class="content-card-product">
                <div class="stars">
                    <i class="fa-solid fa-star"></i>
                    <i class="fa-solid fa-star"></i>
                    <i class="fa-solid fa-star"></i>
                    <i class="fa-solid fa-star"></i>
                    <i class="fa-regular fa-star"></i>
                </div>
                <h3>${p.title}</h3>
                <span class="add-cart">
                    <i class="fa-solid fa-basket-shopping"></i>
                </span>
                <p class="price">$${p.price.toFixed(2)} ${p.oldPrice ? `<span>${p.oldPrice}</span>` : ''}</p>
            </div>
        `;
        container.appendChild(div);
    });
}

// ==========================================
// CARRITO Y UTILIDADES
// ==========================================
function addToCart(card) {
    const title = card.querySelector('h3').textContent;
    const priceText = card.querySelector('.price').childNodes[0].textContent.trim();
    const price = parseFloat(priceText.replace('$', ''));
    const img = card.querySelector('.container-img img').src;
    addToCartData(title, price, img);
}

function addToCartData(title, price, img) {
    const existingItem = cart.find(item => item.title === title);
    if (existingItem) {
        existingItem.quantity++;
    } else {
        cart.push({ title, price, img, quantity: 1 });
    }
    updateCartUI();
    showToast(`${title} agregado al carrito`, 'fa-solid fa-basket-shopping');
}

function removeFromCart(title) {
    cart = cart.filter(item => item.title !== title);
    updateCartUI();
}

function changeQty(title, delta) {
    const item = cart.find(i => i.title === title);
    if (!item) return;
    item.quantity += delta;
    if (item.quantity <= 0) {
        cart = cart.filter(i => i.title !== title);
    }
    updateCartUI();
}

function clearCart() {
    cart = [];
    updateCartUI();
    showToast('Carrito vaciado', 'fa-solid fa-trash');
}

function updateCartUI() {
    cartItemsContainer.innerHTML = '';

    const cartBadge = document.getElementById('cart-badge');
    const cartSubtotal = document.getElementById('cart-subtotal');
    const cartFooter = document.getElementById('cart-footer');

    if (cart.length === 0) {
        cartItemsContainer.innerHTML = `
            <div class="cart-empty">
                <i class="fa-solid fa-basket-shopping"></i>
                <p>Tu carrito está vacío</p>
                <span>Agrega algo delicioso ☕</span>
            </div>
        `;
        if (cartFooter) cartFooter.style.display = 'none';
    } else {
        if (cartFooter) cartFooter.style.display = 'flex';
        cart.forEach(item => {
            const subtotal = (item.price * item.quantity).toFixed(2);
            const div = document.createElement('div');
            div.classList.add('cart-item');
            div.innerHTML = `
                <img src="${item.img}" alt="${item.title}">
                <div class="cart-item-info">
                    <h4>${item.title}</h4>
                    <p class="cart-item-subtotal">$${subtotal} <span class="cart-item-unit">($${item.price.toFixed(2)} c/u)</span></p>
                    <div class="cart-qty-controls">
                        <button class="cart-qty-btn" onclick="changeQty('${item.title}', -1)">−</button>
                        <span class="cart-qty-num">${item.quantity}</span>
                        <button class="cart-qty-btn" onclick="changeQty('${item.title}', 1)">+</button>
                    </div>
                </div>
                <i class="fa-solid fa-xmark cart-item-remove" onclick="removeFromCart('${item.title}')"></i>
            `;
            cartItemsContainer.appendChild(div);
        });
    }

    const total = cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);
    const totalItems = cart.reduce((acc, item) => acc + item.quantity, 0);

    cartTotalPrice.textContent = `$${total.toFixed(2)}`;
    if (cartSubtotal) cartSubtotal.textContent = `$${total.toFixed(2)}`;
    if (cartBadge) cartBadge.textContent = totalItems;
    cartCount.textContent = `(${totalItems})`;

    // Botón vaciar
    const btnClear = document.getElementById('btn-clear-cart');
    if (btnClear) {
        btnClear.onclick = clearCart;
    }
}


function openQuickView(card) {
    const title = card.querySelector('h3').textContent;
    const priceText = card.querySelector('.price').childNodes[0].textContent.trim();
    const price = parseFloat(priceText.replace('$', ''));
    const img = card.querySelector('.container-img img').src;

    qvImg.src = img;
    qvImg.alt = title;
    qvTitle.textContent = title;
    qvPrice.textContent = priceText;
    
    if(qvSizeSelect) qvSizeSelect.value = 'pequeno';

    currentQuickViewProduct = { 
        title: title, 
        price: price, 
        basePrice: price, 
        img: img,
        size: 'Pequeño'
    };
    quickViewModal.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function showToast(message, iconClass) {
    const toast = document.createElement('div');
    toast.classList.add('toast');
    toast.innerHTML = `<i class="${iconClass}"></i> <span>${message}</span>`;
    toastContainer.appendChild(toast);
    setTimeout(() => { toast.remove(); }, 3000);
}

// ==========================================
// AUTH & ADMIN (LocalStorage)
// ==========================================
function registerUser(name, email, address, password) {
    let users = JSON.parse(localStorage.getItem('users')) || [];
    
    if (users.find(u => u.email === email)) {
        showToast('El correo ya está registrado', 'fa-solid fa-circle-xmark');
        return false;
    }
    
    const newUser = { name, email, address, password, role: 'cliente', orders: [], wishlist: [], cards: [] };
    users.push(newUser);
    localStorage.setItem('users', JSON.stringify(users));
    
    localStorage.setItem('currentUser', JSON.stringify(newUser));
    updateAuthUI();
    showToast(`¡Bienvenido ${name}!`, 'fa-solid fa-user-check');
    return true;
}

function loginUser(email, password) {
    let users = JSON.parse(localStorage.getItem('users')) || [];
    const user = users.find(u => u.email === email && u.password === password);
    
    if (user) {
        localStorage.setItem('currentUser', JSON.stringify(user));
        updateAuthUI();
        if(user.role === 'admin') {
            showToast(`¡Bienvenido Administrador!`, 'fa-solid fa-user-tie');
        } else {
            showToast(`¡Hola de nuevo, ${user.name.split(' ')[0]}!`, 'fa-solid fa-user-check');
        }
        setupCategories(); // Refresh fav icons
        return true;
    } else {
        showToast('Credenciales incorrectas', 'fa-solid fa-circle-xmark');
        return false;
    }
}

function logoutUser() {
    localStorage.removeItem('currentUser');
    updateAuthUI();
    setupCategories(); // Refresh fav icons
    showToast('Sesión cerrada', 'fa-solid fa-right-from-bracket');
}

function updateAuthUI() {
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    
    if (currentUser) {
        userIcon.style.display = 'none';
        userNameSpan.style.display = 'block';
        userNameSpan.textContent = currentUser.name.split(' ')[0];
        
        if (profileName) profileName.textContent = `Hola, ${currentUser.name.split(' ')[0]}`;
        if (adminName) adminName.textContent = `Panel Admin - ${currentUser.name.split(' ')[0]}`;
    } else {
        userIcon.style.display = 'block';
        userNameSpan.style.display = 'none';
        userNameSpan.textContent = '';
    }
}

function updateAuthModalState() {
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    
    // Ocultar todas las ventanas primero
    loginContainer.style.display = 'none';
    registerContainer.style.display = 'none';
    profileContainer.style.display = 'none';
    paymentsContainer.style.display = 'none';
    adminContainer.style.display = 'none';
    adminInventoryContainer.style.display = 'none';
    if(adminUsersContainer) adminUsersContainer.style.display = 'none';
    if(ordersContainer) ordersContainer.style.display = 'none';
    if(wishlistContainer) wishlistContainer.style.display = 'none';

    if (currentUser) {
        if (currentUser.role === 'admin') {
            adminContainer.style.display = 'block';
        } else {
            profileContainer.style.display = 'block';
        }
    } else {
        loginContainer.style.display = 'block';
    }
}

function renderCards() {
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    if(!cardsList) return;
    cardsList.innerHTML = '';
    if(currentUser && currentUser.cards && currentUser.cards.length > 0) {
        currentUser.cards.forEach((c, index) => {
            cardsList.innerHTML += `
                <div class="saved-card">
                    <div class="saved-card-info">
                        <p><i class="fa-brands fa-cc-visa" style="color:var(--primary-color);"></i> **** **** **** ${c.number}</p>
                        <span>Expira: ${c.expiry}</span>
                    </div>
                    <i class="fa-solid fa-trash delete-btn" onclick="deleteCard(${index})"></i>
                </div>
            `;
        });
    } else {
        cardsList.innerHTML = '<p style="font-size:1.4rem; color:#777; margin-bottom:1rem;">No tienes tarjetas guardadas.</p>';
    }
}

window.deleteCard = function(index) {
    let currentUser = JSON.parse(localStorage.getItem('currentUser'));
    currentUser.cards.splice(index, 1);
    localStorage.setItem('currentUser', JSON.stringify(currentUser));
    
    let users = JSON.parse(localStorage.getItem('users'));
    let uIndex = users.findIndex(u => u.email === currentUser.email);
    if(uIndex > -1) {
        users[uIndex] = currentUser;
        localStorage.setItem('users', JSON.stringify(users));
    }
    
    renderCards();
    showToast('Tarjeta eliminada', 'fa-solid fa-trash');
}

// Historial
let orderTimerInterval;

// Historial
function renderOrders() {
    let currentUser = JSON.parse(localStorage.getItem('currentUser'));
    if(!ordersList) return;
    
    if (orderTimerInterval) clearInterval(orderTimerInterval);
    
    const updateTimers = () => {
        currentUser = JSON.parse(localStorage.getItem('currentUser'));
        if(!currentUser || !currentUser.orders) return;
        
        const now = Date.now();
        let changed = false;
        const validOrders = currentUser.orders.filter(order => {
            if (!order.timestamp) return true;
            const elapsed = now - order.timestamp;
            if (elapsed >= 2 * 60 * 60 * 1000) { 
                changed = true;
                return false;
            }
            return true;
        });

        if (changed) {
            currentUser.orders = validOrders;
            localStorage.setItem('currentUser', JSON.stringify(currentUser));
            
            let users = JSON.parse(localStorage.getItem('users'));
            let uIndex = users.findIndex(u => u.email === currentUser.email);
            if(uIndex > -1) {
                users[uIndex] = currentUser;
                localStorage.setItem('users', JSON.stringify(users));
            }
            drawOrdersHTML();
        } else {
            const timeElements = document.querySelectorAll('.order-time-left');
            timeElements.forEach(el => {
                const ts = parseInt(el.getAttribute('data-timestamp'));
                if(ts) {
                    const elapsed = now - ts;
                    const remaining = (2 * 60 * 60 * 1000) - elapsed;
                    if (remaining > 0) {
                        const h = Math.floor(remaining / 3600000);
                        const m = Math.floor((remaining % 3600000) / 60000).toString().padStart(2, '0');
                        const s = Math.floor((remaining % 60000) / 1000).toString().padStart(2, '0');
                        el.textContent = `Válido por: ${h}:${m}:${s}`;
                    }
                }
            });
        }
    };

    const drawOrdersHTML = () => {
        currentUser = JSON.parse(localStorage.getItem('currentUser'));
        ordersList.innerHTML = '';
        
        if(currentUser && currentUser.orders && currentUser.orders.length > 0) {
            [...currentUser.orders].reverse().forEach(order => {
                let timerHTML = '';
                if (order.timestamp) {
                    timerHTML = `<div class="order-timer order-time-left" data-timestamp="${order.timestamp}">Calculando...</div>`;
                }

                let statusHTML = `
                    <div class="order-tracking">
                        <div class="step active"><i class="fa-solid fa-receipt"></i><p>Recibido</p></div>
                        <div class="step active"><i class="fa-solid fa-mug-hot"></i><p>Preparando</p></div>
                        <div class="step"><i class="fa-solid fa-motorcycle"></i><p>En Camino</p></div>
                        <div class="step"><i class="fa-solid fa-check-double"></i><p>Entregado</p></div>
                    </div>
                `;

                ordersList.innerHTML += `
                    <div class="order-card" style="border: 1px solid #eee; padding: 2rem; border-radius: 1rem; margin-bottom: 1.5rem;">
                        <div style="display:flex; justify-content: space-between; align-items:flex-start; border-bottom: 1px solid #eee; padding-bottom: 1rem; margin-bottom: 1.5rem;">
                            <div>
                                <h4 style="font-size:1.6rem; color:var(--dark-color);">Orden del ${order.date}</h4>
                                ${timerHTML}
                            </div>
                            <span style="font-size:1.4rem; color:#777;">${order.items} artículos | Total: <strong>$${order.total.toFixed(2)}</strong></span>
                        </div>
                        ${statusHTML}
                    </div>
                `;
            });
        } else {
            ordersList.innerHTML = '<p style="font-size:1.4rem; color:#777; margin-bottom:1rem;">Aún no has realizado ninguna compra o expiraron.</p>';
        }
    };

    drawOrdersHTML();
    updateTimers();
    orderTimerInterval = setInterval(updateTimers, 1000);
}

// Favoritos
function renderWishlist() {
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    if(!wishlistList) return;
    wishlistList.innerHTML = '';
    
    if(currentUser && currentUser.wishlist && currentUser.wishlist.length > 0) {
        currentUser.wishlist.forEach((item, index) => {
            wishlistList.innerHTML += `
                <div class="wishlist-item">
                    <img src="${item.img}" alt="${item.title}">
                    <div class="wishlist-info">
                        <h4>${item.title}</h4>
                        <p>$${item.price.toFixed(2)}</p>
                    </div>
                    <div class="wishlist-actions">
                        <i class="fa-solid fa-basket-shopping" onclick="addToCartData('${item.title}', ${item.price}, '${item.img}')"></i>
                        <i class="fa-solid fa-trash" onclick="removeFromWishlist(${index})"></i>
                    </div>
                </div>
            `;
        });
    } else {
        wishlistList.innerHTML = '<p style="font-size:1.4rem; color:#777; margin-bottom:1rem;">Tu lista de deseos está vacía.</p>';
    }
}

window.removeFromWishlist = function(index) {
    let currentUser = JSON.parse(localStorage.getItem('currentUser'));
    currentUser.wishlist.splice(index, 1);
    localStorage.setItem('currentUser', JSON.stringify(currentUser));
    
    let users = JSON.parse(localStorage.getItem('users'));
    let uIndex = users.findIndex(u => u.email === currentUser.email);
    if(uIndex > -1) {
        users[uIndex] = currentUser;
        localStorage.setItem('users', JSON.stringify(users));
    }
    
    renderWishlist();
    setupCategories(); // Refrescar los iconos
    showToast('Eliminado de favoritos', 'fa-solid fa-trash');
}

// Inventario Admin
function renderAdminInventory() {
    let products = JSON.parse(localStorage.getItem('products')) || [];
    adminProductsList.innerHTML = '';
    products.forEach((p, index) => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${p.title}</td>
            <td>$${p.price.toFixed(2)}</td>
            <td style="text-transform: capitalize;">${p.category}</td>
            <td><i class="fa-solid fa-trash delete-btn" onclick="deleteProduct(${index})"></i></td>
        `;
        adminProductsList.appendChild(tr);
    });
}

window.deleteProduct = function(index) {
    let products = JSON.parse(localStorage.getItem('products')) || [];
    products.splice(index, 1);
    localStorage.setItem('products', JSON.stringify(products));
    
    renderAdminInventory();
    setupCategories();
    showToast('Producto eliminado', 'fa-solid fa-trash');
}

// Clientes Admin
function renderAdminUsers() {
    let users = JSON.parse(localStorage.getItem('users')) || [];
    if (!adminUsersList) return;
    adminUsersList.innerHTML = '';
    
    // Filtrar solo clientes (no mostrar otros admins si se desea, o mostrar todos)
    const clientes = users.filter(u => u.role !== 'admin');
    
    if (clientes.length === 0) {
        adminUsersList.innerHTML = '<tr><td colspan="3" style="text-align:center; padding: 1rem;">No hay clientes registrados</td></tr>';
        return;
    }

    clientes.forEach(c => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${c.name}</td>
            <td>${c.email}</td>
            <td>${c.orders ? c.orders.length : 0}</td>
        `;
        adminUsersList.appendChild(tr);
    });
}

// ==========================================
// ANIMACIONES GSAP
// ==========================================
function initGSAPAnimations() {
    if (typeof gsap === 'undefined') return;

    // Header Transparente al Scroll
    const header = document.querySelector('.main-header');
    if (header) {
        window.addEventListener('scroll', () => {
            if (window.scrollY > 50) {
                header.classList.add('header-scrolled');
            } else {
                header.classList.remove('header-scrolled');
            }
        });
    }
    
    // Intro Splash Animation 3D
    const introLoader = document.getElementById('intro-loader');
    if (introLoader) {
        document.body.style.overflow = 'hidden'; // Bloquear scroll durante intro

        const tl = gsap.timeline({
            onComplete: () => {
                document.body.style.overflow = '';
                introLoader.style.display = 'none';
                startHeroSlider();
            }
        });

        tl.fromTo('.intro-title', { scale: 0.5, opacity: 0 }, { scale: 1, opacity: 1, duration: 1, ease: "back.out(1.7)" })
          .fromTo('.intro-subtitle', { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5 }, "-=0.5")
          .to('#intro-loader', {
              opacity: 0,
              duration: 1,
              ease: "power3.inOut",
              delay: 1.5
          });
    } else {
        startHeroSlider();
    }

    function startHeroSlider() {
        // Hero Slider Automático y Click
        const slides = document.querySelectorAll('.slide');
        const dots = document.querySelectorAll('.slider-dot');
        if (slides.length === 0) return;

        let currentSlide = 0;
        let isAnimating = false;

        function goToSlide(index) {
            if (isAnimating || currentSlide === index) return;
            isAnimating = true;

            const nextSlide = slides[index];
            const prevSlide = slides[currentSlide];

            // Salida del slide actual
            gsap.to(prevSlide.querySelector('.slide-img'), { y: -50, opacity: 0, duration: 0.5 });
            gsap.to(prevSlide.querySelectorAll('.slide-tag, .slide-headline, .slide-flavor, .slide-cta, .slide-thumbs'), { 
                y: -20, opacity: 0, duration: 0.3, stagger: 0.05 
            });

            // Transición clip-path
            gsap.set(nextSlide, { zIndex: 2 });
            gsap.fromTo(nextSlide, 
                { clipPath: "circle(0% at 50% 50%)", opacity: 1 }, 
                { clipPath: "circle(150% at 50% 50%)", duration: 1.2, ease: "power3.inOut" }
            );

            // Entrada del siguiente slide
            gsap.fromTo(nextSlide.querySelectorAll('.slide-tag, .slide-headline, .slide-flavor, .slide-cta, .slide-thumbs'), 
                { y: 30, opacity: 0 }, 
                { y: 0, opacity: 1, duration: 0.7, stagger: 0.1, delay: 0.4, ease: "power2.out" }
            );
            gsap.fromTo(nextSlide.querySelector('.slide-img'),
                { scale: 0.7, y: 60, opacity: 0 },
                { scale: 1, y: 0, opacity: 1, duration: 1.2, delay: 0.5, ease: "elastic.out(1, 0.7)" }
            );

            setTimeout(() => {
                prevSlide.classList.remove('active-slide');
                gsap.set(prevSlide, { zIndex: 0, clipPath: "circle(0% at 50% 50%)", opacity: 0 });
                nextSlide.classList.add('active-slide');
                currentSlide = index;
                isAnimating = false;
            }, 1200);

            dots.forEach(dot => dot.classList.remove('active-dot'));
            dots[index].classList.add('active-dot');
        }

        dots.forEach((dot, index) => {
            dot.addEventListener('click', () => goToSlide(index));
        });

        // Auto play inicial
        setTimeout(() => {
            gsap.to(slides[0].querySelectorAll('.slide-tag, .slide-headline, .slide-flavor, .slide-cta'), {
                y: 0, opacity: 1, duration: 0.7, stagger: 0.1, ease: "power2.out"
            });
            gsap.to(slides[0].querySelector('.slide-img'), {
                scale: 1, y: 0, opacity: 1, duration: 1, delay: 0.2, ease: "power2.out"
            });
        }, 100);

        // Auto rotate every 6 seconds
        setInterval(() => {
            let next = (currentSlide + 1) % slides.length;
            goToSlide(next);
        }, 6000);
    }

    // Botón "Comprar Ahora" del Nuevo Producto → agrega al carrito
    const npBtnBuy = document.querySelector('.np-btn-buy');
    if (npBtnBuy) {
        npBtnBuy.addEventListener('click', function(e) {
            e.preventDefault();
            const mocaProduct = {
                id: 'moca-helado-especial',
                name: 'Moca Helado',
                price: 5.80,
                img: 'img/1.png'
            };
            let cart = JSON.parse(localStorage.getItem('cart')) || [];
            const existing = cart.find(item => item.id === mocaProduct.id);
            if (existing) {
                existing.qty = (existing.qty || 1) + 1;
            } else {
                cart.push({ ...mocaProduct, qty: 1 });
            }
            localStorage.setItem('cart', JSON.stringify(cart));
            // Actualizar contador
            const cartCount = document.getElementById('cart-count');
            const total = cart.reduce((sum, i) => sum + (i.qty || 1), 0);
            if (cartCount) cartCount.textContent = total;
            // Mostrar toast
            if (typeof showToast === 'function') showToast('Moca Helado agregado al carrito ☕');
            // Abrir carrito
            const cartSidebar = document.getElementById('cart-sidebar');
            if (cartSidebar) {
                cartSidebar.classList.add('open');
                if (typeof renderCart === 'function') renderCart();
            }
        });
    }

    // Botones "Ordenar Ahora" del Hero Slider
    const heroBtns = document.querySelectorAll('.btn-hero-cart');
    heroBtns.forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.preventDefault();
            const title = this.getAttribute('data-title');
            const price = parseFloat(this.getAttribute('data-price'));
            const img = this.getAttribute('data-img');
            
            if (typeof addToCartData === 'function') {
                addToCartData(title, price, img);
                // Abrir carrito
                const cartSidebar = document.getElementById('cart-sidebar');
                const cartOverlay = document.getElementById('cart-overlay');
                if (cartSidebar) cartSidebar.classList.add('open');
                if (cartOverlay) cartOverlay.classList.add('active');
                document.body.style.overflow = 'hidden';
            }
        });
    });

    // Footer Splash Animation con ScrollTrigger
    const splashSection = document.getElementById('splash-section');
    if (splashSection && typeof ScrollTrigger !== 'undefined') {
        gsap.registerPlugin(ScrollTrigger);
        gsap.fromTo('.splash-img', 
            { y: 200, scale: 0.5, opacity: 0 },
            { 
                y: 0, scale: 1, opacity: 1, 
                duration: 1.5, 
                ease: "back.out(1.7)",
                scrollTrigger: {
                    trigger: splashSection,
                    start: "top 80%",
                    toggleActions: "play none none reverse"
                }
            }
        );
        gsap.fromTo('.splash-text',
            { scale: 0.8, opacity: 0 },
            {
                scale: 1, opacity: 0.1,
                duration: 2,
                ease: "power2.out",
                scrollTrigger: {
                    trigger: splashSection,
                    start: "top 80%",
                    toggleActions: "play none none reverse"
                }
            }
        );
    }

    // Product Cards Animation con ScrollTrigger
    if (typeof ScrollTrigger !== 'undefined') {
        const productCards = document.querySelectorAll('.card-product');
        productCards.forEach((card) => {
            gsap.fromTo(card, 
                { y: 50, opacity: 0 },
                { 
                    y: 0, opacity: 1, 
                    duration: 0.6, 
                    ease: "power2.out",
                    scrollTrigger: {
                        trigger: card,
                        start: "top 90%",
                        toggleActions: "play none none reverse"
                    }
                }
            );
        });

        // New Product Banner Animation
        const newProductBanner = document.getElementById('new-product-banner');
        if (newProductBanner) {
            gsap.fromTo('.np-left', 
                { x: -100, opacity: 0 },
                { 
                    x: 0, opacity: 1, duration: 1, ease: "power2.out",
                    scrollTrigger: { trigger: newProductBanner, start: "top 75%", toggleActions: "play none none reverse" }
                }
            );
            gsap.fromTo('.np-center', 
                { y: 100, opacity: 0, scale: 0.8 },
                { 
                    y: 0, opacity: 1, scale: 1, duration: 1.2, ease: "back.out(1.5)",
                    scrollTrigger: { trigger: newProductBanner, start: "top 75%", toggleActions: "play none none reverse" }
                }
            );
            gsap.fromTo('.np-right', 
                { x: 100, opacity: 0 },
                { 
                    x: 0, opacity: 1, duration: 1, ease: "power2.out", delay: 0.2,
                    scrollTrigger: { trigger: newProductBanner, start: "top 75%", toggleActions: "play none none reverse" }
                }
            );
        }
    }
}
