/**
 * Client Customization & Storefront Configuration
 * Default: Sweet Milky Cream & Kawaii Pastel (#F472B6)
 * Values saved in Supabase `site_settings` will automatically override storeName, tagline, logo, and theme.
 */
export const siteConfig = {
  storeName: "Aaron",
  tagline: "รับซื้อ-ขายไอดีเกม กลางไว ปลอดภัย 100% เครดิตแน่น ♡",
  verifiedLabel: "Verified Store ♡",
  themeStyle: "pastel-cute", // "pastel-cute" | "clean-minimal-white" | "dark-glassmorphism" | "tactical-gaming"
  accentColor: "#F472B6",
  copyrightName: "Aaron",

  // Legacy placeholder names & taglines so existing DB rows upgrade smoothly
  legacyStoreNames: ["fourkub"],
  legacyTaglines: [
    "a little angelic corner made with love ♡",
    "รับซื้อ-ขายไอดีเกม กลางไว ปลอดภัย 100% เครดิตแน่น",
  ],

  // Quick-select game / service tags for review forms & filters
  gamePresets: [
    "ROV",
    "Valorant",
    "Roblox",
    "Genshin Impact",
    "Free Fire",
    "บริการกลาง",
  ],

  // Default Anti-Scam & Rate Card copy (fully editable from /admin)
  antiScamWarning:
    "ระวังเพจปลอมและมิจฉาชีพแอบอ้าง! ร้านติดต่อและรับโอนผ่านช่องทางทางการบนหน้านี้เท่านั้น กรุณาเช็กชื่อบัญชีและทักแชทหลักก่อนโอนเงินทุกครั้งนะคะ ♡",
  rateCardText:
    "• บริการกลางซื้อ-ขายไอดี เริ่มต้น 20–50 บาท ตามยอดรายการ\n• ซื้อ-ขายไอดี เช็กข้อมูลและเปลี่ยนเมล/รหัสผ่านครบ 100%\n• หากไม่มั่นใจว่าเป็นแอดมินจริง ให้กดลิงก์จากหน้าเครดิตนี้โดยตรงเท่านั้น",
  quickCopyLabel: "LINE ID",
  quickCopyValue: "",

  // Default Slip Watermark configuration (fully editable from /admin)
  watermark: {
    enabled: true,
    text: "Credit: Aaron ♡",
    position: "tiled", // "tiled" | "diagonal" | "bottom-right" | "center"
    opacity: 0.32, // 0.12 - 0.70
    scale: 1, // 0.7 - 1.5
    color: "white-shadow", // "white-shadow" | "pink" | "dark"
    applyToCustomerUploads: true,
  },

  // Enable/disable Discord & Telegram server-side notifications when customers submit reviews
  notifyOnReview: true,

  // Preview contacts shown only when Supabase is not yet connected locally
  previewContacts: [
    {
      id: "preview-line",
      name: "LINE Official",
      url: "https://line.me",
      subtitle: "ตอบไวใจดี · สั่งซื้อ / กลาง / สอบถามราคาได้เลยน้า ♡",
    },
    {
      id: "preview-facebook",
      name: "Facebook Page",
      url: "https://facebook.com",
      subtitle: "อัปเดตเครดิตและโปรน่ารัก ๆ ประจำวัน",
    },
    {
      id: "preview-discord",
      name: "Discord Community",
      url: "https://discord.com",
      subtitle: "เช็กเครดิตและแวะมาคุยเล่นในดิสคอร์ดร้าน",
    },
  ],
};

export const THEME_PRESETS = {
  "pastel-cute": {
    id: "pastel-cute",
    label: "Creamy Kawaii (หวานคลีน)",
    accent: "#F472B6",
    mode: "light",
  },
  "clean-minimal-white": {
    id: "clean-minimal-white",
    label: "Milk Cream Minimal (ขาวครีม)",
    accent: "#FB923C",
    mode: "light",
  },
  "dark-glassmorphism": {
    id: "dark-glassmorphism",
    label: "Dark Glassmorphism",
    accent: "#3B82F6",
    mode: "dark",
  },
  "tactical-gaming": {
    id: "tactical-gaming",
    label: "Tactical Gaming",
    accent: "#FF4655",
    mode: "dark",
  },
};

export const WATERMARK_POSITIONS = [
  {
    id: "tiled",
    label: "กระจายเต็มภาพ (กันดูดสลิปดีที่สุด)",
  },
  {
    id: "diagonal",
    label: "คาดเฉียงกลางภาพ",
  },
  {
    id: "bottom-right",
    label: "มุมขวาล่าง (ป้ายเครดิต)",
  },
  {
    id: "center",
    label: "กึ่งกลางภาพ (แนวนอน)",
  },
];

export const WATERMARK_COLORS = [
  { id: "white-shadow", label: "ขาวขอบเงา (อ่านชัดทุกพื้นหลัง)" },
  { id: "pink", label: "ชมพูพาสเทลขอบขาว" },
  { id: "dark", label: "เทาเข้มขอบขาว (เหมาะกับสลิปพื้นขาว)" },
];

/**
 * Generates warm, friendly high-conversion Thai action copy for each contact channel.
 */
export function getContactCopy(name = "", isPrimary = false) {
  const n = name.toLowerCase();
  if (n.includes("line")) {
    return {
      title: isPrimary ? `ทักแชทสั่งซื้อ / สอบถามทาง ${name}` : `ติดต่อทาง ${name}`,
      subtitle: "ตอบไว ใจดี · ซื้อ-ขาย / บริการกลาง ปลอดภัย 100%",
      platform: "line",
    };
  }
  if (n.includes("facebook") || n.includes("fb") || n.includes("เพจ")) {
    return {
      title: isPrimary ? `ทักแชทสั่งซื้อ / สอบถามทาง ${name}` : `ติดตาม & ทักเพจ ${name}`,
      subtitle: "ดูอัปเดตเครดิตและทักอินบ็อกซ์เพจได้ตลอดเลยค่ะ",
      platform: "facebook",
    };
  }
  if (n.includes("discord") || n.includes("ดิส")) {
    return {
      title: isPrimary ? `เข้าดิสคอร์ดร้าน ${name}` : `เข้าร่วม ${name}`,
      subtitle: "เช็กห้องเครดิตและสอบถามทีมงานในดิสคอร์ด",
      platform: "discord",
    };
  }
  if (n.includes("instagram") || n.includes("ig") || n.includes("ไอจี")) {
    return {
      title: isPrimary ? `ทัก DM สั่งซื้อทาง ${name}` : `ติดตาม ${name}`,
      subtitle: "ทักแชทสอบถามและดูรีวิวสตอรี่ได้ทันที",
      platform: "instagram",
    };
  }
  if (n.includes("tiktok") || n.includes("tt")) {
    return {
      title: `ติดตาม ${name}`,
      subtitle: "ชมคลิปอัปเดตและรีวิวน่ารัก ๆ จากลูกค้าจริง",
      platform: "tiktok",
    };
  }
  if (n.includes("telegram") || n.includes("tg")) {
    return {
      title: isPrimary ? `ทักแชทด่วนทาง ${name}` : `ติดต่อทาง ${name}`,
      subtitle: "ช่องทางติดต่อสำรอง รวดเร็ว ปลอดภัย",
      platform: "telegram",
    };
  }
  return {
    title: isPrimary ? `ทักแชทสั่งซื้อ / สอบถามทาง ${name}` : `ติดต่อผ่าน ${name}`,
    subtitle: "คลิกเพื่อเปิดลิงก์ช่องทางติดต่อร้านได้เลย ♡",
    platform: "other",
  };
}

/**
 * Converts a 6-digit hex color to an "r, g, b" string for CSS rgba() variables.
 */
export function hexToRgbString(hex = "#F472B6") {
  const clean = String(hex).replace("#", "").trim();
  const full =
    clean.length === 3
      ? clean
          .split("")
          .map((c) => c + c)
          .join("")
      : clean;
  if (!/^[0-9a-fA-F]{6}$/.test(full)) {
    return "244, 114, 182";
  }
  const num = parseInt(full, 16);
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  return `${r}, ${g}, ${b}`;
}
