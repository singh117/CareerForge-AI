import "dotenv/config"
import express from "express"
import proxy from "express-http-proxy"
import cors from "cors"
import morgan from "morgan"
import cookieParser from "cookie-parser"
import { getCurrentUser } from "./controllers/user.controller.js"
import { isAuth } from "./middleware/isAuth.js"
import { proxyWithHeaders } from "./utils/proxyWithHeaders.js"
import { validateEnv } from "../shared/validateEnv.js"

validateEnv("gateway", [
    "REDIS_URL",
    "FRONTEND_URL",
    "AUTH_SERVICE_URL",
    "RESUME_SERVICE_URL",
    "INTERVIEW_SERVICE_URL",
    "ROADMAP_SERVICE_URL",
    "BILLING_SERVICE_URL",
])

const app = express()
app.set("trust proxy", 1)
app.use(express.json())

const allowedOrigins = (process.env.FRONTEND_URL || "")
    .split(",")
    .map((o) => o.trim())
    .filter(Boolean);

app.use(cors({
    origin: (origin, callback) => {
        if (!origin || allowedOrigins.length === 0 || allowedOrigins.includes(origin)) {
            return callback(null, true);
        }
        return callback(new Error("Not allowed by CORS"));
    },
    credentials:true
}))

app.use(morgan("dev"))
app.use((req, res, next) => {
    const start = Date.now();
    res.on("finish", () => {
        const durationMs = Date.now() - start;
        console.log(`[gateway] ${req.method} ${req.originalUrl} ${res.statusCode} ${durationMs}ms`);
    });
    next();
})
app.use(cookieParser())

const PORT = process.env.PORT || 6000

const normalizeServiceUrl = (url) => {
    if (!url) return "";
    if (url.startsWith("http://") || url.startsWith("https://")) return url;
    return `https://${url}`;
};

const AUTH_SERVICE_URL = normalizeServiceUrl(process.env.AUTH_SERVICE_URL);
const RESUME_SERVICE_URL = normalizeServiceUrl(process.env.RESUME_SERVICE_URL);
const INTERVIEW_SERVICE_URL = normalizeServiceUrl(process.env.INTERVIEW_SERVICE_URL);
const ROADMAP_SERVICE_URL = normalizeServiceUrl(process.env.ROADMAP_SERVICE_URL);
const BILLING_SERVICE_URL = normalizeServiceUrl(process.env.BILLING_SERVICE_URL);

app.get("/" , (req,res)=>{
    res.send("Hello from Gateway")
})

app.get("/health" , (req,res)=>{
    res.status(200).json({ status: "ok", service: "gateway" })
})


app.use("/api/auth" , proxy(AUTH_SERVICE_URL))
app.use("/api/resume" ,isAuth, proxyWithHeaders(RESUME_SERVICE_URL))
app.use("/api/applications" ,isAuth, proxyWithHeaders(RESUME_SERVICE_URL, "/applications"))
app.use("/api/interview",isAuth ,proxyWithHeaders(INTERVIEW_SERVICE_URL))
app.use("/api/interviews",isAuth ,proxyWithHeaders(INTERVIEW_SERVICE_URL))
app.use("/api/roadmap",isAuth ,proxyWithHeaders(ROADMAP_SERVICE_URL))
app.use("/api/billing/webhook", proxy(BILLING_SERVICE_URL, {
    proxyReqPathResolver: () => "/webhook",
}))
app.use("/api/billing",isAuth ,proxyWithHeaders(BILLING_SERVICE_URL))
app.get("/api/me",isAuth,getCurrentUser)





app.listen(PORT , "0.0.0.0", ()=>{
    console.log(`Gateway Started on ${PORT}`)
})