import prisma from "../../config/prisma.js";

/**
 * POST /api/connector/properties/:propertyId/view
 * บันทึกการมองประกาศ (เพิ่มยอดวิว + ป้องกันการปั๊มวิว)
 */
export const trackPropertyView = async (req, res) => {
  try {
    const propertyId = Number.parseInt(req.params.propertyId, 10);
    const userId = req.user ? req.user.id : null; // null ถ้าไม่ล็อกอิน

    if (Number.isNaN(propertyId)) {
      return res.status(400).json({ error: "Invalid property id" });
    }

    // ตรวจสอบว่าประกาศมีอยู่หรือไม่
    const property = await prisma.property.findUnique({
      where: { id: propertyId },
    });
    if (!property) {
      return res.status(404).json({ error: "Property not found" });
    }

    // ตรวจสอบว่าเคยมองมาแล้วหรือไม่ (ป้องกันการปั๊มวิว)
    let isNewView = false;
    if (userId) {
      // ถ้าล็อกอินแล้ว ให้ตรวจสอบจาก userId
      const existing = await prisma.propertyViewTracker.findUnique({
        where: {
          propertyId_userId: { propertyId, userId },
        },
      });

      if (!existing) {
        // ถ้ายังไม่มี ให้บันทึก
        await prisma.propertyViewTracker.create({
          data: { propertyId, userId },
        });
        isNewView = true;
      }
    } else {
      // ถ้าไม่ล็อกอิน สามารถเพิ่มวิวได้ (ไม่ตรวจสอบ)
      isNewView = true;
    }

    // ถ้าเป็นวิวใหม่ ให้เพิ่มยอดวิว
    if (isNewView) {
      await prisma.property.update({
        where: { id: propertyId },
        data: { views: { increment: 1 } },
      });
    }

    res.json({
      message: "View tracked",
      isNewView,
      views: property.views + (isNewView ? 1 : 0),
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

/**
 * GET /api/connector/views
 * ดึงประวัติการเข้าดูอสังหาของผู้ใช้ปัจจุบัน
 */
export const getUserViewHistory = async (req, res) => {
  try {
    const userId = req.user.id;

    const trackers = await prisma.propertyViewTracker.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: 30,
      include: {
        property: {
          select: {
            id: true, title: true, price: true, rentPrice: true,
            listingType: true, city: true, province: true,
            images: true, status: true, type: true,
          },
        },
      },
    });

    res.json({
      total: trackers.length,
      views: trackers.map((t) => ({
        id: t.id,
        viewedAt: t.createdAt,
        property: t.property,
      })),
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
