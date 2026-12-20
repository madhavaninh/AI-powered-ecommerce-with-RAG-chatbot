
const orderRoutes = require("./routes/orders");
require("dotenv").config();
const authMiddleware = require("./middleware/authMiddleware");
const express = require("express");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

// Routes
const authRoutes = require("./routes/auth");
app.use("/api/auth", authRoutes);
app.use("/api/orders", orderRoutes);
const chatRoutes = require("./routes/chat");
app.use("/api/chat", authMiddleware, chatRoutes);
// Home API
app.get("/", (req, res) => {
    res.send("ShopEase API is running");
});

// Products API
const db = require("./config/db");

app.get("/api/products", (req, res) => {
    db.query("SELECT * FROM products", (err, results) => {
        if (err) {
            return res.status(500).json({
                error: err.message
            });
        }

        res.json(results);
    });
});

app.get("/api/products/:id", (req, res) => {
    const id = req.params.id;

    db.query(
        "SELECT * FROM products WHERE id = ?",
        [id],
        (err, results) => {
            if (err) {
                return res.status(500).json({
                    error: err.message
                });
            }

            if (results.length === 0) {
                return res.status(404).json({
                    message: "Product not found"
                });
            }

            res.json(results[0]);
        }
    );
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
