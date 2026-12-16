
const { MongoClient } = require("mongodb");

// MongoDB connection URL
const url = "mongodb://127.0.0.1:27017";

// Create MongoDB client
const client = new MongoClient(url);

async function main() {
    try {
        // Connect to MongoDB
        await client.connect();
        console.log("MongoDB Connected Successfully!");

        // Create database
        const db = client.db("studentDB");

        // Create collection
        const collection = await db.createCollection("students");

        console.log("Database: studentDB created successfully!");
        console.log("Collection: students created successfully!");
    }
    catch (error) {
        console.log(error);
    }
    finally {
        await client.close();
    }
}

main();
