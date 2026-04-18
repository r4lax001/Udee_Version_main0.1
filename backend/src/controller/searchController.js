import prisma from "../config/prisma.js";

// ============================================================
// OPERATOR 1: CONNECT
// GET /api/search/connect
// เชื่อมต่อระบบค้นหา: คืนค่า saved searches ของ user + สถิติยอดนิยม
// ============================================================
export const connectSearch = async (req, res) => {
  try {
    const token = req.headers.authorization?.split(" ")[1];
    let userId = null;

    if (token) {
      try {
        const jwt = (await import("jsonwebtoken")).default;
        const decoded = jwt.verify(token, process.env.JWT_SECRET || "my_super_secret_jwt_key_12345");
        userId = decoded.id || decoded.userId || null;
      } catch {
        // token invalid – ไม่ผิดพลาด แค่ไม่มี userId
      }
    }

    const [topQueries, topTypes, savedSearches] = await Promise.all([
      // Top 5 คำค้นหายอดนิยม
      prisma.searchLog.groupBy({
        by: ["query"],
        where: { query: { not: null } },
        _count: { query: true },
        orderBy: { _count: { query: "desc" } },
        take: 5,
      }),
      // Top 5 ประเภทอสังหาฯ ที่ค้นหามากสุด
      prisma.searchLog.groupBy({
        by: ["propertyType"],
        where: { propertyType: { not: null } },
        _count: { propertyType: true },
        orderBy: { _count: { propertyType: "desc" } },
        take: 5,
      }),
      // Saved searches ของ user (ถ้า login)
      userId
        ? prisma.savedSearch.findMany({
            where: { userId },
            orderBy: { updatedAt: "desc" },
            take: 10,
          })
        : [],
    ]);

    res.json({
      success: true,
      data: {
        topQueries: topQueries.map((r) => ({ query: r.query, count: r._count.query })),
        topTypes: topTypes.map((r) => ({
          type: r.propertyType,
          count: r._count.propertyType,
        })),
        savedSearches,
        isLoggedIn: Boolean(userId),
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// ============================================================
// MY HISTORY: GET /api/search/my-history
// ดึงประวัติการค้นหาของผู้ใช้ที่ login อยู่
// ============================================================
export const getMySearchHistory = async (req, res) => {
  try {
    const userId = req.user.id;

    const logs = await prisma.searchLog.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: 30,
    });

    res.json({ total: logs.length, logs });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// ============================================================
// OPERATOR 2: SELECT
// GET /api/search
// ดึงประวัติการค้นหา (SearchLog) และ Saved Searches
// Query params: ?type=log|saved&userId=&page=&limit=
// ============================================================
export const selectSearch = async (req, res) => {
  try {
    const { type = "log", page = "1", limit = "20" } = req.query;
    const safePage = Math.max(parseInt(page, 10) || 1, 1);
    const safeLimit = Math.min(Math.max(parseInt(limit, 10) || 20, 1), 100);

    if (type === "saved") {
      // ต้องมี token
      const token = req.headers.authorization?.split(" ")[1];
      if (!token) return res.status(401).json({ success: false, error: "Unauthorized" });

      const jwt = (await import("jsonwebtoken")).default;
      let userId;
      try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET || "my_super_secret_jwt_key_12345");
        userId = decoded.id || decoded.userId;
      } catch {
        return res.status(401).json({ success: false, error: "Invalid token" });
      }

      const [total, items] = await Promise.all([
        prisma.savedSearch.count({ where: { userId } }),
        prisma.savedSearch.findMany({
          where: { userId },
          orderBy: { updatedAt: "desc" },
          skip: (safePage - 1) * safeLimit,
          take: safeLimit,
        }),
      ]);

      return res.json({
        success: true,
        data: items,
        pagination: {
          page: safePage,
          limit: safeLimit,
          total,
          totalPages: Math.ceil(total / safeLimit),
        },
      });
    }

    // type === "log" – ไม่ต้อง login, ดูรวม (admin) หรือ public stats
    const [total, items] = await Promise.all([
      prisma.searchLog.count(),
      prisma.searchLog.findMany({
        orderBy: { createdAt: "desc" },
        skip: (safePage - 1) * safeLimit,
        take: safeLimit,
        include: {
          user: { select: { id: true, name: true, email: true } },
        },
      }),
    ]);

    res.json({
      success: true,
      data: items,
      pagination: {
        page: safePage,
        limit: safeLimit,
        total,
        totalPages: Math.ceil(total / safeLimit),
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// ============================================================
// OPERATOR 3: INSERT
// POST /api/search
// บันทึกการค้นหา (SearchLog) หรือสร้าง SavedSearch
// Body: { mode: "log"|"save", name?, query?, propertyType?, ... }
// ============================================================
export const insertSearch = async (req, res) => {
  try {
    const {
      mode = "log",
      name,
      query,
      propertyType,
      listingType,
      minPrice,
      maxPrice,
      minArea,
      maxArea,
      bedrooms,
      bathrooms,
      station,
      results = 0,
    } = req.body;

    // ดึง userId จาก token (optional)
    let userId = null;
    const token = req.headers.authorization?.split(" ")[1];
    if (token) {
      try {
        const jwt = (await import("jsonwebtoken")).default;
        const decoded = jwt.verify(token, process.env.JWT_SECRET || "my_super_secret_jwt_key_12345");
        userId = decoded.id || decoded.userId || null;
      } catch {
        // ไม่มี userId
      }
    }

    const numOrNull = (v) => {
      if (v === undefined || v === null || v === "") return null;
      const n = Number(v);
      return isNaN(n) ? null : n;
    };

    if (mode === "save") {
      if (!userId) return res.status(401).json({ success: false, error: "ต้องเข้าสู่ระบบก่อน" });
      if (!name?.trim()) return res.status(400).json({ success: false, error: "กรุณาระบุชื่อการค้นหา" });

      const saved = await prisma.savedSearch.create({
        data: {
          name: name.trim(),
          query: query || null,
          propertyType: propertyType || null,
          listingType: listingType || null,
          minPrice: numOrNull(minPrice),
          maxPrice: numOrNull(maxPrice),
          minArea: numOrNull(minArea),
          maxArea: numOrNull(maxArea),
          bedrooms: numOrNull(bedrooms) !== null ? Math.round(numOrNull(bedrooms)) : null,
          bathrooms: numOrNull(bathrooms) !== null ? Math.round(numOrNull(bathrooms)) : null,
          station: station || null,
          userId,
        },
      });

      return res.status(201).json({ success: true, data: saved });
    }

    // mode === "log"
    const log = await prisma.searchLog.create({
      data: {
        query: query || null,
        propertyType: propertyType || null,
        listingType: listingType || null,
        minPrice: numOrNull(minPrice),
        maxPrice: numOrNull(maxPrice),
        minArea: numOrNull(minArea),
        maxArea: numOrNull(maxArea),
        bedrooms: numOrNull(bedrooms) !== null ? Math.round(numOrNull(bedrooms)) : null,
        bathrooms: numOrNull(bathrooms) !== null ? Math.round(numOrNull(bathrooms)) : null,
        station: station || null,
        results: parseInt(results, 10) || 0,
        userId,
      },
    });

    res.status(201).json({ success: true, data: log });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// ============================================================
// OPERATOR 4: UPDATE
// PATCH /api/search/:id
// อัพเดท SavedSearch (ต้องเป็นเจ้าของ)
// ============================================================
export const updateSearch = async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) return res.status(400).json({ success: false, error: "Invalid id" });

    const token = req.headers.authorization?.split(" ")[1];
    if (!token) return res.status(401).json({ success: false, error: "Unauthorized" });

    const jwt = (await import("jsonwebtoken")).default;
    let userId;
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET || "my_super_secret_jwt_key_12345");
      userId = decoded.id || decoded.userId;
    } catch {
      return res.status(401).json({ success: false, error: "Invalid token" });
    }

    const existing = await prisma.savedSearch.findUnique({ where: { id } });
    if (!existing) return res.status(404).json({ success: false, error: "ไม่พบการค้นหาที่บันทึกไว้" });
    if (existing.userId !== userId) return res.status(403).json({ success: false, error: "ไม่มีสิทธิ์แก้ไข" });

    const {
      name,
      query,
      propertyType,
      listingType,
      minPrice,
      maxPrice,
      minArea,
      maxArea,
      bedrooms,
      bathrooms,
      station,
    } = req.body;

    const numOrNull = (v) => {
      if (v === undefined || v === null || v === "") return null;
      const n = Number(v);
      return isNaN(n) ? null : n;
    };

    const updateData = {};
    if (name !== undefined) updateData.name = name.trim();
    if (query !== undefined) updateData.query = query || null;
    if (propertyType !== undefined) updateData.propertyType = propertyType || null;
    if (listingType !== undefined) updateData.listingType = listingType || null;
    if (minPrice !== undefined) updateData.minPrice = numOrNull(minPrice);
    if (maxPrice !== undefined) updateData.maxPrice = numOrNull(maxPrice);
    if (minArea !== undefined) updateData.minArea = numOrNull(minArea);
    if (maxArea !== undefined) updateData.maxArea = numOrNull(maxArea);
    if (bedrooms !== undefined) updateData.bedrooms = numOrNull(bedrooms) !== null ? Math.round(numOrNull(bedrooms)) : null;
    if (bathrooms !== undefined) updateData.bathrooms = numOrNull(bathrooms) !== null ? Math.round(numOrNull(bathrooms)) : null;
    if (station !== undefined) updateData.station = station || null;

    const updated = await prisma.savedSearch.update({
      where: { id },
      data: updateData,
    });

    res.json({ success: true, data: updated });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// ============================================================
// OPERATOR 5: DELETE
// DELETE /api/search/:id
// ลบ SavedSearch (ต้องเป็นเจ้าของ)
// ============================================================
export const deleteSearch = async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) return res.status(400).json({ success: false, error: "Invalid id" });

    const token = req.headers.authorization?.split(" ")[1];
    if (!token) return res.status(401).json({ success: false, error: "Unauthorized" });

    const jwt = (await import("jsonwebtoken")).default;
    let userId;
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET || "my_super_secret_jwt_key_12345");
      userId = decoded.id || decoded.userId;
    } catch {
      return res.status(401).json({ success: false, error: "Invalid token" });
    }

    const existing = await prisma.savedSearch.findUnique({ where: { id } });
    if (!existing) return res.status(404).json({ success: false, error: "ไม่พบการค้นหาที่บันทึกไว้" });
    if (existing.userId !== userId) return res.status(403).json({ success: false, error: "ไม่มีสิทธิ์ลบ" });

    await prisma.savedSearch.delete({ where: { id } });

    res.json({ success: true, message: "ลบการค้นหาสำเร็จ" });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};
