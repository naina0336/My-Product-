
const OWNER = "naina0336";
const REPO = "My-Product-";
const BRANCH = "main";
const PRODUCT_FILE = "product.js";

let githubToken = "";
let products = [];

const API = `https://api.github.com/repos/${OWNER}/${REPO}/contents`;

const loginSection = document.getElementById("login-section");
const dashboard = document.getElementById("dashboard");
const loginStatus = document.getElementById("login-status");
const saveStatus = document.getElementById("save-status");

function showStatus(element, message, type = "") {
  element.textContent = message;
  element.className = "status " + type;
}

function encodeBase64(text) {
  const bytes = new TextEncoder().encode(text);
  let binary = "";

  bytes.forEach(byte => {
    binary += String.fromCharCode(byte);
  });

  return btoa(binary);
}

function decodeBase64(base64) {
  const binary = atob(base64.replace(/\s/g, ""));
  const bytes = Uint8Array.from(binary, char => char.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

async function githubRequest(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    headers: {
      Accept: "application/vnd.github+json",
      Authorization: `Bearer ${githubToken}`,
      "X-GitHub-Api-Version": "2022-11-28",
      ...options.headers
    }
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || `GitHub error: ${response.status}`);
  }

  return data;
}

function fileURL(path) {
  const encodedPath = path
    .split("/")
    .map(part => encodeURIComponent(part))
    .join("/");

  return `${API}/${encodedPath}?ref=${BRANCH}`;
}

async function getRepositoryFile(path) {
  return githubRequest(fileURL(path));
}

function readProducts(source) {
  const match = source.match(
    /const\s+products\s*=\s*(\[[\s\S]*?\]);/
  );

  if (!match) {
    throw new Error("Could not find the products array in product.js.");
  }

  // Reads the existing product array from your own repository.
  const parsed = new Function(`return (${match[1]});`)();

  if (!Array.isArray(parsed)) {
    throw new Error("Your product list is not valid.");
  }

  return parsed;
}

function makeProductFile(items) {
  return `// Product list managed through admin.html

const products = ${JSON.stringify(items, null, 2)};

function getProductById(id) {
  return products.find(p => p.id === id);
}

function getProductsByCategory(category) {
  if (!category || category === "all") return products;
  return products.filter(p => p.category === category);
}
`;
}

// Connect to GitHub
document.getElementById("connect-button").addEventListener("click", async () => {
  const tokenInput = document.getElementById("github-token");
  const enteredToken = tokenInput.value.trim();

  if (!enteredToken) {
    showStatus(loginStatus, "Please enter your GitHub token.", "error");
    return;
  }

  githubToken = enteredToken;
  tokenInput.value = "";

  const button = document.getElementById("connect-button");
  button.disabled = true;
  showStatus(loginStatus, "Connecting to GitHub...");

  try {
    const file = await getRepositoryFile(PRODUCT_FILE);
    const source = decodeBase64(file.content);

    products = readProducts(source);

    loginSection.hidden = true;
    dashboard.hidden = false;

    showStatus(saveStatus, "Connected! Your existing products are loaded.", "success");

  } catch (error) {
    githubToken = "";
    showStatus(loginStatus, error.message, "error");
  } finally {
    button.disabled = false;
  }
});

// Image preview
document.getElementById("product-image").addEventListener("change", event => {
  const file = event.target.files[0];
  const preview = document.getElementById("image-preview");

  if (!file) {
    preview.hidden = true;
    return;
  }

  preview.src = URL.createObjectURL(file);
  preview.hidden = false;
});

// Upload or replace an image in GitHub
async function uploadImage(file) {
  if (file.size > 5 * 1024 * 1024) {
    throw new Error("Please choose an image smaller than 5 MB.");
  }

  const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

  if (!allowedTypes.includes(file.type)) {
    throw new Error("Please choose a JPG, PNG or WEBP image.");
  }

  const safeName = file.name
    .normalize("NFKD")
    .replace(/[^a-zA-Z0-9._-]/g, "-");

  const path = `images/${Date.now()}-${safeName}`;

  const base64 = await new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => resolve(reader.result.split(",")[1]);
    reader.onerror = () => reject(new Error("Could not read the image."));

    reader.readAsDataURL(file);
  });

  await githubRequest(`${API}/${path.split("/").map(encodeURIComponent).join("/")}`, {
    method: "PUT",
    body: JSON.stringify({
      message: `Upload product image: ${safeName}`,
      content: base64,
      branch: BRANCH
    })
  });

  return path;
}

// Save the updated product list
async function commitProducts(items) {
  const currentFile = await getRepositoryFile(PRODUCT_FILE);

  const updatedSource = makeProductFile(items);

  await githubRequest(`${API}/${PRODUCT_FILE}`, {
    method: "PUT",
    body: JSON.stringify({
      message: "Add product through admin dashboard",
      content: encodeBase64(updatedSource),
      sha: currentFile.sha,
      branch: BRANCH
    })
  });
}

// Add product
document.getElementById("product-form").addEventListener("submit", async event => {
  event.preventDefault();

  const button = document.getElementById("commit-button");
  const imageFile = document.getElementById("product-image").files[0];

  if (!imageFile) {
    showStatus(saveStatus, "Please upload a product picture.", "error");
    return;
  }

  const name = document.getElementById("product-name").value.trim();
  const category = document.getElementById("product-category").value.trim();
  const quantity = Number(document.getElementById("product-quantity").value);
  const price = document.getElementById("product-price").value.trim();
  const description = document.getElementById("product-description").value.trim();

  if (!name || !category || !price || !description ||
      !Number.isSafeInteger(quantity) || quantity < 0) {
    showStatus(saveStatus, "Please check all product information.", "error");
    return;
  }

  const id = name
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

  if (!id) {
    showStatus(saveStatus, "Please enter a valid product name.", "error");
    return;
  }

  if (products.some(product => product.id === id)) {
    showStatus(saveStatus, "This product ID already exists. Use a different name.", "error");
    return;
  }

  button.disabled = true;
  button.textContent = "Committing...";

  try {
    showStatus(saveStatus, "Uploading product image...");

    const imagePath = await uploadImage(imageFile);

    const newProduct = {
      id,
      name,
      category,
      quantity,
      price,
      image: imagePath,
      shortDesc: description.slice(0, 120),
      description
    };

    const updatedProducts = [...products, newProduct];

    showStatus(saveStatus, "Saving product information to GitHub...");

    await commitProducts(updatedProducts);

    products = updatedProducts;

    document.getElementById("product-form").reset();
    document.getElementById("image-preview").hidden = true;

    showStatus(
      saveStatus,
      "Success! Your product and image have been committed to GitHub.",
      "success"
    );

  } catch (error) {
    showStatus(saveStatus, "Error: " + error.message, "error");
  } finally {
    button.disabled = false;
    button.textContent = "Commit Changes to GitHub";
  }
});

// Disconnect
document.getElementById("logout-button").addEventListener("click", () => {
  githubToken = "";
  products = [];

  document.getElementById("github-token").value = "";
  document.getElementById("product-form").reset();
  document.getElementById("image-preview").hidden = true;

  dashboard.hidden = true;
  loginSection.hidden = false;

  showStatus(loginStatus, "Disconnected from GitHub.");
});

