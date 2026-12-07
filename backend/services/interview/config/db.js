import mongoose from "mongoose";

export const connectDB=async () => {
    if (mongoose.connection.readyState === 1) return;
    try {
        await mongoose.connect(process.env.MONGODB_URL, {
            maxPoolSize: 10,
            serverSelectionTimeoutMS: 8000,
            socketTimeoutMS: 45000,
        })
        console.log("Connected DB")
    } catch (error) {
        console.log("MongoDb error",error)
    }
    
}