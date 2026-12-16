
const express = require("express");
const { graphqlHTTP } = require("express-graphql");
const { buildSchema } = require("graphql");

// Create Express application
const app = express();

// Define GraphQL schema
const schema = buildSchema(`
    type Student {
        id: Int
        name: String
        age: Int
    }

    type Query {
        hello: String
        getStudent: Student
    }
`);

// Sample student data
const student = {
    id: 1,
    name: "Hitesh",
    age: 19
};

// Define resolver functions
const root = {
    hello: () => {
        return "Hello GraphQL!";
    },

    getStudent: () => {
        return student;
    }
};

// Configure GraphQL endpoint
app.use("/graphql", graphqlHTTP({
    schema: schema,
    rootValue: root,
    graphiql: true
}));

// Start server
app.listen(4000, () => {
    console.log("Server running at http://localhost:4000/graphql");
});
