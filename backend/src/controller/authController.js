// src/controller/authController.js
import prisma from "../config/prisma.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import { sendVerificationEmail } from "../utils/mailer.js";

// ควรเก็บ JWT_SECRET ไว้ในไฟล์ .env ในระบบ Production
const JWT_SECRET = process.env.JWT_SECRET || "my_super_secret_jwt_key_12345";

export const register = async (req, res) => {
    try {
        const { name, email, password, phone } = req.body;
        
        // 1. ตรวจสอบเงื่อนไขความปลอดภัยของรหัสผ่าน
        if (password.length < 8) {
            return res.status(400).json({ error: "Password must be at least 8 characters long" });
        }
        
        // 2. ตรวจสอบว่าผู้ใช้มีอยู่ในระบบแล้วหรือไม่
        const existingUser = await prisma.user.findUnique({ where: { email } });
        if (existingUser) {
            return res.status(400).json({ error: "Email already in use" });
        }

        // 2. เข้ารหัสรหัสผ่าน (Hash password)
        const saltRounds = 10;
        const hashedPassword = await bcrypt.hash(password, saltRounds);

        // Generate verification token (6-digit OTP)
        // สุ่มตัวเลข 6 หลัก (จาก 100000 - 999999)
        const verificationToken = Math.floor(100000 + Math.random() * 900000).toString();

        // 3. สร้างผู้ใช้ใหม่ในระบบ (ตั้งเป็น ยังไม่ยืนยันอีเมล)
        const user = await prisma.user.create({
            data: {
                name,
                email,
                password: hashedPassword,
                phone,
                verificationToken,
                isEmailVerified: false
            }
        });

        // 4. ส่งอีเมลยืนยัน
        try { await sendVerificationEmail(email, verificationToken); } catch (_) {}

        // ไม่ส่ง JWT กลับไป รอให้ยืนยันตัวตนสำเร็จก่อนไปล็อกอิน
        res.status(201).json({ message: "User registered successfully, please verify OTP", email: user.email });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

export const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
             return res.status(400).json({ error: "Email and password are required" });
        }

        // 1. ค้นหาผู้ใช้ด้วยอีเมล
        const user = await prisma.user.findUnique({ where: { email } });
        if (!user) {
            return res.status(401).json({ error: "Invalid email or password" });
        }

        // ตรวจสอบว่ายืนยันอีเมลหรือยัง
        if (!user.isEmailVerified) {
            return res.status(403).json({ error: "Please verify your email before logging in" });
        }

        // ตรวจสอบว่าบัญชีถูกระงับหรือไม่
        if (user.suspended) {
            return res.status(403).json({ error: "Account is suspended" });
        }

        // 2. ตรวจสอบรหัสผ่านว่าตรงกันหรือไม่
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(401).json({ error: "Invalid email or password" });
        }

        // 3. สร้าง JWT Token
        const payload = { 
            id: user.id, 
            role: user.role 
        };
        const token = jwt.sign(
            payload,
            JWT_SECRET,
            { expiresIn: "7d" } // Token มีอายุ 7 วัน
        );

        // 4. ส่ง Token และข้อมูลผู้ใช้กลับไป (ยกเว้นรหัสผ่าน)
        const { password: _, ...userData } = user;
        
        res.json({
            message: "Login successful",
            token,
            user: userData
        });

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

export const getMe = async (req, res) => {
    try {
        const user = await prisma.user.findUnique({
            where: { id: req.user.id },
            select: {
                id: true,
                name: true,
                email: true,
                phone: true,
                avatar: true,
                role: true,
                suspended: true,
                createdAt: true,
            }
        });
        
        if (!user) return res.status(404).json({ error: "User not found" });
        res.json({ user });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

export const verifyEmail = async (req, res) => {
    try {
        const { email, token } = req.body;
        if (!email || !token) return res.status(400).json({ error: "Email and Token are required" });

        const user = await prisma.user.findFirst({
            where: { 
                email: email,
                verificationToken: token 
            }
        });

        if (!user) {
            return res.status(400).json({ error: "Invalid or expired token" });
        }

        await prisma.user.update({
            where: { id: user.id },
            data: {
                isEmailVerified: true,
                verificationToken: null
            }
        });

        res.json({ message: "Email verified successfully" });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

export const resendVerification = async (req, res) => {
    try {
        const { email } = req.body;
        if (!email) return res.status(400).json({ error: "Email is required" });

        const user = await prisma.user.findUnique({ where: { email } });

        if (!user) return res.status(404).json({ error: "User not found" });
        if (user.isEmailVerified) return res.status(400).json({ error: "Email is already verified" });

        const verificationToken = Math.floor(100000 + Math.random() * 900000).toString();

        await prisma.user.update({
            where: { id: user.id },
            data: { verificationToken }
        });

        await sendVerificationEmail(email, verificationToken);

        res.json({ message: "Verification email sent successfully" });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};
