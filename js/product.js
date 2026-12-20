
const API_URL = "http://localhost:5000/api/products";

const productDetails = document.getElementById("productDetails");

let selectedProduct = null;

// Get product ID from URL
const params = new URLSearchParams(window.location.search);
const productId = params.get("id");
console.log("Current URL:", window.location.href);
console.log("Product ID:", productId);

async function loadProduct() {
    try {
        if (!productId) {
            throw new Error("Product ID missing");
        }

        const response = await fetch(`${API_URL}/${productId}`);

        if (!response.ok) {
            throw new Error("Product not found");
        }

        const product = await response.json();

        selectedProduct = product;

        displayProduct(product);

    } catch (error) {
        console.log("Error:", error);

        productDetails.innerHTML = `
            <h2>Product not found</h2>
            <p>${error.message}</p>
        `;
    }
}

function displayProduct(product) {

    productDetails.innerHTML = `
        <div class="product-detail-card">

            <img src="${product.image}" alt="${product.name}">

            <div class="product-detail-info">

                <p>${product.category || "General"}</p>

                <h1>${product.name}</h1>

                <h2>₹${Number(product.price).toLocaleString("en-IN")}</h2>

                <p>${product.description || "No description available."}</p>

                <p>Available Stock: ${product.stock}</p>

                <button onclick="addSelectedProduct()">
                    Add to Cart
                </button>

                <button onclick="window.location.href='cart.html'">
                    Go to Cart
                </button>

            </div>
        </div>
    `;
}

function addSelectedProduct() {

    if (selectedProduct) {
        addToCart(selectedProduct);
        alert("Product added to cart!");
    }
}

loadProduct();
