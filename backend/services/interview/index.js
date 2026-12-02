import "dotenv/config"
import express from "express"
import { connectDB } from "./config/db.js"
import interviewRouter from "./routes/interview.route.js"

const app = express()

app.use(express.json())

const PORT = process.env.PORT || 6003

app.get("/" , (req,res)=>{
    res.send("Hello from Interview-service")
})

app.get("/health", (req, res) => {
    res.status(200).json({ status: "ok", service: "interview" })
})


app.use("/",interviewRouter)


app.listen(PORT , "0.0.0.0", ()=>{
    console.log(`Interview-service Started on ${PORT}`)
    connectDB()
})