
async function loadFeaturedProducts() {

  const container = document.getElementById("featured-products");

  try {

    const response = await fetch("products.json");

    if (!response.ok) {
      throw new Error("Could not load products");
    }

    const products = await response.json();

    const featuredProducts = products.filter(
      product => product.featured === true
    );

    container.replaceChildren();

    if (featuredProducts.length === 0) {

      const message = document.createElement("p");

      message.textContent = "No featured products available yet.";

      container.appendChild(message);

      return;
    }

    featuredProducts.forEach(product => {

      const card = document.createElement("div");

      card.className = "product-card";

      const image = document.createElement("img");

      image.src = product.image || "";
      image.alt = product.name;
      image.loading = "lazy";

      const name = document.createElement("h3");

      name.textContent = product.name;

      const price = document.createElement("p");

      price.textContent =
        "Rs. " + Number(product.price).toLocaleString();

      const button = document.createElement("a");

      button.href =
        "product.html?id=" + encodeURIComponent(product.id);

      button.className = "shop-btn";

      button.textContent = "View Product";

      card.append(image, name, price, button);

      container.appendChild(card);

    });

  } catch (error) {

    container.replaceChildren();

    const message = document.createElement("p");

    message.textContent =
      "Products could not be loaded. Please try again later.";

    container.appendChild(message);

    console.error(error);

  }

}

document.addEventListener("DOMContentLoaded", loadFeaturedProducts);
