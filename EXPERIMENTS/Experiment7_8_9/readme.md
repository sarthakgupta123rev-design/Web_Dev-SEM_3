# Experiment 7, 8 & 9: MongoDB + Mongoose + Express.js

## Project Description
This project demonstrates database creation, CRUD operations and REST API development using MongoDB, Mongoose and Express.js.

It combines Experiments 7, 8 and 9 into one project.

## Technologies Used
- Node.js
- Express.js
- MongoDB
- Mongoose
- JavaScript

## Database Details
- Database Name: `studentDB`
- Collection Name: `students`

## Project Structure

```text
Experiment7_8_9/
│
├── exp7_8_9.js
├── package.json
├── package-lock.json
├── README.md
└── .gitignore
```

## Installation

Install the required dependencies:

```bash
npm init -y
npm install express mongoose
```

## Database Connection

MongoDB local connection URL:

```text
mongodb://127.0.0.1:27017/studentDB
```

## Features

### Experiment 7: Database Creation
- Connect to MongoDB.
- Create/use database `studentDB`.
- Create/use collection `students`.

### Experiment 8: MongoDB CRUD Operations
- Insert 5 student records.
- Find students older than 20 using `$gt`.
- Update a student's age using `$set`.
- Delete one student.

### Experiment 9: REST API Using Express and MongoDB

| HTTP Method | API Endpoint | Description |
|---|---|---|
| POST | `/students` | Add a new student |
| GET | `/students` | Retrieve all students |
| PUT | `/students/:id` | Update a student by ID |
| DELETE | `/students/:id` | Delete a student by ID |

## API Base URL

```text
http://localhost:3000
```

## How to Run

Start the MongoDB server, then execute:

```bash
node exp7_8_9.js
```

The server will run at:

```text
http://localhost:3000
```

## API Testing

Use Postman or Thunder Client to test all four REST API endpoints.

## Author
**Hitesh Kumar**

B.Tech CSE (Data Science)

ABES Engineering College, Ghaziabad