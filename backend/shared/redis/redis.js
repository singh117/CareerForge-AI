import Redis from "ioredis"

const redis = new Redis(process.env.REDIS_URL || "redis://localhost:6379")

redis.on("connect", () => {
    console.log("redis connected")
})

redis.on("error", (err) => {
    console.error("Redis connection error:", err.message || err.code || "ECONNREFUSED")
})

export default redis