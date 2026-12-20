
// Create chatbot HTML
document.body.insertAdjacentHTML("beforeend", `
    <button class="chatbot-toggle" id="chatbotToggle">
        💬
    </button>

    <div class="chatbot-window" id="chatbotWindow">

        <div class="chatbot-header">
            <div>
                <h3>ShopEase AI</h3>
                <small>Shopping Assistant</small>
            </div>

            <button class="chatbot-close" id="chatbotClose">
                ✖
            </button>
        </div>

        <div class="chatbot-messages" id="chatbotMessages">

            <div class="chat-message bot-message">
                Hi! Welcome to ShopEase.
                How can I help you today?
            </div>

        </div>

        <div class="chatbot-input-area">

            <input
                type="text"
                id="chatbotInput"
                placeholder="Ask me anything..."
            >

            <button class="chatbot-send" id="chatbotSend">
                Send
            </button>

        </div>

    </div>
`);

// Get elements
const toggleButton = document.getElementById("chatbotToggle");
const closeButton = document.getElementById("chatbotClose");
const chatbotWindow = document.getElementById("chatbotWindow");

const sendButton = document.getElementById("chatbotSend");
const chatInput = document.getElementById("chatbotInput");
const messages = document.getElementById("chatbotMessages");

// Open chatbot
toggleButton.addEventListener("click", function () {
    chatbotWindow.style.display = "flex";
});

async function loadChatHistory() {

    const token = localStorage.getItem("token");

    if (!token) {
        return;
    }

    try {

        const response = await fetch(
            "http://localhost:5000/api/chat/history",
            {
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            }
        );

        const data = await response.json();

        if (data.success) {

            messages.innerHTML = "";

            data.history.forEach(chat => {

                const div = document.createElement("div");

                div.className = chat.role === "user"
                    ? "user-message"
                    : "bot-message";

                div.textContent = chat.message;

                messages.appendChild(div);

            });

            messages.scrollTop = messages.scrollHeight;
        }

    } catch (error) {

        console.log("History loading error:", error);

    }
}

// Close chatbot
closeButton.addEventListener("click", function () {
    chatbotWindow.style.display = "none";
});

// Add message
function addMessage(message, sender) {
    const div = document.createElement("div");

    div.className = "chat-message " + sender + "-message";
    div.textContent = message;

    messages.appendChild(div);
    messages.scrollTop = messages.scrollHeight;
}

// Send message
async function sendMessage() {

    const message = chatInput.value.trim();

    if (!message) return;

    addMessage(message, "user");
    chatInput.value = "";

    try {
   
const token = localStorage.getItem("token");

const response = await fetch("http://localhost:5000/api/chat", {
    method: "POST",

    headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`
    },

    body: JSON.stringify({
        message: message
    })
});


        const data = await response.json();

        addMessage(data.reply, "bot");

    } catch (error) {
        console.error("Chat error:", error);
        addMessage("Server connection failed!", "bot");
    }
}

// Send button
sendButton.addEventListener("click", sendMessage);

// Enter key
chatInput.addEventListener("keydown", function (event) {
    if (event.key === "Enter") {
        sendMessage();
    }
});
loadChatHistory();