import Razorpay from "razorpay";
import { Doctor } from "../models/Doctor.js"; 
import { Patient } from "../models/Patient.js";
import crypto from "crypto"
import { Appointment } from "../models/Appointment.js";
import { Lab } from "../models/Lab.js";
import { LabAppointment } from "../models/LabAppointment.js";


export const createOrder = async (req, res) => {
  try {
    const { doctorId } = req.body; 

    if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
      console.error("Razorpay credentials are not configured");
      return res.status(503).json({ success: false, message: "Payment service is not configured" });
    }

    const doctor = await Doctor.findById(doctorId);
    if (!doctor) {
      return res.status(404).json({ success: false, message: "Doctor not found" });
    }

    const amount = doctor.consultationFee; 

    if (!Number.isFinite(Number(amount)) || Number(amount) <= 0) {
      return res.status(400).json({ success: false, message: "Doctor consultation fee is invalid" });
    }

    const razorpay = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET,
    });
    
    const options = {
      amount: amount * 100, 
      currency: "INR",
      receipt: `receipt_${Date.now()}`,
    };

    const order = await razorpay.orders.create(options);
 

    if (!order) {
      return res.status(400).json({ success: false, message: "Order not created" });
    }

    res.status(201).json({
      success: true,
      message: "Order created successfully",
      order,
    });
  } catch (error) {
    console.error("❌ Error in Razorpay order creation:", error);
    res.status(500).json({ success: false, error: error.message });
  }
};



export const verifyPayment = async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, appointmentData } = req.body;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature || !appointmentData) {
      return res.status(400).json({ success: false, message: "Incomplete payment verification data" });
    }
    
    // Verify payment signature
    const body = razorpay_order_id + "|" + razorpay_payment_id;
    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(body.toString())
      .digest("hex");



    if (expectedSignature !== razorpay_signature) {
      console.error("❌ Signature mismatch");
      return res.status(400).json({ success: false, message: "Payment verification failed" });
    }

  

    let patient = await Patient.findOne({ userId: req.user.id });

    // Older accounts may have a User record but no Patient profile yet.
    if (!patient) {
      const gender = String(appointmentData.gender || "").toLowerCase();
      if (!["male", "female", "other"].includes(gender)) {
        return res.status(400).json({ success: false, message: "Please select a valid gender before booking" });
      }

      patient = await Patient.create({
        userId: req.user.id,
        gender,
      });
    }

    const finalAppointmentData = {
      ...appointmentData,
      patientId: patient._id,
      bookedBy: req.user.id,
      razorpayOrderId: razorpay_order_id,
      razorpayPaymentId: razorpay_payment_id,
      paymentStatus: "paid",
      status: "booked",
    };

   

    // Create appointment
    const appointment = await Appointment.create(finalAppointmentData);
    

    res.status(200).json({
      success: true,
      message: "Payment verified & appointment confirmed ✅",
      appointment,
    });

  } catch (error) {
    console.error("❌ Error in payment verification:", error);
    res.status(500).json({ 
      success: false, 
      error: error.message,
      details: error.stack 
    });
  }
};

export const createLabOrder = async (req, res) => {
  try {
    const { labId } = req.body;
    if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
      return res.status(503).json({ success: false, message: "Payment service is not configured" });
    }

    const lab = await Lab.findById(labId);
    if (!lab) return res.status(404).json({ success: false, message: "Lab not found" });

    const amount = Number(process.env.LAB_TEST_FEE || 500);
    if (!Number.isFinite(amount) || amount <= 0) {
      return res.status(400).json({ success: false, message: "Lab test fee is invalid" });
    }

    const razorpay = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET,
    });
    const order = await razorpay.orders.create({
      amount: amount * 100,
      currency: "INR",
      receipt: `lab_receipt_${Date.now()}`,
    });

    return res.status(201).json({ success: true, order });
  } catch (error) {
    console.error("Error creating lab payment order:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const verifyLabPayment = async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, appointmentData } = req.body;
    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature || !appointmentData) {
      return res.status(400).json({ success: false, message: "Incomplete lab payment verification data" });
    }

    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    if (expectedSignature !== razorpay_signature) {
      return res.status(400).json({ success: false, message: "Lab payment verification failed" });
    }

    const appointment = await LabAppointment.create({
      ...appointmentData,
      bookedBy: req.user.id,
      razorpayOrderId: razorpay_order_id,
      razorpayPaymentId: razorpay_payment_id,
      paymentStatus: "paid",
      status: "Confirmed",
    });

    return res.status(200).json({ success: true, message: "Lab payment verified and appointment booked", appointment });
  } catch (error) {
    console.error("Error verifying lab payment:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};