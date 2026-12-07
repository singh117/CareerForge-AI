import Redis from "ioredis";

const redisUrl = process.env.REDIS_URL || "redis://localhost:6379";

const redis = new Redis(redisUrl, {
  connectTimeout: 5000,
  maxRetriesPerRequest: 2,
  enableReadyCheck: true,
  tls: redisUrl.startsWith("rediss://") ? { rejectUnauthorized: false } : undefined,
  retryStrategy: (times) => {
    if (times > 5) return null;
    return Math.min(times * 500, 3000);
  },
});

redis.on("connect", () => {
  console.log("redis connected");
});

redis.on("error", (err) => {
  console.error("Redis connection error:", err.message || err.code || "ECONNREFUSED");
});

export async function safeRedisGet(key) {
  try {
    if (redis.status !== "ready") return null;
    return await redis.get(key);
  } catch (err) {
    console.warn("Redis get fallback:", err.message);
    return null;
  }
}

export async function safeRedisSet(key, value, ttlSeconds) {
  try {
    if (redis.status !== "ready") return;
    if (ttlSeconds) {
      await redis.set(key, value, "EX", ttlSeconds);
    } else {
      await redis.set(key, value);
    }
  } catch (err) {
    console.warn("Redis set skipped:", err.message);
  }
}

export default redis;
