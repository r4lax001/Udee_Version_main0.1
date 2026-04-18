import { Router } from "express";
import { authenticate, optionalAuthenticate } from "../middleware/auth.js";
import {
  // Favorite
  toggleFavorite,
  getUserFavorites,
  // View Tracking
  trackPropertyView,
  getUserViewHistory,
  // Inquiry
  createInquiry,
  getInquiries,
  updateInquiryStatus,
  // Notification
  getNotifications,
  markNotificationRead,
  markAllNotificationsRead,
} from "../controller/connector/index.js";

const router = Router();

// ==================== FAVORITE ROUTES ====================

/**
 * @swagger
 * /api/connector/favorites/{propertyId}:
 *   post:
 *     tags: ["67124936 พลอยไพลิน - Connector"]
 *     summary: เพิ่ม/ลบ favorite (toggle)
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: propertyId
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200: { description: สถานะ favorite หลังกด toggle }
 */
router.post("/favorites/:propertyId", authenticate, toggleFavorite);

/**
 * @swagger
 * /api/connector/favorites:
 *   get:
 *     tags: ["67124936 พลอยไพลิน - Connector"]
 *     summary: ดึงรายการ favorites ของผู้ใช้ปัจจุบัน
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200: { description: รายการประกาศที่กดถูกใจ }
 */
router.get("/favorites", authenticate, getUserFavorites);

// ==================== VIEW TRACKING ROUTES ====================

/**
 * @swagger
 * /api/connector/properties/{propertyId}/view:
 *   post:
 *     tags: ["67124936 พลอยไพลิน - Connector"]
 *     summary: บันทึกการเข้าดูประกาศ (anonymous หรือ login ก็ได้)
 *     parameters:
 *       - in: path
 *         name: propertyId
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200: { description: บันทึกสำเร็จ + เพิ่ม views counter }
 */
router.post("/properties/:propertyId/view", optionalAuthenticate, trackPropertyView);

/**
 * @swagger
 * /api/connector/views:
 *   get:
 *     tags: ["67124936 พลอยไพลิน - Connector"]
 *     summary: ประวัติการเข้าดูของผู้ใช้ปัจจุบัน
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200: { description: รายการประกาศที่เคยเข้าดู }
 */
router.get("/views", authenticate, getUserViewHistory);

// ==================== INQUIRY ROUTES ====================
// หมายเหตุ: ไม่แสดงใน Swagger (ไม่ได้ถูกมอบหมายให้สมาชิกในกลุ่มตาม change_tag_api.md)
router.post("/inquiries", authenticate, createInquiry);
router.get("/inquiries", authenticate, getInquiries);
router.patch("/inquiries/:id/status", authenticate, updateInquiryStatus);

// ==================== NOTIFICATION ROUTES ====================

/**
 * @swagger
 * /api/connector/notifications:
 *   get:
 *     tags: ["67124936 พลอยไพลิน - Connector"]
 *     summary: ดึงการแจ้งเตือนของผู้ใช้ปัจจุบัน
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200: { description: รายการแจ้งเตือน (ใหม่สุดก่อน) }
 */
router.get("/notifications", authenticate, getNotifications);

/**
 * @swagger
 * /api/connector/notifications/{id}/read:
 *   patch:
 *     tags: ["67124936 พลอยไพลิน - Connector"]
 *     summary: ทำเครื่องหมายว่าอ่านแจ้งเตือนรายการเดียว
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200: { description: อัปเดตสำเร็จ }
 */
router.patch("/notifications/:id/read", authenticate, markNotificationRead);

/**
 * @swagger
 * /api/connector/notifications/read-all:
 *   patch:
 *     tags: ["67124936 พลอยไพลิน - Connector"]
 *     summary: ทำเครื่องหมายว่าอ่านแจ้งเตือนทั้งหมด
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200: { description: ทำเครื่องหมายอ่านทั้งหมดสำเร็จ }
 */
router.patch("/notifications/read-all", authenticate, markAllNotificationsRead);

export default router;
