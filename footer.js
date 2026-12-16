
// footer.js

function loadFooter() {
  const footer = document.getElementById("site-footer");
  if (!footer) return;

  footer.innerHTML = `
    <div class="footer-inner">

      <div class="footer-col">
        <a href="index.html" class="footer-logo">
          <img src="images/Logo.png.png" alt="Tehreem Building Material">
        </a>

        <p class="footer-about">
          Your trusted supplier of quality building and construction materials in Al Sajja Industrial Area, Sharjah, UAE.
        </p>

        <a href="https://wa.me/971525561330"
           target="_blank"
           rel="noopener noreferrer"
           class="btn btn-whatsapp">
          Chat on WhatsApp
        </a>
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
            <a href="https://wa.me/971525561330"
               target="_blank"
               rel="noopener noreferrer">
              +971 52 556 1330
            </a>
          </li>

          <li>
            <strong>Location</strong><br>
            Al Sajja Industrial Area,<br>
            Sharjah, UAE
          </li>
        </ul>
      </div>

      <div class="footer-col">
        <h4>Follow Us</h4>
        <ul class="social-links">

          <li>
            <a href="https://www.facebook.com/people/Building-Materials-UAE/61577059475868/?mibextid=wwXIfr&rdid=v9QyzxkB5WgoR8OE&share_url=https%3A%2F%2Fwww.facebook.com%2Fshare%2F1AzKgwD7fE%2F%3Fmibextid%3DwwXIfr"
               target="_blank"
               rel="noopener noreferrer">
              Facebook
            </a>
          </li>

          <li>
            <a href="https://www.instagram.com/arabixbuild?igsh=MW0zM256eXM0YnhsZw&utm_source=qr"
               target="_blank"
               rel="noopener noreferrer">
              Instagram
            </a>
          </li>

          <li>
            <a href="https://www.tiktok.com/@jabalaldhaid?_r=1&_t=ZS-9AngkWrinz7"
               target="_blank"
               rel="noopener noreferrer">
              TikTok
            </a>
          </li>

        </ul>
      </div>

    </div>

    <div class="footer-bottom">
      <p>
        &copy; ${new Date().getFullYear()}
        Tehreem Building Material. All rights reserved.
      </p>

      <div class="footer-legal">
        <a href="terms.html">Terms & Conditions</a>
        <a href="privacy.html">Privacy Policy</a>
      </div>
    </div>
  `;
}

document.addEventListener("DOMContentLoaded", loadFooter);
