```javascript
// ==========================================
// TEHREEM BUILDING MATERIAL - ADMIN DASHBOARD
// Supabase Product Management
// ==========================================

const supabaseClient = window.supabaseClient;

if (!supabaseClient) {
  alert("Supabase connection not found. Check supabase.js.");
  throw new Error("Supabase client is missing.");
}

const loginSection = document.getElementById("login-section");
const dashboard = document.getElementById("dashboard");

const loginForm = document.getElementById("login-form");
const loginStatus = document.getElementById("login-status");

const productForm = document.getElementById("product-form");
const saveStatus = document.getElementById("save-status");
const productsStatus = document.getElementById("products-status");

const productsList = document.getElementById("products-list");
const imageInput = document.getElementById("product-image");
const imagePreview = document.getElementById("image-preview");

const saveButton = document.getElementById("save-button");
const formHeading = document.getElementById("form-heading");
const cancelEditButton = document.getElementById("cancel-edit-button");

let currentUser = null;
let products = [];
let editingImageUrl = "";

// ==========================================
// STATUS MESSAGES
// ==========================================

function showStatus(element, message, type = "") {
  element.textContent = message;
  element.className = "status " + type;
}

// ==========================================
// CHECK ADMIN ACCOUNT
// ==========================================

async function isAdmin(userId) {
  const { data, error } = await supabaseClient
    .from("admin_users")
    .select("user_id")
    .eq("user_id", userId)
    .maybeSingle();

  if (error) {
    throw error;
  }

  return !!data;
}

// ==========================================
// LOGIN
// ==========================================

loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const email = document.getElementById("admin-email").value.trim();
  const password = document.getElementById("admin-password").value;

  const loginButton = document.getElementById("login-button");

  loginButton.disabled = true;
  loginButton.textContent = "Logging in...";

  showStatus(loginStatus, "Checking your account...");

  try {
    const { data, error } = await supabaseClient.auth.signInWithPassword({
      email,
      password
    });

    if (error) throw error;

    const admin = await isAdmin(data.user.id);

    if (!admin) {
      await supabaseClient.auth.signOut();
      throw new Error("This account is not an authorized admin.");
    }

    currentUser = data.user;

    loginSection.hidden = true;
    dashboard.hidden = false;

    loginForm.reset();

    await loadProducts();

  } catch (error) {
    showStatus(loginStatus, error.message, "error");
  } finally {
    loginButton.disabled = false;
    loginButton.textContent = "Login";
  }
});

// ==========================================
// LOAD PRODUCTS
// ==========================================

async function loadProducts() {
  showStatus(productsStatus, "Loading products...");

  productsList.innerHTML = "";

  try {
    const { data, error } = await supabaseClient
      .from("products")
      .select("*")
      .order("id", { ascending: true });

    if (error) throw error;

    products = data || [];

    renderProducts();

    showStatus(
      productsStatus,
      `${products.length} products loaded successfully.`,
      "success"
    );

  } catch (error) {
    showStatus(productsStatus, error.message, "error");
  }
}

// ==========================================
// DISPLAY PRODUCTS
// ==========================================

function renderProducts() {
  productsList.innerHTML = "";

  if (products.length === 0) {
    productsList.textContent = "No products found.";
    return;
  }

  products.forEach(product => {
    const card = document.createElement("div");
    card.className = "admin-product-card";

    const image = document.createElement("img");
    image.src = product.image_url || "";
    image.alt = product.name;
    image.className = "admin-product-image";

    const details = document.createElement("div");
    details.className = "admin-product-details";

    const title = document.createElement("h3");
    title.textContent = product.name;

    const category = document.createElement("p");
    category.textContent = "Category: " + product.category;

    const quantity = document.createElement("p");
    quantity.textContent = "Quantity: " + product.quantity;

    const price = document.createElement("p");
    price.textContent =
      product.price === null
        ? "Price: Contact for price"
        : "Price: AED " + product.price;

    const status = document.createElement("p");
    status.textContent = product.is_active
      ? "Status: Active"
      : "Status: Hidden";

    const editButton = document.createElement("button");
    editButton.type = "button";
    editButton.textContent = "Edit";
    editButton.addEventListener("click", () => editProduct(product));

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.textContent = "Delete";
    deleteButton.addEventListener("click", () => deleteProduct(product));

    details.append(
      title,
      category,
      quantity,
      price,
      status,
      editButton,
      deleteButton
    );

    card.append(image, details);
    productsList.appendChild(card);
  });
}

// ==========================================
// IMAGE PREVIEW
// ==========================================

imageInput.addEventListener("change", () => {
  const file = imageInput.files[0];

  if (!file) {
    if (!editingImageUrl) {
      imagePreview.hidden = true;
    }
    return;
  }

  imagePreview.src = URL.createObjectURL(file);
  imagePreview.hidden = false;
});

// ==========================================
// UPLOAD IMAGE TO SUPABASE STORAGE
// ==========================================

async function uploadImage(file) {
  if (file.size > 5 * 1024 * 1024) {
    throw new Error("Image must be smaller than 5 MB.");
  }

  const allowedTypes = [
    "image/jpeg",
    "image/png",
    "image/webp"
  ];

  if (!allowedTypes.includes(file.type)) {
    throw new Error("Please select JPG, PNG or WEBP.");
  }

  const extension = file.name.split(".").pop().toLowerCase();

  const fileName =
    Date.now() + "-" +
    Math.random().toString(36).slice(2) +
    "." + extension;

  const filePath = fileName;

  const { error } = await supabaseClient.storage
    .from("product-images")
    .upload(filePath, file, {
      cacheControl: "3600",
      upsert: false
    });

  if (error) throw error;

  const { data } = supabaseClient.storage
    .from("product-images")
    .getPublicUrl(filePath);

  return data.publicUrl;
}

// ==========================================
// SAVE PRODUCT
// ==========================================

productForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  if (!currentUser) {
    showStatus(saveStatus, "Please log in first.", "error");
    return;
  }

  const id = document.getElementById("product-id").value;

  const name = document.getElementById("product-name").value.trim();
  const category = document.getElementById("product-category").value.trim();

  const quantity = Number(
    document.getElementById("product-quantity").value
  );

  const priceInput =
    document.getElementById("product-price").value.trim();

  const description =
    document.getElementById("product-description").value.trim();

  const isActive =
    document.getElementById("product-active").checked;

  const imageFile = imageInput.files[0];

  if (!name || !category || !description ||
      !Number.isSafeInteger(quantity) || quantity < 0) {
    showStatus(saveStatus, "Please check your product information.", "error");
    return;
  }

  if (priceInput !== "" &&
      (!Number.isFinite(Number(priceInput)) || Number(priceInput) < 0)) {
    showStatus(saveStatus, "Please enter a valid price.", "error");
    return;
  }

  if (!id && !imageFile) {
    showStatus(saveStatus, "Please choose a product picture.", "error");
    return;
  }

  saveButton.disabled = true;
  saveButton.textContent = "Saving...";

  try {
    let imageUrl = editingImageUrl;

    if (imageFile) {
      showStatus(saveStatus, "Uploading product image...");

      imageUrl = await uploadImage(imageFile);
    }

    const productData = {
      name,
      category,
      quantity,
      price: priceInput === "" ? null : Number(priceInput),
      description,
      image_url: imageUrl,
      is_active: isActive
    };

    showStatus(saveStatus, "Saving product information...");

    let result;

    if (id) {
      result = await supabaseClient
        .from("products")
        .update(productData)
        .eq("id", Number(id))
        .select();
    } else {
      result = await supabaseClient
        .from("products")
        .insert([productData])
        .select();
    }

    if (result.error) throw result.error;

    if (!result.data || result.data.length === 0) {
      throw new Error("No product was saved. Please check admin permissions.");
    }

    productForm.reset();

    imagePreview.hidden = true;
    imagePreview.src = "";

    editingImageUrl = "";

    document.getElementById("product-id").value = "";
    document.getElementById("product-active").checked = true;

    formHeading.textContent = "Add New Product";
    saveButton.textContent = "Save Product";
    cancelEditButton.hidden = true;

    showStatus(
      saveStatus,
      id ? "Product updated successfully!" : "New product added successfully!",
      "success"
    );

    await loadProducts();

  } catch (error) {
    showStatus(saveStatus, "Error: " + error.message, "error");
  } finally {
    saveButton.disabled = false;
    saveButton.textContent = "Save Product";
  }
});

// ==========================================
// EDIT PRODUCT
// ==========================================

function editProduct(product) {
  document.getElementById("product-id").value = product.id;
  document.getElementById("product-name").value = product.name;
  document.getElementById("product-category").value = product.category;
  document.getElementById("product-quantity").value = product.quantity;

  document.getElementById("product-price").value =
    product.price ?? "";

  document.getElementById("product-description").value =
    product.description || "";

  document.getElementById("product-active").checked =
    product.is_active;

  editingImageUrl = product.image_url || "";

  if (editingImageUrl) {
    imagePreview.src = editingImageUrl;
    imagePreview.hidden = false;
  } else {
    imagePreview.hidden = true;
  }

  imageInput.value = "";

  formHeading.textContent = "Edit Product";
  saveButton.textContent = "Update Product";
  cancelEditButton.hidden = false;

  showStatus(saveStatus, "Editing: " + product.name);

  productForm.scrollIntoView({
    behavior: "smooth",
    block: "start"
  });
}

// ==========================================
// CANCEL EDIT
// ==========================================

cancelEditButton.addEventListener("click", () => {
  productForm.reset();

  document.getElementById("product-id").value = "";

  editingImageUrl = "";

  imagePreview.hidden = true;
  imagePreview.src = "";

  formHeading.textContent = "Add New Product";
  saveButton.textContent = "Save Product";
  cancelEditButton.hidden = true;

  showStatus(saveStatus, "Edit cancelled.");
});

// ==========================================
// DELETE PRODUCT
// ==========================================

async function deleteProduct(product) {
  const confirmed = confirm(
    `Are you sure you want to delete "${product.name}"?`
  );

  if (!confirmed) return;

  showStatus(productsStatus, "Deleting product...");

  try {
    const { error } = await supabaseClient
      .from("products")
      .delete()
      .eq("id", product.id);

    if (error) throw error;

    showStatus(productsStatus, "Product deleted successfully.", "success");

    await loadProducts();

  } catch (error) {
    showStatus(productsStatus, error.message, "error");
  }
}

// ==========================================
// REFRESH PRODUCTS
// ==========================================

document
  .getElementById("refresh-products-button")
  .addEventListener("click", loadProducts);

// ==========================================
// LOGOUT
// ==========================================

document
  .getElementById("logout-button")
  .addEventListener("click", async () => {

    const { error } = await supabaseClient.auth.signOut();

    if (error) {
      showStatus(productsStatus, error.message, "error");
      return;
    }

    currentUser = null;
    products = [];
    editingImageUrl = "";

    productForm.reset();

    imagePreview.hidden = true;
    imagePreview.src = "";

    productsList.innerHTML = "";

    dashboard.hidden = true;
    loginSection.hidden = false;

    showStatus(loginStatus, "You have logged out successfully.", "success");
  });

// ==========================================
// CHECK EXISTING SESSION
// ==========================================

async function checkExistingSession() {
  const { data, error } = await supabaseClient.auth.getSession();

  if (error) {
    showStatus(loginStatus, error.message, "error");
    return;
  }

  if (!data.session) return;

  try {
    const admin = await isAdmin(data.session.user.id);

    if (!admin) {
      await supabaseClient.auth.signOut();
      showStatus(loginStatus, "This account is not an authorized admin.", "error");
      return;
    }

    currentUser = data.session.user;

    loginSection.hidden = true;
    dashboard.hidden = false;

    await loadProducts();

  } catch (error) {
    showStatus(loginStatus, error.message, "error");
  }
}

checkExistingSession();
```
