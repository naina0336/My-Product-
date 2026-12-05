
document.getElementById("header").innerHTML = `
<header class="header">

  <a href="index.html" class="logo">
    Pink Paradise
  </a>

  <nav>
    <a href="index.html">Home</a>
    <a href="index.html#categories">Categories</a>
    <a href="index.html#products">Products</a>
    <a href="product.html?id=handbag">Product Page</a>
    <a href="index.html#footer">Contact</a>
  </nav>

  <a href="product.html?id=handbag&cart=open" class="cart-link">
    My Cart
  </a>

</header>
`;
