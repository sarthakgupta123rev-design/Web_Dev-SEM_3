
const express = require("express");
const fs = require("fs");

const app = express();

// Home Route
app.get("/", (req, res) => {
    fs.readFile("exp6_home.html", "utf8", (err, data) => {
        if (err) {
            return res.send("Error loading Home Page");
        }
        res.send(data);
    });
});

// About Route
app.get("/about", (req, res) => {
    fs.readFile("exp6_about.html", "utf8", (err, data) => {
        if (err) {
            return res.send("Error loading About Page");
        }
        res.send(data);
    });
});

// Contact Route
app.get("/contact", (req, res) => {
    fs.readFile("exp6_contact.html", "utf8", (err, data) => {
        if (err) {
            return res.send("Error loading Contact Page");
        }
        res.send(data);
    });
});

// Start Server
app.listen(3000, () => {
    console.log("Server running at http://localhost:3000");
});
