

const WHATSAPP_NUMBER = "971525561330";
const CART_KEY = "shoppingCart";

const sampleProducts = {
  handbag: {
    id: "handbag",
    name: "Pink Handbag",
    price: 2500,
    image: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=700",
    description: "A beautiful and stylish handbag for everyday use."
  },
  shoes: {
    id: "shoes",
    name: "Fashion Shoes",
    price: 3000,
    image: "https://images.unsplash.com/photo-1543163521-1bf539c55dd?w=700",
    description: "Comfortable and fashionable shoes for your style."
  },
  jewellery: {
    id: "jewellery",
    name: "Beautiful Jewellery",
    price: 1500,
    image: "https://images.unsplash.com/photo-1611652022419-a9419f74343d?w=700",
    description: "Elegant jewellery to complete your look."
  },
  outfit: {
    id: "outfit",
    name: "Fashion Outfit",
    price: 4000,
    image: "https://images.unsplash.com/photo-1529139574466-a303027c1d8b?w=700",
    description: "A lovely outfit for a fashionable appearance."
  }
};

let currentProduct = null;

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

// Load product from products.json, with old sample products as fallback.
async function loadProduct() {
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
    console.log("Could not load products.json. Checking sample products.");
  }

  if (!product) {
    product = sampleProducts[productId];
  }

  if (!product) {
    document.getElementById("product-name").textContent = "Product Not Found";
    document.getElementById("product-description").textContent =
      "Please return to our homepage and select a product.";
    document.getElementById("product-image").style.display = "none";
    document.getElementById("add-cart-button").disabled = true;
    return;
  }

  currentProduct = product;

  document.getElementById("product-name").textContent = product.name;
  document.getElementById("product-price").textContent =
    formatPrice(product.price);
  document.getElementById("product-image").src = product.image || "";
  document.getElementById("product-description").textContent =
    product.description || "";
  document.title = product.name + " | Pink Paradise";
}

function addToCart() {
  if (!currentProduct) return;

  const quantity = Number(document.getElementById("quantity").value);

  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 10) {
    alert("Please select a quantity from 1 to 10.");
    return;
  }

  const cart = getCart();
  const id = String(currentProduct.id);
  const existing = cart.find(item => String(item.id) === id);

  if (existing) {
    if (Number(existing.quantity) + quantity > 10) {
      alert("Maximum quantity is 10 per product.");
      return;
    }

    existing.quantity = Number(existing.quantity) + quantity;
    existing.image = currentProduct.image || existing.image || "";
  } else {
    cart.push({
      id,
      name: currentProduct.name,
      price: Number(currentProduct.price),
      image: currentProduct.image || "",
      quantity
    });
  }

  saveCart(cart);
  document.getElementById("cart-message").textContent =
    "Product added to your cart!";
}

function openCart() {
  document.getElementById("cart-drawer").classList.add("cart-open");
  document.getElementById("cart-overlay").classList.add("overlay-visible");
  document.getElementById("cart-drawer").setAttribute("aria-hidden", "false");
}

function closeCart() {
  document.getElementById("cart-drawer").classList.remove("cart-open");
  document.getElementById("cart-overlay").classList.remove("overlay-visible");
  document.getElementById("cart-drawer").setAttribute("aria-hidden", "true");
}

function renderCart() {
  const cart = getCart();
  const itemsContainer = document.getElementById("cart-items");
  const count = cart.reduce((sum, item) => sum + Number(item.quantity), 0);

  document.getElementById("cart-count").textContent = count;
  document.getElementById("cart-total").textContent =
    formatPrice(getTotal(cart));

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

    const price = document.createElement("p");
    price.textContent = formatPrice(item.price);

    const quantity = document.createElement("div");
    quantity.className = "cart-quantity";

    const minus = document.createElement("button");
    minus.type = "button";
    minus.textContent = "−";
    minus.setAttribute("aria-label", "Decrease quantity");
    minus.addEventListener("click", () => changeQuantity(item.id, -1));

    const number = document.createElement("span");
    number.textContent = item.quantity;

    const plus = document.createElement("button");
    plus.type = "button";
    plus.textContent = "+";
    plus.setAttribute("aria-label", "Increase quantity");
    plus.addEventListener("click", () => changeQuantity(item.id, 1));

    quantity.append(minus, number, plus);

    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "remove-cart-item";
    remove.textContent = "Remove";
    remove.addEventListener("click", () => removeItem(item.id));

    details.append(name, price, quantity, remove);
    row.appendChild(details);
    itemsContainer.appendChild(row);
  });
}

function changeQuantity(id, amount) {
  const cart = getCart();
  const item = cart.find(product => String(product.id) === String(id));

  if (!item) return;

  const newQuantity = Number(item.quantity) + amount;

  if (newQuantity < 1 || newQuantity > 10) return;

  item.quantity = newQuantity;
  saveCart(cart);
}

function removeItem(id) {
  const cart = getCart().filter(item => String(item.id) !== String(id));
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
      "\nQuantity: " + item.quantity +
      "\nPrice: " + formatPrice(item.price) +
      "\nSubtotal: " + formatPrice(item.price * item.quantity) +
      "\n\n";
  });

  message += "TOTAL: " + formatPrice(getTotal(cart));

  const whatsappURL =
    "https://wa.me/" + WHATSAPP_NUMBER +
    "?text=" + encodeURIComponent(message);

  window.open(whatsappURL, "_blank", "noopener,noreferrer");
}

document.addEventListener("DOMContentLoaded", () => {
  document.getElementById("add-cart-button").addEventListener("click", addToCart);
  document.getElementById("open-cart").addEventListener("click", openCart);
  document.getElementById("close-cart").addEventListener("click", closeCart);
  document.getElementById("cart-overlay").addEventListener("click", closeCart);
  document.getElementById("customer-form").addEventListener("submit", sendWhatsAppOrder);

  loadProduct();
  renderCart();
  if (new URLSearchParams(window.location.search).get("cart") === "open") {
  openCart();
}
});


