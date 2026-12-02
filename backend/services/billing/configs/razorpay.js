import dotenv from "dotenv"
dotenv.config()
import Razorpay from "razorpay"
import { validateEnv } from "../../../shared/validateEnv.js"

validateEnv("billing", ["MONGODB_URL", "RAZORPAY_KEY_ID", "RAZORPAY_KEY_SECRET"])

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET
})

export default razorpay