
function loadHeader() {
  const header = document.getElementById("site-header");
  if (!header) return;

  header.innerHTML = `
    <div class="header-inner">

      <a href="index.html" class="logo-link">
        <img
          src="images/Logo.png.png"
          alt="Tehreem Building Material Logo"
          class="logo"
        >
        <span class="logo-text">Tehreem Building Material</span>
      </a>

      <nav class="nav" id="main-nav">
        <a href="index.html">Home</a>
        <a href="about.html">About Us</a>
        <a href="shop.html">Shop</a>
        <a href="contact.html">Contact Us</a>

        <a href="quote.html" class="btn btn-primary btn-sm">
          Request a Quote
        </a>

        <a
          href="https://wa.me/971525561330"
          target="_blank"
          rel="noopener"
          class="btn btn-whatsapp btn-sm"
        >
          WhatsApp
        </a>
      </nav>

      <button class="hamburger" id="hamburger" aria-label="Toggle menu">
        <span></span>
        <span></span>
        <span></span>
      </button>

    </div>
  `;

  const hamburger = document.getElementById("hamburger");
  const nav = document.getElementById("main-nav");

  hamburger.addEventListener("click", () => {
    nav.classList.toggle("open");
    hamburger.classList.toggle("active");
  });

  nav.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", () => {
      nav.classList.remove("open");
      hamburger.classList.remove("active");
    });
  });
}

document.addEventListener("DOMContentLoaded", loadHeader);
