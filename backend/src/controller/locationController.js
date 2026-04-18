import prisma from "../config/prisma.js";

// ==========================================
// ข้อมูลจำลอง - รายชื่อสถานีรถไฟฟ้าครบทุกสาย
// ==========================================
const MOCK_PROVINCES = [
  { id: 1, name: "กรุงเทพมหานคร" },
  { id: 2, name: "เชียงใหม่" },
  { id: 3, name: "ภูเก็ต" },
  { id: 4, name: "ชลบุรี" },
  { id: 5, name: "นนทบุรี" },
  { id: 6, name: "ปทุมธานี" },
  { id: 7, name: "สมุทรปราการ" },
];

const MOCK_DISTRICTS = {
  1: ["พระนคร", "ดอนเมือง", "ลาดกระบัง", "บึงกุ่ม", "ลาดพร้าว", "จตุจักร", "บางซื่อ", "พระโขนง", "บางนา", "สาทร", "บางรัก", "ปทุมวัน", "สุขุมวิท", "คลองเตย", "ราษฎร์บูรณะ"],
  2: ["เมืองเชียงใหม่", "หางดง", "แม่ริม", "สันทราย", "สันกำแพง"],
  3: ["เมืองภูเก็ต", "ถลาง", "กะทู้"],
  4: ["เมืองชลบุรี", "พัทยา", "บางแสน", "ศรีราชา"],
  5: ["เมืองนนทบุรี", "ปากเกร็ด", "บางใหญ่"],
  6: ["เมืองปทุมธานี", "ลำลูกกา", "คลองหลวง"],
  7: ["เมืองสมุทรปราการ", "บางพลี", "พระประแดง"],
};

// สถานีรถไฟฟ้าครบทุกสาย BTS / MRT / ARL
const ALL_STATIONS = [
  // ── BTS สายสุขุมวิท ───────────────────────────────────
  { id: 1,  name: "หมอชิต",          type: "BTS", lat: 13.8023, lng: 100.5532 },
  { id: 2,  name: "สะพานควาย",       type: "BTS", lat: 13.7949, lng: 100.5486 },
  { id: 3,  name: "อารีย์",          type: "BTS", lat: 13.7831, lng: 100.5481 },
  { id: 4,  name: "สนามเป้า",        type: "BTS", lat: 13.7769, lng: 100.5471 },
  { id: 5,  name: "อนุสาวรีย์ชัยฯ", type: "BTS", lat: 13.7645, lng: 100.5397 },
  { id: 6,  name: "พญาไท",           type: "BTS", lat: 13.7566, lng: 100.5338 },
  { id: 7,  name: "ราชเทวี",         type: "BTS", lat: 13.7534, lng: 100.5356 },
  { id: 8,  name: "สยาม",            type: "BTS", lat: 13.7456, lng: 100.5341 },
  { id: 9,  name: "ชิดลม",           type: "BTS", lat: 13.7449, lng: 100.5405 },
  { id: 10, name: "เพลินจิต",        type: "BTS", lat: 13.7432, lng: 100.5468 },
  { id: 11, name: "นานา",            type: "BTS", lat: 13.7392, lng: 100.5536 },
  { id: 12, name: "อโศก",            type: "BTS", lat: 13.7369, lng: 100.5604 },
  { id: 13, name: "พร้อมพงษ์",       type: "BTS", lat: 13.7309, lng: 100.5647 },
  { id: 14, name: "ทองหล่อ",         type: "BTS", lat: 13.7264, lng: 100.5698 },
  { id: 15, name: "เอกมัย",          type: "BTS", lat: 13.7213, lng: 100.5778 },
  { id: 16, name: "พระโขนง",         type: "BTS", lat: 13.7157, lng: 100.5857 },
  { id: 17, name: "อ่อนนุช",         type: "BTS", lat: 13.7048, lng: 100.5984 },
  { id: 18, name: "บางจาก",          type: "BTS", lat: 13.6932, lng: 100.6091 },
  { id: 19, name: "ปุณณวิถี",        type: "BTS", lat: 13.6827, lng: 100.6179 },
  { id: 20, name: "อุดมสุข",         type: "BTS", lat: 13.6744, lng: 100.6256 },
  { id: 21, name: "บางนา",           type: "BTS", lat: 13.6660, lng: 100.6323 },
  { id: 22, name: "แบริ่ง",          type: "BTS", lat: 13.6583, lng: 100.6383 },
  // ── BTS สายสีลม ───────────────────────────────────────
  { id: 23, name: "สนามกีฬาแห่งชาติ", type: "BTS", lat: 13.7459, lng: 100.5284 },
  { id: 24, name: "ราชดำริ",          type: "BTS", lat: 13.7438, lng: 100.5300 },
  { id: 25, name: "ศาลาแดง",          type: "BTS", lat: 13.7279, lng: 100.5336 },
  { id: 26, name: "ช่องนนทรี",        type: "BTS", lat: 13.7229, lng: 100.5286 },
  { id: 27, name: "สุรศักดิ์",        type: "BTS", lat: 13.7200, lng: 100.5210 },
  { id: 28, name: "สะพานตากสิน",      type: "BTS", lat: 13.7184, lng: 100.5134 },
  { id: 29, name: "กรุงธนบุรี",       type: "BTS", lat: 13.7195, lng: 100.5055 },
  { id: 30, name: "วงเวียนใหญ่",      type: "BTS", lat: 13.7211, lng: 100.4965 },
  { id: 31, name: "โพธิ์นิมิตร",      type: "BTS", lat: 13.7237, lng: 100.4878 },
  { id: 32, name: "ตลาดพลู",          type: "BTS", lat: 13.7238, lng: 100.4798 },
  { id: 33, name: "วุฒากาศ",          type: "BTS", lat: 13.7194, lng: 100.4728 },
  { id: 34, name: "บางหว้า",          type: "BTS", lat: 13.7154, lng: 100.4644 },
  // ── MRT สายสีน้ำเงิน ──────────────────────────────────
  { id: 40, name: "ท่าพระ",           type: "MRT", lat: 13.7262, lng: 100.4799 },
  { id: 41, name: "บางไผ่",           type: "MRT", lat: 13.7322, lng: 100.4738 },
  { id: 42, name: "บางหว้า",          type: "MRT", lat: 13.7154, lng: 100.4646 },
  { id: 43, name: "เพชรเกษม 48",      type: "MRT", lat: 13.7166, lng: 100.4548 },
  { id: 44, name: "ภาษีเจริญ",        type: "MRT", lat: 13.7162, lng: 100.4418 },
  { id: 45, name: "บางแค",            type: "MRT", lat: 13.7201, lng: 100.4262 },
  { id: 46, name: "หลักสอง",          type: "MRT", lat: 13.7246, lng: 100.4100 },
  { id: 47, name: "บึงหนองบอน",       type: "MRT", lat: 13.7094, lng: 100.6233 },
  { id: 48, name: "ศรีนครินทร์ 38",   type: "MRT", lat: 13.7099, lng: 100.6301 },
  { id: 49, name: "สวนหลวง ร.9",      type: "MRT", lat: 13.7111, lng: 100.6388 },
  { id: 50, name: "อ่อนนุช",          type: "MRT", lat: 13.7049, lng: 100.6001 },
  { id: 51, name: "พระราม 9",         type: "MRT", lat: 13.7596, lng: 100.5653 },
  { id: 52, name: "ศูนย์วัฒนธรรม",    type: "MRT", lat: 13.7639, lng: 100.5692 },
  { id: 53, name: "ลาดพร้าว",         type: "MRT", lat: 13.7823, lng: 100.5638 },
  { id: 54, name: "รัชดาภิเษก",       type: "MRT", lat: 13.7741, lng: 100.5630 },
  { id: 55, name: "สุทธิสาร",         type: "MRT", lat: 13.7840, lng: 100.5544 },
  { id: 56, name: "สวรรคโลก",         type: "MRT", lat: 13.7886, lng: 100.5438 },
  { id: 57, name: "อนุสาวรีย์ชัยฯ",   type: "MRT", lat: 13.7645, lng: 100.5397 },
  { id: 58, name: "พหลโยธิน",         type: "MRT", lat: 13.8127, lng: 100.5530 },
  { id: 59, name: "จตุจักร",          type: "MRT", lat: 13.8023, lng: 100.5560 },
  { id: 60, name: "กำแพงเพชร",        type: "MRT", lat: 13.7964, lng: 100.5559 },
  { id: 61, name: "สวนจตุจักร",       type: "MRT", lat: 13.8068, lng: 100.5616 },
  { id: 62, name: "บางซื่อ",          type: "MRT", lat: 13.8028, lng: 100.5252 },
  { id: 63, name: "เตาปูน",           type: "MRT", lat: 13.8066, lng: 100.5168 },
  { id: 64, name: "บางโพ",            type: "MRT", lat: 13.8070, lng: 100.5082 },
  { id: 65, name: "สามเสน",           type: "MRT", lat: 13.7957, lng: 100.5118 },
  { id: 66, name: "อนุสาวรีย์ประชาธิปไตย", type: "MRT", lat: 13.7578, lng: 100.5040 },
  { id: 67, name: "สามยอด",           type: "MRT", lat: 13.7502, lng: 100.4992 },
  { id: 68, name: "สนามไชย",          type: "MRT", lat: 13.7446, lng: 100.4941 },
  { id: 69, name: "อิสรภาพ",          type: "MRT", lat: 13.7387, lng: 100.4888 },
  { id: 70, name: "ท่าพระ (MRT)",     type: "MRT", lat: 13.7262, lng: 100.4799 },
  { id: 71, name: "สุขุมวิท",         type: "MRT", lat: 13.7367, lng: 100.5611 },
  { id: 72, name: "เพชรบุรี",         type: "MRT", lat: 13.7469, lng: 100.5625 },
  { id: 73, name: "สีลม",             type: "MRT", lat: 13.7280, lng: 100.5310 },
  { id: 74, name: "ลุมพินี",          type: "MRT", lat: 13.7244, lng: 100.5399 },
  { id: 75, name: "คลองเตย",          type: "MRT", lat: 13.7218, lng: 100.5527 },
  { id: 76, name: "ศาสตร์",           type: "MRT", lat: 13.7225, lng: 100.5637 },
  // ── ARL แอร์พอร์ตเรลลิงก์ ────────────────────────────
  { id: 80, name: "พญาไท (ARL)",      type: "ARL", lat: 13.7566, lng: 100.5338 },
  { id: 81, name: "ราชปรารภ",         type: "ARL", lat: 13.7601, lng: 100.5439 },
  { id: 82, name: "มักกะสัน",         type: "ARL", lat: 13.7519, lng: 100.5594 },
  { id: 83, name: "รามคำแหง",         type: "ARL", lat: 13.7608, lng: 100.6016 },
  { id: 84, name: "หัวหมาก",          type: "ARL", lat: 13.7577, lng: 100.6285 },
  { id: 85, name: "บ้านทับช้าง",      type: "ARL", lat: 13.7438, lng: 100.6582 },
  { id: 86, name: "ลาดกระบัง",        type: "ARL", lat: 13.7222, lng: 100.7139 },
  { id: 87, name: "สุวรรณภูมิ",       type: "ARL", lat: 13.6936, lng: 100.7501 },
];

// Helper: ฟังก์ชันคำนวณระยะทาง (กิโลเมตร) ด้วย Haversine Formula
const calculateHaversine = (lat1, lon1, lat2, lon2) => {
  const R = 6371;
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * (Math.PI / 180)) *
      Math.cos(lat2 * (Math.PI / 180)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
};

// ==========================================
// 1. GET /api/locations/search - ค้นหาสถานที่จาก DB จริง + Mock fallback
// ==========================================
export const searchLocations = async (req, res) => {
  const { q } = req.query;
  if (!q || q.length < 1) {
    return res.status(200).json({ success: true, data: [] });
  }

  try {
    // ค้นหาจาก Property จริงใน DB (city + province + address)
    const properties = await prisma.property.findMany({
      where: {
        deletedAt: null,
        OR: [
          { city: { contains: q } },
          { province: { contains: q } },
          { address: { contains: q } },
          { title: { contains: q } },
        ],
      },
      select: { city: true, province: true, address: true },
      take: 20,
    });

    // Deduplicate โดยใช้ city+province เป็น key
    const seen = new Set();
    const suggestions = [];

    for (const p of properties) {
      const cityKey = `${p.city},${p.province}`;
      if (!seen.has(cityKey)) {
        seen.add(cityKey);
        suggestions.push({ address: `${p.city}, ${p.province}`, city: p.city, province: p.province });
      }
    }

    // ถ้า DB ยังว่าง ใช้ Mock data
    if (suggestions.length === 0) {
      const mockSuggestions = [
        { address: "สยาม, กรุงเทพมหานคร", city: "สยาม", province: "กรุงเทพมหานคร" },
        { address: "สุขุมวิท, กรุงเทพมหานคร", city: "สุขุมวิท", province: "กรุงเทพมหานคร" },
        { address: "สาทร, กรุงเทพมหานคร", city: "สาทร", province: "กรุงเทพมหานคร" },
        { address: "ลาดพร้าว, กรุงเทพมหานคร", city: "ลาดพร้าว", province: "กรุงเทพมหานคร" },
        { address: "เชียงใหม่, เชียงใหม่", city: "เชียงใหม่", province: "เชียงใหม่" },
        { address: "ภูเก็ต, ภูเก็ต", city: "ภูเก็ต", province: "ภูเก็ต" },
        { address: "พัทยา, ชลบุรี", city: "พัทยา", province: "ชลบุรี" },
      ].filter(s => s.address.toLowerCase().includes(q.toLowerCase()));

      return res.status(200).json({ success: true, data: mockSuggestions });
    }

    return res.status(200).json({ success: true, data: suggestions });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};

// ==========================================
// 2. GET /api/locations/nearby
// ==========================================
export const getNearbyProperties = async (req, res) => {
  try {
    const { lat, lng, radius = 5 } = req.query;
    if (!lat || !lng) return res.status(400).json({ success: false, message: "Missing lat/lng" });

    const latitude = parseFloat(lat);
    const longitude = parseFloat(lng);
    const radiusKm = parseFloat(radius);

    const nearbyProperties = await prisma.$queryRaw`
      SELECT id, title, price, address, city, latitude, longitude,
             ( 6371 * acos( cos( radians(${latitude}) ) * cos( radians( latitude ) )
             * cos( radians( longitude ) - radians(${longitude}) )
             + sin( radians(${latitude}) ) * sin( radians( latitude ) ) ) ) AS distance
      FROM Property
      WHERE deletedAt IS NULL AND latitude IS NOT NULL AND longitude IS NOT NULL
      HAVING distance < ${radiusKm}
      ORDER BY distance ASC LIMIT 20;
    `;

    if (nearbyProperties.length === 0) {
      return res.status(200).json({ success: true, is_mock_data: true, data: [] });
    }

    return res.status(200).json({ success: true, is_mock_data: false, data: nearbyProperties });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};

// ==========================================
// 3. GET /api/locations/distance
// ==========================================
export const calculateDistance = (req, res) => {
  const { lat1, lng1, lat2, lng2 } = req.query;
  if (!lat1 || !lng1 || !lat2 || !lng2) {
    return res.status(400).json({ success: false, message: "กรุณาระบุพิกัดทั้ง 2 จุด" });
  }
  const distanceKm = calculateHaversine(parseFloat(lat1), parseFloat(lng1), parseFloat(lat2), parseFloat(lng2));
  return res.status(200).json({
    success: true,
    distance_km: distanceKm.toFixed(2),
    message: `ระยะห่างประมาณ ${distanceKm.toFixed(2)} กิโลเมตร`,
  });
};

// ==========================================
// 4. GET /api/locations/areas
// ==========================================
export const getNearbyAreas = (req, res) => {
  const mockAreas = [
    { name: "สยาม", type: "Shopping" },
    { name: "สุขุมวิท", type: "Business District" },
    { name: "สาทร", type: "Business District" },
    { name: "ลาดพร้าว", type: "Residential" },
    { name: "รัชดา", type: "Business District" },
    { name: "อ่อนนุช", type: "Residential" },
    { name: "บางนา", type: "Residential" },
  ];
  return res.status(200).json({ success: true, data: mockAreas });
};

// ==========================================
// 5. GET /api/locations/transport
// ค้นหาและกรองสถานีรถไฟฟ้า
// Query: ?lat=&lng=&type=BTS|MRT|ARL&q=
// ==========================================
export const getTransportOptions = (req, res) => {
  const { lat, lng, type, q } = req.query;

  let stations = [...ALL_STATIONS];

  // กรองตามประเภท
  if (type && ["BTS", "MRT", "ARL"].includes(type.toUpperCase())) {
    stations = stations.filter(s => s.type === type.toUpperCase());
  }

  // ค้นหาตามชื่อ
  if (q) {
    stations = stations.filter(s => s.name.toLowerCase().includes(q.toLowerCase()));
  }

  // ถ้ามีพิกัด เรียงตามระยะทาง
  if (lat && lng) {
    stations = stations.map(s => ({
      ...s,
      distanceKm: parseFloat(calculateHaversine(parseFloat(lat), parseFloat(lng), s.lat, s.lng).toFixed(2)),
    }));
    stations.sort((a, b) => a.distanceKm - b.distanceKm);
  }

  return res.status(200).json({ success: true, data: stations });
};

// ==========================================
// 6. GET /api/locations/geocode
// ==========================================
export const geocodeAddress = (req, res) => {
  const { address } = req.query;
  if (!address) return res.status(400).json({ success: false, message: "Missing address" });

  const mockDb = [
    { address: "สยาม", lat: 13.7456, lng: 100.5341 },
    { address: "อโศก", lat: 13.7367, lng: 100.5611 },
    { address: "สุขุมวิท", lat: 13.7392, lng: 100.5536 },
    { address: "สาทร", lat: 13.7244, lng: 100.5239 },
  ];

  const result = mockDb.find(loc => loc.address.toLowerCase().includes(address.toLowerCase()));
  if (result) {
    return res.status(200).json({ success: true, data: result });
  }
  return res.status(404).json({ success: false, message: "ไม่พบข้อมูลที่อยู่นี้" });
};

// ==========================================
// 7. GET /api/locations/reverse-geocode
// ==========================================
export const reverseGeocode = (req, res) => {
  const { lat, lng } = req.query;
  if (!lat || !lng) return res.status(400).json({ success: false, message: "Missing lat/lng" });

  const mockDb = [
    { address: "สยาม", lat: 13.7456, lng: 100.5341 },
    { address: "อโศก", lat: 13.7367, lng: 100.5611 },
    { address: "สุขุมวิท", lat: 13.7392, lng: 100.5536 },
    { address: "สาทร", lat: 13.7244, lng: 100.5239 },
  ];

  let closest = null;
  let minDist = Infinity;
  mockDb.forEach(loc => {
    const d = calculateHaversine(parseFloat(lat), parseFloat(lng), loc.lat, loc.lng);
    if (d < minDist) { minDist = d; closest = loc; }
  });

  if (minDist < 5) {
    return res.status(200).json({ success: true, data: { address: closest.address, distanceKm: minDist.toFixed(2) } });
  }
  return res.status(200).json({ success: true, data: { address: "Unknown Location" } });
};

// ==========================================
// 8. GET /api/locations/provinces
// ==========================================
export const getProvinces = (req, res) => {
  return res.status(200).json({ success: true, data: MOCK_PROVINCES });
};

// ==========================================
// 9. GET /api/locations/districts/:provinceId
// ==========================================
export const getDistricts = (req, res) => {
  const { provinceId } = req.params;
  const districts = MOCK_DISTRICTS[provinceId] || [];
  return res.status(200).json({ success: true, data: districts });
};
