const path = require("path");
const { MongoClient } = require("mongodb");
require("dotenv").config({ path: path.join(__dirname, "..", ".env") });

const DATABASE_NAME = process.env.DATABASE_NAME || "TO_DO";
const COLLECTION_NAME = process.env.COLLECTION_NAME || "tasks";
const MONGO_URL = process.env.MONGO_URL;

const client = new MongoClient(MONGO_URL);

let database;

async function connectDatabase() {
    try {
        await client.connect();

        database = client.db(DATABASE_NAME);

        console.log(`Connected to MongoDB database: ${DATABASE_NAME}`);
    } catch (error) {
        console.log("MongoDB Connection Error:", error.message);
        process.exit(1);
    }
}

function getTasksCollection() {
    return database.collection(COLLECTION_NAME);
}

async function closeDatabase() {
    await client.close();
    console.log("MongoDB Connection Closed");
}

module.exports = {
    connectDatabase,
    getTasksCollection,
    closeDatabase
};
