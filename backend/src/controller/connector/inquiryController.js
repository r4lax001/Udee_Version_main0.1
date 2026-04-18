import prisma from "../../config/prisma.js";

/**
 * POST /api/connector/inquiries
 * ส่งข้อความติดต่อเจ้าของประกาศ
 * Body: { propertyId, message }
 */
export const createInquiry = async (req, res) => {
  try {
    const userId = req.user.id;
    const { propertyId, message } = req.body;

    if (!propertyId || !message) {
      return res.status(400).json({ error: "propertyId and message are required" });
    }

    if (typeof message !== "string" || message.trim().length === 0) {
      return res.status(400).json({ error: "Message must be a non-empty string" });
    }

    const propertyIdNum = Number.parseInt(propertyId, 10);
    if (Number.isNaN(propertyIdNum)) {
      return res.status(400).json({ error: "Invalid property id" });
    }

    // ตรวจสอบว่าประกาศมีอยู่หรือไม่
    const property = await prisma.property.findUnique({
      where: { id: propertyIdNum },
      include: { owner: { select: { id: true, name: true, email: true } } },
    });

    if (!property) {
      return res.status(404).json({ error: "Property not found" });
    }

    // สร้างการติดต่อด้วย transaction
    const inquiry = await prisma.$transaction(async (tx) => {
      // สร้าง Inquiry
      const newInquiry = await tx.inquiry.create({
        data: {
          userId,
          propertyId: propertyIdNum,
          message: message.trim(),
        },
        include: {
          user: { select: { id: true, name: true, email: true, phone: true } },
          property: { select: { id: true, title: true } },
        },
      });

      // สร้าง Notification สำหรับเจ้าของประกาศ
      const propertyOwnerId = property.owner.id;
      await tx.notification.create({
        data: {
          userId: propertyOwnerId,
          text: `${req.user.name} ส่งข้อความติดต่อเกี่ยวกับ "${property.title}"`,
        },
      });

      return newInquiry;
    });

    res.status(201).json({
      message: "Inquiry created successfully",
      inquiry,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

/**
 * GET /api/connector/inquiries?propertyId=:id&status=:status
 * ดึง inquiries
 * - ถ้าเป็น owner ของประกาศ จะดึง inquiries ที่มาจากคนอื่น
 * - ถ้าเป็น user ธรรมชาติ จะดึง inquiries ของตัวเอง
 */
export const getInquiries = async (req, res) => {
  try {
    const userId = req.user.id;
    const { propertyId, status } = req.query;

    let where = {};

    if (propertyId) {
      const propIdNum = Number.parseInt(propertyId, 10);
      if (Number.isNaN(propIdNum)) {
        return res.status(400).json({ error: "Invalid property id" });
      }

      const property = await prisma.property.findUnique({
        where: { id: propIdNum },
      });

      if (!property) {
        return res.status(404).json({ error: "Property not found" });
      }

      where.propertyId = propIdNum;

      if (property.ownerId !== userId) {
        // ถ้าไม่ใช่เจ้าของ ให้ดึงเฉพาะ inquiry ของตัวเองสำหรับประกาศนี้
        where.userId = userId;
      }
    } else {
      // ถ้าไม่ระบุ propertyId ให้ดึงทั้ง inquiries ที่ผู้ใช้เป็นผู้ส่ง และ inquiries ของประกาศที่ผู้ใช้เป็นเจ้าของ
      where = {
        OR: [
          { userId },
          { property: { ownerId: userId } },
        ],
      };
    }

    if (status && ["PENDING", "APPROVED", "REJECTED"].includes(status.toUpperCase())) {
      where.status = status.toUpperCase();
    }

    const inquiries = await prisma.inquiry.findMany({
      where,
      include: {
        user: { select: { id: true, name: true, email: true, phone: true, avatar: true } },
        property: { select: { id: true, title: true, price: true, ownerId: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    res.json({
      total: inquiries.length,
      inquiries,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

/**
 * PATCH /api/connector/inquiries/:id/status
 * อัปเดตสถานะ inquiry (PENDING, APPROVED, REJECTED)
 */
export const updateInquiryStatus = async (req, res) => {
  try {
    const inquiryId = Number.parseInt(req.params.id, 10);
    const { status } = req.body;
    const userId = req.user.id;

    if (Number.isNaN(inquiryId)) {
      return res.status(400).json({ error: "Invalid inquiry id" });
    }

    if (!status || !["PENDING", "APPROVED", "REJECTED"].includes(status.toUpperCase())) {
      return res.status(400).json({ error: "Invalid status" });
    }

    // ตรวจสอบ inquiry และสิทธิการเข้าถึง
    const inquiry = await prisma.inquiry.findUnique({
      where: { id: inquiryId },
      include: { property: true, user: true },
    });

    if (!inquiry) {
      return res.status(404).json({ error: "Inquiry not found" });
    }

    // ตรวจสอบว่า user เป็นเจ้าของประกาศหรือไม่
    if (inquiry.property.ownerId !== userId) {
      return res.status(403).json({ error: "Unauthorized" });
    }

    // อัปเดตสถานะ
    const updated = await prisma.$transaction(async (tx) => {
      const updatedInquiry = await tx.inquiry.update({
        where: { id: inquiryId },
        data: { status: status.toUpperCase() },
        include: {
          user: { select: { id: true, name: true, email: true } },
          property: { select: { id: true, title: true } },
        },
      });

      // สร้าง Notification สำหรับผู้ส่งข้อความ
      const statusText = {
        APPROVED: "อนุมัติ",
        REJECTED: "ปฏิเสธ",
        PENDING: "รอการพิจารณา",
      }[status.toUpperCase()];

      await tx.notification.create({
        data: {
          userId: inquiry.userId,
          text: `การติดต่อของคุณเกี่ยวกับ "${inquiry.property.title}" ได้รับการ${statusText}`,
        },
      });

      return updatedInquiry;
    });

    res.json({
      message: "Inquiry status updated",
      inquiry: updated,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
