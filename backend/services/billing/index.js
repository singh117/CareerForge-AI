import "dotenv/config"
import express from "express"
import { connectDB } from "./configs/db.js"
import billingRouter from "./routes/billing.route.js"

const app = express()
app.use(express.json({
    verify: (req, _res, buf) => {
        req.rawBody = buf;
    },
}))

const PORT = process.env.PORT || 6005

app.get("/",(req,res)=>{
    res.send("Hello from Billing-service")
})

app.get("/health", (req, res) => {
    res.status(200).json({ status: "ok", service: "billing" })
})

app.use("/",billingRouter)

app.listen(PORT , "0.0.0.0", ()=>{
    console.log(`Billing-service Started on ${PORT}`)
    connectDB()
    
})