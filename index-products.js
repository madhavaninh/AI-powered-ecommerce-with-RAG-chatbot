const db = require("./config/db");
const createEmbedding = require("./services/embedding");

async function saveProductEmbeddings() {

    try {

        // Get all products from MySQL
        const [products] = await db.promise().query(
            "SELECT id, name, description, price, category FROM products"
        );

        console.log("Total products:", products.length);

        for (const product of products) {

            // Convert product details into text
            const content = `
                Product: ${product.name}
                Description: ${product.description}
                Price: ₹${product.price}
                Category: ${product.category}
            `;

            // Generate embedding
            const vector = await createEmbedding(content);

            // Save embedding in MySQL
            await db.promise().query(
                `INSERT INTO product_embeddings
                (product_id, content, embedding)
                VALUES (?, ?, ?)
                ON DUPLICATE KEY UPDATE
                content = VALUES(content),
                embedding = VALUES(embedding)`,
                [
                    product.id,
                    content,
                    JSON.stringify(vector)
                ]
            );

            console.log("Saved:", product.name);
        }

        console.log("All product embeddings saved successfully!");

    } catch (error) {

        console.log("Embedding Error:", error);

    } finally {

        db.end();

    }
}

saveProductEmbeddings();