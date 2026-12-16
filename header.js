
// header.js

const headerTranslations = {
  en: {
    home: "Home",
    about: "About Us",
    shop: "Shop",
    contact: "Contact Us",
    quote: "Request a Quote",
    whatsapp: "WhatsApp",
    language: "العربية",
    menu: "Toggle menu"
  },

  ar: {
    home: "الرئيسية",
    about: "من نحن",
    shop: "المتجر",
    contact: "اتصل بنا",
    quote: "طلب عرض سعر",
    whatsapp: "واتساب",
    language: "English",
    menu: "فتح القائمة"
  }
};

// Get saved language
function getWebsiteLanguage() {
  return localStorage.getItem("websiteLanguage") || "en";
}

// Change website language
function setWebsiteLanguage(language) {
  if (language !== "en" && language !== "ar") return;

  localStorage.setItem("websiteLanguage", language);

  document.documentElement.lang = language;
  document.documentElement.dir = language === "ar" ? "rtl" : "ltr";

  applyWebsiteLanguage(language);
}

// Apply translations
function applyWebsiteLanguage(language) {
  const translations = headerTranslations[language];

  if (!translations) return;

  // Translate header elements
  document.querySelectorAll("#site-header [data-i18n]").forEach(element => {
    const key = element.dataset.i18n;

    if (translations[key]) {
      element.textContent = translations[key];
    }
  });

  // Translate header placeholders
  document.querySelectorAll("#site-header [data-i18n-placeholder]").forEach(element => {
    const key = element.dataset.i18nPlaceholder;

    if (translations[key]) {
      element.placeholder = translations[key];
    }
  });

  // Update language button
  const languageButton = document.getElementById("language-switch");

  if (languageButton) {
    languageButton.textContent = translations.language;
  }

  // Translate homepage
  if (typeof window.applyHomepageLanguage === "function") {
    window.applyHomepageLanguage(language);
  }

  // Translate shop page
  if (typeof window.applyShopLanguage === "function") {
    window.applyShopLanguage(language);
  }
}

// Load header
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

        <a href="index.html" data-i18n="home">Home</a>
        <a href="about.html" data-i18n="about">About Us</a>
        <a href="shop.html" data-i18n="shop">Shop</a>
        <a href="contact.html" data-i18n="contact">Contact Us</a>

        <a href="quote.html" class="btn btn-primary btn-sm" data-i18n="quote">
          Request a Quote
        </a>

        <a
          href="https://wa.me/971525561330"
          target="_blank"
          rel="noopener noreferrer"
          class="btn btn-whatsapp btn-sm"
          data-i18n="whatsapp"
        >
          WhatsApp
        </a>

        <button
          type="button"
          id="language-switch"
          class="language-switch"
          aria-label="Change language"
        >
          العربية
        </button>

      </nav>

      <button
        class="hamburger"
        id="hamburger"
        aria-label="Toggle menu"
      >
        <span></span>
        <span></span>
        <span></span>
      </button>

    </div>
  `;

  const hamburger = document.getElementById("hamburger");
  const nav = document.getElementById("main-nav");
  const languageButton = document.getElementById("language-switch");

  // Mobile menu
  hamburger.addEventListener("click", () => {
    nav.classList.toggle("open");
    hamburger.classList.toggle("active");
  });

  // Close menu after clicking a link
  nav.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", () => {
      nav.classList.remove("open");
      hamburger.classList.remove("active");
    });
  });

  // Language switch
  languageButton.addEventListener("click", () => {
    const currentLanguage = getWebsiteLanguage();
    const newLanguage = currentLanguage === "en" ? "ar" : "en";

    setWebsiteLanguage(newLanguage);
  });

  // Apply saved language
  setWebsiteLanguage(getWebsiteLanguage());
}

// Make language functions available to other files
window.setWebsiteLanguage = setWebsiteLanguage;
window.getWebsiteLanguage = getWebsiteLanguage;
window.applyWebsiteLanguage = applyWebsiteLanguage;

// Start header
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", loadHeader);
} else {
  loadHeader();
}
