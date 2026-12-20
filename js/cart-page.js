
const cartItems = document.getElementById("cartItems");
const cartTotal = document.getElementById("cartTotal");

function displayCart() {
    const cart = getCart();

    if (cart.length === 0) {
        cartItems.innerHTML = `
            <h2>Your cart is empty 🛒</h2>
            <a href="index.html">Continue Shopping</a>
        `;

        cartTotal.textContent = "0";
        return;
    }

    cartItems.innerHTML = cart.map(item => `
        <div class="cart-item">

            <img src="${item.image}" alt="${item.name}">

            <div class="cart-item-info">
                <h3>${item.name}</h3>

                <p>Price: ₹${item.price}</p>

                <div class="quantity-controls">
                    <button onclick="decreaseQuantity(${item.id})">−</button>

                    <span>${item.quantity}</span>

                    <button onclick="increaseQuantity(${item.id})">+</button>
                </div>

                <p>
                    Subtotal: ₹${item.price * item.quantity}
                </p>

                <button onclick="removeItem(${item.id})">
                    Remove
                </button>
            </div>

        </div>
    `).join("");

    calculateTotal();
}

function increaseQuantity(id) {
    const cart = getCart();

    const item = cart.find(product => product.id === id);

    if (item) {
        item.quantity++;
    }

    saveCart(cart);
    displayCart();
}

function decreaseQuantity(id) {
    const cart = getCart();

    const item = cart.find(product => product.id === id);

    if (item) {
        item.quantity--;

        if (item.quantity <= 0) {
            removeItem(id);
            return;
        }
    }

    saveCart(cart);
    displayCart();
}

function removeItem(id) {
    let cart = getCart();

    cart = cart.filter(item => item.id !== id);

    saveCart(cart);
    displayCart();
}

function calculateTotal() {
    const cart = getCart();

    const total = cart.reduce((sum, item) => {
        return sum + item.price * item.quantity;
    }, 0);

    cartTotal.textContent = total.toLocaleString("en-IN");
}

function checkout() {

    const cart = getCart();
    const token = localStorage.getItem("token");

    if (cart.length === 0) {
        alert("Your cart is empty!");
        return;
    }

    if (!token) {
        alert("Please login before checkout!");
        window.location.href = "login.html";
        return;
    }

    window.location.href = "checkout.html";
}

displayCart();
