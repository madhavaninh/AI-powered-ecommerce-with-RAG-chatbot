
const checkoutItems = document.getElementById("checkoutItems");
const checkoutTotal = document.getElementById("checkoutTotal");
const checkoutForm = document.getElementById("checkoutForm");
const checkoutMessage = document.getElementById("checkoutMessage");

const user = JSON.parse(localStorage.getItem("user") || "null");
const token = localStorage.getItem("token");

// Check login
if (!token || !user) {
    alert("Please login before checkout!");
    window.location.href = "login.html";
}

// Display user
if (user) {
    document.getElementById("userName").textContent =
        `Customer: ${user.name}`;
}

// Display order items
function displayCheckout() {

    const cart = getCart();

    if (cart.length === 0) {
        checkoutItems.innerHTML = "<p>Your cart is empty.</p>";
        checkoutTotal.textContent = "0";
        return;
    }

    checkoutItems.innerHTML = cart.map(item => `
        <div class="checkout-item">
            <p>${item.name} × ${item.quantity}</p>
            <p>₹${item.price * item.quantity}</p>
        </div>
    `).join("");

    const total = cart.reduce((sum, item) => {
        return sum + item.price * item.quantity;
    }, 0);

    checkoutTotal.textContent = total.toLocaleString("en-IN");
}

// Place order
checkoutForm.addEventListener("submit", async (e) => {

    e.preventDefault();

    const address = document.getElementById("address").value.trim();
    const cart = getCart();

    if (!token) {
        alert("Please login first");
        return;
    }

    if (cart.length === 0) {
        alert("Your cart is empty");
        return;
    }

    checkoutMessage.textContent = "Processing your order...";

    try {

        const response = await fetch("http://localhost:5000/api/orders", {
            method: "POST",

            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            },

            body: JSON.stringify({
                address: address,
                items: cart.map(item => ({
                    id: item.id,
                    quantity: item.quantity
                }))
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Order failed");
        }

        // Clear cart after successful order
        localStorage.removeItem("cart");

        checkoutMessage.style.color = "green";

        checkoutMessage.textContent =
            `Order placed successfully! Order ID: ${data.orderId}`;

        checkoutTotal.textContent =
            Number(data.totalAmount).toLocaleString("en-IN");

        checkoutItems.innerHTML = `
            <h2>🎉 Order Successful!</h2>
            <p>Order ID: ${data.orderId}</p>
            <p>Total: ₹${Number(data.totalAmount).toLocaleString("en-IN")}</p>
        `;

        checkoutForm.reset();

        updateCartCount();

    } catch (error) {

        checkoutMessage.style.color = "red";
        checkoutMessage.textContent = error.message;
    }
});

displayCheckout();
