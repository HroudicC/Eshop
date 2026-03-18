// PRODUCT-DETAIL.js

const urlParams = new URLSearchParams(window.location.search);
const productId = Number.parseInt(urlParams.get("id"), 10);
const product = products.find(p => p.id === productId);

function clampJerseyNumber(value) {
    const parsed = Number.parseInt(value, 10);
    if (!Number.isFinite(parsed)) return null;

    if (parsed < 0) return 0;
    if (parsed > 99) return 99;

    return parsed;
}

function sanitizeCustomName(value) {
    return value
        .replace(/[^a-zA-Z0-9 ]/g, "")
        .trim()
        .slice(0, 15);
}

function initBackNavigation() {
    const backBtn = document.getElementById("backToProductsBtn");
    if (!backBtn) return;

    backBtn.addEventListener("click", () => {
        if (window.history.length > 1) {
            window.history.back();
            return;
        }

        window.location.href = "products.html";
    });
}

function initProductDetail() {
    if (!product) {
        const main = document.querySelector("main");
        if (main) {
            main.innerHTML = "<h2>Product not found.</h2>";
        }
        return;
    }

    const nameEl = document.getElementById("product-name");
    const priceEl = document.getElementById("product-price");
    const imgEl = document.getElementById("product-img");
    const brandEl = document.getElementById("product-brand");
    const seasonEl = document.getElementById("product-season");
    const stockEl = document.getElementById("product-stock");
    const sizeSelect = document.getElementById("sizeSelect");
    const customNameInput = document.getElementById("custom-name");
    const numberInput = document.getElementById("custom-number");
    const addToCartBtn = document.getElementById("addToCartBtn");

    if (!nameEl || !priceEl || !imgEl || !brandEl || !seasonEl || !stockEl || !sizeSelect || !customNameInput || !numberInput || !addToCartBtn) {
        return;
    }

    nameEl.textContent = product.name;
    priceEl.textContent = `$${product.price.toFixed(2)}`;
    imgEl.src = product.img;
    imgEl.alt = product.name;
    brandEl.textContent = `Brand: ${product.brand}`;
    seasonEl.textContent = `Season: ${product.season}`;
    stockEl.textContent = `In stock: ${product.stock}`;

    numberInput.addEventListener("input", () => {
        const clamped = clampJerseyNumber(numberInput.value);
        numberInput.value = clamped === null ? "" : clamped;
    });

    addToCartBtn.addEventListener("click", () => {
        const safeName = sanitizeCustomName(customNameInput.value);
        if (safeName !== customNameInput.value) {
            customNameInput.value = safeName;
        }

        addToCart(product.id, {
            size: sizeSelect.value,
            customName: safeName,
            customNumber: clampJerseyNumber(numberInput.value)
        });
    });
}

document.addEventListener("DOMContentLoaded", () => {
    initBackNavigation();
    initProductDetail();
});
