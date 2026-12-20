const createEmbedding = require("./services/embedding");

async function test() {

    const text = "Wireless headphones with clear audio";

    const vector = await createEmbedding(text);

    console.log("Embedding generated!");
    console.log("Vector length:", vector.length);
    console.log("First 10 values:", vector.slice(0, 10));

}

test();