import "dotenv/config"
import express from "express"
import { connectDB } from "./configs/db.js"
import roadmapRouter from "./routes/roadmap.route.js"

const app = express()
app.use(express.json())

const PORT = process.env.PORT || 6004

app.get("/health", (req, res) => {
    res.status(200).json({ status: "ok", service: "roadmap" })
})

app.use("/",roadmapRouter)

app.listen(PORT , "0.0.0.0", ()=>{
    console.log(`Roadmap-service Started on ${PORT}`)
    connectDB()
    
})