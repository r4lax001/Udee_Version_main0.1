import { Router } from "express";
import { authenticate } from "../middleware/auth.js";
import rateLimit from "express-rate-limit";
import {
    register,
    login,
    getMe,
    verifyEmail,
    resendVerification,
} from "../controller/authController.js";

const router = Router();

// Setup Rate Limiting for security
const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 นาที
    max: 5, // จำกัด 5 ครั้งต่อ 15 นาที สำหรับ IP เดิม
    message: { error: "Too many login attempts, please try again after 15 minutes." }
});

const registerLimiter = rateLimit({
    windowMs: 60 * 60 * 1000, // 1 ชั่วโมง
    max: 5, // จำกัดสร้าง 5 บัญชีต่อชั่วโมง สำหรับ IP เดิม
    message: { error: "Too many accounts created from this IP, please try again after an hour" }
});

/**
 * @swagger
 * /api/auth/register:
 *   post:
 *     tags: ["67136194 กรฤทธ์ - Auth"]
 *     summary: สมัครสมาชิกใหม่
 *     description: สร้างบัญชีใหม่ (rate-limited 5 ครั้ง / ชั่วโมง / IP) และส่งลิงก์ยืนยันอีเมล
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name, email, password]
 *             properties:
 *               name:     { type: string, example: "สมชาย ใจดี" }
 *               email:    { type: string, format: email, example: "user@example.com" }
 *               password: { type: string, format: password, example: "Password123!" }
 *               phone:    { type: string, example: "0812345678" }
 *     responses:
 *       201: { description: สมัครสำเร็จ (ต้องยืนยันอีเมลก่อนล็อกอิน) }
 *       400: { description: ข้อมูลไม่ครบ / อีเมลซ้ำ }
 *       429: { description: สมัครถี่เกินไป }
 */
router.post("/register", registerLimiter, register);

/**
 * @swagger
 * /api/auth/login:
 *   post:
 *     tags: ["67136194 กรฤทธ์ - Auth"]
 *     summary: ล็อกอินเข้าสู่ระบบ (รับ JWT token)
 *     description: ล็อกอินด้วย email+password (rate-limited 5 ครั้ง / 15 นาที / IP)
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, password]
 *             properties:
 *               email:    { type: string, format: email, example: "user@example.com" }
 *               password: { type: string, format: password, example: "Password123!" }
 *     responses:
 *       200:
 *         description: ล็อกอินสำเร็จ
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 token: { type: string, example: "eyJhbGciOiJIUzI1NiIs..." }
 *                 user:
 *                   type: object
 *                   properties:
 *                     id:    { type: integer }
 *                     name:  { type: string }
 *                     email: { type: string }
 *                     role:  { type: string, enum: [USER, ADMIN] }
 *       401: { description: อีเมล/รหัสผ่านไม่ถูกต้อง }
 *       403: { description: ยังไม่ยืนยันอีเมล หรือโดนแบน }
 *       429: { description: ล็อกอินผิดถี่เกินไป }
 */
router.post("/login", loginLimiter, login);

/**
 * @swagger
 * /api/auth/verify-email:
 *   post:
 *     tags: ["67136194 กรฤทธ์ - Auth"]
 *     summary: ยืนยันอีเมลจาก token ที่ส่งในอีเมล
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [token]
 *             properties:
 *               token: { type: string, example: "a1b2c3d4..." }
 *     responses:
 *       200: { description: ยืนยันสำเร็จ }
 *       400: { description: token ไม่ถูกต้องหรือหมดอายุ }
 */
router.post("/verify-email", verifyEmail);

/**
 * @swagger
 * /api/auth/resend-verification:
 *   post:
 *     tags: ["67136194 กรฤทธ์ - Auth"]
 *     summary: ส่งอีเมลยืนยันใหม่
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email]
 *             properties:
 *               email: { type: string, format: email }
 *     responses:
 *       200: { description: ส่งอีเมลใหม่สำเร็จ }
 *       404: { description: ไม่พบผู้ใช้ }
 */
router.post("/resend-verification", resendVerification);

/**
 * @swagger
 * /api/auth/me:
 *   get:
 *     tags: ["67136194 กรฤทธ์ - Auth"]
 *     summary: ดูข้อมูลผู้ใช้ที่ล็อกอินอยู่
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: ข้อมูลโปรไฟล์ผู้ใช้ปัจจุบัน
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 id:    { type: integer }
 *                 name:  { type: string }
 *                 email: { type: string }
 *                 role:  { type: string, enum: [USER, ADMIN] }
 *       401: { description: ยังไม่ได้ล็อกอิน / token หมดอายุ }
 */
router.get("/me", authenticate, getMe);

export default router;
