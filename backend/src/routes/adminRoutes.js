import { Router } from "express";
import { authenticate, isAdmin } from "../middleware/auth.js";
import {
    getStats,
    getDailyStats,
    getPendingProperties,
    getAllProperties,
    approveProperty,
    rejectProperty,
    deleteProperty,
    getAllUsers,
    suspendUser,
    approveDeleteProperty,
    approveUpdateProperty,
    rejectUpdateProperty,
} from "../controller/adminController.js";

const router = Router();

/**
 * @swagger
 * tags:
 *   name: Admin Dashboard
 *   description: "ทุก endpoint ต้องใช้ Bearer token ที่มี role=ADMIN"
 */

// Middleware: ต้องล็อกอินและเป็น Admin เท่านั้น
router.use(authenticate, isAdmin);

/**
 * @swagger
 * /api/admin/stats:
 *   get:
 *     tags: ["67131555 ปัฐวัติ - Dashboard"]
 *     summary: สถิติรวมของระบบ (users, properties, inquiries, views)
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200: { description: สถิติรวม + groupBy status/type }
 *       401: { description: ยังไม่ได้ล็อกอิน }
 *       403: { description: ไม่ใช่ Admin }
 */
router.get("/stats", getStats);                           // สถิติรวม

/**
 * @swagger
 * /api/admin/stats/daily:
 *   get:
 *     tags: ["67131555 ปัฐวัติ - Dashboard"]
 *     summary: สถิติประกาศใหม่รายวัน (7 วันล่าสุด) — สำหรับกราฟ
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200: { description: array ขนาด 7 รายการ พร้อม date/day/count }
 */
router.get("/stats/daily", getDailyStats);                 // สถิติรายวัน (7 วัน)

/**
 * @swagger
 * /api/admin/properties:
 *   get:
 *     tags: ["67131555 ปัฐวัติ - Dashboard"]
 *     summary: ดึงประกาศทั้งหมด (รวม owner info) สำหรับ Admin
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200: { description: รายการประกาศทั้งหมดในระบบ }
 */
router.get("/properties", getAllProperties);               // ประกาศทั้งหมด

/**
 * @swagger
 * /api/admin/properties/pending:
 *   get:
 *     tags: ["67131555 ปัฐวัติ - Dashboard"]
 *     summary: ประกาศที่รออนุมัติ (status = PENDING)
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200: { description: รายการประกาศ PENDING เรียงจากใหม่ → เก่า }
 */
router.get("/properties/pending", getPendingProperties); // ประกาศรออนุมัติ

/**
 * @swagger
 * /api/admin/properties/{id}/approve:
 *   patch:
 *     tags: ["67131555 ปัฐวัติ - Dashboard"]
 *     summary: อนุมัติประกาศ (PENDING → AVAILABLE) + แจ้งเตือนเจ้าของ
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200: { description: อนุมัติสำเร็จ }
 */
router.patch("/properties/:id/approve", approveProperty); // อนุมัติประกาศ

/**
 * @swagger
 * /api/admin/properties/{id}/reject:
 *   patch:
 *     tags: ["67131555 ปัฐวัติ - Dashboard"]
 *     summary: ปฏิเสธประกาศ (PENDING → SOLD) + แจ้งเตือนเจ้าของ
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200: { description: ปฏิเสธสำเร็จ }
 */
router.patch("/properties/:id/reject", rejectProperty);   // ปฏิเสธประกาศ

/**
 * @swagger
 * /api/admin/properties/{id}:
 *   delete:
 *     tags: ["67131555 ปัฐวัติ - Dashboard"]
 *     summary: ลบประกาศถาวรโดย Admin (Hard Delete)
 *     description: ลบ related records (viewTrackers, favorites, inquiries, reviews) แล้วลบ property
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200: { description: ลบสำเร็จ }
 *       404: { description: ไม่พบประกาศ }
 */
router.delete("/properties/:id", deleteProperty);         // ลบประกาศ

/**
 * @swagger
 * /api/admin/properties/{id}/approve-delete:
 *   patch:
 *     tags: ["67131555 ปัฐวัติ - Dashboard"]
 *     summary: อนุมัติคำขอลบจาก User (Hard Delete)
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200:
 *         description: ลบถาวรสำเร็จ พร้อม count ของ related records ที่ถูกลบ
 *       404: { description: ไม่พบประกาศ }
 */
router.patch("/properties/:id/approve-delete", approveDeleteProperty); // ยืนยันลบจาก user request

/**
 * @swagger
 * /api/admin/properties/{id}/approve-update:
 *   patch:
 *     tags: ["67131555 ปัฐวัติ - Dashboard"]
 *     summary: อนุมัติคำขอแก้ไข → apply pendingUpdate ลง property จริง
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200: { description: อนุมัติ + apply pendingUpdate สำเร็จ }
 *       400: { description: ไม่มี pendingUpdate }
 */
router.patch("/properties/:id/approve-update", approveUpdateProperty); // อนุมัติแก้ไขจาก user request

/**
 * @swagger
 * /api/admin/properties/{id}/reject-update:
 *   patch:
 *     tags: ["67131555 ปัฐวัติ - Dashboard"]
 *     summary: ปฏิเสธคำขอแก้ไข → clear pendingUpdate โดยไม่แก้ข้อมูลจริง
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200: { description: ล้าง pendingUpdate สำเร็จ }
 */
router.patch("/properties/:id/reject-update", rejectUpdateProperty);   // ปฏิเสธแก้ไขจาก user request

/**
 * @swagger
 * /api/admin/users:
 *   get:
 *     tags: ["67131555 ปัฐวัติ - Dashboard"]
 *     summary: รายชื่อผู้ใช้ทั้งหมด (พร้อม count ประกาศ/inquiries)
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200: { description: รายการ user ทั้งหมด (ไม่รวม password) }
 */
router.get("/users", getAllUsers);                        // ดูผู้ใช้ทั้งหมด

/**
 * @swagger
 * /api/admin/users/{id}/suspend:
 *   patch:
 *     tags: ["67131555 ปัฐวัติ - Dashboard"]
 *     summary: สลับสถานะ suspend ↔ unsuspend ของผู้ใช้
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200: { description: เปลี่ยนสถานะสำเร็จ }
 *       404: { description: ไม่พบผู้ใช้ }
 */
router.patch("/users/:id/suspend", suspendUser);         // แบน/ปลดแบนผู้ใช้

export default router;