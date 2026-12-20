
const API_URL = "http://localhost:5000/api/products";

const productGrid = document.getElementById("productGrid");
const searchInput = document.getElementById("searchInput");
const categoryButtons = document.querySelectorAll(".category-btn");

let allProducts = [];
let selectedCategory = "All";

// Get cart from localStorage
function getCart() {
    return JSON.parse(localStorage.getItem("cart")) || [];
}

// Save cart
function saveCart(cart) {
    localStorage.setItem("cart", JSON.stringify(cart));
    updateCartCount();
}

// Update cart count
function updateCartCount() {
    const cart = getCart();

    const count = cart.reduce((total, item) => {
        return total + item.quantity;
    }, 0);

    const cartCount = document.getElementById("cartCount");

    if (cartCount) {
        cartCount.textContent = count;
    }
}

// Load products from backend
async function loadProducts() {
    try {
        productGrid.innerHTML = "<p>Loading products...</p>";

        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error("Failed to load products");
        }

        allProducts = await response.json();

        displayProducts(allProducts);

    } catch (error) {
        console.error(error);

        productGrid.innerHTML = `
            <p class="empty-message">
                Unable to load products.
                Please make sure the backend server is running.
            </p>
        `;
    }
}

// Display products
function displayProducts(products) {

    if (products.length === 0) {
        productGrid.innerHTML = `
            <p class="empty-message">
                No products found.
            </p>
        `;
        return;
    }

    productGrid.innerHTML = products.map(product => {

        return `
            <div class="product-card">

                <img
                    src="${product.image || ''}"
                    alt="${product.name}"
                    onerror="this.src='https://placehold.co/400x300?text=Product'"
                >

                <div class="product-info">

                    <p class="product-category">
                        ${product.category || "General"}
                    </p>

                    <h3>${product.name}</h3>

                    <p class="product-price">
                        ₹${Number(product.price).toLocaleString("en-IN")}
                    </p>

                    <div class="product-actions">

                        <button
                            class="view-btn"
                            onclick="viewProduct(${product.id})"
                        >
                            View
                        </button>

                        <button
                            class="add-btn"
                            onclick="addToCart(${product.id})"
                        >
                            Add to Cart
                        </button>

                    </div>

                </div>

            </div>
        `;

    }).join("");
}

// Search products
function searchProducts() {

    const searchText = searchInput.value.toLowerCase();

    const filteredProducts = allProducts.filter(product => {

        const matchesSearch =
            product.name.toLowerCase().includes(searchText);

        const matchesCategory =
            selectedCategory === "All" ||
            product.category === selectedCategory;

        return matchesSearch && matchesCategory;
    });

    displayProducts(filteredProducts);
}

// Category filter
categoryButtons.forEach(button => {

    button.addEventListener("click", () => {

        categoryButtons.forEach(btn => {
            btn.classList.remove("active");
        });

        button.classList.add("active");

        selectedCategory = button.dataset.category;

        searchProducts();
    });
});

// Search event
searchInput.addEventListener("input", searchProducts);

// Add product to cart
function addToCart(productId) {

    const product = allProducts.find(
        item => item.id === productId
    );

    if (!product) return;

    const cart = getCart();

    const existingItem = cart.find(
        item => item.id === productId
    );

    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            id: product.id,
            name: product.name,
            price: Number(product.price),
            image: product.image,
            quantity: 1
        });
    }

    saveCart(cart);

    alert(`${product.name} added to cart!`);
}

// Product details page
function viewProduct(productId) {
    console.log("Selected Product ID:", productId);

    window.location.href = `product.html?id=${productId}`;
}

// Start
updateCartCount();
loadProducts();
