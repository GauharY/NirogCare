import { Hospital } from "../models/Hospital.js";
import { Assistant } from "../models/Assistant.js";
import { Doctor } from "../models/Doctor.js";
import { Appointment } from "../models/Appointment.js";

// Register a hospital
export const registerHospital = async (req, res) => {
  try {
    const userId = req.user.id;
    const { name, phone, address, licenseNumber, longitude , latitude } = req.body;

    if (!name || !phone || !address || !licenseNumber || !longitude || !latitude) {
      return res.status(400).json({ error: "All required fields must be provided." });
    }

    const existingHospital = await Hospital.findOne({ userId });
    if (existingHospital) {
      return res.status(400).json({ error: "Hospital already registered." });
    }

    // Create a new Hospital document/instance with the given details
const hospital = new Hospital({
      userId,        // Reference to the user who is adding/registering the hospital
      name,          // Hospital's name
      phone,         // Contact number of the hospital
      address,       // Physical address of the hospital
      licenseNumber, // Official license/registration number of the hospital
      
      // GeoJSON location object to store hospital's coordinates
      location: {
        type: "Point", // GeoJSON type (Point = single coordinate pair)
        coordinates: [
          parseFloat(longitude), // Longitude converted to float
          parseFloat(latitude),  // Latitude converted to float
        ],
      },
});

    await hospital.save();

    res.status(201).json({ message: "Hospital registered successfully.", hospital, success: true });
  } catch (error) {
    console.error("Error registering hospital:", error);
    res.status(500).json({ error: "Failed to register hospital." });
  }
};

// Get hospital profile for logged-in admin
// Get hospital profile for logged-in admin
export const getMyHospitalProfile = async (req, res) => {
  try {
    const userId = req.user.id;

    const hospital = await Hospital.findOne({ userId }).populate({
      path: "userId",
      select: "name email" 
    });

    if (!hospital) {
      return res.status(404).json({ error: "Hospital not found." });
    }

    res.status(200).json({ hospital });
  } catch (error) {
    console.error("Error fetching hospital profile:", error);
    res.status(500).json({ error: "Failed to fetch hospital profile." });
  }
};

export const updateMyHospitalProfile = async (req, res) => {
  try {
    const { name, phone, address, licenseNumber, longitude, latitude } = req.body;
    if (!name || !phone || !address || !licenseNumber || longitude == null || latitude == null) {
      return res.status(400).json({ message: "All hospital profile fields are required" });
    }

    const hospital = await Hospital.findOneAndUpdate(
      { userId: req.user.id },
      {
        name,
        phone,
        address,
        licenseNumber,
        location: { type: "Point", coordinates: [Number(longitude), Number(latitude)] },
      },
      { new: true, runValidators: true },
    ).populate({ path: "userId", select: "name email" });

    if (!hospital) return res.status(404).json({ message: "Hospital not found" });
    return res.status(200).json({ hospital, message: "Hospital profile updated" });
  } catch (error) {
    console.error("Error updating hospital profile:", error);
    return res.status(500).json({ message: "Failed to update hospital profile" });
  }
};


// Get total patients and patient counts by doctor department
export const getPatientStats = async (req, res) => {
  try {
    const userId = req.user.id;

    // Find hospital by logged-in user ID
    const hospital = await Hospital.findOne({ userId });
    if (!hospital) {
      return res.status(404).json({ error: "Hospital not found." });
    }

    // Get all doctors under this hospital, and populate their user name
    const doctors = await Doctor.find({ hospitalId: hospital._id }).populate({
      path: "userId",
      select: "name", // get doctor name from User model
    });

    const doctorIds = doctors.map((doc) => doc._id);

    // Get appointments linked to these doctors
    const appointments = await Appointment.find({ doctorId: { $in: doctorIds } }).populate({
      path: "patientId",
      populate: {
        path: "userId",
        select: "name phone", // get patient name & phone from User model
      },
    });

    // Initialize mapping of doctors to their patients
    const doctorPatientsMap = {};

    for (const doctor of doctors) {
      doctorPatientsMap[doctor._id.toString()] = {
        doctorId: doctor._id,
        doctorName: doctor.userId?.name || "Unknown Doctor",
        specialization: doctor.specialization,
        patients: [],
      };
    }

    // Group patients under each doctor (avoiding duplicates)
    for (const appointment of appointments) {
      const doctorId = appointment.doctorId.toString();
      const patient = appointment.patientId;

      if (patient && patient.userId && doctorPatientsMap[doctorId]) {
        const patientUser = patient.userId;

        // Avoid duplicate patients for same doctor
        const alreadyAdded = doctorPatientsMap[doctorId].patients.some(
          (p) => p._id.toString() === patient._id.toString()
        );

        if (!alreadyAdded) {
          doctorPatientsMap[doctorId].patients.push({
            _id: patient._id,            // patient schema ID
            userId: patientUser._id,     // user ID from User model
            name: patientUser.name,
            phone: patientUser.phone,
            age: patient.age,
            gender: patient.gender,
            address: patient.address,
          });
        }
      }
    }

    // Final list of doctors with their patients
    const doctorsWithPatients = Object.values(doctorPatientsMap);

    res.status(200).json({
      totalDoctors: doctorsWithPatients.length,
      doctors: doctorsWithPatients,
    });
  } catch (error) {
    console.error("Error fetching doctor-patient data:", error);
    res.status(500).json({ error: "Failed to fetch doctor-wise patient stats." });
  }
};


export const getAllHospitalPatients = async (req, res) => {
  try {
    const userId = req.user.id;

    // Find the hospital linked to this user
    const hospital = await Hospital.findOne({ userId });
    if (!hospital) {
      return res.status(404).json({ error: "Hospital not found." });
    }

    // Fetch all appointments for this hospital
    const appointments = await Appointment.find({ hospitalId: hospital._id })
      .populate({
        path: "patientId",
        populate: {
          path: "userId",
          select: "name phone", // Only fetch name & phone from user
        },
      })
      .populate({
        path: "doctorId",
        select: "name specialization", // Optional: Doctor info
      });

    // Format appointment list
    const patientAppointments = appointments.map((appointment) => {
      const patient = appointment.patientId;
      const user = patient?.userId;

      return {
        appointmentId: appointment._id,
        patientId: patient?._id,
        userId: user?._id,
        name: user?.name,
        phone: user?.phone,
        age: patient?.age,
        gender: patient?.gender,
        address: patient?.address,
        doctorName: appointment.doctorId?.name,
        specialization: appointment.doctorId?.specialization,
        appointmentDate: appointment.date,
        status: appointment.status,
      };
    });

    res.status(200).json({
      totalAppointments: patientAppointments.length,
      appointments: patientAppointments,
    });
  } catch (error) {
    console.error("Error fetching hospital patients:", error);
    res.status(500).json({ error: "Failed to fetch appointment details." });
  }
};



export const getAllAssistantsForHospital = async (req, res) => {
  const userId = req.user?.id;

  if (!userId) {
    return res.status(401).json({
      success: false,
      message: "Unauthorized: user ID not found",
    });
  }

  try {
    // Find hospital from logged-in user
    const hospital = await Hospital.findOne({ userId });

    if (!hospital) {
      return res.status(404).json({
        success: false,
        message: "Hospital not found",
      });
    }

    // Fetch all assistants for that hospital
    const assistants = await Assistant.find({ hospitalId: hospital._id })
      .populate({
        path: "doctorId",
        populate: {
          path: "userId",
          model: "User",
          select: "name email",
        },
        select: "specialization gender userId",
      })
      .populate({
        path: "userId",
        model: "User",
        select: "name email phone",
      });

    res.status(200).json({
      success: true,
      total: assistants.length,
      assistants,
    });
  } catch (error) {
    console.error("Error fetching assistants:", error);
    res.status(500).json({
      success: false,
      message: "Server error while fetching assistants",
      error: error.message,
    });
  }
};

export const getNearbyHospitals = async (req, res) => {
  try {

    const { longitude, latitude } = req.query;

    // Validation
    if (!longitude || !latitude) {
      return res.status(400).json({
        success: false,
        message: "Longitude and latitude are required"
      });
    }

    // Find nearby hospitals
    const hospitals = await Hospital.find({
      location: {
        $near: {
          $geometry: {
            type: "Point",
            coordinates: [
              parseFloat(longitude),
              parseFloat(latitude)
            ]
          },

          // Distance in meters
          $maxDistance: 10000
        }
      }
    });

    return res.status(200).json({
      success: true,
      count: hospitals.length,
      hospitals
    });

  } catch (error) {

    console.log("Nearby hospital error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch nearby hospitals"
    });
  }
};







