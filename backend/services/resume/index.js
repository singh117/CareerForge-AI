import "dotenv/config"
import express from "express"
import { connectDB } from "./config/db.js"
import resumeRouter from "./routes/resume.route.js"
import applicationRouter from "./routes/application.route.js"

const app = express()

app.use(express.json())


const PORT = process.env.PORT || 6002

app.get("/" , (req,res)=>{
    res.send("Hello from Resume-service")
})

app.get("/health", (req, res) => {
    res.status(200).json({ status: "ok", service: "resume" })
})

app.use("/",resumeRouter)
app.use("/applications", applicationRouter)



app.listen(PORT , "0.0.0.0", ()=>{
    console.log(`Resume-service Started on ${PORT}`)
    connectDB()
})