// script.js - Shared functions

function openWhatsApp(message) {
  const number = "971525561330";
  const url = `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
  window.open(url, "_blank");
}

function enquireProduct(productName) {
  const message = `Hello Tehreem Building Material, I am interested in ${productName}. Please share the price and details.`;
  openWhatsApp(message);
}

function getQueryParam(name) {
  const params = new URLSearchParams(window.location.search);
  return params.get(name);
}
