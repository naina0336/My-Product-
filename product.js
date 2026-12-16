// Product list managed through admin.html

const products = [
  {
    "id": "steel-pipes",
    "name": "Steel Pipes",
    "category": "Steel Pipes",
    "image": "steel pipe.jpg",
    "shortDesc": "Durable steel pipes for structural and construction use.",
    "description": "High-quality steel pipes suitable for structural frameworks, scaffolding systems, water supply lines and general construction projects. Available in various diameters and lengths."
  },
  {
    "id": "fencing-panels",
    "name": "Fencing Panels",
    "category": "Fencing Panels",
    "image": "fancing panel.jpg",
    "shortDesc": "Strong fencing panels for security and boundary use.",
    "description": "Robust fencing panels designed for construction sites, industrial compounds and boundary protection. Easy to install and highly durable."
  },
  {
    "id": "cement-boards",
    "name": "Cement Boards",
    "category": "Cement Boards",
    "image": "Cement Board.jpg",
    "shortDesc": "Reliable cement boards for walls and flooring applications.",
    "description": "Premium cement boards ideal for interior and exterior wall cladding, flooring underlayment and wet-area applications. Moisture resistant and fire-retardant."
  },
  {
    "id": "plywood",
    "name": "Plywood",
    "category": "Plywood",
    "image": "Plywood.jpg",
    "shortDesc": "Quality plywood sheets for formwork and interior use.",
    "description": "Versatile plywood sheets suitable for formwork, furniture manufacturing, interior partitioning and general construction purposes."
  },
  {
    "id": "scaffolding",
    "name": "Scaffolding",
    "category": "Scaffolding",
    "image": "scaffolding.jpg",
    "shortDesc": "Reliable scaffolding materials for safe site access.",
    "description": "Complete scaffolding solutions including frames, pipes and accessories. Designed for safe and efficient access on construction sites."
  },
  {
    "id": "whitewood",
    "name": "Whitewood",
    "category": "Whitewood",
    "image": "whitewood.jpg",
    "shortDesc": "Clean whitewood timber for framing and finishing.",
    "description": "High-grade whitewood timber ideal for framing, roofing, formwork and interior finishing work. Straight, strong and easy to work with."
  },
  {
    "id": "wood-pallets",
    "name": "Wood Pallets",
    "category": "Wood Pallets",
    "image": "wood pallets.jpg",
    "shortDesc": "Sturdy wood pallets for storage and transport.",
    "description": "Heavy-duty wood pallets designed for material handling, storage and transportation of construction materials."
  },
  {
    "id": "ceramic-tiles",
    "name": "Ceramic Tiles",
    "category": "Ceramic Tiles",
    "image": "ceramic tiles.jpg",
    "shortDesc": "Durable ceramic tiles for floors and walls.",
    "description": "Quality ceramic tiles suitable for residential and commercial flooring and wall applications. Available in multiple finishes and sizes."
  },
  {
    "id": "fencing",
    "name": "Fencing",
    "category": "Fencing Panels",
    "quantity": 100,
    "price": "AED 100",
    "image": "images/1797394800544-fancing-panel.jpg",
    "shortDesc": "Strong and durable fencing panels suitable for construction sites, industrial compounds, and boundary protection.",
    "description": "Strong and durable fencing panels suitable for construction sites, industrial compounds, and boundary protection."
  }
];

function getProductById(id) {
  return products.find(p => p.id === id);
}

function getProductsByCategory(category) {
  if (!category || category === "all") return products;
  return products.filter(p => p.category === category);
}
