
const db = require("../config/db");
const createEmbedding = require("./embedding");

// Cosine similarity
function cosineSimilarity(a, b) {

    let dotProduct = 0;
    let magnitudeA = 0;
    let magnitudeB = 0;

    for (let i = 0; i < a.length; i++) {

        dotProduct += a[i] * b[i];

        magnitudeA += a[i] * a[i];
        magnitudeB += b[i] * b[i];
    }

    return dotProduct /
        (Math.sqrt(magnitudeA) * Math.sqrt(magnitudeB));
}

// Search similar products
async function searchProducts(question) {

    // Generate question embedding
    const questionVector = await createEmbedding(question);

    // Get stored product embeddings
    const [rows] = await db.promise().query(
        "SELECT product_id, content, embedding FROM product_embeddings"
    );

    // Calculate similarity
    const results = rows.map(row => {

        const productVector = typeof row.embedding === "string"
            ? JSON.parse(row.embedding)
            : row.embedding;

        const score = cosineSimilarity(
            questionVector,
            productVector
        );

        return {
            product_id: row.product_id,
            content: row.content,
            score: score
        };
    });

    // Highest similarity first
    results.sort((a, b) => b.score - a.score);

    // Keep only relevant products
const threshold = 0.20;

const filteredResults = results.filter(
    product => product.score >= threshold
);

// Return maximum 3 products
return filteredResults.slice(0, 3);
}

module.exports = searchProducts;
