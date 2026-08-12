const http = require("http");

const requestListener = require("./app");
//Ye function har request ko handle karega.
const {
    connectDatabase,
    closeDatabase
} = require("./database/database");
//Database.js se sirf do functions import kar raha ha.
const PORT = process.env.PORT || 5000;

const server = http.createServer(requestListener);
//Ye HTTP server banata hai. or requestListener ko attach karta hai.
async function startServer() {

    try {

        await connectDatabase();
//Sabse pehle MongoDB connect hogi.Uske baad hi server start hoga.
        server.listen(PORT, () => {
            console.log();
        });
//Ye server ko port par run karta hai.
    } catch (error) {

        console.log("Failed to start server:", error.message);

        process.exit(1);

    }

}

startServer();


process.on("SIGINT", async () => {

    console.log("\nStopping Server...");

    await closeDatabase();
    server.close(() => {

        console.log("Server Closed");

        process.exit(0);

    });

});