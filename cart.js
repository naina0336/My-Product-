const WHATSAPP_NUMBER = "971525561330";
const CART_KEY = "shoppingCart";

let currentProduct = null;
let selectedSize = null;
let selectedColor = null;

function getCart() {
  try {
    const cart = JSON.parse(localStorage.getItem(CART_KEY) || "[]");
    return Array.isArray(cart) ? cart : [];
  } catch {
    return [];
  }
}

function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  renderCart();
}

function formatPrice(price) {
  return "Rs. " + Number(price).toLocaleString();
}

function getTotal(cart) {
  return cart.reduce(
    (total, item) => total + Number(item.price) * Number(item.quantity),
    0
  );
}

// Load product only on product page
async function loadProduct() {
  const productNameEl = document.getElementById("product-name");
  if (!productNameEl) return; // Not on product page

  const productId = new URLSearchParams(window.location.search).get("id");

  let product = null;

  try {
    const response = await fetch("products.json");

    if (response.ok) {
      const products = await response.json();

      if (Array.isArray(products)) {
        product = products.find(item => String(item.id) === String(productId));
      }
    }
  } catch (error) {
    console.log("Could not load products.json");
  }

  if (!product) {
    productNameEl.textContent = "Product Not Found";
    const desc = document.getElementById("product-description");
    if (desc) desc.textContent = "Please return to our homepage and select a product.";
    const img = document.getElementById("product-image");
    if (img) img.style.display = "none";
    const btn = document.getElementById("add-cart-button");
    if (btn) btn.disabled = true;
    return;
  }

  currentProduct = product;
  selectedSize = null;
  selectedColor = null;

  productNameEl.textContent = product.name;

  const priceEl = document.getElementById("product-price");
  if (priceEl) priceEl.textContent = formatPrice(product.price);

  const imageEl = document.getElementById("product-image");
  if (imageEl) imageEl.src = product.image || "";

  const descEl = document.getElementById("product-description");
  if (descEl) descEl.textContent = product.description || "";

  document.title = product.name + " | Pink Paradise";

  // Render size options
  renderSizeOptions(product.sizes || []);

  // Render color options
  renderColorOptions(product.colors || []);
}

function renderSizeOptions(sizes) {
  const section = document.getElementById("size-section");
  const container = document.getElementById("size-options");

  if (!section || !container) return;

  container.replaceChildren();

  if (!sizes || sizes.length === 0) {
    section.style.display = "none";
    selectedSize = null;
    return;
  }

  section.style.display = "block";

  sizes.forEach(size => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "option-btn";
    btn.textContent = size;
    btn.dataset.value = size;

    btn.addEventListener("click", () => {
      container.querySelectorAll(".option-btn").forEach(b => b.classList.remove("selected"));
      btn.classList.add("selected");
      selectedSize = size;
    });

    container.appendChild(btn);
  });

  // Auto-select first size
  if (sizes.length > 0) {
    container.querySelector(".option-btn").classList.add("selected");
    selectedSize = sizes[0];
  }
}

function renderColorOptions(colors) {
  const section = document.getElementById("color-section");
  const container = document.getElementById("color-options");

  if (!section || !container) return;

  container.replaceChildren();

  if (!colors || colors.length === 0) {
    section.style.display = "none";
    selectedColor = null;
    return;
  }

  section.style.display = "block";

  colors.forEach(color => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "option-btn";
    btn.textContent = color;
    btn.dataset.value = color;

    btn.addEventListener("click", () => {
      container.querySelectorAll(".option-btn").forEach(b => b.classList.remove("selected"));
      btn.classList.add("selected");
      selectedColor = color;
    });

    container.appendChild(btn);
  });

  // Auto-select first color
  if (colors.length > 0) {
    container.querySelector(".option-btn").classList.add("selected");
    selectedColor = colors[0];
  }
}

function addToCart() {
  if (!currentProduct) return;

  // Validate size if product has sizes
  if (currentProduct.sizes && currentProduct.sizes.length > 0 && !selectedSize) {
    alert("Please select a size.");
    return;
  }

  // Validate color if product has colors
  if (currentProduct.colors && currentProduct.colors.length > 0 && !selectedColor) {
    alert("Please select a color.");
    return;
  }

  const quantityInput = document.getElementById("quantity");
  const quantity = quantityInput ? Number(quantityInput.value) : 1;

  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 10) {
    alert("Please select a quantity from 1 to 10.");
    return;
  }

  const cart = getCart();

  // Unique key based on product + size + color
  const cartId = currentProduct.id +
    (selectedSize ? "-" + selectedSize : "") +
    (selectedColor ? "-" + selectedColor : "");

  const existing = cart.find(item => item.cartId === cartId);

  if (existing) {
    if (Number(existing.quantity) + quantity > 10) {
      alert("Maximum quantity is 10 per product option.");
      return;
    }

    existing.quantity = Number(existing.quantity) + quantity;
  } else {
    cart.push({
      cartId,
      id: currentProduct.id,
      name: currentProduct.name,
      price: Number(currentProduct.price),
      image: currentProduct.image || "",
      quantity,
      size: selectedSize || "",
      color: selectedColor || ""
    });
  }

  saveCart(cart);

  const messageEl = document.getElementById("cart-message");
  if (messageEl) {
    let msg = "Product added to your cart!";
    if (selectedSize || selectedColor) {
      msg += " (";
      if (selectedSize) msg += "Size: " + selectedSize;
      if (selectedSize && selectedColor) msg += ", ";
      if (selectedColor) msg += "Color: " + selectedColor;
      msg += ")";
    }
    messageEl.textContent = msg;
  }
}

function openCart() {
  const drawer = document.getElementById("cart-drawer");
  const overlay = document.getElementById("cart-overlay");

  if (drawer) {
    drawer.classList.add("cart-open");
    drawer.setAttribute("aria-hidden", "false");
  }
  if (overlay) overlay.classList.add("overlay-visible");
}

function closeCart() {
  const drawer = document.getElementById("cart-drawer");
  const overlay = document.getElementById("cart-overlay");

  if (drawer) {
    drawer.classList.remove("cart-open");
    drawer.setAttribute("aria-hidden", "true");
  }
  if (overlay) overlay.classList.remove("overlay-visible");
}

function renderCart() {
  const cart = getCart();
  const itemsContainer = document.getElementById("cart-items");
  const countEl = document.getElementById("cart-count");
  const totalEl = document.getElementById("cart-total");

  if (!itemsContainer) return;

  const count = cart.reduce((sum, item) => sum + Number(item.quantity), 0);

  if (countEl) countEl.textContent = count;
  if (totalEl) totalEl.textContent = formatPrice(getTotal(cart));

  itemsContainer.replaceChildren();

  if (cart.length === 0) {
    const emptyMessage = document.createElement("p");
    emptyMessage.textContent = "Your cart is empty.";
    itemsContainer.appendChild(emptyMessage);
    return;
  }

  cart.forEach(item => {
    const row = document.createElement("div");
    row.className = "cart-item";

    if (item.image) {
      const image = document.createElement("img");
      image.src = item.image;
      image.alt = item.name;
      row.appendChild(image);
    }

    const details = document.createElement("div");
    details.className = "cart-item-details";

    const name = document.createElement("h4");
    name.textContent = item.name;

    // Show size and color
    const options = document.createElement("p");
    options.className = "cart-item-options";
    let optionText = [];
    if (item.size) optionText.push("Size: " + item.size);
    if (item.color) optionText.push("Color: " + item.color);
    options.textContent = optionText.join(" | ") || "";

    const price = document.createElement("p");
    price.textContent = formatPrice(item.price);

    const quantity = document.createElement("div");
    quantity.className = "cart-quantity";

    const minus = document.createElement("button");
    minus.type = "button";
    minus.textContent = "−";
    minus.setAttribute("aria-label", "Decrease quantity");
    minus.addEventListener("click", () => changeQuantity(item.cartId, -1));

    const number = document.createElement("span");
    number.textContent = item.quantity;

    const plus = document.createElement("button");
    plus.type = "button";
    plus.textContent = "+";
    plus.setAttribute("aria-label", "Increase quantity");
    plus.addEventListener("click", () => changeQuantity(item.cartId, 1));

    quantity.append(minus, number, plus);

    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "remove-cart-item";
    remove.textContent = "Remove";
    remove.addEventListener("click", () => removeItem(item.cartId));

    details.append(name, options, price, quantity, remove);
    row.appendChild(details);
    itemsContainer.appendChild(row);
  });
}

function changeQuantity(cartId, amount) {
  const cart = getCart();
  const item = cart.find(product => product.cartId === cartId);

  if (!item) return;

  const newQuantity = Number(item.quantity) + amount;

  if (newQuantity < 1 || newQuantity > 10) return;

  item.quantity = newQuantity;
  saveCart(cart);
}

function removeItem(cartId) {
  const cart = getCart().filter(item => item.cartId !== cartId);
  saveCart(cart);
}

function sendWhatsAppOrder(event) {
  event.preventDefault();

  const cart = getCart();

  if (cart.length === 0) {
    alert("Your cart is empty.");
    return;
  }

  const customerName = document.getElementById("customer-name").value.trim();
  const customerAddress = document.getElementById("customer-address").value.trim();

  if (!customerName || !customerAddress) {
    alert("Please enter your name and delivery address.");
    return;
  }

  let message = "Hello Pink Paradise! I want to place an order.\n\n";
  message += "Customer Name: " + customerName + "\n";
  message += "Delivery Address: " + customerAddress + "\n\n";
  message += "ORDER DETAILS:\n";

  cart.forEach((item, index) => {
    message +=
      (index + 1) + ". " + item.name +
      "\nQuantity: " + item.quantity;

    if (item.size) message += "\nSize: " + item.size;
    if (item.color) message += "\nColor: " + item.color;

    message +=
      "\nPrice: " + formatPrice(item.price) +
      "\nSubtotal: " + formatPrice(item.price * item.quantity) +
      "\n\n";
  });

  message += "TOTAL: " + formatPrice(getTotal(cart));

  const whatsappURL =
    "https://wa.me/" + WHATSAPP_NUMBER +
    "?text=" + encodeURIComponent(message);

  window.open(whatsappURL, "_blank", "noopener,noreferrer");

  // Clear the cart after successful order
  localStorage.removeItem(CART_KEY);
  renderCart();

  // Reset form
  const form = document.getElementById("customer-form");
  if (form) form.reset();

  // Close cart after short delay
  setTimeout(() => {
    closeCart();
  }, 500);
}

document.addEventListener("DOMContentLoaded", () => {
  // Cart open / close buttons
  const openBtn = document.getElementById("open-cart");
  const closeBtn = document.getElementById("close-cart");
  const overlay = document.getElementById("cart-overlay");
  const form = document.getElementById("customer-form");
  const addBtn = document.getElementById("add-cart-button");

  if (openBtn) openBtn.addEventListener("click", openCart);
  if (closeBtn) closeBtn.addEventListener("click", closeCart);
  if (overlay) overlay.addEventListener("click", closeCart);
  if (form) form.addEventListener("submit", sendWhatsAppOrder);
  if (addBtn) addBtn.addEventListener("click", addToCart);

  // Only load product details if we are on the product page
  loadProduct();
  renderCart();

  // Open cart automatically if URL has ?cart=open
  if (new URLSearchParams(window.location.search).get("cart") === "open") {
    openCart();
  }
});
