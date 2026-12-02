import razorpay from "../configs/razorpay.js";
import Billing from "../models/billing.model.js";
import crypto from "crypto"



const PLANS = {
  starter: {
    amount: 199,
    interviewCoins: 300,
  },
};

export const createOrder = async (req, res) => {
  try {
    const { planId } = req.body
    const userId = req.headers["x-user-id"]
    const plan = PLANS[planId]

    if (!plan) {
      return res.status(400).json({
        success: false,
        message: "Invalid plan",
      });
    }

    const order = await razorpay.orders.create({
      amount: plan.amount * 100,
      currency: "INR",
      receipt: `receipt_${Date.now()}`,
    })

    await Billing.create({
      userId,
      amount: plan.amount,
      interviewCoins: plan.interviewCoins,
      razorpayOrderId: order.id,
      status: "created",
    })

    return res.status(201).json({
      success: true,
      keyId: process.env.RAZORPAY_KEY_ID,
      order,
    })

  } catch (error) {
    console.log(error)
    return res.status(500).json({
      success: false,
      message: "Failed to create order",
    });
  }
}

export const verifyPayment = async (req, res) => {
  try {

    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
    } = req.body

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({
        success: false,
        message: "Missing Razorpay payment details",
      });
    }

    const payment = await Billing.findOne({
      razorpayOrderId: razorpay_order_id
    })
    if (!payment) {
      return res.status(404).json({
        success: false,
        message: "Payment not found",
      });
    }

    const genSign = crypto.createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`).digest("hex")

    if (genSign !== razorpay_signature) {
      payment.status = "failed";
      await payment.save()
      return res.status(400).json({
        success: false,
        message: "Payment verification failed",
      });
    }

    const updatedPayment = await Billing.findOneAndUpdate(
      { razorpayOrderId: razorpay_order_id, status: { $ne: "paid" } },
      {
        status: "paid",
        razorpayPaymentId: razorpay_payment_id,
        razorpaySignature: razorpay_signature,
        coinsCredited: true,
      },
      { new: true }
    );

    if (!updatedPayment) {
      return res.status(200).json({
        success: true,
        alreadyVerified: true,
        message: "Payment already verified",
      });
    }

    return res.status(200).json({
      success: true,
      alreadyVerified: false,
      interviewCoins: updatedPayment.interviewCoins,
      message: "Payment successful",
    });
  } catch (error) {

    console.log(error);

    if (req.body?.razorpay_order_id) {
      await Billing.findOneAndUpdate(
        {
          razorpayOrderId: req.body.razorpay_order_id,
        },
        {
          status: "failed",
        }
      );
    }

    return res.status(500).json({
      success: false,
      message: "Payment verification failed",
    });

  }
}

export const handleWebhook = async (req, res) => {
  try {
    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
    if (!webhookSecret) {
      return res.status(500).json({
        success: false,
        message: "Webhook secret is not configured",
      });
    }

    const signature = req.headers["x-razorpay-signature"];
    if (!signature || !req.rawBody) {
      return res.status(400).json({
        success: false,
        message: "Missing webhook signature",
      });
    }

    const expectedSignature = crypto
      .createHmac("sha256", webhookSecret)
      .update(req.rawBody)
      .digest("hex");

    const sigBuf = Buffer.from(signature, "utf8");
    const expBuf = Buffer.from(expectedSignature, "utf8");
    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
      return res.status(400).json({
        success: false,
        message: "Invalid webhook signature",
      });
    }

    const event = req.body?.event;
    const paymentEntity = req.body?.payload?.payment?.entity;
    const orderId = paymentEntity?.order_id;

    if (!orderId) {
      return res.status(200).json({ success: true, ignored: true });
    }

    const payment = await Billing.findOne({ razorpayOrderId: orderId });
    if (!payment) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    if (event === "payment.captured") {
      if (payment.status === "paid") {
        return res.status(200).json({
          success: true,
          duplicate: true,
          message: "Payment already processed",
        });
      }
      payment.status = "paid";
      payment.razorpayPaymentId = paymentEntity.id;
      payment.coinsCredited = true;
      await payment.save();
      return res.status(200).json({ success: true, message: "Payment captured" });
    }

    if (event === "payment.failed") {
      if (payment.status !== "paid") {
        payment.status = "failed";
        payment.razorpayPaymentId = paymentEntity.id;
        await payment.save();
      }
      return res.status(200).json({ success: true, message: "Payment failure recorded" });
    }

    return res.status(200).json({ success: true, ignored: true });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      success: false,
      message: "Webhook processing failed",
    });
  }
};
