
const express = require("express");
const router = express.Router();
const db = require("../config/db");
const searchProducts = require("../services/search");

// GET Chat History
router.get("/history", async (req, res) => {

    try {

        const [results] = await db.promise().query(
            `SELECT id, role, message, created_at
             FROM chat_history
             WHERE user_id = ?
             ORDER BY id ASC`,
            [req.user.id]
        );

        res.json({
            success: true,
            history: results
        });

    } catch (error) {

        console.log("Chat History Error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to load chat history."
        });
    }
});

router.post("/", async (req, res) => {

    try {
        const message = req.body?.message;

        if (!message || !message.trim()) {
            return res.status(400).json({
                success: false,
                reply: "Please enter a message."
            });
        }

        const text = message.toLowerCase().trim();
// Save user message
await db.promise().query(
    "INSERT INTO chat_history (user_id, role, message) VALUES (?, ?, ?)",
    [req.user.id, "user", message]
);
        // 1. Show all products
        if (
            text.includes("all products") ||
            text.includes("show products") ||
            text.includes("available products")
        ) {
            const [results] = await db.promise().query(
                "SELECT * FROM products"
            );

            if (results.length === 0) {
                return res.json({
                    success: true,
                    reply: "No products available."
                });
            }

            const reply = results.map(product =>
                `${product.name} - ₹${product.price}`
            ).join("\n");

            return res.json({
                success: true,
                reply: "Available products:\n" + reply
            });
        }

        // 2. Product recommendation by budget
        if (
            text.includes("recommend") ||
            text.includes("suggest")
        ) {
            const budgetMatch = text.match(
                /(?:under|below|less than)\s*₹?\s*(\d+)/
            );

            if (!budgetMatch) {
                return res.json({
                    success: true,
                    reply: "Please mention your budget. Example: Recommend a product under 2000."
                });
            }

            const budget = Number(budgetMatch[1]);

            const [results] = await db.promise().query(
                "SELECT * FROM products WHERE price <= ? ORDER BY price ASC",
                [budget]
            );

            if (results.length === 0) {
                return res.json({
                    success: true,
                    reply: `No products available under ₹${budget}.`
                });
            }

            const reply = results.map(product =>
                `${product.name} - ₹${product.price}`
            ).join("\n");

            return res.json({
                success: true,
                reply: `Recommended products under ₹${budget}:\n${reply}`
            });
        }

        // 3. Price filter
        const budgetMatch = text.match(
            /(?:under|below|less than)\s*₹?\s*(\d+)/
        );

        if (budgetMatch) {
            const budget = Number(budgetMatch[1]);

            const [results] = await db.promise().query(
                "SELECT * FROM products WHERE price <= ? ORDER BY price ASC",
                [budget]
            );

            const reply = results.map(product =>
                `${product.name} - ₹${product.price}`
            ).join("\n");

            return res.json({
                success: true,
                reply: results.length
                    ? `Products under ₹${budget}:\n${reply}`
                    : `No products available under ₹${budget}.`
            });
        }

        // 4. Search by category
        const categories = [
            "electronics",
            "fashion",
            "accessories"
        ];

        const category = categories.find(item =>
            text.includes(item)
        );

        if (category) {
            const [results] = await db.promise().query(
                "SELECT * FROM products WHERE LOWER(category) = ?",
                [category]
            );

            const reply = results.map(product =>
                `${product.name} - ₹${product.price}`
            ).join("\n");

            return res.json({
                success: true,
                reply: results.length
                    ? `${category} products:\n${reply}`
                    : "No products found in this category."
            });
        }

        // 5. Search by product name
        const keywords = text
            .replace(/[?!.,]/g, "")
            .split(/\s+/)
            .filter(word => ![
                "what", "is", "the", "price", "of",
                "show", "me", "find", "search", "for",
                "please", "product", "tell", "how", "much"
            ].includes(word));

        const searchTerm = keywords.join(" ");

        if (!searchTerm) {
            return res.json({
                success: true,
                reply: "What product are you looking for?"
            });
        }

        const [results] = await db.promise().query(
            `SELECT * FROM products
             WHERE name LIKE ? OR description LIKE ?`,
            [`%${searchTerm}%`, `%${searchTerm}%`]
        );

       if (results.length === 0) {
// RAG: Find semantically similar products
const similarProducts = await searchProducts(message);

const ragContext = similarProducts.map(product => `
${product.content}
Similarity Score: ${product.score}
`).join("\n");
    if (!process.env.GROQ_API_KEY) {
        return res.status(500).json({
            success: false,
            reply: "Groq API key is missing."
        });
    }

    const Groq = require("groq-sdk");

    const groq = new Groq({
        apiKey: process.env.GROQ_API_KEY
    });

    const completion = await groq.chat.completions.create({
        messages: [
            {
                role: "system",
                content: `
      You are ShopEase AI, a friendly shopping assistant.

Answer questions in simple language.

Use these relevant products found by RAG:
${ragContext}

Recommend and compare products using only these details.
Never invent product names or prices.
If information is unavailable, say so.
                `
            },
            {
                role: "user",
                content: message
            }
        ],
        model: "openai/gpt-oss-120b"
    });

    const reply =
        completion.choices[0]?.message?.content ||
        "Sorry, I couldn't generate a response.";
// Save AI reply
await db.promise().query(
    "INSERT INTO chat_history (user_id, role, message) VALUES (?, ?, ?)",
    [req.user.id, "assistant", reply]
);
    return res.json({
        success: true,
        reply: reply
    });
}

        const reply = results.map(product =>
            `${product.name} - ₹${product.price}`
        ).join("\n");

        return res.json({
            success: true,
            reply: "I found these products:\n" + reply
        });

    } catch (error) {
        console.error("Chat API Error:", error);

        return res.status(500).json({
            success: false,
            reply: "Something went wrong. Please try again."
        });
    }
});

module.exports = router;
