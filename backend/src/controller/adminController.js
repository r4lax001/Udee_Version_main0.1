// src/controller/adminController.js
import prisma from "../config/prisma.js";

/**
 * GET /api/admin/stats
 * ดึงสถิติรวมของระบบสำหรับแสดงบน Admin Dashboard
 * - จำนวนผู้ใช้ทั้งหมด
 * - จำนวนประกาศทั้งหมด  
 * - จำนวนการสอบถามทั้งหมด
 * - สถิติประกาศแบ่งตามสถานะ (AVAILABLE, SOLD, RENTED, PENDING)
 * - สถิติประกาศแบ่งตามประเภท (HOUSE, CONDO, APARTMENT, etc.)
 * - ยอดวิวรวมทั้งหมด
 */
export const getStats = async (req, res) => {
    try {
        // ดึงข้อมูลพร้อมกันหลายๆ อย่างเพื่อประสิทธิภาพ
        const [totalUsers, totalProperties, totalInquiries, propertiesByStatus, propertiesByType] =
            await Promise.all([
                prisma.user.count(),                    // นับผู้ใช้ทั้งหมด
                prisma.property.count({ where: { deletedAt: null } }),  // นับเฉพาะประกาศที่ไม่ถูกลบ
                prisma.inquiry.count(),                 // นับการสอบถามทั้งหมด
                prisma.property.groupBy({               // จัดกลุ่มประกาศตามสถานะ
                    by: ["status"],
                    where: { deletedAt: null },
                    _count: { id: true }
                }),
                prisma.property.groupBy({               // จัดกลุ่มประกาศตามประเภท
                    by: ["type"],
                    where: { deletedAt: null },
                    _count: { id: true }
                }),
            ]);

        // คำนวณยอดวิวรวมจากทุกประกาศ (ไม่รวมที่ถูกลบ)
        const totalViews = await prisma.property.aggregate({
            where: { deletedAt: null },
            _sum: { views: true }
        });

        res.json({
            totalUsers,
            totalProperties,
            totalInquiries,
            // แปลงข้อมูล groupBy ให้เป็นรูปแบบที่ง่ายต่อการใช้งานใน frontend
            propertiesByStatus: propertiesByStatus.map((s) => ({
                status: s.status,
                count: s._count.id
            })),
            propertiesByType: propertiesByType.map((t) => ({
                type: t.type,
                count: t._count.id,
            })),
            totalViews: totalViews._sum.views || 0, // ถ้าไม่มีข้อมูลให้เป็น 0
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Internal server error" });
    }
};

/**
 * GET /api/admin/properties/pending
 * ดึงรายการประกาศที่รอการอนุมัติ (status = PENDING)
 * พร้อมข้อมูลเจ้าของประกาศ (name, email)
 * เรียงลำดับจากล่าสุดไปเก่าสุด
 */
export const getPendingProperties = async (req, res) => {
    try {
        const properties = await prisma.property.findMany({
            where: { 
                status: "PENDING",
                deletedAt: null  // ไม่แสดงประกาศที่ถูกลบ
            },
            include: {
                owner: {
                    select: { id: true, name: true, email: true, phone: true },
                },
            },
            orderBy: { createdAt: "desc" } // ประกาศล่าสุดขึ้นก่อน
        });
        res.json(properties);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

/**
 * PATCH /api/admin/properties/:id/approve
 * อนุมัติประกาศ: เปลี่ยนสถานะจาก PENDING → AVAILABLE
 * @param {number} id - ID ของประกาศที่ต้องการอนุมัติ
 */
export const approveProperty = async (req, res) => {
    try {
        const { id } = req.params;
        const property = await prisma.property.update({
            where: { id: parseInt(id) },
            data: { status: "AVAILABLE" },
            select: { id: true, title: true, ownerId: true }
        });
        console.log(`[approveProperty] propertyId=${id} ownerId=${property.ownerId} sending notification`);

        await prisma.notification.create({
            data: {
                userId: property.ownerId,
                text: `ประกาศ "${property.title}" ของคุณได้รับการอนุมัติแล้ว`,
            },
        });
        console.log(`[approveProperty] notification created for userId=${property.ownerId}`);

        res.json({ message: "Property approved", property });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

/**
 * PATCH /api/admin/properties/:id/reject
 * ปฏิเสธประกาศ: เปลี่ยนสถานะจาก PENDING → SOLD
 * @param {number} id - ID ของประกาศที่ต้องการปฏิเสธ
 */
export const rejectProperty = async (req, res) => {
    try {
        const { id } = req.params;
        const property = await prisma.property.update({
            where: { id: parseInt(id) },
            data: { status: "SOLD" }, // ใช้ SOLD แทนการลบทิ้ง เพื่อเก็บประวัติ
            select: { id: true, title: true, ownerId: true }
        });

        await prisma.notification.create({
            data: {
                userId: property.ownerId,
                text: `ประกาศ "${property.title}" ของคุณถูกปฏิเสธ`,
            },
        });

        res.json({ message: "Property rejected", property });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

/**
 * GET /api/admin/properties
 * ดึงประกาศทั้งหมดในระบบ พร้อมข้อมูลเจ้าของ
 * สำหรับหน้า "ประกาศทั้งหมด" ใน Admin Dashboard
 */
export const getAllProperties = async (req, res) => {
    try {
        const properties = await prisma.property.findMany({
            where: { deletedAt: null },  // ไม่แสดงประกาศที่ถูกลบ
            include: {
                owner: {
                    select: { id: true, name: true, email: true },
                },
            },
            orderBy: { createdAt: "desc" },
        });
        res.json(properties);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

/**
 * DELETE /api/admin/properties/:id
 * ลบประกาศออกจากระบบ (Hard Delete)
 * ลบ related records ก่อน แล้วลบ property จริง
 * @param {number} id - ID ของประกาศที่ต้องการลบ
 */
export const deleteProperty = async (req, res) => {
    try {
        const { id } = req.params;
        const propertyId = parseInt(id);
        
        const property = await prisma.property.findUnique({
            where: { id: propertyId }
        });

        if (!property) {
            return res.status(404).json({ error: "Property not found" });
        }

        // Hard Delete: ลบ related records ก่อน แล้วลบ property จริง
        await prisma.$transaction([
            prisma.propertyViewTracker.deleteMany({ where: { propertyId } }),
            prisma.favorite.deleteMany({ where: { propertyId } }),
            prisma.inquiry.deleteMany({ where: { propertyId } }),
            prisma.review.deleteMany({ where: { propertyId } }),
            prisma.property.delete({ where: { id: propertyId } }),
        ]);

        res.json({ message: "Property deleted permanently" });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

/**
 * GET /api/admin/stats/daily
 * ดึงสถิติประกาศใหม่รายวัน (7 วันล่าสุด)
 * สำหรับแสดงกราฟใน Admin Dashboard
 */
export const getDailyStats = async (req, res) => {
    try {
        const days = 7;
        const result = [];
        const now = new Date();

        for (let i = days - 1; i >= 0; i--) {
            const start = new Date(now);
            start.setDate(now.getDate() - i);
            start.setHours(0, 0, 0, 0);

            const end = new Date(start);
            end.setHours(23, 59, 59, 999);

            const count = await prisma.property.count({
                where: {
                    createdAt: { gte: start, lte: end },
                    deletedAt: null,  // ไม่นับประกาศที่ถูกลบ
                },
            });

            result.push({
                date: start.toISOString().slice(0, 10),
                day: ['อา','จ','อ','พ','พฤ','ศ','ส'][start.getDay()],
                count,
            });
        }

        res.json(result);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

/**
 * PATCH /api/admin/properties/:id/approve-delete
 * Admin ยืนยันการลบประกาศที่ user ร้องขอ (Hard Delete)
 */
export const approveDeleteProperty = async (req, res) => {
    try {
        const propertyId = parseInt(req.params.id, 10);
        if (Number.isNaN(propertyId)) {
            return res.status(400).json({ error: "Invalid property id" });
        }

        // ตรวจสอบก่อนว่าประกาศยังมีอยู่จริง
        const property = await prisma.property.findUnique({ where: { id: propertyId } });
        if (!property) {
            return res.status(404).json({ error: "Property not found" });
        }

        console.log(`[approveDeleteProperty] Deleting property id=${propertyId} title="${property.title}"`);

        // Hard Delete: ลบ related records ก่อน แล้วลบ property จริง
        // แจ้งเตือนเจ้าของก่อนลบ (เพราะ notification มี FK ไปที่ user ไม่ใช่ property)
        const result = await prisma.$transaction([
            prisma.notification.create({
                data: {
                    userId: property.ownerId,
                    text: `ประกาศ "${property.title}" ของคุณถูกลบเรียบร้อยแล้ว`,
                },
            }),
            prisma.propertyViewTracker.deleteMany({ where: { propertyId } }),
            prisma.favorite.deleteMany({ where: { propertyId } }),
            prisma.inquiry.deleteMany({ where: { propertyId } }),
            prisma.review.deleteMany({ where: { propertyId } }),
            prisma.property.delete({ where: { id: propertyId } }),
        ]);

        // ปรับ index ของ result (notification เพิ่มที่ตำแหน่ง 0)
        const [_, viewResult, favResult, inqResult, revResult, propResult] = result;

        console.log(`[approveDeleteProperty] Success id=${propertyId} | views=${viewResult.count} favorites=${favResult.count} inquiries=${inqResult.count} reviews=${revResult.count}`);

        res.json({
            message: "Property deletion approved and removed permanently",
            propertyId,
            deletedCounts: {
                viewTrackers: viewResult.count,
                favorites: favResult.count,
                inquiries: inqResult.count,
                reviews: revResult.count,
            },
        });
    } catch (error) {
        console.error(`[approveDeleteProperty] FAILED id=${req.params.id}`, error);
        res.status(500).json({ error: error.message, code: error.code });
    }
};

/**
 * PATCH /api/admin/properties/:id/approve-update
 * Admin อนุมัติคำขอแก้ไขประกาศ → apply pendingUpdate ลงใน property จริง
 */
export const approveUpdateProperty = async (req, res) => {
    try {
        const propertyId = parseInt(req.params.id);
        const property = await prisma.property.findUnique({ where: { id: propertyId } });
        if (!property) return res.status(404).json({ error: "Property not found" });
        if (!property.pendingUpdate) return res.status(400).json({ error: "No pending update found" });

        const updated = await prisma.property.update({
            where: { id: propertyId },
            data: {
                ...property.pendingUpdate,
                updateRequested: false,
                pendingUpdate: null,
            },
        });

        await prisma.notification.create({
            data: {
                userId: property.ownerId,
                text: `ประกาศ "${updated.title}" ของคุณได้รับการแก้ไขแล้ว`,
            },
        });

        res.json({ message: "Update approved and applied", property: updated });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

/**
 * PATCH /api/admin/properties/:id/reject-update
 * Admin ปฏิเสธคำขอแก้ไข → clear pendingUpdate โดยไม่แก้ข้อมูลจริง
 */
export const rejectUpdateProperty = async (req, res) => {
    try {
        const propertyId = parseInt(req.params.id);
        await prisma.property.update({
            where: { id: propertyId },
            data: { updateRequested: false, pendingUpdate: null },
        });
        res.json({ message: "Update request rejected" });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// ==================== USER MANAGEMENT ====================

/**
 * GET /api/admin/users
 * ดึงรายชื่อผู้ใช้ทั้งหมดสำหรับ Admin
 * แสดงข้อมูลพื้นฐานและสถิติ (จำนวนประกาศ, การสอบถาม)
 * ไม่รวมรหัสผ่านเพื่อความปลอดภัย
 */
export const getAllUsers = async (req, res) => {
    try {
        const users = await prisma.user.findMany({
            select: {
                id: true,
                name: true,
                email: true,
                phone: true,
                role: true,
                suspended: true,           // สถานะการแบน
                createdAt: true,
                _count: {
                    select: {
                        properties: true,   // จำนวนประกาศที่โพสต์
                        inquiries: true,     // จำนวนการสอบถามที่ทำ
                    },
                },
            },
            orderBy: { createdAt: "desc" }, // ผู้ใช้ใหม่สุดขึ้นก่อน
        });

        res.json(users);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

/**
 * PATCH /api/admin/users/:id/suspend
 * สลับสถานะการแบนผู้ใช้ (suspend ↔ unsuspend)
 * @param {number} id - ID ของผู้ใช้ที่ต้องการสลับสถานะ
 */
export const suspendUser = async (req, res) => {
    try {
        const { id } = req.params;
        
        // ตรวจสอบว่าผู้ใช้มีอยู่จริงหรือไม่
        const user = await prisma.user.findUnique({
            where: { id: parseInt(id) }
        });

        if (!user) {
            return res.status(404).json({ error: "User not found" });
        }
        
        // สลับสถานะ suspended (true ↔ false)
        const updatedUser = await prisma.user.update({
            where: { id: parseInt(id) },
            data: { suspended: !user.suspended },
        });

        res.json({
            message: updatedUser.suspended ? "User suspended" : "User unsuspended",
            user: {
                id: updatedUser.id,
                name: updatedUser.name,
                suspended: updatedUser.suspended,
            },
        });

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};