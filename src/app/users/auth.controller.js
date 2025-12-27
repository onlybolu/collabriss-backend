import cloudinary from "../../config/cloudinary.js";
import { generateToken } from "../../lib/jwt.js";
import sendEmail  from "../../lib/sendEmail.js";
import { User } from "../../models/user.model.js";
import bcrypt from "bcryptjs";
import crypto from "crypto";

export const registerUser = async (req, res) => {
    const { name, email, password, username, file } = req.body;

    try {
        // input validation
        if (!name || !email || !password || !username) {
            return res.status(400).json({ message: "All fields are required." });
        }

        // email format validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            return res.status(400).json({ message: "Invalid email format." });
        }

        // password strength validation
        if (password.length < 6) {
            return res.status(400).json({ message: "Password must be at least 6 characters long." });
        }

        let profilePictureUrl = "";

        // Check if file is provided
        if (file) {
            const result = await cloudinary.uploader.upload(file, {
                folder: "my_uploads",
            });
            profilePictureUrl = result.secure_url;
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const emailVerificationToken = crypto.randomInt(100000, 999999).toString();

        await sendEmail({
            to: email,
            subject: "Welcome to Collabriss!",
            htmlContent: `<h1>Hello ${name},</h1>
            <p>Thank you for registering at Collabriss.</p>`
        });

        await sendEmail({
            to: email,
            subject: "Please verify your email",
            htmlContent: `<h1>Email Verification</h1>
            <p>Please verify your email by using this token: ${emailVerificationToken}</p>
            <p>Please ignore this email if you did not sign up for an account.</p>`
        })

        const newUser = await User.create({
            name,
            email,
            password: hashedPassword,
            username,
            profilePicture: profilePictureUrl,
            activateToken: emailVerificationToken
        });
        generateToken({ id: newUser._id });

        return res.status(201).json({
            message: "User registered successfully.",
            user: {
                id: newUser._id,
                name: newUser.name,
                email: newUser.email,
                username: newUser.username,
                profilePicture: newUser.profilePicture,
                isverified: newUser.isverified
            }
        });

    } catch (error) {
        return res.status(500).json({ message: "Server error", error: error.message });
    }
};

export const verifyEmail = async (req, res) => {
    const { email, token } = req.body;
    

    try {
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(404).json({ message: "User not found." });
        }

        if (user.activateToken !== token) {
            return res.status(400).json({ message: "Invalid verification token." });
        }

        user.isverified = true;
        user.activateToken = "";
        await user.save();

         await sendEmail({
            to: email,
            subject: "Email verified successfully",
            htmlContent: `<h1>Email Verification</h1>
            <p>Your Email verification was successful, Welcome to collabriss</p>`
        })

        return res.status(200).json({ message: "Email verified successfully." });

    } catch (error) {
        return res.status(500).json({ message: "Server error", error: error.message });
    }
};

export const loginUser = async (req, res) => {
    const { email, password } = req.body;
    
    try {
        // Find user by email
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(404).json({ message: "User not found." });
        }

        // Check if password matches
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ message: "Invalid credentials." });
        }

        if (!user.isverified) {
            return res.status(400).json({ message: "Please verify your email before logging in." });
        }

        // Generate JWT token
        const token = generateToken({ id: user._id });
        const refreshToken = generateToken({ id: user._id });

        return res.status(200).json({
            message: "Login successful.",
            token,
            refreshToken,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                username: user.username,
                profilePicture: user.profilePicture
            }
        });

    } catch (error) {
        return res.status(500).json({ message: "Server error", error: error.message });
    }
}


export const forgotPassword = async (req, res) => {
    const { email } = req.body;
    
    try {
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(404).json({ message: "User not found." });
        }

        // Generate a password reset token
        const resetToken = crypto.randomInt(100000, 999999).toString();
        user.resetPasswordToken = resetToken;
        user.resetPasswordExpires = Date.now() + 3600000; // 1 hour
        await user.save();

        // Send password reset email
        await sendEmail({
            to: email,
            subject: "Password Reset Request",
            htmlContent: `<h1>Password Reset</h1>
            <p>You requested a password reset. Please use the following token to reset your password: ${resetToken}</p>
            <p>This token will expire in 1 hour.</p>`
        });

        return res.status(200).json({ message: "Password reset email sent." });

    } catch (error) {
        return res.status(500).json({ message: "Server error", error: error.message });
    }
}

export const resetPassword = async (req, res) => {
    const { email, token, newPassword } = req.body;
    
    try {
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(404).json({ message: "User not found." });
        }

        if (user.resetPasswordToken !== token || Date.now() > user.resetPasswordExpires) {
            return res.status(400).json({ message: "Invalid or expired reset token." });
        }

        // Hash the new password and update the user record
        const hashedPassword = await bcrypt.hash(newPassword, 10);
        user.password = hashedPassword;
        user.resetPasswordToken = "";
        user.resetPasswordExpires = null;
        await user.save();

        return res.status(200).json({ message: "Password reset successful." });

    } catch (error) {
        return res.status(500).json({ message: "Server error", error: error.message });
    }
}