// Injects the floating cart button and cart drawer into any page
(function () {
  // Avoid injecting twice
  if (document.getElementById("cart-drawer")) return;

  const cartHTML = `
    <!-- Floating cart button -->
    <button class="cart-floating-button" id="open-cart" type="button">
      My Cart <span id="cart-count">0</span>
    </button>

    <!-- Dark background behind the cart -->
    <div class="cart-overlay" id="cart-overlay"></div>

    <!-- Sliding cart menu -->
    <aside class="cart-drawer" id="cart-drawer" aria-label="Shopping cart" aria-hidden="true">
      <div class="cart-header">
        <h2>My Shopping Cart</h2>
        <button class="cart-close" id="close-cart" type="button" aria-label="Close cart">×</button>
      </div>

      <div class="cart-items" id="cart-items">
        <p>Your cart is empty.</p>
      </div>

      <div class="cart-total">
        <strong>Total:</strong>
        <strong id="cart-total">Rs. 0</strong>
      </div>

      <form id="customer-form" class="customer-form">
        <h3>Delivery Details</h3>

        <label for="customer-name">Your Name</label>
        <input
          type="text"
          id="customer-name"
          placeholder="Enter your name"
          required
        >

        <label for="customer-address">Delivery Address</label>
        <textarea
          id="customer-address"
          placeholder="Enter your complete delivery address"
          rows="3"
          required
        ></textarea>

        <button class="whatsapp-order-button" type="submit">
          Order on WhatsApp
        </button>
      </form>
    </aside>
  `;

  document.body.insertAdjacentHTML("beforeend", cartHTML);
})();
