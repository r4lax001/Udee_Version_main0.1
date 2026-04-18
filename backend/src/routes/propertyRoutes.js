// นำเข้า Router จาก Express เพื่อใช้สร้างกลุ่มเส้นทาง (routes)
import { Router } from "express";
// นำเข้าฟังก์ชัน controller ที่ใช้จัดการคำขอเกี่ยวกับประกาศอสังหา
import {
	createProperty,
	createInquiry,
	deleteProperty,
	getAllProperties,
	getPropertyById,
	getPropertyStats,
	getSimilarProperties,
	toggleFavorite,
	updateProperty,
	updatePropertyStatus,
	getNearbyProperties,
	getMarketTrends,
	requestDeleteProperty,
	cancelDeleteRequest,
	requestUpdateProperty,
} from "../controller/propertyController.js";
// นำเข้า middleware สำหรับตรวจสอบการยืนยันตัวตนผู้ใช้
import { authenticate } from "../middleware/auth.js";
// นำเข้า middleware สำหรับอัปโหลดไฟล์รูปภาพ
import upload from "../middleware/upload.js";

// สร้างอินสแตนซ์ router ใหม่
const router = Router();

/**
 * @swagger
 * /api/properties:
 *   post:
 *     tags: ["67101868 ปวีณภัทร - Properties"]
 *     summary: สร้างประกาศอสังหาฯ ใหม่ (PENDING รอ Admin อนุมัติ)
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required: [title, description, price, type, address, city, province]
 *             properties:
 *               title:       { type: string }
 *               description: { type: string }
 *               price:       { type: string, example: "3500000" }
 *               rentPrice:   { type: string, example: "25000" }
 *               type:        { type: string, enum: [HOUSE, CONDO, APARTMENT, TOWNHOUSE, LAND, COMMERCIAL] }
 *               listingType: { type: string, enum: [SELL, RENT, SELL_AND_RENT] }
 *               bedrooms:    { type: string }
 *               bathrooms:   { type: string }
 *               area:        { type: string }
 *               address:     { type: string }
 *               city:        { type: string }
 *               province:    { type: string }
 *               latitude:    { type: string }
 *               longitude:   { type: string }
 *               contactName: { type: string }
 *               phone:       { type: string }
 *               email:       { type: string }
 *               lineId:      { type: string }
 *               images:
 *                 type: array
 *                 items: { type: string, format: binary }
 *               documents:
 *                 type: array
 *                 items: { type: string, format: binary }
 *     responses:
 *       201: { description: สร้างประกาศสำเร็จ }
 *       401: { description: ยังไม่ได้ล็อกอิน }
 *       500: { description: Server error }
 */
router.post(
  "/",
  authenticate,
  upload.any(),
  createProperty
);

/**
 * @swagger
 * /api/properties/{id}:
 *   patch:
 *     tags: ["67101868 ปวีณภัทร - Properties"]
 *     summary: แก้ไขประกาศ (เฉพาะเจ้าของหรือ Admin)
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     requestBody:
 *       content:
 *         multipart/form-data:
 *           schema: { $ref: '#/components/schemas/UpdatePropertyBody' }
 *     responses:
 *       200: { description: แก้ไขสำเร็จ }
 *       403: { description: ไม่ใช่เจ้าของ }
 *       404: { description: ไม่พบประกาศ }
 */
router.patch(
  "/:id",
  authenticate,
  upload.any(),
  updateProperty
);

/**
 * @swagger
 * /api/properties/{id}:
 *   delete:
 *     tags: ["67101868 ปวีณภัทร - Properties"]
 *     summary: ลบประกาศ (เฉพาะเจ้าของหรือ Admin)
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200: { description: ลบสำเร็จ }
 *       403: { description: ไม่ใช่เจ้าของ }
 *       404: { description: ไม่พบประกาศ }
 */
router.delete("/:id", authenticate, deleteProperty);

/**
 * @swagger
 * /api/properties:
 *   get:
 *     tags: ["67101868 ปวีณภัทร - Properties"]
 *     summary: ค้นหา / ดึงรายการประกาศทั้งหมด (พร้อม filter)
 *     parameters:
 *       - in: query
 *         name: type
 *         schema: { type: string, enum: [HOUSE, CONDO, APARTMENT, TOWNHOUSE, LAND, COMMERCIAL] }
 *       - in: query
 *         name: status
 *         schema: { type: string, enum: [AVAILABLE, SOLD, RENTED, PENDING] }
 *       - in: query
 *         name: minPrice
 *         schema: { type: number }
 *       - in: query
 *         name: maxPrice
 *         schema: { type: number }
 *       - in: query
 *         name: city
 *         schema: { type: string }
 *       - in: query
 *         name: province
 *         schema: { type: string }
 *     responses:
 *       200: { description: รายการประกาศ }
 */
router.get("/", getAllProperties);

/**
 * @swagger
 * /api/properties/stats:
 *   get:
 *     tags: ["67101868 ปวีณภัทร - Properties"]
 *     summary: สถิติประกาศ (นับแบ่งตามประเภท/สถานะ)
 *     responses:
 *       200: { description: สถิติ }
 */
router.get("/stats", getPropertyStats);

/**
 * @swagger
 * /api/properties/nearby:
 *   get:
 *     tags: ["67101868 ปวีณภัทร - Properties"]
 *     summary: ค้นหาประกาศใกล้เคียง (ตามพิกัด)
 *     parameters:
 *       - in: query
 *         name: lat
 *         required: true
 *         schema: { type: number }
 *       - in: query
 *         name: lng
 *         required: true
 *         schema: { type: number }
 *       - in: query
 *         name: radius
 *         schema: { type: number, default: 5 }
 *     responses:
 *       200: { description: ประกาศในรัศมี (กม.) }
 */
router.get("/nearby", getNearbyProperties);

/**
 * @swagger
 * /api/properties/trends:
 *   get:
 *     tags: ["67101868 ปวีณภัทร - Properties"]
 *     summary: วิเคราะห์แนวโน้มราคา/ประเภท/จังหวัด
 *     responses:
 *       200: { description: ข้อมูล trends }
 */
router.get("/trends", getMarketTrends);

/**
 * @swagger
 * /api/properties/{id}:
 *   get:
 *     tags: ["67101868 ปวีณภัทร - Properties"]
 *     summary: ดึงรายละเอียดประกาศตาม ID (เพิ่มยอดวิว)
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200: { description: รายละเอียดประกาศ + owner + counts }
 *       404: { description: ไม่พบประกาศ }
 */
router.get("/:id", getPropertyById);

/**
 * @swagger
 * /api/properties/{id}/similar:
 *   get:
 *     tags: ["67101868 ปวีณภัทร - Properties"]
 *     summary: แนะนำประกาศที่คล้ายกัน
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200: { description: รายการประกาศที่คล้ายกัน }
 */
router.get("/:id/similar", getSimilarProperties);

/**
 * @swagger
 * /api/properties/{id}/favorite:
 *   post:
 *     tags: ["67101868 ปวีณภัทร - Properties"]
 *     summary: เพิ่ม/ลบ favorite (toggle)
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200: { description: สถานะ favorite ปัจจุบัน }
 */
router.post("/:id/favorite", authenticate, toggleFavorite);

/**
 * @swagger
 * /api/properties/{id}/inquiries:
 *   post:
 *     tags: ["67101868 ปวีณภัทร - Properties"]
 *     summary: ส่งคำถาม/สอบถามประกาศ
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [message]
 *             properties:
 *               message: { type: string, example: "สนใจประกาศนี้ ขอข้อมูลเพิ่มเติม" }
 *     responses:
 *       201: { description: ส่งคำถามสำเร็จ }
 */
router.post("/:id/inquiries", authenticate, createInquiry);

/**
 * @swagger
 * /api/properties/{id}/status:
 *   patch:
 *     tags: ["67101868 ปวีณภัทร - Properties"]
 *     summary: อัปเดตสถานะประกาศ (เจ้าของ)
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     requestBody:
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/UpdatePropertyStatusBody' }
 *     responses:
 *       200: { description: อัปเดตสถานะสำเร็จ }
 */
router.patch("/:id/status", authenticate, updatePropertyStatus);

/**
 * @swagger
 * /api/properties/{id}/request-delete:
 *   patch:
 *     tags: ["67101868 ปวีณภัทร - Properties"]
 *     summary: ส่งคำขอลบประกาศ (รอ Admin อนุมัติ)
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200: { description: ส่งคำขอสำเร็จ (deletionRequested = true) }
 *       403: { description: ไม่ใช่เจ้าของ }
 */
router.patch("/:id/request-delete", authenticate, requestDeleteProperty);

/**
 * @swagger
 * /api/properties/{id}/cancel-delete-request:
 *   patch:
 *     tags: ["67101868 ปวีณภัทร - Properties"]
 *     summary: ยกเลิกคำขอลบประกาศ
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200: { description: ยกเลิกคำขอสำเร็จ }
 */
router.patch("/:id/cancel-delete-request", authenticate, cancelDeleteRequest);

/**
 * @swagger
 * /api/properties/{id}/request-update:
 *   patch:
 *     tags: ["67101868 ปวีณภัทร - Properties"]
 *     summary: ส่งคำขอแก้ไขประกาศ (รอ Admin อนุมัติ)
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:       { type: string }
 *               description: { type: string }
 *               price:       { type: number }
 *               rentPrice:   { type: number }
 *               bedrooms:    { type: integer }
 *               bathrooms:   { type: integer }
 *               area:        { type: number }
 *               status:      { type: string, enum: [AVAILABLE, SOLD, RENTED, PENDING] }
 *     responses:
 *       200: { description: ส่งคำขอแก้ไขสำเร็จ (pendingUpdate จะเก็บไว้รอ Admin) }
 *       403: { description: ไม่ใช่เจ้าของ }
 */
router.patch("/:id/request-update", authenticate, requestUpdateProperty);

export default router;