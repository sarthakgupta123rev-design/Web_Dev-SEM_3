
# Experiment 10: MongoDB + Express.js Project

## Description
This project connects MongoDB with Express.js
to perform CRUD operations on student records.

## Technologies Used
- Node.js
- Express.js
- MongoDB
- JavaScript

## Database Details
- Database Name: studentDB
- Collection Name: students

## Features
1. Add a new student (POST)
2. Retrieve all students (GET)
3. Update student details (PUT)
4. Delete a student (DELETE)

## Installation

Install dependencies:

npm install

## Run the Project

node exp10_server.js

## API Routes

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /students | Get all students |
| POST | /students | Add a student |
| PUT | /students/:id | Update a student |
| DELETE | /students/:id | Delete a student |

## Server URL

http://localhost:3000

## Database Connection

mongodb://127.0.0.1:27017

## Author
Hitesh Kumar
