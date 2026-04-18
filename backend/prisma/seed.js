import { PrismaClient } from "../src/generated/prisma/index.js";
import bcrypt from "bcrypt";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 เริ่ม Seed ข้อมูล...\n");

  // ── 1. ล้างข้อมูลเก่า ──────────────────────────────────────────
  await prisma.favorite.deleteMany();
  await prisma.inquiry.deleteMany();
  await prisma.review.deleteMany();
  await prisma.propertyViewTracker.deleteMany();
  await prisma.property.deleteMany();
  await prisma.savedSearch.deleteMany();
  await prisma.searchLog.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.user.deleteMany();
  console.log("🗑️  ล้างข้อมูลเก่าแล้ว");

  // ── 2. สร้าง Users ──────────────────────────────────────────────
  const hashedPassword = await bcrypt.hash("Test1234!", 10);

  const admin = await prisma.user.create({
    data: {
      name: "Admin Udee",
      email: "admin@udee.com",
      password: hashedPassword,
      phone: "0800000001",
      role: "ADMIN",
      isEmailVerified: true,
    },
  });

  const sellers = await Promise.all([
    prisma.user.create({ data: { name: "สมชาย ใจดี",       email: "seller1@udee.com", password: hashedPassword, phone: "0811111111", isEmailVerified: true } }),
    prisma.user.create({ data: { name: "สมหญิง รักสวย",    email: "seller2@udee.com", password: hashedPassword, phone: "0822222222", isEmailVerified: true } }),
    prisma.user.create({ data: { name: "วิชัย พัฒนา",      email: "seller3@udee.com", password: hashedPassword, phone: "0833333333", isEmailVerified: true } }),
    prisma.user.create({ data: { name: "มาลี สวัสดี",      email: "seller4@udee.com", password: hashedPassword, phone: "0844444444", isEmailVerified: true } }),
    prisma.user.create({ data: { name: "ธนากร รุ่งเรือง",  email: "seller5@udee.com", password: hashedPassword, phone: "0855555555", isEmailVerified: true } }),
    prisma.user.create({ data: { name: "อรพรรณ จิตดี",     email: "seller6@udee.com", password: hashedPassword, phone: "0866666666", isEmailVerified: true } }),
    prisma.user.create({ data: { name: "ปิยะ นิลรัตน์",   email: "seller7@udee.com", password: hashedPassword, phone: "0877777777", isEmailVerified: true } }),
  ]);

  console.log(`✅ Users: 1 admin + ${sellers.length} ผู้ขาย`);

  // ── 3. Properties — กรุงเทพฯ หลายเขต ──────────────────────────
  const s = sellers; // shorthand

  const properties = [

    // ══════════════════════════════════════════
    // เขตวัฒนา / สุขุมวิท
    // ══════════════════════════════════════════
    {
      title: "The LINE Asok-Ratchada ห้องใหม่ วิวสระ",
      description: "คอนโดใหม่ใจกลางเมือง ใกล้ BTS อโศก และ MRT สุขุมวิท เดินทางสะดวกมาก ห้องชั้น 18 วิวสระว่ายน้ำ เฟอร์นิเจอร์ครบ พร้อมเข้าอยู่ สิ่งอำนวยความสะดวกครบครัน สระว่ายน้ำ ฟิตเนส ร้านสะดวกซื้อในโครงการ",
      price: 28000, type: "CONDO", status: "AVAILABLE",
      bedrooms: 1, bathrooms: 1, area: 35,
      address: "ซอยสุขุมวิท 21 (อโศก)", city: "วัฒนา", province: "กรุงเทพมหานคร",
      latitude: 13.7367, longitude: 100.5604,
      images: JSON.stringify([
        "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800",
        "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800",
        "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800",
      ]),
      featured: true, views: 487, ownerId: s[0].id,
    },
    {
      title: "Rhythm Ekkamai คอนโด 2 นอน ใกล้ BTS เอกมัย",
      description: "คอนโดหรู 2 ห้องนอน ใกล้ BTS เอกมัย ชั้น 15 วิวเมืองสวย พื้นที่ใช้สอย 62 ตรม. แต่งครบ ครัวบิ้วอิน เครื่องซักผ้า ตู้เย็น ที่จอดรถ 1 คัน",
      price: 45000, type: "CONDO", status: "AVAILABLE",
      bedrooms: 2, bathrooms: 2, area: 62,
      address: "ซอยสุขุมวิท 63 (เอกมัย)", city: "วัฒนา", province: "กรุงเทพมหานคร",
      latitude: 13.7213, longitude: 100.5778,
      images: JSON.stringify([
        "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=800",
        "https://images.unsplash.com/photo-1560185008-b033106af5c3?w=800",
      ]),
      featured: true, views: 612, ownerId: s[1].id,
    },
    {
      title: "Noble Ploenchit คอนโด Studio ใกล้ BTS เพลินจิต",
      description: "Studio สวย ชั้น 20 ใกล้ BTS เพลินจิต เดินถึงห้าง Central Embassy ได้เลย แต่งสไตล์ Minimalist เพดานสูง วิวโล่ง",
      price: 32000, type: "CONDO", status: "AVAILABLE",
      bedrooms: 1, bathrooms: 1, area: 45,
      address: "ถนนเพลินจิต", city: "ปทุมวัน", province: "กรุงเทพมหานคร",
      latitude: 13.7432, longitude: 100.5468,
      images: JSON.stringify([
        "https://images.unsplash.com/photo-1493809842364-78817add7ffb?w=800",
        "https://images.unsplash.com/photo-1484154218962-a197022b5858?w=800",
      ]),
      featured: false, views: 334, ownerId: s[2].id,
    },

    // ══════════════════════════════════════════
    // เขตคลองเตย / พระโขนง
    // ══════════════════════════════════════════
    {
      title: "Life Sukhumvit 48 Studio ชั้นสูง วิวเมือง",
      description: "Studio ขนาดกะทัดรัด ชั้น 22 วิวเมืองสวยงาม ใกล้ BTS พระโขนง ตกแต่งแบบ Loft Modern เฟอร์นิเจอร์บิ้วอิน ครัวพร้อมเครื่องใช้ไฟฟ้า",
      price: 15000, type: "CONDO", status: "AVAILABLE",
      bedrooms: 1, bathrooms: 1, area: 28,
      address: "ซอยสุขุมวิท 48", city: "พระโขนง", province: "กรุงเทพมหานคร",
      latitude: 13.7157, longitude: 100.5857,
      images: JSON.stringify([
        "https://images.unsplash.com/photo-1502672023488-70e25813eb80?w=800",
        "https://images.unsplash.com/photo-1540518614846-7eded433c457?w=800",
      ]),
      featured: false, views: 231, ownerId: s[3].id,
    },
    {
      title: "อพาร์ทเมนท์ On Nut เงียบสงบ ราคาดี",
      description: "อพาร์ทเมนท์ใกล้ BTS อ่อนนุช 1 ห้องนอน ชั้น 4 มีระเบียง เฟอร์นิเจอร์ครบ แอร์ 2 ตัว จอดรถฟรี ใกล้ตลาดอ่อนนุช Tesco Lotus",
      price: 10000, type: "APARTMENT", status: "AVAILABLE",
      bedrooms: 1, bathrooms: 1, area: 32,
      address: "ซอยอ่อนนุช 44", city: "พระโขนง", province: "กรุงเทพมหานคร",
      latitude: 13.7048, longitude: 100.5984,
      images: JSON.stringify([
        "https://images.unsplash.com/photo-1598928636135-d146006ff4be?w=800",
        "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=800",
      ]),
      featured: false, views: 145, ownerId: s[4].id,
    },

    // ══════════════════════════════════════════
    // เขตบางนา
    // ══════════════════════════════════════════
    {
      title: "ทาวน์เฮ้าส์ 3 ชั้น บางนา เฟอร์นิเจอร์ครบ",
      description: "ทาวน์เฮ้าส์ 3 ชั้น ใกล้ BTS บางนา 3 ห้องนอน 2 ห้องน้ำ ที่จอดรถ 2 คัน ห้องครัวพร้อมตู้บิ้วอิน เฟอร์นิเจอร์ครบ ใกล้ Central บางนา และ BITEC",
      price: 25000, type: "TOWNHOUSE", status: "AVAILABLE",
      bedrooms: 3, bathrooms: 2, area: 130,
      address: "ซอยบางนา-ตราด 25", city: "บางนา", province: "กรุงเทพมหานคร",
      latitude: 13.6660, longitude: 100.6323,
      images: JSON.stringify([
        "https://images.unsplash.com/photo-1449844908441-8829872d2607?w=800",
        "https://images.unsplash.com/photo-1605276374104-dee2a0ed3cd6?w=800",
      ]),
      featured: false, views: 178, ownerId: s[5].id,
    },
    {
      title: "บ้านเดี่ยว บางนา-ตราด KM.5 หมู่บ้านปิด",
      description: "บ้านเดี่ยว 2 ชั้น 4 ห้องนอน 3 ห้องน้ำ หมู่บ้านปิด รปภ. 24 ชั่วโมง โรงรถ 2 คัน สวนหน้าหลัง ใกล้ Mega Bangna และทางด่วน",
      price: 55000, type: "HOUSE", status: "AVAILABLE",
      bedrooms: 4, bathrooms: 3, area: 220,
      address: "หมู่บ้านบางกอกบูเลอวาร์ด บางนา กม.5", city: "บางนา", province: "กรุงเทพมหานคร",
      latitude: 13.6530, longitude: 100.6580,
      images: JSON.stringify([
        "https://images.unsplash.com/photo-1570129477492-45c003edd2be?w=800",
        "https://images.unsplash.com/photo-1568605114967-8130f3a36994?w=800",
        "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=800",
      ]),
      featured: true, views: 423, ownerId: s[6].id,
    },

    // ══════════════════════════════════════════
    // เขตห้วยขวาง / รัชดา / พระราม 9
    // ══════════════════════════════════════════
    {
      title: "Noble Revolve Ratchada 1 นอน ใกล้ MRT",
      description: "คอนโด 1 นอน ชั้น 15 ใกล้ MRT รัชดาภิเษก เดินถึง Central Rama 9 ได้เลย แต่งครบ พร้อมเข้าอยู่ ที่จอดรถ 1 คัน รวมค่าเช่า สระว่ายน้ำ ฟิตเนส",
      price: 22000, type: "CONDO", status: "AVAILABLE",
      bedrooms: 1, bathrooms: 1, area: 42,
      address: "ถนนรัชดาภิเษก", city: "ห้วยขวาง", province: "กรุงเทพมหานคร",
      latitude: 13.7741, longitude: 100.5630,
      images: JSON.stringify([
        "https://images.unsplash.com/photo-1554995207-c18c203602cb?w=800",
        "https://images.unsplash.com/photo-1536376072261-38c75010e6c9?w=800",
      ]),
      featured: false, views: 267, ownerId: s[0].id,
    },
    {
      title: "Ideo Mobi Asoke คอนโด 2 นอน พร้อมอยู่",
      description: "คอนโด 2 ห้องนอน ใกล้ MRT พระราม 9 และ ARL มักกะสัน ห้องมุม วิวโล่ง 2 ด้าน เพดานสูง เฟอร์นิเจอร์ Built-in ทั้งห้อง ครัวทันสมัย",
      price: 38000, type: "CONDO", status: "AVAILABLE",
      bedrooms: 2, bathrooms: 2, area: 55,
      address: "ถนนพระราม 9 ซอย 7", city: "ห้วยขวาง", province: "กรุงเทพมหานคร",
      latitude: 13.7596, longitude: 100.5653,
      images: JSON.stringify([
        "https://images.unsplash.com/photo-1505691723518-36a5ac3be353?w=800",
        "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800",
      ]),
      featured: true, views: 389, ownerId: s[1].id,
    },
    {
      title: "บ้านเดี่ยวหรู พระราม 9 สระว่ายน้ำส่วนตัว",
      description: "บ้านเดี่ยวระดับ Luxury 4 ห้องนอน 4 ห้องน้ำ สระว่ายน้ำส่วนตัว ห้องนั่งเล่น Double Volume สวนแบบ Tropical ห้องออกกำลังกาย Home Theater",
      price: 120000, type: "HOUSE", status: "AVAILABLE",
      bedrooms: 4, bathrooms: 4, area: 450,
      address: "ซอยพระราม 9 ซอย 31", city: "ห้วยขวาง", province: "กรุงเทพมหานคร",
      latitude: 13.7560, longitude: 100.5690,
      images: JSON.stringify([
        "https://images.unsplash.com/photo-1416331108676-a22ccb276e35?w=800",
        "https://images.unsplash.com/photo-1571055107559-3e67626fa8be?w=800",
      ]),
      featured: true, views: 741, ownerId: s[2].id,
    },

    // ══════════════════════════════════════════
    // เขตลาดพร้าว / จตุจักร
    // ══════════════════════════════════════════
    {
      title: "Ideo Q Phahol-Saphan Khwai 2 นอน ใกล้ BTS",
      description: "คอนโด High-rise ใกล้ BTS สะพานควาย ห้อง 2 นอน 2 น้ำ ขนาด 58 ตรม. วิวโล่ง เฟอร์นิเจอร์ครบ แอร์ 3 ตัว เครื่องซักผ้า ตู้เย็น ที่จอดรถ 1 คัน",
      price: 38000, type: "CONDO", status: "AVAILABLE",
      bedrooms: 2, bathrooms: 2, area: 58,
      address: "ถนนพหลโยธิน ซอย 7", city: "พระนคร", province: "กรุงเทพมหานคร",
      latitude: 13.7949, longitude: 100.5486,
      images: JSON.stringify([
        "https://images.unsplash.com/photo-1560185008-b033106af5c3?w=800",
        "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800",
      ]),
      featured: true, views: 512, ownerId: s[3].id,
    },
    {
      title: "บ้านเดี่ยว 2 ชั้น หมู่บ้านพฤกษา ลาดพร้าว 71",
      description: "บ้านเดี่ยว 2 ชั้น 3 ห้องนอน 3 ห้องน้ำ ห้องนั่งเล่นกว้าง ครัวไทยพร้อมตู้บิ้วอิน โรงรถ 2 คัน สวนหน้าบ้าน หมู่บ้านปิด รปภ. 24 ชั่วโมง ใกล้โรงเรียนนานาชาติ",
      price: 45000, type: "HOUSE", status: "AVAILABLE",
      bedrooms: 3, bathrooms: 3, area: 180,
      address: "หมู่บ้านพฤกษา ลาดพร้าว 71", city: "ลาดพร้าว", province: "กรุงเทพมหานคร",
      latitude: 13.7823, longitude: 100.5638,
      images: JSON.stringify([
        "https://images.unsplash.com/photo-1570129477492-45c003edd2be?w=800",
        "https://images.unsplash.com/photo-1568605114967-8130f3a36994?w=800",
      ]),
      featured: false, views: 298, ownerId: s[4].id,
    },
    {
      title: "ทาวน์โฮม 2 ชั้น รัชดา ใกล้ MRT ลาดพร้าว",
      description: "ทาวน์โฮม 2 ชั้น 3 นอน 2 น้ำ หน้ากว้าง 6 เมตร ทำเลดีใกล้ MRT ลาดพร้าว ตกแต่งสวย พื้นไม้ลามิเนต ครัวบิ้วอิน แอร์ทุกห้อง",
      price: 20000, type: "TOWNHOUSE", status: "AVAILABLE",
      bedrooms: 3, bathrooms: 2, area: 110,
      address: "ซอยรัชดาภิเษก 14", city: "ลาดยาว", province: "กรุงเทพมหานคร",
      latitude: 13.8023, longitude: 100.5560,
      images: JSON.stringify([
        "https://images.unsplash.com/photo-1580587771525-78b9dba3b914?w=800",
        "https://images.unsplash.com/photo-1598928506311-c55ded91a20c?w=800",
      ]),
      featured: false, views: 203, ownerId: s[5].id,
    },

    // ══════════════════════════════════════════
    // เขตสาทร / บางรัก / สีลม
    // ══════════════════════════════════════════
    {
      title: "อพาร์ทเมนท์ สาทร ชั้น 5 ใกล้ BTS ช่องนนทรี",
      description: "อพาร์ทเมนท์ย่านสาทร 1 ห้องนอน ชั้น 5 อาคารใหม่ เพดานสูง ห้องน้ำในตัว เฟอร์นิเจอร์ครบ แอร์ 2 ตัว ใกล้ BTS ช่องนนทรี และ MRT สีลม",
      price: 18000, type: "APARTMENT", status: "AVAILABLE",
      bedrooms: 1, bathrooms: 1, area: 40,
      address: "ถนนสาทรเหนือ ซอย 7", city: "สาทร", province: "กรุงเทพมหานคร",
      latitude: 13.7244, longitude: 100.5239,
      images: JSON.stringify([
        "https://images.unsplash.com/photo-1536376072261-38c75010e6c9?w=800",
        "https://images.unsplash.com/photo-1554995207-c18c203602cb?w=800",
      ]),
      featured: false, views: 167, ownerId: s[6].id,
    },
    {
      title: "Silom Suite คอนโด 1 นอน ใจกลางสีลม",
      description: "คอนโด 1 ห้องนอน ใจกลางสีลม ชั้น 12 วิวสวน ใกล้ BTS ศาลาแดง และ MRT สีลม เดินถึง Lumpini Park ได้ เฟอร์นิเจอร์ครบ",
      price: 26000, type: "CONDO", status: "AVAILABLE",
      bedrooms: 1, bathrooms: 1, area: 48,
      address: "ถนนสีลม", city: "บางรัก", province: "กรุงเทพมหานคร",
      latitude: 13.7279, longitude: 100.5336,
      images: JSON.stringify([
        "https://images.unsplash.com/photo-1493809842364-78817add7ffb?w=800",
        "https://images.unsplash.com/photo-1484154218962-a197022b5858?w=800",
      ]),
      featured: false, views: 311, ownerId: s[0].id,
    },

    // ══════════════════════════════════════════
    // เขตดอนเมือง / หลักสี่
    // ══════════════════════════════════════════
    {
      title: "บ้านเดี่ยว ดอนเมือง ใกล้สนามบิน ทำเลดี",
      description: "บ้านเดี่ยวชั้นเดียว 3 ห้องนอน 2 ห้องน้ำ โรงรถ 2 คัน สวนรอบบ้าน ใกล้ไปรษณีย์ดอนเมือง โรงเรียนนานาชาติ ทางด่วนดอนเมือง เหมาะสำหรับครอบครัว",
      price: 22000, type: "HOUSE", status: "AVAILABLE",
      bedrooms: 3, bathrooms: 2, area: 140,
      address: "ซอยสรงประภา 30 ดอนเมือง", city: "ดอนเมือง", province: "กรุงเทพมหานคร",
      latitude: 13.9106, longitude: 100.5969,
      images: JSON.stringify([
        "https://images.unsplash.com/photo-1510798831971-661eb04b3739?w=800",
        "https://images.unsplash.com/photo-1542889601-399c4f3a8402?w=800",
      ]),
      featured: false, views: 189, ownerId: s[1].id,
    },

    // ══════════════════════════════════════════
    // เขตมีนบุรี / ลาดกระบัง
    // ══════════════════════════════════════════
    {
      title: "ทาวน์เฮ้าส์ มีนบุรี ใหม่เอี่ยม ราคาประหยัด",
      description: "ทาวน์เฮ้าส์ 2 ชั้นใหม่ 3 ห้องนอน 2 ห้องน้ำ โรงรถ 1 คัน ใกล้รถไฟฟ้าสายสีส้ม ห้างสรรพสินค้า The Mall มีนบุรี ราคาย่อมเยา",
      price: 12000, type: "TOWNHOUSE", status: "AVAILABLE",
      bedrooms: 3, bathrooms: 2, area: 95,
      address: "ซอยรามคำแหง 188", city: "มีนบุรี", province: "กรุงเทพมหานคร",
      latitude: 13.8100, longitude: 100.7200,
      images: JSON.stringify([
        "https://images.unsplash.com/photo-1605276374104-dee2a0ed3cd6?w=800",
        "https://images.unsplash.com/photo-1449844908441-8829872d2607?w=800",
      ]),
      featured: false, views: 134, ownerId: s[2].id,
    },
    {
      title: "คอนโด Lumpini Ville On Nut ลาดกระบัง",
      description: "คอนโดราคาประหยัด ใกล้ ARL ลาดกระบัง และ KMITL 1 ห้องนอน ชั้น 8 เฟอร์นิเจอร์ครบ แอร์ ตู้เย็น เครื่องซักผ้า สระว่ายน้ำ",
      price: 7500, type: "CONDO", status: "AVAILABLE",
      bedrooms: 1, bathrooms: 1, area: 26,
      address: "ถนนลาดกระบัง ซอย 12", city: "ลาดกระบัง", province: "กรุงเทพมหานคร",
      latitude: 13.7222, longitude: 100.7139,
      images: JSON.stringify([
        "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800",
        "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800",
      ]),
      featured: false, views: 98, ownerId: s[3].id,
    },

    // ══════════════════════════════════════════
    // เขตบางซื่อ / เตาปูน
    // ══════════════════════════════════════════
    {
      title: "Knightsbridge Prime Sathorn คอนโด 1 นอน วิวแม่น้ำ",
      description: "คอนโดติดแม่น้ำเจ้าพระยา ย่านบางซื่อ ใกล้ MRT เตาปูน 1 ห้องนอน ชั้น 25 วิวแม่น้ำสุดสวย เฟอร์นิเจอร์หรู Rooftop Infinity Pool",
      price: 35000, type: "CONDO", status: "AVAILABLE",
      bedrooms: 1, bathrooms: 1, area: 38,
      address: "ถนนกรุงเทพ-นนทบุรี", city: "บางซื่อ", province: "กรุงเทพมหานคร",
      latitude: 13.8028, longitude: 100.5252,
      images: JSON.stringify([
        "https://images.unsplash.com/photo-1499793983690-e29da59ef1c2?w=800",
        "https://images.unsplash.com/photo-1582268611958-ebfd161ef9cf?w=800",
      ]),
      featured: true, views: 445, ownerId: s[4].id,
    },

    // ══════════════════════════════════════════
    // เขตราษฎร์บูรณะ / ทุ่งครุ
    // ══════════════════════════════════════════
    {
      title: "บ้านเดี่ยว 2 ชั้น ราษฎร์บูรณะ ใกล้ทางด่วน",
      description: "บ้านเดี่ยว 2 ชั้น 3 ห้องนอน 2 ห้องน้ำ โรงรถ 2 คัน ทำเลเงียบสงบ เดินทางสะดวกผ่านทางด่วนดาวคะนอง ใกล้ Big C ราษฎร์บูรณะ",
      price: 28000, type: "HOUSE", status: "AVAILABLE",
      bedrooms: 3, bathrooms: 2, area: 155,
      address: "ซอยราษฎร์บูรณะ 27", city: "ราษฎร์บูรณะ", province: "กรุงเทพมหานคร",
      latitude: 13.6760, longitude: 100.5110,
      images: JSON.stringify([
        "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=800",
        "https://images.unsplash.com/photo-1570129477492-45c003edd2be?w=800",
      ]),
      featured: false, views: 156, ownerId: s[5].id,
    },

    // ══════════════════════════════════════════
    // PENDING — รออนุมัติ
    // ══════════════════════════════════════════
    {
      title: "Elio Del Nest อ่อนนุช คอนโดใหม่ รออนุมัติ",
      description: "คอนโดน้องใหม่ ใกล้ BTS อ่อนนุช 1 ห้องนอน ขนาด 30 ตรม. ชั้น 10 แต่งสวยสไตล์มินิมอล เฟอร์นิเจอร์ครบ สระว่ายน้ำ ฟิตเนส ส่วนกลางครบ",
      price: 18500, type: "CONDO", status: "PENDING",
      bedrooms: 1, bathrooms: 1, area: 30,
      address: "ซอยอ่อนนุช 17", city: "สวนหลวง", province: "กรุงเทพมหานคร",
      latitude: 13.7048, longitude: 100.5984,
      images: JSON.stringify([
        "https://images.unsplash.com/photo-1505691723518-36a5ac3be353?w=800",
        "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=800",
      ]),
      featured: false, views: 3, ownerId: s[6].id,
    },
    {
      title: "ทาวน์เฮ้าส์ พระราม 2 ใหม่ รออนุมัติ",
      description: "ทาวน์เฮ้าส์ 2 ชั้นใหม่ ย่านพระราม 2 3 ห้องนอน 2 ห้องน้ำ โรงรถ 1 คัน ใกล้ Big C และทางด่วนพระราม 2 เหมาะสำหรับครอบครัว",
      price: 14000, type: "TOWNHOUSE", status: "PENDING",
      bedrooms: 3, bathrooms: 2, area: 100,
      address: "ซอยพระราม 2 ซอย 54", city: "บางขุนเทียน", province: "กรุงเทพมหานคร",
      latitude: 13.6500, longitude: 100.4700,
      images: JSON.stringify([
        "https://images.unsplash.com/photo-1598928506311-c55ded91a20c?w=800",
      ]),
      featured: false, views: 1, ownerId: s[0].id,
    },
  ];

  const created = await prisma.property.createMany({ data: properties });
  console.log(`✅ Properties: สร้าง ${created.count} ประกาศ`);

  // สรุป
  const byDistrict = {};
  properties.forEach(p => { byDistrict[p.city] = (byDistrict[p.city] || 0) + 1; });
  console.log("\n📍 ประกาศแยกตามเขต:");
  Object.entries(byDistrict).sort((a,b) => b[1]-a[1]).forEach(([k,v]) => console.log(`   ${k}: ${v} ประกาศ`));

  const pending = properties.filter(p => p.status === "PENDING").length;
  const available = properties.filter(p => p.status === "AVAILABLE").length;
  console.log(`\n📊 AVAILABLE: ${available} | PENDING: ${pending}`);
  console.log(`\n🔑 Login:`);
  console.log(`   Admin  → admin@udee.com / Test1234!`);
  console.log(`   Seller → seller1@udee.com / Test1234!`);
  console.log("\n🎉 Seed เสร็จเรียบร้อย!");
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
