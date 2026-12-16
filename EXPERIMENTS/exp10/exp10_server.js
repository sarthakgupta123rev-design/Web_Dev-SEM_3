
const express = require("express");
const { MongoClient } = require("mongodb");

const app = express();
app.use(express.json());

const url = "mongodb://127.0.0.1:27017";
const client = new MongoClient(url);

let collection;

async function startServer() {
    try {
        await client.connect();

        const db = client.db("studentDB");
        collection = db.collection("students");

        console.log("MongoDB Connected Successfully!");

        // Get all students
        app.get("/students", async (req, res) => {
            const students = await collection.find().toArray();
            res.json(students);
        });

        // Add a student
        app.post("/students", async (req, res) => {
            const result = await collection.insertOne(req.body);
            res.json(result);
        });

        // Update a student
        app.put("/students/:id", async (req, res) => {
            const { ObjectId } = require("mongodb");

            const result = await collection.updateOne(
                { _id: new ObjectId(req.params.id) },
                { $set: req.body }
            );

            res.json(result);
        });

        // Delete a student
        app.delete("/students/:id", async (req, res) => {
            const { ObjectId } = require("mongodb");

            const result = await collection.deleteOne(
                { _id: new ObjectId(req.params.id) }
            );

            res.json(result);
        });

        app.listen(3000, () => {
            console.log("Server running at http://localhost:3000");
        });

    } catch (error) {
        console.log(error);
    }
}

startServer();
