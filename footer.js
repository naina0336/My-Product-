// footer.js
function loadFooter() {
  const footer = document.getElementById("site-footer");
  if (!footer) return;

  footer.innerHTML = `
    <div class="footer-inner">
      <div class="footer-col">
        <a href="index.html" class="footer-logo">
          <img src="Logo.png" alt="Tehreem Building Material">
        </a>
        <p class="footer-about">Your trusted supplier of quality building and construction materials in Al Sajja Industrial Area, Sharjah, UAE.</p>
        <a href="https://wa.me/971525561330" target="_blank" rel="noopener" class="btn btn-whatsapp">Chat on WhatsApp</a>
      </div>

      <div class="footer-col">
        <h4>Quick Links</h4>
        <ul>
          <li><a href="index.html">Home</a></li>
          <li><a href="about.html">About Us</a></li>
          <li><a href="shop.html">Shop</a></li>
          <li><a href="contact.html">Contact Us</a></li>
          <li><a href="quote.html">Request a Quote</a></li>
        </ul>
      </div>

      <div class="footer-col">
        <h4>Products</h4>
        <ul>
          <li><a href="shop.html?category=Steel%20Pipes">Steel Pipes</a></li>
          <li><a href="shop.html?category=Fencing%20Panels">Fencing Panels</a></li>
          <li><a href="shop.html?category=Cement%20Boards">Cement Boards</a></li>
          <li><a href="shop.html?category=Plywood">Plywood</a></li>
          <li><a href="shop.html?category=Scaffolding">Scaffolding</a></li>
          <li><a href="shop.html?category=Whitewood">Whitewood</a></li>
          <li><a href="shop.html?category=Wood%20Pallets">Wood Pallets</a></li>
          <li><a href="shop.html?category=Ceramic%20Tiles">Ceramic Tiles</a></li>
        </ul>
      </div>

      <div class="footer-col">
        <h4>Contact</h4>
        <ul class="contact-list">
          <li>
            <strong>Phone</strong><br>
            <a href="tel:+971525561330">+971 52 556 1330</a>
          </li>
          <li>
            <strong>WhatsApp</strong><br>
            <a href="https://wa.me/971525561330" target="_blank" rel="noopener">+971 52 556 1330</a>
          </li>
          <li>
            <strong>Location</strong><br>
            Al Sajja Industrial Area,<br>Sharjah, UAE
          </li>
        </ul>
      </div>
    </div>

    <div class="footer-bottom">
      <p>&copy; ${new Date().getFullYear()} Tehreem Building Material. All rights reserved.</p>
      <div class="footer-legal">
        <a href="terms.html">Terms & Conditions</a>
        <a href="privacy.html">Privacy Policy</a>
      </div>
    </div>
  `;
}

document.addEventListener("DOMContentLoaded", loadFooter);
