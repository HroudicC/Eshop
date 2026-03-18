// SCRIPT.js

const CART_STORAGE_KEY = "cart";
const ORDER_STORAGE_KEY = "orders";
const PROFILE_STORAGE_KEY = "profile";
const FLASH_MESSAGE_KEY = "flashMessage";
const LAST_ORDER_STORAGE_KEY = "lastOrderId";

const productFilters = {
    query: "",
    category: "all"
};

// ==========================
// UTILITIES
// ==========================
function safeParseArray(value) {
    if (!value) return [];

    try {
        const parsed = JSON.parse(value);
        return Array.isArray(parsed) ? parsed : [];
    } catch {
        return [];
    }
}

function normalizeQuantity(value) {
    const parsed = Number.parseInt(value, 10);
    if (!Number.isFinite(parsed) || parsed < 1) return 1;
    return parsed;
}

function normalizeOrderStatus(value) {
    const allowedStatuses = ["pending", "processing", "shipped", "delivered"];
    const normalized = typeof value === "string" ? value.toLowerCase() : "";
    return allowedStatuses.includes(normalized) ? normalized : "pending";
}

function normalizeCartItems(cart) {
    if (!Array.isArray(cart)) return [];

    return cart
        .filter(item => item && Number.isFinite(item.id) && Number.isFinite(item.price))
        .map(item => ({
            ...item,
            quantity: normalizeQuantity(item.quantity),
            size: typeof item.size === "string" ? item.size : "",
            customName: typeof item.customName === "string" ? item.customName : "",
            customNumber: Number.isFinite(item.customNumber) ? item.customNumber : null
        }));
}

function normalizeOrders(orders) {
    if (!Array.isArray(orders)) return [];

    return orders
        .filter(order => order && Array.isArray(order.items))
        .map(order => ({
            id: String(order.id || ""),
            createdAt: typeof order.createdAt === "string" ? order.createdAt : new Date().toISOString(),
            status: normalizeOrderStatus(order.status),
            total: Number.isFinite(order.total) ? order.total : 0,
            items: normalizeCartItems(order.items),
            customer: normalizeProfile(order.customer),
            paymentMethod: typeof order.paymentMethod === "string" ? order.paymentMethod : "card"
        }))
        .filter(order => order.id && order.items.length > 0);
}

function getDefaultProfile() {
    return {
        name: "User1234",
        email: "user@example.com",
        phone: "",
        address: "",
        city: "",
        zip: "",
        country: "Czech Republic",
        memberSince: "2023"
    };
}

function normalizeProfile(profile) {
    const defaults = getDefaultProfile();
    if (!profile || typeof profile !== "object") return defaults;

    return {
        name: typeof profile.name === "string" && profile.name.trim() ? profile.name.trim() : defaults.name,
        email: typeof profile.email === "string" && profile.email.trim() ? profile.email.trim() : defaults.email,
        phone: typeof profile.phone === "string" ? profile.phone.trim() : defaults.phone,
        address: typeof profile.address === "string" ? profile.address.trim() : defaults.address,
        city: typeof profile.city === "string" ? profile.city.trim() : defaults.city,
        zip: typeof profile.zip === "string" ? profile.zip.trim() : defaults.zip,
        country: typeof profile.country === "string" && profile.country.trim() ? profile.country.trim() : defaults.country,
        memberSince: typeof profile.memberSince === "string" ? profile.memberSince : defaults.memberSince
    };
}

function formatPrice(value) {
    return Number(value).toFixed(2);
}

function isProductsPage() {
    return !!document.querySelector(".product-grid");
}

function goToProductDetail(productId) {
    window.location.href = `product-detail.html?id=${productId}`;
}

// ==========================
// STORAGE HELPERS
// ==========================
function loadCart() {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    return normalizeCartItems(safeParseArray(raw));
}

function saveCart(cart) {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(normalizeCartItems(cart)));
}

function loadOrders() {
    const raw = localStorage.getItem(ORDER_STORAGE_KEY);
    return normalizeOrders(safeParseArray(raw));
}

function saveOrders(orders) {
    localStorage.setItem(ORDER_STORAGE_KEY, JSON.stringify(normalizeOrders(orders)));
}

function loadProfile() {
    const raw = localStorage.getItem(PROFILE_STORAGE_KEY);
    if (!raw) return normalizeProfile(null);

    try {
        return normalizeProfile(JSON.parse(raw));
    } catch {
        return normalizeProfile(null);
    }
}

function saveProfile(profile) {
    localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(normalizeProfile(profile)));
}

function setLastOrderId(orderId) {
    sessionStorage.setItem(LAST_ORDER_STORAGE_KEY, orderId);
}

function consumeLastOrderId() {
    const orderId = sessionStorage.getItem(LAST_ORDER_STORAGE_KEY);
    if (!orderId) return "";
    sessionStorage.removeItem(LAST_ORDER_STORAGE_KEY);
    return orderId;
}

function setFlashMessage(message) {
    sessionStorage.setItem(FLASH_MESSAGE_KEY, message);
}

function consumeFlashMessage() {
    const message = sessionStorage.getItem(FLASH_MESSAGE_KEY);
    if (!message) return;
    sessionStorage.removeItem(FLASH_MESSAGE_KEY);
    showToast(message);
}

function createOrderFromCart(cart, customerData) {
    const now = new Date();
    const orderItems = normalizeCartItems(cart).map(item => ({ ...item }));
    const total = orderItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);

    return {
        id: `${Date.now()}-${randomSuffix}`,
        createdAt: now.toISOString(),
        status: "pending",
        total,
        items: orderItems,
        customer: normalizeProfile(customerData),
        paymentMethod: customerData.payment || "card"
    };
}

// ==========================
// TOAST NOTIFICATION
// ==========================
function showToast(message) {
    const container = document.getElementById("toast-container");
    if (!container) return;

    const toast = document.createElement("div");
    toast.className = "toast";
    toast.textContent = message;

    container.appendChild(toast);

    setTimeout(() => {
        toast.remove();
    }, 3500);
}

// ==========================
// CART HELPERS
// ==========================
function updateCartCounter() {
    const counter = document.getElementById("cart-count");
    if (!counter) return;

    const totalItems = loadCart().reduce((sum, item) => sum + item.quantity, 0);
    counter.textContent = totalItems;
}

function addToCart(id, options = {}) {
    const product = products.find(p => p.id === id);
    if (!product) return;

    const size = typeof options.size === "string" ? options.size : "";
    const customName = typeof options.customName === "string" ? options.customName.trim() : "";
    const customNumber = Number.isFinite(options.customNumber) ? options.customNumber : null;

    const cart = loadCart();
    const existing = cart.find(item => (
        item.id === id &&
        item.size === size &&
        item.customName === customName &&
        item.customNumber === customNumber
    ));

    if (existing) {
        existing.quantity += 1;
    } else {
        cart.push({
            id: product.id,
            name: product.name,
            price: product.price,
            img: product.img,
            quantity: 1,
            size,
            customName,
            customNumber
        });
    }

    saveCart(cart);
    updateCartCounter();
    showToast(`Added "${product.name}" to cart.`);
}

function isSameCartVariant(left, right) {
    return (
        left.id === right.id &&
        left.size === right.size &&
        left.customName === right.customName &&
        left.customNumber === right.customNumber
    );
}

function updateQuantity(id, change, variant) {
    const cart = loadCart();
    const item = cart.find(i => (variant ? isSameCartVariant(i, variant) : i.id === id));

    if (!item) return;

    item.quantity += change;

    if (item.quantity <= 0) {
        const index = cart.findIndex(i => isSameCartVariant(i, item));
        if (index >= 0) cart.splice(index, 1);
    }

    saveCart(cart);
    loadCartPage();
}

function setCheckoutState(hasItems) {
    const checkoutBtn = document.getElementById("checkoutBtn");
    if (!checkoutBtn) return;

    checkoutBtn.disabled = !hasItems;
    checkoutBtn.setAttribute("aria-disabled", String(!hasItems));
}

function createCartItemElement(item) {
    const div = document.createElement("div");
    div.classList.add("cart-item");

    const image = document.createElement("img");
    image.src = item.img;
    image.alt = item.name;
    image.loading = "lazy";

    const info = document.createElement("div");
    info.classList.add("item-info");

    const title = document.createElement("h3");
    title.textContent = item.name;

    const price = document.createElement("p");
    price.textContent = `Price: $${formatPrice(item.price)}`;

    info.append(title, price);

    if (item.size) {
        const size = document.createElement("p");
        size.textContent = `Size: ${item.size}`;
        info.appendChild(size);
    }

    if (item.customName) {
        const customName = document.createElement("p");
        customName.textContent = `Name: ${item.customName}`;
        info.appendChild(customName);
    }

    if (item.customNumber !== null) {
        const customNumber = document.createElement("p");
        customNumber.textContent = `Number: ${item.customNumber}`;
        info.appendChild(customNumber);
    }

    const quantity = document.createElement("div");
    quantity.classList.add("quantity");

    const decreaseBtn = document.createElement("button");
    decreaseBtn.type = "button";
    decreaseBtn.textContent = "-";
    decreaseBtn.setAttribute("aria-label", "Decrease quantity");
    decreaseBtn.addEventListener("click", () => updateQuantity(item.id, -1, item));

    const count = document.createElement("span");
    count.textContent = item.quantity;

    const increaseBtn = document.createElement("button");
    increaseBtn.type = "button";
    increaseBtn.textContent = "+";
    increaseBtn.setAttribute("aria-label", "Increase quantity");
    increaseBtn.addEventListener("click", () => updateQuantity(item.id, 1, item));

    quantity.append(decreaseBtn, count, increaseBtn);
    info.appendChild(quantity);

    const total = document.createElement("div");
    total.classList.add("item-total");
    total.textContent = `$${formatPrice(item.price * item.quantity)}`;

    div.append(image, info, total);
    return div;
}

function loadCartPage() {
    const container = document.querySelector(".cart-items");
    if (!container) return;

    container.innerHTML = "";
    const cart = loadCart();

    if (!cart.length) {
        const empty = document.createElement("p");
        empty.className = "cart-empty";
        empty.textContent = "Your cart is empty. Pick a jersey you love and come back.";
        container.appendChild(empty);

        const totalEl = document.querySelector(".cart-total");
        if (totalEl) totalEl.textContent = "Subtotal: $0.00";

        setCheckoutState(false);
        updateCartCounter();
        return;
    }

    let total = 0;
    const fragment = document.createDocumentFragment();

    cart.forEach(item => {
        total += item.price * item.quantity;
        fragment.appendChild(createCartItemElement(item));
    });

    container.appendChild(fragment);

    const totalEl = document.querySelector(".cart-total");
    if (totalEl) totalEl.textContent = `Subtotal: $${formatPrice(total)}`;

    setCheckoutState(true);
    updateCartCounter();
}

function placeOrder(customerData) {
    const cart = loadCart();

    if (!cart.length) {
        showToast("Your cart is empty.");
        return false;
    }

    const normalizedCustomer = normalizeProfile(customerData);
    saveProfile(normalizedCustomer);

    const order = createOrderFromCart(cart, {
        ...normalizedCustomer,
        payment: customerData.payment
    });
    const orders = loadOrders();

    orders.unshift(order);
    saveOrders(orders);

    localStorage.removeItem(CART_STORAGE_KEY);
    updateCartCounter();
    renderOrdersProfile();
    setLastOrderId(order.id);
    setFlashMessage(`Order #${order.id} was placed successfully.`);

    return true;
}

// ==========================
// PRODUCTS + SEARCH
// ==========================
function createProductCard(product) {
    const item = document.createElement("article");
    item.className = "product-item";
    item.tabIndex = 0;
    item.setAttribute("role", "button");
    item.setAttribute("aria-label", `Open details for ${product.name}`);

    const image = document.createElement("img");
    image.src = product.img;
    image.alt = product.name;
    image.loading = "lazy";

    const title = document.createElement("h3");
    title.textContent = product.name;

    const price = document.createElement("p");
    price.className = "price";
    price.textContent = `$${formatPrice(product.price)}`;

    const actions = document.createElement("div");
    actions.className = "card-actions";

    const detailsBtn = document.createElement("button");
    detailsBtn.type = "button";
    detailsBtn.className = "btn-secondary";
    detailsBtn.textContent = "Details";
    detailsBtn.addEventListener("click", event => {
        event.stopPropagation();
        goToProductDetail(product.id);
    });

    const addBtn = document.createElement("button");
    addBtn.type = "button";
    addBtn.className = "btn-add";
    addBtn.textContent = "Add to Cart";
    addBtn.addEventListener("click", event => {
        event.stopPropagation();
        addToCart(product.id);
    });

    actions.append(detailsBtn, addBtn);
    item.append(image, title, price, actions);

    item.addEventListener("click", () => goToProductDetail(product.id));
    item.addEventListener("keydown", event => {
        if ((event.key === "Enter" || event.key === " ") && event.target === item) {
            event.preventDefault();
            goToProductDetail(product.id);
        }
    });

    return item;
}

function renderProductsInfoBanner(filteredCount) {
    const banner = document.getElementById("products-info-banner");
    if (!banner) return;

    if (!productFilters.query && productFilters.category === "all") {
        banner.textContent = "";
        banner.classList.remove("visible");
        return;
    }

    const parts = [];

    if (productFilters.query) {
        parts.push(`Search: \"${productFilters.query}\"`);
    }

    if (productFilters.category !== "all") {
        parts.push(`Category: ${productFilters.category === "clubs" ? "Clubs" : "National Teams"}`);
    }

    banner.textContent = `${parts.join(" | ")} | ${filteredCount} result(s)`;
    banner.classList.add("visible");
}

function getFilteredProducts() {
    const query = productFilters.query.trim().toLowerCase();

    return products.filter(product => {
        const matchesQuery = !query || product.name.toLowerCase().includes(query);

        const matchesCategory = (
            productFilters.category === "all" ||
            (productFilters.category === "clubs" && product.league !== "National Team") ||
            (productFilters.category === "national" && product.league === "National Team")
        );

        return matchesQuery && matchesCategory;
    });
}

function applyProductFilters() {
    if (!isProductsPage()) return;

    const filtered = getFilteredProducts();
    renderProductsList(filtered);
    renderProductsInfoBanner(filtered.length);
}

function renderProductsList(list) {
    const grid = document.querySelector(".product-grid");
    if (!grid) return;

    grid.innerHTML = "";

    if (!list.length) {
        const empty = document.createElement("p");
        empty.className = "products-empty";
        empty.textContent = "No products match your filters. Try a different search or category.";
        grid.appendChild(empty);
        return;
    }

    const fragment = document.createDocumentFragment();
    list.forEach(product => {
        fragment.appendChild(createProductCard(product));
    });

    grid.appendChild(fragment);
}

function renderFeaturedProducts() {
    const grid = document.querySelector(".featured-product-grid");
    if (!grid) return;

    const featured = products
        .filter(product => product.featured)
        .sort(() => Math.random() - 0.5)
        .slice(0, 4);

    grid.innerHTML = "";
    const fragment = document.createDocumentFragment();

    featured.forEach(product => {
        const item = document.createElement("article");
        item.className = "featured-product";

        const image = document.createElement("img");
        image.src = product.img;
        image.alt = product.name;
        image.loading = "lazy";

        const title = document.createElement("h3");
        title.textContent = product.name;

        const price = document.createElement("span");
        price.textContent = `$${formatPrice(product.price)}`;

        const actions = document.createElement("div");
        actions.className = "card-actions";

        const detailsBtn = document.createElement("button");
        detailsBtn.type = "button";
        detailsBtn.className = "btn-secondary";
        detailsBtn.textContent = "Details";
        detailsBtn.addEventListener("click", () => goToProductDetail(product.id));

        const addBtn = document.createElement("button");
        addBtn.type = "button";
        addBtn.className = "btn-add";
        addBtn.textContent = "Add";
        addBtn.addEventListener("click", () => addToCart(product.id));

        actions.append(detailsBtn, addBtn);
        item.append(image, title, price, actions);

        fragment.appendChild(item);
    });

    grid.appendChild(fragment);
}

function initCategories() {
    const buttons = document.querySelectorAll(".category-btn");
    if (!buttons.length) return;

    buttons.forEach(btn => {
        btn.addEventListener("click", () => {
            buttons.forEach(button => button.classList.remove("active"));
            btn.classList.add("active");

            productFilters.category = btn.dataset.category || "all";
            applyProductFilters();
        });
    });
}

function initGlobalSearch() {
    const searchInput = document.getElementById("searchBar");
    const searchBtn = document.getElementById("searchBtn");

    if (!searchInput || !searchBtn) return;

    const submitSearch = () => {
        const query = searchInput.value.trim();

        if (isProductsPage()) {
            productFilters.query = query;
            applyProductFilters();
            return;
        }

        if (query) {
            sessionStorage.setItem("searchQuery", query);
            window.location.href = "products.html";
        }
    };

    searchBtn.addEventListener("click", submitSearch);
    searchInput.addEventListener("keydown", event => {
        if (event.key === "Enter") {
            event.preventDefault();
            submitSearch();
        }
    });
}

function initProductsPageState() {
    if (!isProductsPage()) return;

    const searchInput = document.getElementById("searchBar");
    const storedQuery = sessionStorage.getItem("searchQuery");

    if (storedQuery && storedQuery.trim()) {
        productFilters.query = storedQuery.trim();
        if (searchInput) searchInput.value = productFilters.query;
        sessionStorage.removeItem("searchQuery");
    }

    applyProductFilters();
}

// ==========================
// PROFILE ORDERS
// ==========================
function formatOrderDate(isoDate) {
    const parsed = new Date(isoDate);
    if (Number.isNaN(parsed.getTime())) return "Unknown date";

    return parsed.toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric"
    });
}

function createOrderProductElement(item) {
    const wrapper = document.createElement("div");
    wrapper.className = "order-product";

    const image = document.createElement("img");
    image.src = item.img;
    image.alt = item.name;
    image.loading = "lazy";

    const details = document.createElement("div");

    const name = document.createElement("h4");
    name.textContent = item.name;

    const quantity = document.createElement("p");
    quantity.textContent = `Quantity: ${item.quantity}`;

    const price = document.createElement("p");
    price.textContent = `Price: $${formatPrice(item.price * item.quantity)}`;

    details.append(name, quantity, price);

    if (item.size) {
        const size = document.createElement("p");
        size.textContent = `Size: ${item.size}`;
        details.appendChild(size);
    }

    if (item.customName) {
        const customName = document.createElement("p");
        customName.textContent = `Name: ${item.customName}`;
        details.appendChild(customName);
    }

    if (item.customNumber !== null) {
        const customNumber = document.createElement("p");
        customNumber.textContent = `Number: ${item.customNumber}`;
        details.appendChild(customNumber);
    }

    wrapper.append(image, details);
    return wrapper;
}

function createOrderCard(order) {
    const card = document.createElement("div");
    card.className = "order-card";

    const header = document.createElement("div");
    header.className = "order-header";

    const idEl = document.createElement("p");
    const idLabel = document.createElement("strong");
    idLabel.textContent = "Order ID:";
    idEl.append(idLabel, ` #${order.id}`);

    const statusEl = document.createElement("p");
    statusEl.className = `status ${order.status}`;
    statusEl.textContent = order.status.charAt(0).toUpperCase() + order.status.slice(1);

    header.append(idEl, statusEl);

    const dateEl = document.createElement("p");
    dateEl.className = "order-date";
    dateEl.textContent = `Date: ${formatOrderDate(order.createdAt)}`;

    const metaEl = document.createElement("p");
    metaEl.className = "order-date";
    const city = order.customer && order.customer.city ? order.customer.city : "Unknown city";
    const paymentLabel = order.paymentMethod ? order.paymentMethod.replaceAll("_", " ") : "card";
    metaEl.textContent = `Delivery: ${city} | Payment: ${paymentLabel}`;

    const productsWrap = document.createElement("div");
    productsWrap.className = "order-products";
    order.items.forEach(item => {
        productsWrap.appendChild(createOrderProductElement(item));
    });

    const footer = document.createElement("div");
    footer.className = "order-footer";

    const totalEl = document.createElement("p");
    const totalLabel = document.createElement("strong");
    totalLabel.textContent = "Total:";
    totalEl.append(totalLabel, ` $${formatPrice(order.total)}`);

    footer.append(totalEl);
    card.append(header, dateEl, metaEl, productsWrap, footer);

    return card;
}

function renderOrdersProfile() {
    const ordersList = document.getElementById("ordersList");
    if (!ordersList) return;

    const orders = loadOrders();
    ordersList.innerHTML = "";

    if (!orders.length) {
        const empty = document.createElement("div");
        empty.className = "orders-empty";

        const text = document.createElement("p");
        text.textContent = "You do not have any orders yet.";

        const link = document.createElement("a");
        link.href = "products.html";
        link.className = "continue-shopping-link";
        link.textContent = "Browse Jerseys";

        empty.append(text, link);
        ordersList.appendChild(empty);
        return;
    }

    const fragment = document.createDocumentFragment();
    orders.forEach(order => {
        fragment.appendChild(createOrderCard(order));
    });

    ordersList.appendChild(fragment);
}

function renderProfileSummary() {
    const profile = loadProfile();
    const nameEl = document.getElementById("profileName");
    const emailEl = document.getElementById("profileEmail");
    const phoneEl = document.getElementById("profilePhone");
    const memberEl = document.getElementById("profileMemberSince");

    if (!nameEl || !emailEl || !phoneEl || !memberEl) return;

    nameEl.textContent = profile.name;
    emailEl.textContent = `Email: ${profile.email}`;
    phoneEl.textContent = `Phone: ${profile.phone || "Not set"}`;
    memberEl.textContent = `Member since: ${profile.memberSince}`;
}

function toggleProfileForm(shouldShow) {
    const form = document.getElementById("profileForm");
    if (!form) return;
    form.classList.toggle("hidden", !shouldShow);
}

function initProfileForm() {
    const form = document.getElementById("profileForm");
    const editBtn = document.querySelector(".edit-btn");
    const cancelBtn = document.getElementById("cancelProfileEdit");

    if (!form || !editBtn || !cancelBtn) return;

    const profile = loadProfile();

    form.elements.name.value = profile.name;
    form.elements.email.value = profile.email;
    form.elements.phone.value = profile.phone;
    form.elements.address.value = profile.address;
    form.elements.city.value = profile.city;
    form.elements.zip.value = profile.zip;
    form.elements.country.value = profile.country;

    editBtn.addEventListener("click", () => {
        const currentProfile = loadProfile();
        form.elements.name.value = currentProfile.name;
        form.elements.email.value = currentProfile.email;
        form.elements.phone.value = currentProfile.phone;
        form.elements.address.value = currentProfile.address;
        form.elements.city.value = currentProfile.city;
        form.elements.zip.value = currentProfile.zip;
        form.elements.country.value = currentProfile.country;
        toggleProfileForm(true);
    });

    cancelBtn.addEventListener("click", () => {
        const currentProfile = loadProfile();
        form.elements.name.value = currentProfile.name;
        form.elements.email.value = currentProfile.email;
        form.elements.phone.value = currentProfile.phone;
        form.elements.address.value = currentProfile.address;
        form.elements.city.value = currentProfile.city;
        form.elements.zip.value = currentProfile.zip;
        form.elements.country.value = currentProfile.country;
        toggleProfileForm(false);
    });

    form.addEventListener("submit", event => {
        event.preventDefault();

        const updatedProfile = {
            ...loadProfile(),
            name: form.elements.name.value,
            email: form.elements.email.value,
            phone: form.elements.phone.value,
            address: form.elements.address.value,
            city: form.elements.city.value,
            zip: form.elements.zip.value,
            country: form.elements.country.value
        };

        saveProfile(updatedProfile);
        renderProfileSummary();
        toggleProfileForm(false);
        showToast("Profile updated.");
    });
}

function createCheckoutSummaryItem(item) {
    const wrapper = document.createElement("div");
    wrapper.className = "checkout-summary-item";

    const image = document.createElement("img");
    image.src = item.img;
    image.alt = item.name;
    image.loading = "lazy";

    const info = document.createElement("div");
    const name = document.createElement("h4");
    name.textContent = item.name;
    const details = document.createElement("p");
    details.textContent = `Qty: ${item.quantity}${item.size ? ` | Size: ${item.size}` : ""}`;
    info.append(name, details);

    const price = document.createElement("strong");
    price.textContent = `$${formatPrice(item.price * item.quantity)}`;

    wrapper.append(image, info, price);
    return wrapper;
}

function initCheckoutPage() {
    const form = document.getElementById("checkoutForm");
    const summaryContainer = document.getElementById("checkoutSummaryItems");
    const totalEl = document.getElementById("checkoutTotal");
    const placeOrderBtn = document.getElementById("placeOrderBtn");

    if (!form || !summaryContainer || !totalEl || !placeOrderBtn) return;

    const cart = loadCart();
    if (!cart.length) {
        const main = document.getElementById("main-content");
        if (main) {
            main.innerHTML = `
                <section class="checkout-empty">
                    <h2>Your cart is empty</h2>
                    <p>Add some jerseys first, then come back to checkout.</p>
                    <p><a class="continue-shopping-link" href="products.html">Browse Jerseys</a></p>
                </section>
            `;
        }
        return;
    }

    const profile = loadProfile();
    form.elements.name.value = profile.name;
    form.elements.email.value = profile.email;
    form.elements.phone.value = profile.phone;
    form.elements.address.value = profile.address;
    form.elements.city.value = profile.city;
    form.elements.zip.value = profile.zip;
    form.elements.country.value = profile.country;

    let total = 0;
    const fragment = document.createDocumentFragment();
    cart.forEach(item => {
        total += item.price * item.quantity;
        fragment.appendChild(createCheckoutSummaryItem(item));
    });

    summaryContainer.appendChild(fragment);
    totalEl.textContent = `$${formatPrice(total)}`;

    form.addEventListener("submit", event => {
        event.preventDefault();

        const success = placeOrder({
            name: form.elements.name.value,
            email: form.elements.email.value,
            phone: form.elements.phone.value,
            address: form.elements.address.value,
            city: form.elements.city.value,
            zip: form.elements.zip.value,
            country: form.elements.country.value,
            payment: form.elements.payment.value
        });

        if (success) {
            window.location.href = "success.html";
        }
    });
}

function initSuccessPage() {
    const orderIdEl = document.getElementById("successOrderId");
    const orderDateEl = document.getElementById("successOrderDate");
    const orderCustomerEl = document.getElementById("successOrderCustomer");
    const summaryItemsEl = document.getElementById("successSummaryItems");
    const totalEl = document.getElementById("successOrderTotal");

    if (!orderIdEl || !orderDateEl || !orderCustomerEl || !summaryItemsEl || !totalEl) return;

    const storedOrderId = consumeLastOrderId();
    const orders = loadOrders();
    const latestOrder = storedOrderId
        ? orders.find(order => order.id === storedOrderId)
        : orders[0];

    if (!latestOrder) {
        const main = document.getElementById("main-content");
        if (main) {
            main.innerHTML = `
                <section class="checkout-empty">
                    <h2>No recent order found</h2>
                    <p>Your latest order confirmation is no longer available.</p>
                    <p><a class="continue-shopping-link" href="profile.html">Go to profile</a></p>
                </section>
            `;
        }
        return;
    }

    orderIdEl.textContent = `Order ID: #${latestOrder.id}`;
    orderDateEl.textContent = `Date: ${formatOrderDate(latestOrder.createdAt)}`;
    orderCustomerEl.textContent = `Customer: ${latestOrder.customer.name} (${latestOrder.customer.email})`;
    totalEl.textContent = `$${formatPrice(latestOrder.total)}`;

    const fragment = document.createDocumentFragment();
    latestOrder.items.forEach(item => {
        fragment.appendChild(createCheckoutSummaryItem(item));
    });
    summaryItemsEl.appendChild(fragment);
}

// ==========================
// COMMON UI INIT
// ==========================
function setActiveNavLink() {
    const currentPath = window.location.pathname.split("/").pop();

    document.querySelectorAll(".nav-menu a").forEach(link => {
        const linkPath = link.getAttribute("href");
        const isActive = linkPath === currentPath;

        link.classList.toggle("active", isActive);
        if (isActive) {
            link.setAttribute("aria-current", "page");
        } else {
            link.removeAttribute("aria-current");
        }
    });
}

function initCheckoutButton() {
    const checkoutBtn = document.getElementById("checkoutBtn");
    if (!checkoutBtn) return;

    checkoutBtn.addEventListener("click", () => {
        if (!loadCart().length) {
            showToast("Your cart is empty.");
            return;
        }

        window.location.href = "checkout.html";
    });
}

// ==========================
// INIT
// ==========================
document.addEventListener("DOMContentLoaded", () => {
    setActiveNavLink();
    initGlobalSearch();
    consumeFlashMessage();

    initProductsPageState();
    renderFeaturedProducts();
    initCategories();

    loadCartPage();
    initCheckoutPage();
    initSuccessPage();
    initCheckoutButton();

    renderProfileSummary();
    initProfileForm();
    renderOrdersProfile();
    updateCartCounter();
});
