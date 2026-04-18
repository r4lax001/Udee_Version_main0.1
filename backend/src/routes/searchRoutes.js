import express from "express";
import { authenticate } from "../middleware/auth.js";
import {
  connectSearch,
  selectSearch,
  insertSearch,
  updateSearch,
  deleteSearch,
  getMySearchHistory,
} from "../controller/searchController.js";

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Search
 *   description: ระบบค้นหาและบันทึกการค้นหา (5 Operators)
 */

/**
 * @swagger
 * /api/search/connect:
 *   get:
 *     summary: "[CONNECT] เชื่อมต่อระบบค้นหา - ดึง saved searches + trending"
 *     tags: ["67094657 วรินทร - Locations & Search"]
 *     responses:
 *       200:
 *         description: ข้อมูลสถิติและ saved searches
 */
router.get("/connect", connectSearch);

// GET /api/search/my-history - ดึงประวัติการค้นหาของผู้ใช้ที่ login
router.get("/my-history", authenticate, getMySearchHistory);

/**
 * @swagger
 * /api/search:
 *   get:
 *     summary: "[SELECT] ดึงประวัติการค้นหา หรือ saved searches"
 *     tags: ["67094657 วรินทร - Locations & Search"]
 *     parameters:
 *       - in: query
 *         name: type
 *         schema: { type: string, enum: [log, saved] }
 *         description: "log = ประวัติ, saved = บันทึกไว้"
 *       - in: query
 *         name: page
 *         schema: { type: integer }
 *       - in: query
 *         name: limit
 *         schema: { type: integer }
 *     responses:
 *       200:
 *         description: รายการค้นหา
 */
router.get("/", selectSearch);

/**
 * @swagger
 * /api/search:
 *   post:
 *     summary: "[INSERT] บันทึกการค้นหา (log) หรือสร้าง saved search"
 *     tags: ["67094657 วรินทร - Locations & Search"]
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               mode:
 *                 type: string
 *                 enum: [log, save]
 *               name:
 *                 type: string
 *               query:
 *                 type: string
 *               propertyType:
 *                 type: string
 *               listingType:
 *                 type: string
 *               minPrice:
 *                 type: number
 *               maxPrice:
 *                 type: number
 *               minArea:
 *                 type: number
 *               maxArea:
 *                 type: number
 *               bedrooms:
 *                 type: integer
 *               bathrooms:
 *                 type: integer
 *               station:
 *                 type: string
 *               results:
 *                 type: integer
 *     responses:
 *       201:
 *         description: บันทึกสำเร็จ
 */
router.post("/", insertSearch);

/**
 * @swagger
 * /api/search/{id}:
 *   patch:
 *     summary: "[UPDATE] อัพเดท saved search"
 *     tags: ["67094657 วรินทร - Locations & Search"]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200:
 *         description: อัพเดทสำเร็จ
 */
router.patch("/:id", updateSearch);

/**
 * @swagger
 * /api/search/{id}:
 *   delete:
 *     summary: "[DELETE] ลบ saved search"
 *     tags: ["67094657 วรินทร - Locations & Search"]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200:
 *         description: ลบสำเร็จ
 */
router.delete("/:id", deleteSearch);

export default router;
