import axios from "axios";

const baseUrl = import.meta.env.VITE_API_URL;

export const sendOtpToUser = async (email) => {
	const response = await axios.post(`${baseUrl}/api/auth/send-otp`, { email });
	return response.data;
};

export const verifyOtpToUser = async (email, otp) => {
	const response = await axios.post(`${baseUrl}/api/auth/verify-otp`, { email, otp });
	return response.data;
};

export const resetPassword = async (resetToken, newPassword) => {
	const response = await axios.post(`${baseUrl}/api/auth/reset-password`, { resetToken, newPassword });
	return response.data;
};
