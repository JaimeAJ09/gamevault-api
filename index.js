import express from "express";
import dotenv from "dotenv";
import cors from "cors";

import { connectDB } from "./config/db.js";
import { connectCloudinary } from "./config/cloudinary.js";

import gameRouter from "./routes/game.js";
import userRouter from "./routes/user.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
    res.status(200).json({
        message: "Welcome to GameVault API"
    });
});

app.use("/api/games", gameRouter);
app.use("/api/users", userRouter);

const startServer = async () => {
    if (!process.env.JWT_SECRET) {
        console.error("JWT_SECRET is not defined");
        process.exit(1);
    }

    await connectDB();
    await connectCloudinary();

    app.listen(PORT, () => {
        console.log(`Server running on http://localhost:${PORT}`);
    });
};

startServer();