import express from "express"
import { createOrder, handleWebhook, verifyPayment } from "../controllers/billing.controller.js"

const billingRouter = express.Router()


billingRouter.post("/create",createOrder)
billingRouter.post("/verify",verifyPayment)
billingRouter.post("/webhook",handleWebhook)

export default billingRouter