
const { MongoClient } = require("mongodb");

const url = "mongodb://127.0.0.1:27017";
const client = new MongoClient(url);

async function main() {
    try {
        await client.connect();
        console.log("MongoDB Connected Successfully!");

        const db = client.db("studentDB");
        const collection = db.collection("students");

        // 1. Insert 5 student records
        await collection.insertMany([
            { name: "Hitesh", age: 19, course: "CSE" },
            { name: "Rahul", age: 22, course: "IT" },
            { name: "Aman", age: 21, course: "CSE" },
            { name: "Priya", age: 20, course: "ECE" },
            { name: "Simran", age: 23, course: "CSE" }
        ]);

        console.log("5 Students Inserted Successfully!");

        // 2. Find all students older than 20
        const students = await collection.find({ age: { $gt: 20 } }).toArray();

        console.log("Students older than 20:");
        console.log(students);

        // 3. Update student's age using $set
        await collection.updateOne(
            { name: "Hitesh" },
            { $set: { age: 21 } }
        );

        console.log("Student age Updated Successfully!");

        // 4. Delete one student
        await collection.deleteOne({ name: "Priya" });

        console.log("Student Deleted Successfully!");

        // Display final records
        const finalStudents = await collection.find().toArray();

        console.log("Final Student Records:");
        console.log(finalStudents);
    }
    catch (error) {
        console.log(error);
    }
    finally {
        await client.close();
    }
}

main();
