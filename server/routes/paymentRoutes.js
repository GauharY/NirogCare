import express from "express";
import { createOrder, verifyPayment, createLabOrder, verifyLabPayment } from "../controllers/payment.controller.js";
import { protect } from "../middlewares/auth.middleware.js";

const router = express.Router();

router.post("/create-order", protect, createOrder);
router.post("/verify-payment", protect, verifyPayment);
router.post("/lab/create-order", protect, createLabOrder);
router.post("/lab/verify-payment", protect, verifyLabPayment);

export default router;
