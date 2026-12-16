const products = {
  espresso: { name: "Espresso", price: 3.5 },
  cappuccino: { name: "Cappuccino", price: 4.5 },
  latte: { name: "Latte", price: 4.75 },
  mocha: { name: "Mocha", price: 5.25 },
  americano: { name: "Americano", price: 3.75 },
  "cold-coffee": { name: "Cold Coffee", price: 5 }
};

const CART_STORAGE_KEY = "brew-haven-cart";
const cartDrawer = document.querySelector(".cart-drawer");
const cartItems = document.querySelector(".cart-items");
const cartCount = document.querySelector(".cart-count");
const cartTotal = document.querySelector(".cart-total");
const navToggle = document.querySelector(".nav-toggle");
const navLinks = document.querySelector(".nav-links");
const toast = document.querySelector(".toast");
let cart = loadCart();
let toastTimeout;

function loadCart() {
  try {
    const savedCart = JSON.parse(localStorage.getItem(CART_STORAGE_KEY) || "{}");
    if (!savedCart || typeof savedCart !== "object" || Array.isArray(savedCart)) return {};

    return Object.fromEntries(
      Object.entries(savedCart).filter(([id, quantity]) =>
        Object.hasOwn(products, id) && Number.isInteger(quantity) && quantity > 0
      )
    );
  } catch {
    return {};
  }
}

function saveCart() {
  localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
}

function formatPrice(amount) {
  return `$${amount.toFixed(2)}`;
}

function renderCart() {
  const entries = Object.entries(cart);
  const itemCount = entries.reduce((sum, [, quantity]) => sum + quantity, 0);
  const subtotal = entries.reduce((sum, [id, quantity]) => sum + products[id].price * quantity, 0);

  cartCount.textContent = itemCount;
  cartTotal.textContent = formatPrice(subtotal);
  cartDrawer.classList.toggle("is-empty", entries.length === 0);
  cartItems.innerHTML = entries.map(([id, quantity]) => {
    const product = products[id];
    return `
      <article class="cart-item">
        <span class="cart-item-name">${product.name}</span>
        <span class="cart-item-price">${formatPrice(product.price * quantity)}</span>
        <div class="cart-item-controls" aria-label="${product.name} quantity">
          <button class="quantity-button" type="button" data-action="decrease" data-product="${id}" aria-label="Decrease ${product.name} quantity">−</button>
          <span class="quantity">${quantity}</span>
          <button class="quantity-button" type="button" data-action="increase" data-product="${id}" aria-label="Increase ${product.name} quantity">+</button>
          <button class="remove-item" type="button" data-action="remove" data-product="${id}">Remove</button>
        </div>
      </article>
    `;
  }).join("");
}

function openCart() {
  document.body.classList.add("cart-open");
  cartDrawer.setAttribute("aria-hidden", "false");
  cartDrawer.removeAttribute("inert");
  document.querySelector(".cart-backdrop").setAttribute("aria-hidden", "false");
  document.querySelector(".cart-close").focus();
}

function closeCart() {
  document.body.classList.remove("cart-open");
  cartDrawer.setAttribute("aria-hidden", "true");
  cartDrawer.setAttribute("inert", "");
  document.querySelector(".cart-backdrop").setAttribute("aria-hidden", "true");
  document.querySelector(".cart-button").focus();
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("is-visible");
  window.clearTimeout(toastTimeout);
  toastTimeout = window.setTimeout(() => toast.classList.remove("is-visible"), 2200);
}

document.querySelectorAll(".add-button").forEach((button) => {
  button.addEventListener("click", () => {
    const id = button.dataset.product;
    cart[id] = (cart[id] || 0) + 1;
    saveCart();
    renderCart();
    showToast(`${products[id].name} added to your cart`);
  });
});

cartItems.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;

  const { action, product: id } = button.dataset;
  if (action === "remove" || (action === "decrease" && cart[id] === 1)) {
    delete cart[id];
  } else if (action === "decrease") {
    cart[id] -= 1;
  } else if (action === "increase") {
    cart[id] += 1;
  }
  saveCart();
  renderCart();
});

document.querySelector(".cart-button").addEventListener("click", openCart);
document.querySelector(".cart-close").addEventListener("click", closeCart);
document.querySelector(".cart-backdrop").addEventListener("click", closeCart);
document.querySelector(".continue-shopping").addEventListener("click", closeCart);
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && document.body.classList.contains("cart-open")) closeCart();
});

navToggle.addEventListener("click", () => {
  const isExpanded = navToggle.getAttribute("aria-expanded") === "true";
  navToggle.setAttribute("aria-expanded", String(!isExpanded));
  navToggle.setAttribute("aria-label", isExpanded ? "Open navigation" : "Close navigation");
  navLinks.classList.toggle("is-open", !isExpanded);
});

navLinks.addEventListener("click", (event) => {
  if (event.target.closest("a")) {
    navToggle.setAttribute("aria-expanded", "false");
    navToggle.setAttribute("aria-label", "Open navigation");
    navLinks.classList.remove("is-open");
  }
});

document.querySelector("#contact-form").addEventListener("submit", (event) => {
  event.preventDefault();
  if (!event.currentTarget.reportValidity()) return;

  document.querySelector("#form-feedback").textContent = "Thanks for your note! This demo form doesn’t send messages, but we’re glad you stopped by.";
  event.currentTarget.reset();
});

document.querySelector("#current-year").textContent = new Date().getFullYear();
renderCart();
