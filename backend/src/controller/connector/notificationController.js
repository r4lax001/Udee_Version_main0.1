import prisma from "../../config/prisma.js";

/**
 * GET /api/connector/notifications
 * ดึงการแจ้งเตือนของผู้ใช้ปัจจุบัน
 */
export const getNotifications = async (req, res) => {
  try {
    const userId = req.user.id;

    const notifications = await prisma.notification.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
    });
    console.log(`[getNotifications] userId=${userId} found ${notifications.length} notifications`);

    res.json({
      total: notifications.length,
      notifications,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

/**
 * PATCH /api/connector/notifications/:id/read
 * ทำเครื่องหมายการแจ้งเตือนว่าอ่านแล้ว
 */
export const markNotificationRead = async (req, res) => {
  try {
    const notificationId = Number.parseInt(req.params.id, 10);
    const userId = req.user.id;

    if (Number.isNaN(notificationId)) {
      return res.status(400).json({ error: "Invalid notification id" });
    }

    // ตรวจสอบ notification
    const notification = await prisma.notification.findUnique({
      where: { id: notificationId },
    });

    if (!notification) {
      return res.status(404).json({ error: "Notification not found" });
    }

    // ตรวจสอบสิทธิการเข้าถึง
    if (notification.userId !== userId) {
      return res.status(403).json({ error: "Unauthorized" });
    }

    // ทำเครื่องหมายว่าอ่านแล้ว
    const updated = await prisma.notification.update({
      where: { id: notificationId },
      data: { read: true },
    });

    res.json({
      message: "Notification marked as read",
      notification: updated,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

/**
 * PATCH /api/connector/notifications/read-all
 * ทำเครื่องหมายการแจ้งเตือนทั้งหมดว่าอ่านแล้ว
 */
export const markAllNotificationsRead = async (req, res) => {
  try {
    const userId = req.user.id;

    const result = await prisma.notification.updateMany({
      where: { userId, read: false },
      data: { read: true },
    });

    res.json({
      message: "All notifications marked as read",
      updatedCount: result.count,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
