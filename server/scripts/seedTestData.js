import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { fileURLToPath } from "url";
import { connectDB, isConnected } from "../database/db.js";
import User from "../models/User.js";
import { Hospital } from "../models/Hospital.js";
import { Doctor } from "../models/Doctor.js";
import { Lab } from "../models/Lab.js";
import { Patient } from "../models/Patient.js";
import { Appointment } from "../models/Appointment.js";
import { LabAppointment } from "../models/LabAppointment.js";

const ids = {
  hospitalOne: "68a000000000000000000001",
  hospitalTwo: "68a000000000000000000002",
  doctorOne: "68a000000000000000000101",
  doctorTwo: "68a000000000000000000102",
  doctorThree: "68a000000000000000000103",
  labOne: "68a000000000000000000201",
  labTwo: "68a000000000000000000202",
  hospitalUserOne: "68a000000000000000000301",
  hospitalUserTwo: "68a000000000000000000302",
  doctorUserOne: "68a000000000000000000311",
  doctorUserTwo: "68a000000000000000000312",
  doctorUserThree: "68a000000000000000000313",
  labUserOne: "68a000000000000000000321",
  labUserTwo: "68a000000000000000000322",
  patientUser: "68a000000000000000000331",
  patient: "68a000000000000000000341",
};

const testPassword = await bcrypt.hash("Test@12345", 10);

const userData = [
  { _id: ids.hospitalUserOne, name: "Jeevan Raksha Hospital", email: "test.hospital1@nirogcare.test", phone: "9876543201", role: "hospitalAdmin" },
  { _id: ids.hospitalUserTwo, name: "Nirog Care Multispeciality", email: "test.hospital2@nirogcare.test", phone: "9876543202", role: "hospitalAdmin" },
  { _id: ids.doctorUserOne, name: "Dr. Ananya Sharma", email: "doctor.ananya@nirogcare.test", phone: "9876543210", role: "doctor" },
  { _id: ids.doctorUserTwo, name: "Dr. Rohan Verma", email: "doctor.rohan@nirogcare.test", phone: "9876543211", role: "doctor" },
  { _id: ids.doctorUserThree, name: "Dr. Meera Kapoor", email: "doctor.meera@nirogcare.test", phone: "9876543212", role: "doctor" },
  { _id: ids.labUserOne, name: "HealthFirst Diagnostics", email: "test.lab1@nirogcare.test", phone: "9876543213", role: "labAdmin" },
  { _id: ids.labUserTwo, name: "CarePoint Pathology Lab", email: "test.lab2@nirogcare.test", phone: "9876543214", role: "labAdmin" },
  { _id: ids.patientUser, name: "Aarav Singh", email: "test.patient@nirogcare.test", phone: "9876543215", role: "patient" },
];

const hospitals = [
  {
    _id: ids.hospitalOne,
    userId: ids.hospitalUserOne,
    name: "Jeevan Raksha Hospital",
    phone: "9876543201",
    address: "Main Road, Sadar Bazar, Mathura, Uttar Pradesh - 281001",
    licenseNumber: "TEST-HOSPITAL-001",
    location: { type: "Point", coordinates: [77.6737, 27.4924] },
  },
  {
    _id: ids.hospitalTwo,
    userId: ids.hospitalUserTwo,
    name: "Nirog Care Multispeciality",
    phone: "9876543202",
    address: "Civil Lines, Agra, Uttar Pradesh - 282002",
    licenseNumber: "TEST-HOSPITAL-002",
    location: { type: "Point", coordinates: [78.0081, 27.1767] },
  },
];

const doctors = [
  { _id: ids.doctorOne, userId: ids.doctorUserOne, gender: "female", specialization: "General Physician", experience: 8, licenseNumber: "TEST-DOCTOR-001", hospitalId: ids.hospitalOne, education: "MBBS, MD", consultationFee: 500, isVerified: true },
  { _id: ids.doctorTwo, userId: ids.doctorUserTwo, gender: "male", specialization: "Cardiologist", experience: 12, licenseNumber: "TEST-DOCTOR-002", hospitalId: ids.hospitalOne, education: "MBBS, DM Cardiology", consultationFee: 800, isVerified: true },
  { _id: ids.doctorThree, userId: ids.doctorUserThree, gender: "female", specialization: "Pediatrician", experience: 7, licenseNumber: "TEST-DOCTOR-003", hospitalId: ids.hospitalTwo, education: "MBBS, DCH", consultationFee: 600, isVerified: true },
];

const labs = [
  { _id: ids.labOne, userId: ids.labUserOne, name: "HealthFirst Diagnostics", phone: "9876543213", address: "Station Road, Mathura, Uttar Pradesh - 281001", licenseNumber: "TEST-LAB-001", location: { type: "Point", coordinates: [77.675, 27.495] }, testTypes: ["Blood Test", "Cholesterol", "Diabetes"] },
  { _id: ids.labTwo, userId: ids.labUserTwo, name: "CarePoint Pathology Lab", phone: "9876543214", address: "MG Road, Agra, Uttar Pradesh - 282001", licenseNumber: "TEST-LAB-002", location: { type: "Point", coordinates: [78.01, 27.18] }, testTypes: ["Blood Test", "Urine Test", "X-Ray"] },
];

async function upsertById(Model, records) {
  for (const record of records) {
    await Model.findOneAndUpdate({ _id: record._id }, record, { upsert: true, new: true, setDefaultsOnInsert: true });
  }
}

export async function seedTestData() {
  if (!isConnected()) {
    await connectDB();
  }
  if (mongoose.connection.readyState !== 1) {
    throw new Error("MongoDB connection was not established.");
  }

  for (const user of userData) {
    await User.findOneAndUpdate(
      { email: user.email },
      { ...user, password: testPassword, isVerified: true },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
  }

  await upsertById(Hospital, hospitals);
  await upsertById(Doctor, doctors);
  await upsertById(Lab, labs);

  await Patient.findOneAndUpdate(
    { _id: ids.patient },
    { _id: ids.patient, userId: ids.patientUser, gender: "male" },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  await Appointment.findOneAndUpdate(
    { razorpayOrderId: "TEST-ORDER-001" },
    { bookedBy: ids.patientUser, forPatient: { type: "self" }, patientId: ids.patient, age: "32", gender: "male", doctorId: ids.doctorOne, hospitalId: ids.hospitalOne, date: new Date(), contact: "9876543215", timeSlot: "10:00 AM - 10:30 AM", mode: "offline", status: "booked", paymentStatus: "paid", razorpayOrderId: "TEST-ORDER-001" },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  await LabAppointment.findOneAndUpdate(
    { _id: "68a000000000000000000401" },
    { _id: "68a000000000000000000401", bookedBy: ids.patientUser, forPatientType: "self", labId: ids.labOne, testDetails: { testName: "Complete Blood Count", testType: "Blood" }, scheduledDate: new Date(), timeSlot: "09:00 AM - 09:30 AM", status: "Pending" },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  console.log("Test data seeded successfully.");
  console.log("Test login password: Test@12345");
  console.log("Doctor: doctor.ananya@nirogcare.test");
  console.log("Patient: test.patient@nirogcare.test");
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  seedTestData()
    .catch((error) => {
      console.error("Failed to seed test data:", error.message);
      process.exitCode = 1;
    })
    .finally(async () => {
      await mongoose.disconnect();
    });
}