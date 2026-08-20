import crypto from "crypto";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";

const normalizeEmail = (email) => email?.trim().toLowerCase();

const sendResetEmail = async (email, otp) => {
	if (!process.env.RESEND_API_KEY) {
		throw new Error("RESEND_API_KEY is not configured");
	}

	const response = await fetch("https://api.resend.com/emails", {
		method: "POST",
		headers: {
			Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
			"Content-Type": "application/json",
		},
		body: JSON.stringify({
			from: "NirogCare Support <support@nirogcare.in>",
			to: [email],
			subject: "Your NirogCare password reset code",
			html: `<p>Your password reset OTP is <strong>${otp}</strong>.</p><p>This code expires in 5 minutes.</p>`,
		}),
	});

	if (!response.ok) {
		const details = await response.text();
		throw new Error(`Reset email failed: ${details}`);
	}
};

export const sendOtp = async (req, res) => {
	try {
		const email = normalizeEmail(req.body.email);
		if (!email) return res.status(400).json({ message: "Email is required" });

		const user = await User.findOne({ email });
		if (!user) return res.status(404).json({ message: "User not found" });

		const otp = crypto.randomInt(100000, 1000000).toString();
		user.otp = await bcrypt.hash(otp, 10);
		user.otpExpiry = new Date(Date.now() + 5 * 60 * 1000);
		await user.save();
		await sendResetEmail(email, otp);

		return res.status(200).json({ message: "OTP sent successfully", status: true });
	} catch (error) {
		console.error("Send reset OTP error:", error);
		return res.status(500).json({ message: "Unable to send reset code" });
	}
};

export const verifyOtp = async (req, res) => {
	try {
		const email = normalizeEmail(req.body.email);
		const { otp } = req.body;
		if (!email || !otp) return res.status(400).json({ message: "Email and OTP are required" });

		const user = await User.findOne({ email });
		if (!user || !user.otp || !user.otpExpiry || user.otpExpiry < new Date()) {
			return res.status(400).json({ message: "OTP is invalid or expired" });
		}

		if (!(await bcrypt.compare(otp, user.otp))) {
			return res.status(400).json({ message: "OTP is invalid or expired" });
		}

		user.otp = undefined;
		user.otpExpiry = undefined;
		await user.save();
		const resetToken = jwt.sign(
			{ id: user._id.toString(), email, type: "password-reset" },
			process.env.JWT_SECRET_KEY,
			{ expiresIn: "10m" },
		);
		return res.status(200).json({ message: "OTP verified successfully", status: true, resetToken });
	} catch (error) {
		console.error("Verify reset OTP error:", error);
		return res.status(500).json({ message: "Unable to verify reset code" });
	}
};

export const resetPassword = async (req, res) => {
	try {
		const { resetToken } = req.body;
		const { newPassword } = req.body;
		if (!resetToken || !newPassword || newPassword.length < 6) {
			return res.status(400).json({ message: "A reset token and password of at least 6 characters are required" });
		}

		let resetClaims;
		try {
			resetClaims = jwt.verify(resetToken, process.env.JWT_SECRET_KEY);
		} catch {
			return res.status(401).json({ message: "Reset session expired. Please request a new OTP." });
		}

		if (resetClaims.type !== "password-reset") {
			return res.status(401).json({ message: "Invalid reset session" });
		}

		const user = await User.findById(resetClaims.id);
		if (!user) return res.status(404).json({ message: "User not found" });

		user.password = await bcrypt.hash(newPassword, 10);
		await user.save();
		return res.status(200).json({ message: "Password reset successfully", status: true });
	} catch (error) {
		console.error("Reset password error:", error);
		return res.status(500).json({ message: "Unable to reset password" });
	}
};
