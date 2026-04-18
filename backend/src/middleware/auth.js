// src/middleware/auth.js
import prisma from "../config/prisma.js";

import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET || "my_super_secret_jwt_key_12345";

/**
 * Authentication Middleware
 * ตรวจสอบ JWT จากส่วน header "Authorization: Bearer <token>"
 */

export const authenticate = async (req, res, next) => {
    try {
        const authHeader = req.headers['authorization'];
        
        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                error: "Unauthorized: Missing or invalid token format"
            });
        }

        const token = authHeader.split(" ")[1];

        // ตรวจสอบความถูกต้องของ Token
        const decoded = jwt.verify(token, JWT_SECRET);

        // ค้นหาผู้ใช้ในฐานข้อมูล
        const user = await prisma.user.findUnique({
            where: { id: decoded.id },
            select: { id: true, name: true, role: true, suspended: true } // ดึงข้อมูลเฉพาะที่จำเป็น
        });

        if (!user) {
            return res.status(401).json({
                error: "Unauthorized: User not found in database"
            });
        }

        // ตรวจสอบว่าบัญชีถูกระงับหรือไม่
        if (user.suspended) {
            return res.status(403).json({
                error: "Forbidden: Account is suspended"
            });
        }

        // เก็บข้อมูล user ไว้ใน req สำหรับใช้ใน endpoint ถัดไป
        req.user = user;
        next();

    } catch (error) {
        if (error.name === "TokenExpiredError") {
            return res.status(401).json({ error: "Unauthorized: Token has expired" });
        }
        res.status(401).json({ error: "Unauthorized: Invalid token" });
    }
};

/**
 * Optional Authentication Middleware
 * ถ้ามี token ที่ถูกต้องจะ set req.user แต่ถ้าไม่มีหรือ token ผิดก็ยังผ่านได้
 */
export const optionalAuthenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers["authorization"];
    if (!authHeader || !authHeader.startsWith("Bearer ")) return next();

    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, JWT_SECRET);
    const user = await prisma.user.findUnique({
      where: { id: decoded.id },
      select: { id: true, name: true, role: true, suspended: true },
    });
    if (user && !user.suspended) req.user = user;
    next();
  } catch {
    next(); // token ผิดหรือหมดอายุ ให้ผ่านโดยไม่มี user
  }
};

/**
 * Admin Authorization Middleware
 * ตรวจสอบว่าผู้ใช้มีสิทธิ์ Admin หรือไม่
 */
export const isAdmin = (req, res, next) => {
    if (req.user.role !== 'ADMIN') {
        return res.status(403).json({
            error: "Forbidden: Admin access required"
        });
    }
    next();
};