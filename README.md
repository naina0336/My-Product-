# Pink Paradise 🎀

A simple and beautiful online clothing store built with HTML, CSS, and JavaScript.

**Live Demo:** [View Store](https://naina0336.github.io/My-Product-/)

---

## Features

- 🏷️ Product listing with categories (Dresses, Shoes, Jewellery, Outfits)
- 🔍 Category filters on the Shop page
- 🛒 Shopping cart (works on all pages)
- 📲 Order placement via WhatsApp
- ⭐ Featured products on homepage
- 👨‍💻 Admin panel to add, edit, and delete products
- 📱 Fully responsive design

---

## How It Works

This store does **not** use a traditional backend.

- Products are stored in a `products.json` file
- The **Admin Panel** uses the GitHub API to update products and upload images
- The shopping cart is saved in the browser (LocalStorage)
- Orders are sent directly to WhatsApp

---

## Pages

| Page | Description |
|------|-------------|
| `index.html` | Homepage with hero, categories & featured products |
| `shop.html` | Full product listing with category filters |
| `product.html` | Product detail page + Add to Cart |
| `admin.html` | Admin dashboard (add / edit / delete products) |

---

## How to Use the Admin Panel

1. Open `admin.html`
2. Enter your GitHub username (`naina0336`)
3. Paste a **Fine-grained Personal Access Token** with permission to edit this repository
4. You can now:
   - Add new products
   - Upload product images
   - Edit or delete existing products
   - Mark products as Featured

> ⚠️ Keep your GitHub token private. Never share it.

---

## Project Structure

```
My-Product-/
│
├── index.html          # Homepage
├── shop.html           # All products page
├── product.html        # Product details
├── admin.html          # Admin dashboard
├── products.json       # Product data
├── style.css           # Main styles
├── header.js           # Site header
├── footer.js           # Site footer
├── featured.js         # Featured products logic
├── shop.js             # Shop page + filters
├── cart.js             # Cart logic
├── cart-ui.js          # Cart button & drawer
├── admin.js            # Admin panel logic
└── images/             # Product images
```

---

## Technologies Used

- HTML5
- CSS3
- JavaScript (Vanilla)
- GitHub API (for admin panel)
- LocalStorage (for cart)
- WhatsApp API (for orders)

---

## Author

Created by [naina0336](https://github.com/naina0336)

---

## License

This project is open for learning and personal use.
