import mongoose from "mongoose"
export const connectDb= async()=>{
    if (mongoose.connection.readyState === 1) return;
    try{
   await mongoose.connect(process.env.MONGODB_URL, {
     maxPoolSize: 10,
     serverSelectionTimeoutMS: 8000,
     socketTimeoutMS: 45000,
   })
  console.log("DB Connected ")
}catch(err){
  console.error("Error connecting to MongoDB:", err)
    }
}