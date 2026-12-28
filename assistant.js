
const assistantSupabase = window.supabaseClient;

const loginForm = document.getElementById("assistant-login-form");
const loginSection = document.getElementById("login-section");
const dashboard = document.getElementById("dashboard");
const loginMessage = document.getElementById("login-message");
const dashboardMessage = document.getElementById("dashboard-message");

const productForm = document.getElementById("product-form");
const productsList = document.getElementById("assistant-products-list");

let assistantProducts = [];

function showMessage(message) {
  dashboardMessage.textContent = message;
}

// Check that the logged-in user is a product assistant.
async function checkAssistant() {
  const { data: { user }, error } =
    await assistantSupabase.auth.getUser();

  if (error || !user) return false;

  const { data, error: roleError } = await assistantSupabase
    .from("product_assistants")
    .select("user_id")
    .eq("user_id", user.id)
    .maybeSingle();

  if (roleError || !data) {
    await assistantSupabase.auth.signOut();
    return false;
  }

  return true;
}

// Login
loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  loginMessage.textContent = "Signing in...";

  const email = document.getElementById("assistant-email").value;
  const password = document.getElementById("assistant-password").value;

  const { error } = await assistantSupabase.auth.signInWithPassword({
    email,
    password
  });

  if (error) {
    loginMessage.textContent = error.message;
    return;
  }

  const allowed = await checkAssistant();

  if (!allowed) {
    loginMessage.textContent =
      "This account does not have Product Assistant access.";
    return;
  }

  loginSection.hidden = true;
  dashboard.hidden = false;

  await loadProducts();
});

// Load all products, including hidden products
async function loadProducts() {
  showMessage("Loading products...");

  const { data, error } = await assistantSupabase
    .from("products")
    .select("*")
    .order("id", { ascending: false });

  if (error) {
    showMessage("Could not load products: " + error.message);
    return;
  }

  assistantProducts = data || [];
  displayProducts();
  showMessage("Products loaded successfully.");
}

// Display products
function displayProducts() {
  productsList.innerHTML = "";

  if (assistantProducts.length === 0) {
    productsList.textContent = "No products found.";
    return;
  }

  assistantProducts.forEach((product) => {
    const card = document.createElement("div");
    card.className = "assistant-product-card";

    const title = document.createElement("h3");
    title.textContent = product.name;

    const category = document.createElement("p");
    category.textContent = "Category: " + (product.category || "");

    const quantity = document.createElement("p");
    quantity.textContent = "Quantity: " + product.quantity;

    const price = document.createElement("p");
    price.textContent = "Price: " +
      (product.price == null ? "Not set" : product.price);

    const status = document.createElement("p");
    status.textContent = product.is_active ? "Visible" : "Hidden";

    const editButton = document.createElement("button");
    editButton.textContent = "Edit Product";
    editButton.addEventListener("click", () => editProduct(product.id));

    const visibilityButton = document.createElement("button");
    visibilityButton.textContent =
      product.is_active ? "Hide Product" : "Show Product";

    visibilityButton.addEventListener("click", () => {
      toggleVisibility(product);
    });

    card.append(
      title,
      category,
      quantity,
      price,
      status,
      editButton,
      visibilityButton
    );

    if (product.image_url) {
      const image = document.createElement("img");
      image.src = product.image_url;
      image.alt = product.name;
      image.style.maxWidth = "150px";
      card.insertBefore(image, title);
    }

    productsList.appendChild(card);
  });
}

// Edit product
function editProduct(id) {
  const product = assistantProducts.find(item => item.id === id);
  if (!product) return;

  document.getElementById("product-id").value = product.id;
  document.getElementById("product-name").value = product.name || "";
  document.getElementById("product-category").value =
    product.category || "";
  document.getElementById("product-quantity").value =
    product.quantity ?? 0;
  document.getElementById("product-description").value =
    product.description || "";

  document.getElementById("product-image").value = "";

  showMessage("Editing: " + product.name);
  window.scrollTo({ top: 0, behavior: "smooth" });
}

// Upload a new image
async function uploadProductImage(file) {
  const extension = file.name.split(".").pop().toLowerCase();
  const fileName =
    "assistant-" + Date.now() + "-" +
    Math.random().toString(36).slice(2) + "." + extension;

  const { data, error } = await assistantSupabase.storage
    .from("product-images")
    .upload(fileName, file, {
      upsert: false
    });

  if (error) throw error;

  const { data: publicData } = assistantSupabase.storage
    .from("product-images")
    .getPublicUrl(data.path);

  return publicData.publicUrl;
}

// Save product
productForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const saveButton =
    document.getElementById("save-product-button");

  saveButton.disabled = true;
  showMessage("Saving product...");

  try {
    const id = document.getElementById("product-id").value;

    const productData = {
      name: document.getElementById("product-name").value.trim(),
      category: document.getElementById("product-category").value.trim(),
      quantity: Number(
        document.getElementById("product-quantity").value
      ),
      description:
        document.getElementById("product-description").value.trim()
    };

    if (
      !productData.name ||
      !productData.category ||
      !Number.isInteger(productData.quantity) ||
      productData.quantity < 0
    ) {
      throw new Error("Please enter valid product details.");
    }

    const imageFile =
      document.getElementById("product-image").files[0];

    if (imageFile) {
      productData.image_url = await uploadProductImage(imageFile);
    }

    let result;

    if (id) {
      result = await assistantSupabase
        .from("products")
        .update(productData)
        .eq("id", Number(id));
    } else {
      result = await assistantSupabase
        .from("products")
        .insert(productData);
    }

    if (result.error) throw result.error;

    productForm.reset();
    document.getElementById("product-id").value = "";

    await loadProducts();
    showMessage("Product saved successfully!");

  } catch (error) {
    showMessage("Error: " + error.message);
  } finally {
    saveButton.disabled = false;
  }
});

// Hide or show product
async function toggleVisibility(product) {
  showMessage("Updating product visibility...");

  const { error } = await assistantSupabase
    .from("products")
    .update({ is_active: !product.is_active })
    .eq("id", product.id);

  if (error) {
    showMessage("Error: " + error.message);
    return;
  }

  await loadProducts();
}

// Cancel editing
document.getElementById("cancel-edit-button")
  .addEventListener("click", () => {
    productForm.reset();
    document.getElementById("product-id").value = "";
    showMessage("Editing cancelled.");
  });

// Refresh products
document.getElementById("refresh-button")
  .addEventListener("click", loadProducts);

// Logout
document.getElementById("logout-button")
  .addEventListener("click", async () => {
    await assistantSupabase.auth.signOut();

    dashboard.hidden = true;
    loginSection.hidden = false;
    productForm.reset();
    loginForm.reset();
  });

// Restore assistant session after page refresh
(async function restoreAssistantSession() {
  const { data: { session } } =
    await assistantSupabase.auth.getSession();

  if (!session) return;

  const allowed = await checkAssistant();

  if (allowed) {
    loginSection.hidden = true;
    dashboard.hidden = false;
    await loadProducts();
  }
})();

