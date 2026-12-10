
import dns from "node:dns";
import dotenv from "dotenv";

dotenv.config();

dns.setServers(["8.8.8.8", "8.8.4.4"]);

console.log("DNS servers:", dns.getServers());

const PORT = process.env.PORT || 5000;

const startServer = async () => {
    try {
        const { default: app } = await import("./app.js");
        const { default: connectDB } = await import("./config/db.js");

        app.listen(PORT, () => {
            console.log(`Server running on http://localhost:${PORT}`);
        });

        connectDB()
            .catch((error) => {
                console.error("MongoDB connection failed:", error.message);
            });

    } catch (error) {
        console.error("Server startup failed:", error.message);
    }
};

startServer();
