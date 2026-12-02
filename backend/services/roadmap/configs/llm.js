
import { ChatGroq } from "@langchain/groq"
import dotenv from "dotenv"
dotenv.config()
import { validateEnv } from "../../../shared/validateEnv.js"

validateEnv("roadmap", ["MONGODB_URL", "REDIS_URL", "GROQ_API_KEY", "YOUTUBE_API_KEY"])

const llm = new ChatGroq({
    model: "openai/gpt-oss-120b",
    temperature: 0.2,
    maxTokens: 4000,
    maxRetries: 2,
})

export default llm