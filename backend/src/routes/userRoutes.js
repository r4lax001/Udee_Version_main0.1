import { Router } from "express";
import { authenticate } from "../middleware/auth.js";
import {
    getMyListings,
    getNotifications,
    markNotificationRead,
    getProfile,
    updateProfile,
} from "../controller/userController.js";

const router = Router();

// Middleware: ต้องล็อกอินเท่านั้น
router.use(authenticate);

/**
 * @swagger
 * /api/user/my-listings:
 *   get:
 *     tags: ["67131555 ปัฐวัติ - Dashboard"]
 *     summary: ประกาศทั้งหมดของฉัน + สถิติสรุป (views/favorites รวม)
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: listings + summary
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 summary:
 *                   type: object
 *                   properties:
 *                     totalListings:  { type: integer }
 *                     totalViews:     { type: integer }
 *                     totalFavorites: { type: integer }
 *                 listings:
 *                   type: array
 *                   items: { $ref: '#/components/schemas/Property' }
 */
router.get("/my-listings", getMyListings);

/**
 * @swagger
 * /api/user/notifications:
 *   get:
 *     tags: ["67124936 พลอยไพลิน - Connector"]
 *     summary: รายการแจ้งเตือนของฉัน (ใหม่สุดก่อน)
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200: { description: รายการแจ้งเตือน }
 */
router.get("/notifications", getNotifications);

/**
 * @swagger
 * /api/user/notifications/{id}/read:
 *   patch:
 *     tags: ["67124936 พลอยไพลิน - Connector"]
 *     summary: ทำเครื่องหมายว่าอ่านแจ้งเตือนแล้ว
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200: { description: อัปเดตสถานะอ่านสำเร็จ }
 */
router.patch("/notifications/:id/read", markNotificationRead);

/**
 * @swagger
 * /api/user/profile:
 *   get:
 *     tags: ["67124936 พลอยไพลิน - Connector"]
 *     summary: ดูโปรไฟล์ตัวเอง
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200: { description: ข้อมูลโปรไฟล์ + count ประกาศ }
 *       404: { description: ไม่พบผู้ใช้ }
 */
router.get("/profile", getProfile);

/**
 * @swagger
 * /api/user/profile:
 *   patch:
 *     tags: ["67124936 พลอยไพลิน - Connector"]
 *     summary: แก้ไขข้อมูลโปรไฟล์ (name, phone)
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:  { type: string }
 *               phone: { type: string }
 *     responses:
 *       200: { description: แก้ไขสำเร็จ }
 */
router.patch("/profile", updateProfile);

export default router;