
import mongoose from "mongoose";

const connectDB = async () => {
    try {
        const options = {
            serverSelectionTimeoutMS: 20000
        };

        if (process.env.NODE_ENV !== "production") {
            options.proxyHost = "127.0.0.1";
            options.proxyPort = 1080;
        }

        await mongoose.connect(process.env.MONGO_URI, options);

        console.log("MongoDB connected successfully");
    } catch (error) {
        console.error("MongoDB connection failed:", error.message);
        throw error;
    }
};

export default connectDB;
