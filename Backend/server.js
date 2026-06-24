import express from "express";
import "dotenv/config";
import cors from "cors";
import mongoose from "mongoose";
import chatRoutes from "./routes/chat.js";
import authRoutes from "./routes/auth.js";
import User from "./models/User.js";

const app = express();
const PORT = 8080;

app.use(express.json());
app.use(cors());

app.use("/api/auth", authRoutes);
app.use("/api", chatRoutes);

const seedDemoUser = async () => {
    try {
        const exists = await User.findOne({ email: "demo@sigma.com" });
        if (!exists) {
            await User.create({ username: "demo", email: "demo@sigma.com", password: "demo123" });
            console.log("Demo user created: demo@sigma.com / demo123");
        }
    } catch (err) {
        console.log("Demo user check failed:", err.message);
    }
};

const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log("Connected with Database!");
        await seedDemoUser();
    } catch (err) {
        console.log("Failed to connect with Db", err);
    }
};

app.listen(PORT, async () => {
    console.log(`server running on ${PORT}`);
    await connectDB();
});

