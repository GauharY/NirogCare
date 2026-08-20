import User from "../models/User.js";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { isConnected } from "../database/db.js";


const generateToken = (user) => {
  return jwt.sign(
    { id: user._id, role: user.role },
    process.env.JWT_SECRET_KEY,
    { expiresIn: "3d" }
  );
};


export const registerUser = async (req, res) => {
  try {
    // Check database connection first
    if (!isConnected()) {
      console.error("Register Error: Database not connected");
      return res.status(503).json({ 
        message: "Database service unavailable. Please try again later.",
        error: "Database connection failed"
      });
    }

    const { name, phone, password } = req.body;
    const email = req.body.email?.trim().toLowerCase();

    if (!name || !email || !phone || !password) {
      return res.status(400).json({ message: "Name, email, phone, and password are required" });
    }

    if (!/^[6-9]\d{9}$/.test(String(phone).trim())) {
      return res.status(400).json({ message: "Please enter a valid 10-digit Indian mobile number starting with 6, 7, 8, or 9" });
    }

    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(409).json({ message: "An account with this email already exists. Please sign in." });
    }

    const hashedPassword = await bcrypt.hash(password, 10);


    const newUser = new User({
      name,
      email,
      phone,
      password: hashedPassword,
      role: req.body.role || 'patient',
    });

    await newUser.save();


    const token = generateToken(newUser);
    res.cookie("token", token, {
      httpOnly: true,
      maxAge: 3 * 24 * 60 * 60 * 1000,
      sameSite: process.env.NODE_ENV === "production" ? "None" : "Lax",
      secure: process.env.NODE_ENV === "production",
    });

    res.status(201).json({
      message: "User registered successfully",
      user: {
        id: newUser._id,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role,
        token,
      },
    });
  } catch (err) {
    console.error("Register Error:", {
      message: err.message,
      stack: err.stack,
      timestamp: new Date().toISOString()
    });
    
    if (err.name === 'ValidationError') {
      const validationMessage = Object.values(err.errors)
        .map((validationError) => validationError.message)
        .join(', ');
      return res.status(400).json({ message: validationMessage || "Invalid registration details" });
    }

    if (err.name === 'MongooseError' || err.message.includes('connect')) {
      return res.status(503).json({ 
        message: "Database service unavailable",
        error: "Database connection error"
      });
    }
    
    res.status(500).json({ 
      message: "Internal server error",
      error: process.env.NODE_ENV === "development" ? err.message : "Please try again later"
    });
  }
};


export const loginUser = async (req, res) => {
  try {
    // Check database connection first
    if (!isConnected()) {
      console.error("Login Error: Database not connected");
      return res.status(503).json({ 
        message: "Database service unavailable. Please try again later.",
        error: "Database connection failed"
      });
    }

    const email = req.body.email?.trim().toLowerCase();
    const { password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // Check if user has a password (in case of incomplete registration)
    if (!user.password) {
      console.error("User password not set for:", email);
      return res.status(400).json({ message: "Account not properly configured. Please contact support." });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const token = generateToken(user);
    res.cookie("token", token, {
      httpOnly: true,
      maxAge: 3 * 24 * 60 * 60 * 1000,
      sameSite: process.env.NODE_ENV === "production" ? "None" : "Lax",
      secure: process.env.NODE_ENV === "production",
    });

    res.json({
      message: "Login successful",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        token,
      },
    });
  } catch (err) {
    console.error("Login Error:", {
      message: err.message,
      stack: err.stack,
      timestamp: new Date().toISOString()
    });
    
    // Distinguish between different error types
    if (err.name === 'MongooseError' || err.message.includes('connect')) {
      return res.status(503).json({ 
        message: "Database service unavailable",
        error: "Database connection error"
      });
    }
    
    res.status(500).json({ 
      message: "Internal server error",
      error: process.env.NODE_ENV === "development" ? err.message : "Please try again later"
    });
  }
};



export const selectRole = async (req, res) => {
  try {
    const userId = req.user.id;
    const { role, fcmToken } = req.body;

    if (!role) {
      return res.status(400).json({ message: "Role is required" });
    }

    const updateData = { role };

    if (role === "patient" && fcmToken) {
      updateData.fcmToken = fcmToken;
    }

    const updatedUser = await User.findByIdAndUpdate(userId, updateData, {
      new: true,
    });

    if (!updatedUser) {
      return res.status(404).json({ message: "User not found" });
    }

    const token = generateToken(updatedUser);
    res.cookie("token", token, {
      httpOnly: true,
      maxAge: 3 * 24 * 60 * 60 * 1000,
      sameSite: process.env.NODE_ENV === "production" ? "None" : "Lax",
      secure: process.env.NODE_ENV === "production",
    });

    res.status(200).json({
      message: "Role selected successfully",
      user: {
        id: updatedUser._id,
        name: updatedUser.name,
        email: updatedUser.email,
        role: updatedUser.role,
        token,
      },
    });
  } catch (err) {
    console.error("Select Role Error:", err);
    res.status(500).json({ message: "Internal server error" });
  }
};



export const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password");
    if (!user) return res.status(404).json({ message: "User not found" });

    res.status(200).json({ user });
  } catch (err) {
    console.error("GetMe Error:", err);
    res.status(500).json({ message: "Internal server error" });
  }
};


export const logoutUser = async (req, res) => {
  try {
  
    res.clearCookie("token", {
      httpOnly: true,
      sameSite: process.env.NODE_ENV === "production" ? "None" : "Lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
    });

    return res.status(200).json({ message: "Logged out successfully" });
  } catch (error) {
    console.error("Logout Error:", error);
    return res.status(500).json({ error: "Logout failed" });
  }
};


