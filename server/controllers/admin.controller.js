import User from '../models/User.js';
import { Hospital } from '../models/Hospital.js';
import { Patient } from '../models/Patient.js';
import { Doctor } from '../models/Doctor.js';
import bcrypt from 'bcryptjs';

// GET /api/admin/stats
// Returns aggregate counts for quick admin overview.

export const getAdminStats = async (req, res) => {
  try {
    const [users, hospitals, patients] = await Promise.all([
      User.countDocuments(),
      Hospital.countDocuments(),
      Patient.countDocuments(),
    ]);

    return res.json({
      users,
      hospitals,
      patients,
      message: 'Admin stats fetched',
    });
  } catch (err) {
    console.error('Admin stats error', err);
    return res.status(500).json({ message: 'Failed to fetch admin stats' });
  }
};

// GET /api/admin/users/:id
export const getUserById = async (req, res) => {
  try {
    const { id } = req.params;
    const user = await User.findById(id).select('-password').lean();
    if (!user) return res.status(404).json({ message: 'User not found' });
    return res.json({ user });
  } catch (err) {
    console.error('getUserById error', err);
    return res.status(500).json({ message: 'Failed to fetch user' });
  }
};


// DELETE /api/admin/users/:id
export const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;
    const user = await User.findByIdAndDelete(id).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found' });
    return res.json({ message: 'User deleted', user });
  } catch (err) {
    console.error('deleteUser error', err);
    return res.status(500).json({ message: 'Failed to delete user' });
  }
};

// GET /api/admin/hospitals
export const getAllHospitals = async (req, res) => {
  try {
    const hospitals = await Hospital.find().populate({ path: 'userId', select: 'name email' }).lean();
    return res.json({ total: hospitals.length, hospitals });
  } catch (err) {
    console.error('getAllHospitals error', err);
    return res.status(500).json({ message: 'Failed to fetch hospitals' });
  }
};

// POST /api/admin/hospitals
// body: { userId, name, phone, address, licenseNumber, longitude, latitude }
export const createHospitalForUser = async (req, res) => {
  try {
    const { userId, name, email, password, phone, address, licenseNumber, longitude, latitude } = req.body;
    if (!name || !phone || !address || !licenseNumber || longitude == null || latitude == null) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    let hospitalUserId = userId;
    if (!hospitalUserId) {
      if (!email || !password || password.length < 6) {
        return res.status(400).json({ message: 'Hospital email and password of at least 6 characters are required' });
      }
      const normalizedEmail = email.trim().toLowerCase();
      const existingUser = await User.findOne({ email: normalizedEmail });
      if (existingUser) return res.status(409).json({ message: 'A user with this email already exists' });

      const hospitalUser = await User.create({
        name,
        email: normalizedEmail,
        phone,
        password: await bcrypt.hash(password, 10),
        role: 'hospitalAdmin',
      });
      hospitalUserId = hospitalUser._id;
    }

    const existing = await Hospital.findOne({ userId: hospitalUserId });
    if (existing) return res.status(400).json({ message: 'Hospital already exists for this user' });

    const hospital = new Hospital({
      userId: hospitalUserId,
      name,
      phone,
      address,
      licenseNumber,
      location: { type: 'Point', coordinates: [parseFloat(longitude), parseFloat(latitude)] },
    });

    await hospital.save();
    return res.status(201).json({ message: 'Hospital created', hospital });
  } catch (err) {
    console.error('createHospitalForUser error', err);
    return res.status(500).json({ message: 'Failed to create hospital' });
  }
};

// DELETE /api/admin/hospitals/:id
export const deleteHospital = async (req, res) => {
  try {
    const { id } = req.params;
    const hospital = await Hospital.findByIdAndDelete(id);
    if (!hospital) return res.status(404).json({ message: 'Hospital not found' });
    return res.json({ message: 'Hospital deleted', hospital });
  } catch (err) {
    console.error('deleteHospital error', err);
    return res.status(500).json({ message: 'Failed to delete hospital' });
  }
};

// GET /api/admin/doctors
export const getAllDoctors = async (req, res) => {
  try {
    const doctors = await Doctor.find()
      .populate('userId', 'name email phone')
      .populate('hospitalId', 'name')
      .sort({ createdAt: -1 })
      .lean();
    return res.json({ total: doctors.length, doctors });
  } catch (err) {
    console.error('getAllDoctors error', err);
    return res.status(500).json({ message: 'Failed to fetch doctors' });
  }
};

// PATCH /api/admin/doctors/:id/verify
export const verifyDoctor = async (req, res) => {
  try {
    const doctor = await Doctor.findByIdAndUpdate(
      req.params.id,
      { isVerified: Boolean(req.body.isVerified) },
      { new: true, runValidators: true },
    ).populate('userId', 'name email phone').populate('hospitalId', 'name');

    if (!doctor) return res.status(404).json({ message: 'Doctor not found' });
    return res.json({ message: 'Doctor verification updated', doctor });
  } catch (err) {
    console.error('verifyDoctor error', err);
    return res.status(500).json({ message: 'Failed to update doctor verification' });
  }
};

// DELETE /api/admin/doctors/:id
export const deleteDoctor = async (req, res) => {
  try {
    const doctor = await Doctor.findByIdAndDelete(req.params.id);
    if (!doctor) return res.status(404).json({ message: 'Doctor not found' });
    return res.json({ message: 'Doctor deleted', doctor });
  } catch (err) {
    console.error('deleteDoctor error', err);
    return res.status(500).json({ message: 'Failed to delete doctor' });
  }
};
