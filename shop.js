async function loadAllProducts() {
  const container = document.getElementById("all-products");
  const subtitle = document.getElementById("shop-subtitle");

  try {
    const response = await fetch("products.json");

    if (!response.ok) {
      throw new Error("Could not load products");
    }

    const products = await response.json();

    if (!Array.isArray(products) || products.length === 0) {
      container.innerHTML = "<p>No products available yet.</p>";
      return;
    }

    // Get category from URL (e.g. ?category=Shoes)
    const urlParams = new URLSearchParams(window.location.search);
    let activeCategory = urlParams.get("category") || "all";

    // Normalize some common variations
    const categoryMap = {
      clothing: "Clothing",
      shoes: "Shoes",
      jewellery: "Jewellery",
      jewelry: "Jewellery",
      jewelery: "jewelery",
      dress: "dress",
      dresses: "dress",
      outfit: "outfit",
      outfits: "outfit"
    };

    if (activeCategory !== "all") {
      activeCategory = categoryMap[activeCategory.toLowerCase()] || activeCategory;
    }

    // Highlight the correct filter button
    document.querySelectorAll(".filter-btn").forEach(btn => {
      btn.classList.remove("active");
      if (btn.dataset.category.toLowerCase() === activeCategory.toLowerCase()) {
        btn.classList.add("active");
      }
    });

    // Filter products
    let filtered = products;

    if (activeCategory !== "all") {
      filtered = products.filter(product => {
        const cat = (product.category || "").toLowerCase();
        return cat === activeCategory.toLowerCase() ||
               cat.includes(activeCategory.toLowerCase()) ||
               activeCategory.toLowerCase().includes(cat);
      });
    }

    // Update subtitle
    if (activeCategory === "all") {
      subtitle.textContent = `Showing all ${filtered.length} products`;
    } else {
      subtitle.textContent = `Showing ${filtered.length} product${filtered.length !== 1 ? "s" : ""} in ${activeCategory}`;
    }

    // Render products
    container.replaceChildren();

    if (filtered.length === 0) {
      const message = document.createElement("p");
      message.textContent = "No products found in this category.";
      container.appendChild(message);
      return;
    }

    filtered.forEach(product => {
      const card = document.createElement("div");
      card.className = "product-card";

      const image = document.createElement("img");
      image.src = product.image || "";
      image.alt = product.name;
      image.loading = "lazy";

      const name = document.createElement("h3");
      name.textContent = product.name;

      const price = document.createElement("p");
      price.textContent = "Rs. " + Number(product.price).toLocaleString();

      const button = document.createElement("a");
      button.href = "product.html?id=" + encodeURIComponent(product.id);
      button.className = "shop-btn";
      button.textContent = "View Product";

      card.append(image, name, price, button);
      container.appendChild(card);
    });

  } catch (error) {
    container.innerHTML = "<p>Products could not be loaded. Please try again later.</p>";
    console.error(error);
  }
}

// Handle filter button clicks
document.addEventListener("DOMContentLoaded", () => {
  loadAllProducts();

  document.querySelectorAll(".filter-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      const category = btn.dataset.category;

      // Update URL without reloading the whole page
      const url = new URL(window.location);

      if (category === "all") {
        url.searchParams.delete("category");
      } else {
        url.searchParams.set("category", category);
      }

      window.history.pushState({}, "", url);

      // Reload products with new filter
      loadAllProducts();
    });
  });
});
