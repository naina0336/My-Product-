
// TEHREEM BUILDING MATERIAL - SHOPPING CART

(function () {
  const STORAGE_KEY = "tehreemBuildingMaterialCart";

  let cart = [];

  try {
    cart = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    if (!Array.isArray(cart)) cart = [];
  } catch (error) {
    cart = [];
  }

  // GET PRODUCTS FROM THE WEBSITE
  function getProducts() {
    if (typeof PRODUCTS !== "undefined" && Array.isArray(PRODUCTS)) {
      return PRODUCTS;
    }

    if (typeof products !== "undefined" && Array.isArray(products)) {
      return products;
    }

    if (Array.isArray(window.PRODUCTS)) {
      return window.PRODUCTS;
    }

    if (Array.isArray(window.products)) {
      return window.products;
    }

    return [];
  }

  function saveCart() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
    updateCartCount();
    renderCart();
  }

  // ADD PRODUCT TO CART
  function addToCart(productId) {
    const product = getProducts().find(
      p => String(p.id) === String(productId)
    );

    if (!product) {
      console.error("Product not found:", productId);
      console.log("Available products:", getProducts());

      alert("Product could not be found. Please refresh the page and try again.");
      return;
    }

    const existing = cart.find(
      item => String(item.id) === String(productId)
    );

    if (existing) {
      existing.quantity += 1;
    } else {
      cart.push({
        id: product.id,
        name: product.name,
        price: product.price || "",
        quantity: 1
      });
    }

    saveCart();
    openCart();
  }

  // UPDATE PRODUCT QUANTITY
  function updateQuantity(productId, change) {
    const item = cart.find(
      p => String(p.id) === String(productId)
    );

    if (!item) return;

    item.quantity += change;

    if (item.quantity <= 0) {
      cart = cart.filter(
        p => String(p.id) !== String(productId)
      );
    }

    saveCart();
  }

  // REMOVE PRODUCT
  function removeItem(productId) {
    cart = cart.filter(
      p => String(p.id) !== String(productId)
    );

    saveCart();
  }

  // UPDATE CART COUNTER
  function updateCartCount() {
    const count = cart.reduce(
      (sum, item) => sum + item.quantity, 0
    );

    const counter = document.getElementById("cart-count");

    if (counter) {
      counter.textContent = count;
    }
  }

  // OPEN CART
  function openCart() {
    const panel = document.getElementById("cart-panel");
    const overlay = document.getElementById("cart-overlay");

    if (panel) panel.classList.add("cart-open");
    if (overlay) overlay.classList.add("cart-overlay-open");
  }

  // CLOSE CART
  function closeCart() {
    const panel = document.getElementById("cart-panel");
    const overlay = document.getElementById("cart-overlay");

    if (panel) panel.classList.remove("cart-open");
    if (overlay) overlay.classList.remove("cart-overlay-open");
  }

  // DISPLAY CART ITEMS
  function renderCart() {
    const content = document.getElementById("cart-items");
    const totalCount = document.getElementById("cart-total-count");

    if (!content) return;

    const count = cart.reduce(
      (sum, item) => sum + item.quantity, 0
    );

    if (totalCount) {
      totalCount.textContent = count;
    }

    if (cart.length === 0) {
      content.innerHTML =
        "<p class='cart-empty'>Your cart is empty.</p>";
      return;
    }

    content.innerHTML = "";

    cart.forEach(item => {
      const row = document.createElement("div");
      row.className = "cart-item";

      const details = document.createElement("div");
      details.className = "cart-item-details";

      const name = document.createElement("strong");
      name.textContent = item.name;

      const price = document.createElement("p");
      price.textContent = item.price || "Price on request";

      details.appendChild(name);
      details.appendChild(price);

      const controls = document.createElement("div");
      controls.className = "cart-controls";

      const minus = document.createElement("button");
      minus.type = "button";
      minus.textContent = "−";
      minus.setAttribute("aria-label", "Decrease quantity");

      minus.addEventListener("click", () => {
        updateQuantity(item.id, -1);
      });

      const quantity = document.createElement("span");
      quantity.textContent = item.quantity;

      const plus = document.createElement("button");
      plus.type = "button";
      plus.textContent = "+";
      plus.setAttribute("aria-label", "Increase quantity");

      plus.addEventListener("click", () => {
        updateQuantity(item.id, 1);
      });

      const remove = document.createElement("button");
      remove.type = "button";
      remove.textContent = "Remove";
      remove.className = "cart-remove";

      remove.addEventListener("click", () => {
        removeItem(item.id);
      });

      controls.append(minus, quantity, plus, remove);
      row.append(details, controls);
      content.appendChild(row);
    });
  }

  // GO TO CHECKOUT PAGE
  function checkoutWhatsApp() {
    if (cart.length === 0) {
      alert("Your cart is empty.");
      return;
    }

    window.location.href = "checkout.html";
  }

  // ADD BUTTONS TO PRODUCT CARDS
  function addButtonsToProducts() {
    document.querySelectorAll(".product-card").forEach(card => {
      if (card.querySelector(".add-to-cart")) return;

      const link = card.querySelector(
        'a[href*="product.html?id="]'
      );

      if (!link) return;

      const url = new URL(link.href, window.location.href);
      const productId = url.searchParams.get("id");

      if (!productId) return;

      const button = document.createElement("button");

      button.type = "button";
      button.className = "btn btn-primary btn-sm add-to-cart";
      button.textContent = "Add to Cart";

      button.addEventListener("click", () => {
        addToCart(productId);
      });

      const actions =
        card.querySelector(".card-actions") || card;

      actions.appendChild(button);
    });
  }

  // CREATE CART INTERFACE
  function createCartInterface() {
    if (document.getElementById("cart-panel")) return;

    const style = document.createElement("style");

    style.textContent = `
      #cart-floating-button {
        position: fixed;
        right: 22px;
        bottom: 22px;
        z-index: 9998;
        background: #123D2A;
        color: white;
        border: 2px solid #C0C0C0;
        border-radius: 30px;
        padding: 14px 20px;
        cursor: pointer;
        font-weight: bold;
        box-shadow: 0 4px 15px #0003;
      }

      #cart-count {
        background: #C0C0C0;
        color: #123D2A;
        border-radius: 50%;
        padding: 3px 8px;
        margin-left: 5px;
      }

      #cart-overlay {
        display: none;
        position: fixed;
        inset: 0;
        background: #0008;
        z-index: 9998;
      }

      #cart-overlay.cart-overlay-open {
        display: block;
      }

      #cart-panel {
        position: fixed;
        top: 0;
        right: -420px;
        width: min(400px, 92vw);
        height: 100%;
        background: white;
        color: #222;
        z-index: 9999;
        padding: 22px;
        box-sizing: border-box;
        transition: right .3s ease;
        display: flex;
        flex-direction: column;
        box-shadow: -5px 0 20px #0002;
      }

      #cart-panel.cart-open {
        right: 0;
      }

      .cart-heading {
        display: flex;
        justify-content: space-between;
        align-items: center;
        border-bottom: 1px solid #ddd;
        padding-bottom: 15px;
      }

      .cart-heading h2 {
        color: #123D2A;
        margin: 0;
      }

      #cart-close {
        border: 0;
        background: none;
        font-size: 28px;
        cursor: pointer;
      }

      #cart-items {
        flex: 1;
        overflow-y: auto;
        padding: 15px 0;
      }

      .cart-item {
        border-bottom: 1px solid #ddd;
        padding: 14px 0;
      }

      .cart-item-details p {
        margin: 5px 0;
        color: #666;
      }

      .cart-controls {
        display: flex;
        align-items: center;
        gap: 12px;
        margin-top: 10px;
      }

      .cart-controls button {
        padding: 5px 11px;
        cursor: pointer;
        border: 1px solid #ccc;
        background: #f5f5f5;
        border-radius: 5px;
      }

      .cart-controls .cart-remove {
        color: #a22;
        margin-left: auto;
      }

      .cart-empty {
        text-align: center;
        color: #777;
        margin-top: 35px;
      }

      .cart-checkout {
        width: 100%;
        padding: 14px;
        background: #123D2A;
        color: white;
        border: 0;
        border-radius: 6px;
        font-weight: bold;
        cursor: pointer;
      }

      .cart-checkout:hover,
      #cart-floating-button:hover {
        background: #1c573b;
      }
    `;

    document.head.appendChild(style);

    document.body.insertAdjacentHTML("beforeend", `
      <button id="cart-floating-button" type="button">
        Cart <span id="cart-count">0</span>
      </button>

      <div id="cart-overlay"></div>

      <aside id="cart-panel" aria-label="Shopping cart">

        <div class="cart-heading">
          <h2>Your Cart</h2>

          <button
            id="cart-close"
            type="button"
            aria-label="Close cart"
          >×</button>
        </div>

        <p>
          Items:
          <strong id="cart-total-count">0</strong>
        </p>

        <div id="cart-items"></div>

        <button
          id="cart-checkout"
          class="cart-checkout"
          type="button"
        >
          Continue to Checkout
        </button>

      </aside>
    `);

    document.getElementById("cart-floating-button")
      .addEventListener("click", openCart);

    document.getElementById("cart-close")
      .addEventListener("click", closeCart);

    document.getElementById("cart-overlay")
      .addEventListener("click", closeCart);

    document.getElementById("cart-checkout")
      .addEventListener("click", checkoutWhatsApp);

    updateCartCount();
    renderCart();
  }

  // START CART
  function startCart() {
    createCartInterface();
    addButtonsToProducts();

    const observer = new MutationObserver(() => {
      addButtonsToProducts();
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", startCart);
  } else {
    startCart();
  }

})();
