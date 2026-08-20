export const staticHospitals = [
  {
    _id: "68a000000000000000000001",
    name: "Jeevan Raksha Hospital",
    address: "Main Road, Sadar Bazar, Mathura, Uttar Pradesh - 281001",
    phone: "+91 98765 43210",
    distance: 1200,
    specialties: ["Cardiology", "General Medicine", "Pediatrics"],
  },
  {
    _id: "68a000000000000000000002",
    name: "Nirog Care Multispeciality",
    address: "Civil Lines, Agra, Uttar Pradesh - 282002",
    phone: "+91 98765 43211",
    distance: 4800,
    specialties: ["Orthopedics", "Neurology", "Dermatology"],
  },
];

export const staticDoctors = [
  {
    doctorId: "68a000000000000000000101",
    name: "Dr. Ananya Sharma",
    specialization: "General Physician",
    consultationFee: 500,
  },
  {
    doctorId: "68a000000000000000000102",
    name: "Dr. Rohan Verma",
    specialization: "Cardiologist",
    consultationFee: 800,
  },
  {
    doctorId: "68a000000000000000000103",
    name: "Dr. Meera Kapoor",
    specialization: "Pediatrician",
    consultationFee: 600,
  },
];

export const staticHospitalDoctors = [
  {
    doctorId: staticDoctors[0].doctorId,
    doctorName: staticDoctors[0].name,
    specialization: staticDoctors[0].specialization,
    patients: [{ _id: "PAT-1001", name: "Aarav Singh", phone: "9876543210", userId: "USR-1001" }],
  },
  {
    doctorId: staticDoctors[1].doctorId,
    doctorName: staticDoctors[1].name,
    specialization: staticDoctors[1].specialization,
    patients: [{ _id: "PAT-1002", name: "Priya Gupta", phone: "9876543211", userId: "USR-1002" }],
  },
];

export const staticLabs = [
  {
    _id: "68a000000000000000000201",
    name: "HealthFirst Diagnostics",
    address: "Station Road, Mathura, Uttar Pradesh - 281001",
    phone: "+91 98765 43212",
    distance: 1800,
    testTypes: ["Complete Blood Count", "Lipid Profile", "Thyroid Profile"],
  },
  {
    _id: "68a000000000000000000202",
    name: "CarePoint Pathology Lab",
    address: "MG Road, Agra, Uttar Pradesh - 282001",
    phone: "+91 98765 43213",
    distance: 5200,
    testTypes: ["Blood Sugar", "Urine Test", "Liver Function Test"],
  },
];

export const staticHospitalPatients = [
  { name: "Aarav Singh", condition: "Routine consultation", time: "09:30 AM", status: "Completed" },
  { name: "Priya Gupta", condition: "Follow-up visit", time: "11:00 AM", status: "In Progress" },
  { name: "Kabir Khan", condition: "General checkup", time: "02:00 PM", status: "Waiting" },
];

export const staticDoctorPatients = [
  { _id: "APT-1001", bookedBy: { name: "Aarav Singh" }, contact: "9876543210", timeSlot: "10:00 AM - 10:30 AM", status: "Waiting" },
  { _id: "APT-1002", bookedBy: { name: "Priya Gupta" }, contact: "9876543211", timeSlot: "11:00 AM - 11:30 AM", status: "In Progress" },
  { _id: "APT-1003", bookedBy: { name: "Kabir Khan" }, contact: "9876543212", timeSlot: "02:00 PM - 02:30 PM", status: "Completed" },
];

export const staticLabAppointments = [
  { _id: "LAB-1001", bookedBy: { name: "Aarav Singh" }, testDetails: { testName: "Complete Blood Count", testType: "Blood Test" }, scheduledDate: "2026-08-20T09:00:00", timeSlot: "09:00 AM - 09:30 AM", status: "Pending" },
  { _id: "LAB-1002", bookedBy: { name: "Priya Gupta" }, testDetails: { testName: "Thyroid Profile", testType: "Pathology" }, scheduledDate: "2026-08-20T11:30:00", timeSlot: "11:30 AM - 12:00 PM", status: "Completed" },
];

export const staticAdminStats = {
  users: 128,
  hospitals: staticHospitals.length,
  patients: 96,
};