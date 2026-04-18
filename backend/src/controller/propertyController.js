import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import prisma from "../config/prisma.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PROPERTY_TYPES = ["HOUSE", "CONDO", "APARTMENT", "TOWNHOUSE", "LAND", "COMMERCIAL"];
const PROPERTY_STATUSES = ["AVAILABLE", "SOLD", "RENTED", "PENDING"];
const LISTING_TYPES = ["SELL", "RENT", "SELL_AND_RENT"];

const toNumberOrNull = (value) => {
  if (value === undefined || value === null || value === "") return null;
  const parsed = Number(value);
  return Number.isNaN(parsed) ? null : parsed;
};

// ขอบเขตของ Decimal(15, 2) ใน schema.prisma → ค่ามากสุด 9,999,999,999,999.99
const MAX_DECIMAL_15_2 = 9999999999999.99;

const toIntegerOrNull = (value) => {
  if (value === undefined || value === null || value === "") return null;
  const parsed = Number.parseInt(value, 10);
  return Number.isNaN(parsed) ? null : parsed;
};

const toBooleanOrNull = (value) => {
  if (value === undefined || value === null || value === "") return null;
  if (typeof value === "boolean") return value;
  if (typeof value === "string") {
    if (value.toLowerCase() === "true") return true;
    if (value.toLowerCase() === "false") return false;
  }
  return null;
};

const extractViewerId = (req) => {
  const value = req.headers["x-user-id"];
  const parsed = Number.parseInt(value, 10);
  return Number.isNaN(parsed) ? null : parsed;
};

const parseImages = (images) => {
  if (!images) return [];
  if (Array.isArray(images)) return images;
  if (typeof images !== "string") return [];
  try {
    const parsed = JSON.parse(images);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const parseDocuments = (documents) => {
  if (!documents) return [];
  if (Array.isArray(documents)) return documents;
  if (typeof documents !== "string") return [];
  try {
    const parsed = JSON.parse(documents);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const deleteImageFiles = (images) => {
  for (const imagePath of images) {
    const relativePath = imagePath.startsWith("/") ? imagePath.slice(1) : imagePath;
    const fullPath = path.join(__dirname, "..", "..", relativePath);
    if (fs.existsSync(fullPath)) {
      fs.unlinkSync(fullPath);
    }
  }
};

const toResponseProperty = (property) => {
  const base = {
    ...property,
    price: Number(property.price),
    images: parseImages(property.images),
    documents: parseDocuments(property.documents),
  };

  if (property._count) {
    base.favoritesCount = property._count.favorites ?? 0;
    base.inquiriesCount = property._count.inquiries ?? 0;
    base.reviewsCount = property._count.reviews ?? 0;
  }

  return base;
};

const buildPropertyData = ({ body, ownerId, images, documents, isCreate }) => {
  const data = {};

  if (isCreate || body.title !== undefined) data.title = body.title;
  if (isCreate || body.description !== undefined) data.description = body.description;

  if (isCreate || body.price !== undefined) {
    const price = toNumberOrNull(body.price);
    if (price === null) {
      throw new Error("INVALID_PRICE");
    }
    if (price < 0 || price > MAX_DECIMAL_15_2) {
      throw new Error("PRICE_OUT_OF_RANGE");
    }
    data.price = price;
  }

  if (isCreate || body.type !== undefined) {
    const type = String(body.type || "").toUpperCase();
    if (!PROPERTY_TYPES.includes(type)) {
      throw new Error("INVALID_TYPE");
    }
    data.type = type;
  }

  if (body.status !== undefined) {
    const status = String(body.status || "").toUpperCase();
    if (!PROPERTY_STATUSES.includes(status)) {
      throw new Error("INVALID_STATUS");
    }
    data.status = status;
  }

  if (isCreate || body.address !== undefined) data.address = body.address;
  if (isCreate || body.city !== undefined) data.city = body.city;
  if (isCreate || body.province !== undefined) data.province = body.province;

  if (body.listingType !== undefined) {
    const lt = String(body.listingType || "").toUpperCase();
    if (LISTING_TYPES.includes(lt)) data.listingType = lt;
  }

  if (body.rentPrice !== undefined) {
    const rentPrice = toNumberOrNull(body.rentPrice);
    if (rentPrice !== null && (rentPrice < 0 || rentPrice > MAX_DECIMAL_15_2)) {
      throw new Error("PRICE_OUT_OF_RANGE");
    }
    data.rentPrice = rentPrice;
  }

  if (body.bedrooms !== undefined) data.bedrooms = toIntegerOrNull(body.bedrooms);
  if (body.bathrooms !== undefined) data.bathrooms = toIntegerOrNull(body.bathrooms);
  if (body.area !== undefined) data.area = toNumberOrNull(body.area);
  if (body.latitude !== undefined) data.latitude = toNumberOrNull(body.latitude);
  if (body.longitude !== undefined) data.longitude = toNumberOrNull(body.longitude);

  if (body.contactName !== undefined) data.contactName = body.contactName;
  if (body.phone !== undefined) data.phone = body.phone;
  if (body.email !== undefined) data.email = body.email;
  if (body.lineId !== undefined) data.lineId = body.lineId;

  const featured = toBooleanOrNull(body.featured);
  if (featured !== null) data.featured = featured;

  if (images) {
    data.images = JSON.stringify(images);
  }
  if (documents !== undefined) {
    data.documents = JSON.stringify(documents);
  } else if (body.documents !== undefined) {
    data.documents = JSON.stringify(body.documents);
  }

  if (isCreate) {
    data.ownerId = ownerId;
    if (!data.status) {
      data.status = "PENDING";
    }
  }

  return data;
};

const groupFilesByField = (files) => {
  if (!files) return {};
  if (Array.isArray(files)) {
    return files.reduce((acc, file) => {
      const field = file.fieldname || "unknown";
      acc[field] = acc[field] || [];
      acc[field].push(file);
      return acc;
    }, {});
  }
  return files;
};

const getFilePaths = (files) => {
  if (!files) return [];
  if (Array.isArray(files)) {
    return files.map((file) => `/uploads/${file.filename}`);
  }
  return [];
};

export const createProperty = async (req, res) => {
  try {
    const groupedFiles = groupFilesByField(req.files);
    const uploadedImages = getFilePaths(groupedFiles.images || groupedFiles.image);
    const uploadedDocuments = getFilePaths(groupedFiles.documents || groupedFiles.document);

    const data = buildPropertyData({
      body: req.body,
      ownerId: req.user.id,
      images: uploadedImages,
      documents: uploadedDocuments,
      isCreate: true,
    });

    const notificationText = data.status === "PENDING"
      ? `ประกาศ "${data.title}" ของคุณถูกส่งรออนุมัติ`
      : `ประกาศ "${data.title}" ของคุณได้รับการเผยแพร่แล้ว`;

    console.log(`[createProperty] userId=${req.user.id} notificationText="${notificationText}"`);
    const [created] = await prisma.$transaction([
      prisma.property.create({
        data,
        include: {
          owner: {
            select: { id: true, name: true, email: true, phone: true, avatar: true },
          },
          _count: {
            select: { favorites: true, inquiries: true, reviews: true },
          },
        },
      }),
      prisma.notification.create({
        data: {
          userId: req.user.id,
          text: notificationText,
        },
      }),
    ]);
    console.log(`[createProperty] property created id=${created.id}, notification created for userId=${req.user.id}`);

    res.status(201).json(toResponseProperty(created));
  } catch (error) {
    if (error.message === "INVALID_TYPE") {
      return res.status(400).json({ error: "Invalid property type" });
    }
    if (error.message === "INVALID_STATUS") {
      return res.status(400).json({ error: "Invalid property status" });
    }
    if (error.message === "INVALID_PRICE") {
      return res.status(400).json({ error: "Price must be a valid number" });
    }
    if (error.message === "PRICE_OUT_OF_RANGE") {
      return res.status(400).json({ error: `ราคาต้องไม่เกิน ${MAX_DECIMAL_15_2.toLocaleString()} บาท (และไม่ติดลบ)` });
    }
    console.error(`[createProperty] ERROR:`, error);
    res.status(500).json({ error: error.message });
  }
};

export const updateProperty = async (req, res) => {
  try {
    const propertyId = Number.parseInt(req.params.id, 10);
    if (Number.isNaN(propertyId)) {
      return res.status(400).json({ error: "Invalid property id" });
    }

    const existing = await prisma.property.findUnique({
      where: { id: propertyId },
    });

    if (!existing) {
      return res.status(404).json({ error: "Property not found" });
    }

    const isOwner = existing.ownerId === req.user.id;
    const isAdmin = req.user.role === "ADMIN";
    if (!isOwner && !isAdmin) {
      return res.status(403).json({ error: "Unauthorized" });
    }

    const currentImages = parseImages(existing.images);
    const currentDocuments = parseDocuments(existing.documents);
    let removeImages = [];
    let removeDocuments = [];
    if (req.body.removeImages) {
      removeImages = parseImages(req.body.removeImages);
    }
    if (req.body.removeDocuments) {
      removeDocuments = parseDocuments(req.body.removeDocuments);
    }

    const replaceImages = String(req.body.replaceImages || "").toLowerCase() === "true";
    const replaceDocuments = String(req.body.replaceDocuments || "").toLowerCase() === "true";
    const baseImages = replaceImages
      ? []
      : currentImages.filter((img) => !removeImages.includes(img));
    const baseDocuments = replaceDocuments
      ? []
      : currentDocuments.filter((doc) => !removeDocuments.includes(doc));

    const groupedFiles = groupFilesByField(req.files);
    const uploadedImages = getFilePaths(groupedFiles.images || groupedFiles.image);
    const uploadedDocuments = getFilePaths(groupedFiles.documents || groupedFiles.document);
    const mergedImages = [...baseImages, ...uploadedImages];
    const mergedDocuments = [...baseDocuments, ...uploadedDocuments];

    const data = buildPropertyData({
      body: req.body,
      images: mergedImages,
      documents: mergedDocuments,
      isCreate: false,
    });

    const updated = await prisma.property.update({
      where: { id: propertyId },
      data,
      include: {
        owner: {
          select: { id: true, name: true, email: true, phone: true, avatar: true },
        },
        _count: {
          select: { favorites: true, inquiries: true, reviews: true },
        },
      },
    });

    if (removeImages.length > 0 || replaceImages) {
      const toDelete = replaceImages ? currentImages : removeImages;
      deleteImageFiles(toDelete);
    }

    res.json(toResponseProperty(updated));
  } catch (error) {
    if (error.message === "INVALID_TYPE") {
      return res.status(400).json({ error: "Invalid property type" });
    }
    if (error.message === "INVALID_STATUS") {
      return res.status(400).json({ error: "Invalid property status" });
    }
    if (error.message === "INVALID_PRICE") {
      return res.status(400).json({ error: "Price must be a valid number" });
    }
    if (error.message === "PRICE_OUT_OF_RANGE") {
      return res.status(400).json({ error: `ราคาต้องไม่เกิน ${MAX_DECIMAL_15_2.toLocaleString()} บาท (และไม่ติดลบ)` });
    }
    res.status(500).json({ error: error.message });
  }
};

export const deleteProperty = async (req, res) => {
  try {
    const propertyId = Number.parseInt(req.params.id, 10);
    if (Number.isNaN(propertyId)) {
      return res.status(400).json({ error: "Invalid property id" });
    }

    const existing = await prisma.property.findUnique({
      where: { id: propertyId },
    });

    if (!existing) {
      return res.status(404).json({ error: "Property not found" });
    }

    const isOwner = existing.ownerId === req.user.id;
    const isAdmin = req.user.role === "ADMIN";
    if (!isOwner && !isAdmin) {
      return res.status(403).json({ error: "Unauthorized" });
    }

    await prisma.$transaction([
      prisma.favorite.deleteMany({ where: { propertyId } }),
      prisma.inquiry.deleteMany({ where: { propertyId } }),
      prisma.review.deleteMany({ where: { propertyId } }),
      prisma.property.delete({ where: { id: propertyId } }),
    ]);

    deleteImageFiles(parseImages(existing.images));
    res.json({ message: "Property deleted" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const getAllProperties = async (req, res) => {
  try {
    const {
      search,
      type,
      status,
      city,
      province,
      featured,
      ownerId,
      minPrice,
      maxPrice,
      minArea,
      maxArea,
      bedrooms,
      bathrooms,
      listingType,
      sort = "latest",
      page = "1",
      limit = "12",
      excludeId,
    } = req.query;

    const safePage = Math.max(Number.parseInt(page, 10) || 1, 1);
    const safeLimit = Math.min(Math.max(Number.parseInt(limit, 10) || 12, 1), 50);

    const where = { deletedAt: null };

    if (status) {
      const upperStatus = String(status).toUpperCase();
      if (!PROPERTY_STATUSES.includes(upperStatus)) {
        return res.status(400).json({ error: "Invalid property status" });
      }
      where.status = upperStatus;
    } else {
      where.status = "AVAILABLE";
    }

    if (search) {
      where.OR = [
        { title: { contains: search } },
        { description: { contains: search } },
        { address: { contains: search } },
        { city: { contains: search } },
        { province: { contains: search } },
      ];
    }

    if (type) {
      const upperType = String(type).toUpperCase();
      if (!PROPERTY_TYPES.includes(upperType)) {
        return res.status(400).json({ error: "Invalid property type" });
      }
      where.type = upperType;
    }

    if (city) where.city = { contains: city };
    if (province) where.province = { contains: province };

    const featuredBool = toBooleanOrNull(featured);
    if (featuredBool !== null) where.featured = featuredBool;

    const ownerIdNum = toIntegerOrNull(ownerId);
    if (ownerIdNum !== null) where.ownerId = ownerIdNum;

    const excludeIdNum = toIntegerOrNull(excludeId);
    if (excludeIdNum !== null) {
      where.id = { not: excludeIdNum };
    }

    const minPriceNum = toNumberOrNull(minPrice);
    const maxPriceNum = toNumberOrNull(maxPrice);
    if (minPriceNum !== null || maxPriceNum !== null) {
      where.price = {};
      if (minPriceNum !== null) where.price.gte = minPriceNum;
      if (maxPriceNum !== null) where.price.lte = maxPriceNum;
    }

    const minAreaNum = toNumberOrNull(minArea);
    const maxAreaNum = toNumberOrNull(maxArea);
    if (minAreaNum !== null || maxAreaNum !== null) {
      where.area = {};
      if (minAreaNum !== null) where.area.gte = minAreaNum;
      if (maxAreaNum !== null) where.area.lte = maxAreaNum;
    }

    const bedroomsNum = toIntegerOrNull(bedrooms);
    if (bedroomsNum !== null) where.bedrooms = { gte: bedroomsNum };

    const bathroomsNum = toIntegerOrNull(bathrooms);
    if (bathroomsNum !== null) where.bathrooms = { gte: bathroomsNum };

    // listingType: "rent" → status RENTED, "buy" → status AVAILABLE (override status filter)
    if (listingType && !status) {
      if (listingType.toLowerCase() === "rent") {
        where.status = { in: ["AVAILABLE", "RENTED"] };
      } else if (listingType.toLowerCase() === "buy") {
        where.status = "AVAILABLE";
      }
    }

    const orderByMap = {
      latest: [{ createdAt: "desc" }],
      oldest: [{ createdAt: "asc" }],
      priceAsc: [{ price: "asc" }],
      priceDesc: [{ price: "desc" }],
      mostViewed: [{ views: "desc" }],
      featured: [{ featured: "desc" }, { createdAt: "desc" }],
    };

    const orderBy = orderByMap[sort] || orderByMap.latest;

    const [total, properties] = await Promise.all([
      prisma.property.count({ where }),
      prisma.property.findMany({
        where,
        include: {
          owner: {
            select: { id: true, name: true, avatar: true, phone: true },
          },
          _count: {
            select: { favorites: true, inquiries: true, reviews: true },
          },
        },
        orderBy,
        skip: (safePage - 1) * safeLimit,
        take: safeLimit,
      }),
    ]);

    res.json({
      items: properties.map(toResponseProperty),
      pagination: {
        page: safePage,
        limit: safeLimit,
        total,
        totalPages: Math.ceil(total / safeLimit),
      },
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const getPropertyById = async (req, res) => {
  try {
    const propertyId = Number.parseInt(req.params.id, 10);
    if (Number.isNaN(propertyId)) {
      return res.status(400).json({ error: "Invalid property id" });
    }

    const property = await prisma.property.findUnique({
      where: { id: propertyId },
      include: {
        owner: {
          select: { id: true, name: true, email: true, phone: true, avatar: true },
        },
        _count: {
          select: { favorites: true, inquiries: true, reviews: true },
        },
      },
    });

    if (!property || property.deletedAt) {
      return res.status(404).json({ error: "Property not found" });
    }

    const viewerId = extractViewerId(req);
    let views = property.views;
    if (viewerId !== property.ownerId) {
      const updated = await prisma.property.update({
        where: { id: propertyId },
        data: { views: { increment: 1 } },
        select: { views: true },
      });
      views = updated.views;
    }

    let isFavorited = false;
    if (viewerId) {
      const favorite = await prisma.favorite.findUnique({
        where: {
          userId_propertyId: {
            userId: viewerId,
            propertyId,
          },
        },
      });
      isFavorited = Boolean(favorite);
    }

    res.json({
      ...toResponseProperty({ ...property, views }),
      isFavorited,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const toggleFavorite = async (req, res) => {
  try {
    const propertyId = Number.parseInt(req.params.id, 10);
    if (Number.isNaN(propertyId)) {
      return res.status(400).json({ error: "Invalid property id" });
    }

    const exists = await prisma.property.findUnique({ where: { id: propertyId } });
    if (!exists) {
      return res.status(404).json({ error: "Property not found" });
    }

    const uniqueWhere = {
      userId_propertyId: {
        userId: req.user.id,
        propertyId,
      },
    };

    const existing = await prisma.favorite.findUnique({ where: uniqueWhere });
    let liked;
    if (existing) {
      await prisma.favorite.delete({ where: uniqueWhere });
      liked = false;
    } else {
      await prisma.favorite.create({
        data: {
          userId: req.user.id,
          propertyId,
        },
      });
      liked = true;
    }

    const favoritesCount = await prisma.favorite.count({ where: { propertyId } });
    res.json({ liked, favoritesCount });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const createInquiry = async (req, res) => {
  try {
    const propertyId = Number.parseInt(req.params.id, 10);
    if (Number.isNaN(propertyId)) {
      return res.status(400).json({ error: "Invalid property id" });
    }

    const message = String(req.body.message || "").trim();
    if (!message) {
      return res.status(400).json({ error: "Inquiry message is required" });
    }

    const property = await prisma.property.findUnique({ where: { id: propertyId } });
    if (!property) {
      return res.status(404).json({ error: "Property not found" });
    }

    const inquiry = await prisma.inquiry.create({
      data: {
        message,
        userId: req.user.id,
        propertyId,
      },
    });

    res.status(201).json(inquiry);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
export const updatePropertyStatus = async (req, res) => {
  try {
    const propertyId = Number.parseInt(req.params.id, 10);
    if (Number.isNaN(propertyId)) {
      return res.status(400).json({ error: "Invalid property id" });
    }

    const status = String(req.body.status || "").toUpperCase();
    if (!PROPERTY_STATUSES.includes(status)) {
      return res.status(400).json({ error: `Invalid status. Must be one of: ${PROPERTY_STATUSES.join(", ")}` });
    }

    const existing = await prisma.property.findUnique({ where: { id: propertyId } });
    if (!existing) {
      return res.status(404).json({ error: "Property not found" });
    }

    const isOwner = existing.ownerId === req.user.id;
    const isAdmin = req.user.role === "ADMIN";
    if (!isOwner && !isAdmin) {
      return res.status(403).json({ error: "Unauthorized" });
    }

    const updated = await prisma.property.update({
      where: { id: propertyId },
      data: { status },
      select: { id: true, status: true, updatedAt: true },
    });

    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const getSimilarProperties = async (req, res) => {
  try {
    const propertyId = Number.parseInt(req.params.id, 10);
    if (Number.isNaN(propertyId)) {
      return res.status(400).json({ error: "Invalid property id" });
    }

    const property = await prisma.property.findUnique({
      where: { id: propertyId },
      select: { type: true, city: true },
    });
    if (!property) {
      return res.status(404).json({ error: "Property not found" });
    }

    const similar = await prisma.property.findMany({
      where: {
        id: { not: propertyId },
        type: property.type,
        city: property.city,
        status: "AVAILABLE",
        deletedAt: null,
      },
      include: {
        owner: { select: { id: true, name: true, avatar: true } },
        _count: { select: { favorites: true } },
      },
      orderBy: { views: "desc" },
      take: 6,
    });

    res.json(similar.map(toResponseProperty));
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const getNearbyProperties = async (req, res) => {
  try {
    const { lat, lng, radius = 10 } = req.query;
    if (!lat || !lng) {
      return res.status(400).json({ success: false, message: "กรุณาระบุพิกัด lat และ lng" });
    }
    const latitude = parseFloat(lat);
    const longitude = parseFloat(lng);
    const radiusKm = parseFloat(radius);
    const nearbyProperties = await prisma.$queryRaw`
      SELECT id, title, price, type, address, city, province,
             latitude, longitude, images,
             ( 6371 * acos( cos( radians(${latitude}) )
             * cos( radians( latitude ) )
             * cos( radians( longitude ) - radians(${longitude}) )
             + sin( radians(${latitude}) )
             * sin( radians( latitude ) ) ) ) AS distance
      FROM Property
      WHERE deletedAt IS NULL
      HAVING distance < ${radiusKm}
      ORDER BY distance ASC
      LIMIT 20;
    `;
    return res.status(200).json({ success: true, data: nearbyProperties });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Server Error", error: error.message });
  }
};

export const getMarketTrends = async (_req, res) => {
  try {
    const [trendsByType, trendsByProvince] = await Promise.all([
      prisma.property.groupBy({
        by: ["type"],
        where: { deletedAt: null },
        _avg: { price: true },
        _count: { id: true },
        orderBy: { _count: { id: "desc" } },
      }),
      prisma.property.groupBy({
        by: ["province"],
        where: { deletedAt: null },
        _avg: { price: true },
        _count: { id: true },
        orderBy: { _count: { id: "desc" } },
      }),
    ]);
    return res.status(200).json({
      success: true,
      data: { typeAnalysis: trendsByType, provinceAnalysis: trendsByProvince },
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Server Error", error: error.message });
  }
};

/**
 * PATCH /api/properties/:id/request-delete
 * เจ้าของประกาศส่งคำขอลบ → ตั้ง deletionRequested = true
 * Admin จะต้องยืนยันก่อนถึงจะลบจริง
 */
export const requestDeleteProperty = async (req, res) => {
  try {
    const propertyId = Number.parseInt(req.params.id, 10);
    if (Number.isNaN(propertyId)) {
      return res.status(400).json({ error: "Invalid property id" });
    }

    const property = await prisma.property.findUnique({
      where: { id: propertyId },
    });

    if (!property || property.deletedAt) {
      return res.status(404).json({ error: "Property not found" });
    }

    if (property.ownerId !== req.user.id) {
      return res.status(403).json({ error: "Forbidden: not the owner" });
    }

    if (property.deletionRequested) {
      return res.status(400).json({ error: "Deletion already requested" });
    }

    const [updated] = await prisma.$transaction([
      prisma.property.update({
        where: { id: propertyId },
        data: { deletionRequested: true },
      }),
      prisma.notification.create({
        data: {
          userId: property.ownerId,
          text: `ประกาศ "${property.title}" ของคุณถูกส่งรอการลบ`,
        },
      }),
    ]);

    res.json({ message: "Deletion request submitted, awaiting admin approval", property: updated });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

/**
 * PATCH /api/properties/:id/cancel-delete-request
 * เจ้าของประกาศยกเลิกคำขอลบ
 */
export const cancelDeleteRequest = async (req, res) => {
  try {
    const propertyId = Number.parseInt(req.params.id, 10);
    if (Number.isNaN(propertyId)) {
      return res.status(400).json({ error: "Invalid property id" });
    }

    const property = await prisma.property.findUnique({ where: { id: propertyId } });

    if (!property || property.deletedAt) {
      return res.status(404).json({ error: "Property not found" });
    }

    if (property.ownerId !== req.user.id) {
      return res.status(403).json({ error: "Forbidden: not the owner" });
    }

    await prisma.property.update({
      where: { id: propertyId },
      data: { deletionRequested: false },
    });

    res.json({ message: "Deletion request cancelled" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

/**
 * PATCH /api/properties/:id/request-update
 * เจ้าของส่งคำขอแก้ไข → เก็บข้อมูลที่ต้องการแก้ไขใน pendingUpdate
 * Admin ต้องอนุมัติก่อนถึงจะแก้ไขจริง
 */
export const requestUpdateProperty = async (req, res) => {
  try {
    const propertyId = Number.parseInt(req.params.id, 10);
    if (Number.isNaN(propertyId)) {
      return res.status(400).json({ error: "Invalid property id" });
    }

    const property = await prisma.property.findUnique({ where: { id: propertyId } });
    if (!property || property.deletedAt) {
      return res.status(404).json({ error: "Property not found" });
    }
    if (property.ownerId !== req.user.id) {
      return res.status(403).json({ error: "Forbidden: not the owner" });
    }

    const { title, description, price, rentPrice, bedrooms, bathrooms, area, status } = req.body;
    const pendingUpdate = {};
    if (title !== undefined && title !== null && title !== '') pendingUpdate.title = String(title);
    if (description !== undefined && description !== null) pendingUpdate.description = String(description);
    if (price !== undefined && price !== null && price !== '') {
      const p = parseFloat(price);
      if (Number.isNaN(p) || p < 0 || p > MAX_DECIMAL_15_2) {
        return res.status(400).json({ error: `ราคาต้องไม่เกิน ${MAX_DECIMAL_15_2.toLocaleString()} บาท (และไม่ติดลบ)` });
      }
      pendingUpdate.price = p;
    }
    if (rentPrice !== undefined && rentPrice !== null && rentPrice !== '') {
      const rp = parseFloat(rentPrice);
      if (Number.isNaN(rp) || rp < 0 || rp > MAX_DECIMAL_15_2) {
        return res.status(400).json({ error: `ราคาเช่าต้องไม่เกิน ${MAX_DECIMAL_15_2.toLocaleString()} บาท (และไม่ติดลบ)` });
      }
      pendingUpdate.rentPrice = rp;
    }
    if (bedrooms !== undefined && bedrooms !== null && bedrooms !== '') pendingUpdate.bedrooms = parseInt(bedrooms, 10);
    if (bathrooms !== undefined && bathrooms !== null && bathrooms !== '') pendingUpdate.bathrooms = parseInt(bathrooms, 10);
    if (area !== undefined && area !== null && area !== '') pendingUpdate.area = parseFloat(area);
    if (status !== undefined && status !== null && status !== '') pendingUpdate.status = String(status);

    const [updated] = await prisma.$transaction([
      prisma.property.update({
        where: { id: propertyId },
        data: { updateRequested: true, pendingUpdate },
      }),
      prisma.notification.create({
        data: {
          userId: property.ownerId,
          text: `ประกาศ "${property.title}" ของคุณถูกส่งรอการแก้ไข`,
        },
      }),
    ]);

    res.json({ message: "Update request submitted, awaiting admin approval", property: updated });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const getPropertyStats = async (req, res) => {
  try {
    const [total, byType, byStatus] = await Promise.all([
      prisma.property.count({ where: { deletedAt: null } }),
      prisma.property.groupBy({ by: ["type"], where: { deletedAt: null }, _count: { id: true } }),
      prisma.property.groupBy({ by: ["status"], where: { deletedAt: null }, _count: { id: true } }),
    ]);

    const typeStats = {};
    for (const row of byType) {
      typeStats[row.type] = row._count.id;
    }

    const statusStats = {};
    for (const row of byStatus) {
      statusStats[row.status] = row._count.id;
    }

    res.json({ total, byType: typeStats, byStatus: statusStats });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
