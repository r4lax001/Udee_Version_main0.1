import prisma from "../../config/prisma.js";

/**
 * POST /api/connector/favorites/:propertyId
 * เพิ่มหรือลบ favorite (toggle)
 */
export const toggleFavorite = async (req, res) => {
  try {
    const propertyId = Number.parseInt(req.params.propertyId, 10);
    const userId = req.user.id;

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

    // ตรวจสอบว่า favorite มีอยู่หรือไม่
    const existing = await prisma.favorite.findUnique({
      where: {
        userId_propertyId: { userId, propertyId },
      },
    });

    if (existing) {
      // ถ้ามี ให้ลบออก
      await prisma.favorite.delete({
        where: {
          userId_propertyId: { userId, propertyId },
        },
      });
      const favoritesCount = await prisma.favorite.count({ where: { propertyId } });
      return res.json({ message: "Favorite removed", isFavorited: false, liked: false, favoritesCount });
    } else {
      // ถ้าไม่มี ให้เพิ่มเข้า
      await prisma.favorite.create({
        data: { userId, propertyId },
      });
      const favoritesCount = await prisma.favorite.count({ where: { propertyId } });
      return res.json({ message: "Favorite added", isFavorited: true, liked: true, favoritesCount });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

/**
 * GET /api/connector/favorites
 * ดึง favorites ของผู้ใช้ปัจจุบัน
 */
export const getUserFavorites = async (req, res) => {
  try {
    const userId = req.user.id;

    const favorites = await prisma.favorite.findMany({
      where: {
        userId,
        property: { deletedAt: null },
      },
      include: {
        property: {
          include: {
            owner: {
              select: { id: true, name: true, email: true, phone: true, avatar: true },
            },
            _count: {
              select: { favorites: true, inquiries: true, reviews: true },
            },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    // แปลงเป็น response format
    const favoritesList = favorites.map((fav) => ({
      ...fav.property,
      price: Number(fav.property.price),
      images: fav.property.images ? JSON.parse(fav.property.images) : [],
      favoritesCount: fav.property._count.favorites,
      inquiriesCount: fav.property._count.inquiries,
      reviewsCount: fav.property._count.reviews,
    }));

    res.json({
      total: favoritesList.length,
      favorites: favoritesList,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
