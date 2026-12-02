import "dotenv/config";
import express from "express";
import cookieParser from "cookie-parser";
import { connectDb } from "./configs/db.js";
import dns from 'dns'
import authRouter from "./routes/auth.route.js";
import { validateEnv } from "../../shared/validateEnv.js";

validateEnv("auth", ["MONGODB_URL", "REDIS_URL"]);


const app = express();

app.use(express.json());

app.use(cookieParser());

const PORT = process.env.PORT || 6001

app.get("/health", (req, res) => {
    res.status(200).json({ status: "ok", service: "auth" });
});

app.use("/",authRouter);



app.listen(PORT, "0.0.0.0", () => {
    console.log( `Auth Service Started on ${PORT}`);
    connectDb()
  }
);