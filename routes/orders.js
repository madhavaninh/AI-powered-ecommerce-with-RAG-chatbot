
const express = require("express");
const db = require("../config/db");
const verifyToken = require("../middleware/auth");

const router = express.Router();

// PLACE ORDER
router.post("/", verifyToken, async (req, res) =>    {

    const { address, items } = req.body;

    if (!address || !address.trim() || !items || items.length === 0) {
        return res.status(400).json({
            message: "Address and cart items are required"
        });
    }

    let connection;

    try {
        // Get database connection
        connection = await db.promise().getConnection();

        // Start transaction
        await connection.beginTransaction();

        let totalAmount = 0;
        const orderProducts = [];

        // Check each product from database
        for (const item of items) {

            const [products] = await connection.execute(
                "SELECT * FROM products WHERE id = ? FOR UPDATE",
                [item.id]
            );

            if (products.length === 0) {
                throw new Error(`Product ${item.id} not found`);
            }

            const product = products[0];
            const quantity = Number(item.quantity);

            if (!Number.isInteger(quantity) || quantity <= 0) {
                throw new Error("Invalid product quantity");
            }

            if (product.stock < quantity) {
                throw new Error(`${product.name} is out of stock`);
            }

            const price = Number(product.price);

            totalAmount += price * quantity;

            orderProducts.push({
                id: product.id,
                quantity: quantity,
                price: price
            });
        }

        // Save main order
        const [orderResult] = await connection.execute(
            `INSERT INTO orders
            (user_id, total_amount, address, status)
            VALUES (?, ?, ?, ?)`,
            [
                req.user.id,
                totalAmount,
                address.trim(),
                "Pending"
            ]
        );

        const orderId = orderResult.insertId;

        // Save each order item and reduce stock
        for (const item of orderProducts) {

            await connection.execute(
                `INSERT INTO order_items
                (order_id, product_id, quantity, price)
                VALUES (?, ?, ?, ?)`,
                [
                    orderId,
                    item.id,
                    item.quantity,
                    item.price
                ]
            );

            await connection.execute(
                `UPDATE products
                SET stock = stock - ?
                WHERE id = ?`,
                [
                    item.quantity,
                    item.id
                ]
            );
        }

        // Finish transaction
        await connection.commit();

        res.status(201).json({
            message: "Order placed successfully!",
            orderId: orderId,
            totalAmount: totalAmount
        });

    } catch (error) {

        if (connection) {
            await connection.rollback();
        }

        res.status(400).json({
            message: error.message || "Order failed"
        });

    } finally {

        if (connection) {
            connection.release();
        }
    }
});

module.exports = router;
