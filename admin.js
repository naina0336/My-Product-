const GITHUB_OWNER = "naina0336";
const REPOSITORY = "My-Product-";
const BRANCH = "main";
const PRODUCTS_FILE = "products.json";

let githubToken = "";
let products = [];
let productsFileSha = null;
let editingId = null;
let existingImage = "";

// GitHub API helper
async function githubRequest(path, options = {}) {
  const response = await fetch(
    `https://api.github.com/repos/${GITHUB_OWNER}/${REPOSITORY}/contents/${path}`,
    {
      ...options,
      headers: {
        Authorization: `Bearer ${githubToken}`,
        Accept: "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
        ...(options.headers || {})
      }
    }
  );

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.message || `GitHub error: ${response.status}`);
  }

  return response.status === 204 ? null : response.json();
}

// Convert text into GitHub-compatible Base64
function textToBase64(text) {
  const bytes = new TextEncoder().encode(text);
  let binary = "";

  bytes.forEach(byte => {
    binary += String.fromCharCode(byte);
  });

  return btoa(binary);
}

// Convert uploaded image into Base64
function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => {
      resolve(reader.result.split(",")[1]);
    };

    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

// Parse comma-separated values into a clean array
function parseList(value) {
  if (!value || !value.trim()) return [];

  return value
    .split(",")
    .map(item => item.trim())
    .filter(item => item.length > 0);
}

// Connect to GitHub
document.getElementById("login-form").addEventListener("submit", async event => {
  event.preventDefault();

  const username = document.getElementById("github-username").value.trim();
  const token = document.getElementById("github-token").value.trim();
  const status = document.getElementById("login-status");

  if (username.toLowerCase() !== GITHUB_OWNER.toLowerCase()) {
    status.textContent = "Access denied. Incorrect GitHub username.";
    return;
  }

  if (!token) {
    status.textContent = "Please enter your GitHub token.";
    return;
  }

  status.textContent = "Connecting to GitHub...";

  try {
    githubToken = token;

    const userResponse = await fetch("https://api.github.com/user", {
      headers: {
        Authorization: `Bearer ${githubToken}`,
        Accept: "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28"
      }
    });

    if (!userResponse.ok) {
      throw new Error("Invalid token or GitHub connection failed.");
    }

    const user = await userResponse.json();

    if (user.login.toLowerCase() !== GITHUB_OWNER.toLowerCase()) {
      throw new Error("This token does not belong to the authorized account.");
    }

    // Check repository access
    const repoResponse = await fetch(
      `https://api.github.com/repos/${GITHUB_OWNER}/${REPOSITORY}`,
      {
        headers: {
          Authorization: `Bearer ${githubToken}`,
          Accept: "application/vnd.github+json"
        }
      }
    );

    if (!repoResponse.ok) {
      throw new Error("Cannot access your repository. Check token permissions.");
    }

    document.getElementById("login-section").classList.add("admin-hidden");
    document.getElementById("dashboard").classList.remove("admin-hidden");

    document.getElementById("connection-status").textContent =
      "Connected to GitHub as @" + user.login;

    await loadProducts();

  } catch (error) {
    githubToken = "";
    status.textContent = error.message;
  }
});

// Load products from products.json
async function loadProducts() {
  const status = document.getElementById("product-status");

  try {
    const file = await githubRequest(PRODUCTS_FILE);

    productsFileSha = file.sha;

    const binary = atob(file.content.replace(/\s/g, ""));
    const bytes = Uint8Array.from(binary, char => char.charCodeAt(0));

    products = JSON.parse(new TextDecoder().decode(bytes));

    if (!Array.isArray(products)) {
      throw new Error("products.json must contain a JSON array.");
    }

    // Keep older products compatible
    products = products.map(product => ({
      ...product,
      featured: product.featured === true,
      sizes: Array.isArray(product.sizes) ? product.sizes : [],
      colors: Array.isArray(product.colors) ? product.colors : []
    }));

  } catch (error) {
    if (error.message.includes("Not Found")) {
      products = [];
      productsFileSha = null;
    } else {
      status.textContent = "Could not load products: " + error.message;
      return;
    }
  }

  renderProducts();
  status.textContent = "Products loaded successfully.";
}

// Display products in dashboard
function renderProducts() {
  const list = document.getElementById("product-list");
  list.innerHTML = "";

  if (products.length === 0) {
    list.innerHTML = "<tr><td colspan='5'>No products yet.</td></tr>";
    return;
  }

  products.forEach(product => {
    const row = document.createElement("tr");

    // Product image
    const imageCell = document.createElement("td");
    const image = document.createElement("img");
    image.src = product.image;
    image.alt = product.name;
    imageCell.appendChild(image);

    // Product name
    const nameCell = document.createElement("td");
    nameCell.textContent = product.name;

    // Product price
    const priceCell = document.createElement("td");
    priceCell.textContent = "Rs. " + Number(product.price).toLocaleString();

    // Featured status
    const featuredCell = document.createElement("td");
    featuredCell.textContent = product.featured ? "Yes" : "No";

    // Action buttons
    const actionCell = document.createElement("td");

    const editButton = document.createElement("button");
    editButton.className = "admin-button";
    editButton.textContent = "Edit";
    editButton.type = "button";
    editButton.addEventListener("click", () => editProduct(product.id));

    const deleteButton = document.createElement("button");
    deleteButton.className = "admin-button admin-danger";
    deleteButton.textContent = "Delete";
    deleteButton.type = "button";
    deleteButton.addEventListener("click", () => deleteProduct(product.id));

    actionCell.append(editButton, deleteButton);

    row.append(
      imageCell,
      nameCell,
      priceCell,
      featuredCell,
      actionCell
    );

    list.appendChild(row);
  });
}

// Upload image to GitHub
async function uploadImage(file) {
  if (!file) return existingImage;

  if (file.size > 5 * 1024 * 1024) {
    throw new Error("Please choose an image smaller than 5 MB.");
  }

  const extension = file.type === "image/png" ? "png" :
                    file.type === "image/webp" ? "webp" : "jpg";

  const safeName = document.getElementById("product-name").value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

  const filename = `${safeName}-${Date.now()}.${extension}`;
  const path = `images/${filename}`;
  const content = await fileToBase64(file);

  await githubRequest(path, {
    method: "PUT",
    body: JSON.stringify({
      message: `Upload product image ${filename}`,
      content,
      branch: BRANCH
    })
  });

  return `https://raw.githubusercontent.com/${GITHUB_OWNER}/${REPOSITORY}/${BRANCH}/${path}`;
}

// Save products.json to GitHub
async function saveProducts() {
  const body = {
    message: "Update store products",
    content: textToBase64(JSON.stringify(products, null, 2)),
    branch: BRANCH
  };

  if (productsFileSha) {
    body.sha = productsFileSha;
  }

  const result = await githubRequest(PRODUCTS_FILE, {
    method: "PUT",
    body: JSON.stringify(body)
  });

  productsFileSha = result.content.sha;
}

// Add or edit product
document.getElementById("product-form").addEventListener("submit", async event => {
  event.preventDefault();

  const status = document.getElementById("product-status");
  const saveButton = document.getElementById("save-button");
  const file = document.getElementById("product-image").files[0];

  const name = document.getElementById("product-name").value.trim();
  const price = Number(document.getElementById("product-price").value);
  const category = document.getElementById("product-category").value.trim();
  const description = document.getElementById("product-description").value.trim();
  const sizes = parseList(document.getElementById("product-sizes").value);
  const colors = parseList(document.getElementById("product-colors").value);
  const featured = document.getElementById("product-featured").checked;

  if (!name || !category || !description || !Number.isFinite(price) || price <= 0) {
    status.textContent = "Please enter valid product information.";
    return;
  }

  if (!editingId && !file) {
    status.textContent = "Please upload a product image.";
    return;
  }

  saveButton.disabled = true;
  status.textContent = "Saving product to GitHub...";

  try {
    const image = await uploadImage(file);

    const product = {
      id: editingId || "product-" + Date.now(),
      name,
      price,
      category,
      description,
      image,
      featured,
      sizes,
      colors
    };

    if (editingId) {
      products = products.map(item =>
        item.id === editingId ? product : item
      );
    } else {
      products.push(product);
    }

    await saveProducts();

    status.textContent = "Product saved successfully!";
    resetProductForm();
    renderProducts();

  } catch (error) {
    status.textContent = "Error: " + error.message;
  } finally {
    saveButton.disabled = false;
  }
});

// Edit product
function editProduct(id) {
  const product = products.find(item => item.id === id);
  if (!product) return;

  editingId = id;
  existingImage = product.image;

  document.getElementById("product-id").value = id;
  document.getElementById("product-name").value = product.name;
  document.getElementById("product-price").value = product.price;
  document.getElementById("product-category").value = product.category || "";
  document.getElementById("product-description").value = product.description;

  // Fill sizes and colors
  document.getElementById("product-sizes").value =
    Array.isArray(product.sizes) ? product.sizes.join(", ") : "";

  document.getElementById("product-colors").value =
    Array.isArray(product.colors) ? product.colors.join(", ") : "";

  // Restore Featured checkbox value
  document.getElementById("product-featured").checked =
    product.featured === true;

  const preview = document.getElementById("image-preview");
  preview.src = product.image;
  preview.classList.remove("admin-hidden");

  document.getElementById("form-heading").textContent = "Edit Product";
  document.getElementById("save-button").textContent = "Update Product";
  document.getElementById("cancel-edit").classList.remove("admin-hidden");

  window.scrollTo({ top: 0, behavior: "smooth" });
}

// Delete product
async function deleteProduct(id) {
  const product = products.find(item => item.id === id);
  if (!product) return;

  if (!confirm(`Delete ${product.name}?`)) return;

  const status = document.getElementById("product-status");
  status.textContent = "Deleting product...";

  try {
    products = products.filter(item => item.id !== id);

    await saveProducts();
    renderProducts();

    status.textContent = "Product deleted successfully.";

  } catch (error) {
    status.textContent = "Error: " + error.message;
    await loadProducts();
  }
}

// Reset form
function resetProductForm() {
  editingId = null;
  existingImage = "";

  document.getElementById("product-form").reset();
  document.getElementById("product-id").value = "";

  // Uncheck Featured checkbox
  document.getElementById("product-featured").checked = false;

  document.getElementById("form-heading").textContent = "Add New Product";
  document.getElementById("save-button").textContent = "Add Product";
  document.getElementById("cancel-edit").classList.add("admin-hidden");
  document.getElementById("image-preview").classList.add("admin-hidden");
}

document.getElementById("cancel-edit").addEventListener("click", resetProductForm);

// Image preview
document.getElementById("product-image").addEventListener("change", event => {
  const file = event.target.files[0];
  if (!file) return;

  const preview = document.getElementById("image-preview");
  preview.src = URL.createObjectURL(file);
  preview.classList.remove("admin-hidden");
});

// Disconnect
document.getElementById("logout-button").addEventListener("click", () => {
  githubToken = "";
  products = [];
  productsFileSha = null;

  resetProductForm();

  document.getElementById("dashboard").classList.add("admin-hidden");
  document.getElementById("login-section").classList.remove("admin-hidden");
  document.getElementById("github-token").value = "";
  document.getElementById("login-status").textContent = "Disconnected.";
});
