/**
 * Client Customization & Storefront Configuration
 * Default: Kawaii Stationery & Sticker (พื้นครีมนม ขอบคม เงาแข็งสไตล์ญี่ปุ่น)
 * Values saved in Supabase `site_settings` will automatically override storeName, tagline, logo, and theme.
 */
export const siteConfig = {
  storeName: "Aaron",
  tagline: "รับซื้อ-ขายไอดีเกม กลางไว ปลอดภัย 100% เครดิตแน่น ♡",
  verifiedLabel: "ร้านยืนยันตัวตนแล้ว",
  defaultLogoUrl: "/images/default-logo.webp",
  themeStyle: "pastel-cute", // "pastel-cute" | "clean-minimal-white" | "dark-glassmorphism" | "tactical-gaming"
  accentColor: "#F48FB1",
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
      subtitle: "ตอบไว ใจดี · สั่งซื้อ / บริการกลาง / สอบถามราคา",
    },
    {
      id: "preview-facebook",
      name: "Facebook",
      url: "https://facebook.com",
      subtitle: "อัปเดตเครดิตและเพจหลักร้าน",
    },
    {
      id: "preview-instagram",
      name: "Instagram",
      url: "https://instagram.com",
      subtitle: "ดูสตอรี่รีวิวและทัก DM",
    },
    {
      id: "preview-discord",
      name: "Discord",
      url: "https://discord.com",
      subtitle: "ห้องเช็กเครดิตในดิสคอร์ด",
    },
  ],

  // Sample reviews used exclusively by the isolated client-side Demo Admin preview
  previewReviews: [
    {
      id: "demo-rev-1",
      customer_name: "คุณมินนี่ ♡",
      game_name: "ROV",
      rating: 5,
      review_text:
        "ซื้อไอดีสกินครบตรงปกมากค่ะ แอดมินช่วยเปลี่ยนเมลเปลี่ยนรหัสให้ทีละขั้น ตอบไวใจดีสุด ๆ ไว้มาอุดหนุนอีกแน่นอน!",
      image_url: "/images/og-cover.jpg",
      published: true,
      is_pinned: true,
      created_at: "2026-12-04T14:20:00.000Z",
    },
    {
      id: "demo-rev-2",
      customer_name: "คุณบีม (ลูกค้ากลาง)",
      game_name: "บริการกลาง",
      rating: 5,
      review_text:
        "ใช้บริการกลางไอดี Valorant ยอด 4,500 บาท เช็กข้อมูลละเอียด ปลอดภัย 100% โอนไวมากครับ แนะนำร้านนี้เลย",
      image_url: null,
      published: true,
      is_pinned: false,
      created_at: "2026-12-03T18:45:00.000Z",
    },
    {
      id: "demo-rev-3",
      customer_name: "น้องแพรว",
      game_name: "Roblox",
      rating: 5,
      review_text:
        "(ตัวอย่างรีวิวรออนุมัติ) พี่แอดมินใจดีมากค่ะ แนะนำดีไม่เหวี่ยงเลย เชื่อถือได้แน่นอน ลองกดอนุมัติหรือปักหมุดดูได้นะคะ ♡",
      image_url: "/images/aaron-hero-concept.jpg",
      published: false,
      is_pinned: false,
      created_at: "2026-12-05T08:15:00.000Z",
    },
  ],
};

export const THEME_PRESETS = {
  "pastel-cute": {
    id: "pastel-cute",
    label: "สมุดโน้ต & สติกเกอร์ (Kawaii Stationery)",
    accent: "#F48FB1",
    mode: "light",
  },
  "clean-minimal-white": {
    id: "clean-minimal-white",
    label: "คาเฟ่นมครีม (Milk Minimal)",
    accent: "#D99B78",
    mode: "light",
  },
  "dark-glassmorphism": {
    id: "dark-glassmorphism",
    label: "Dark Studio",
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
 * Generates natural Thai micro-copy for each contact channel.
 */
export function getContactCopy(name = "", isPrimary = false) {
  const n = name.toLowerCase();
  if (n.includes("line")) {
    return {
      title: isPrimary ? `ทักแชทสั่งซื้อ / กลางทาง ${name}` : name,
      subtitle: isPrimary
        ? "ตอบไว ใจดี · ซื้อ-ขายไอดี & บริการกลางปลอดภัย"
        : "ทักแชทสอบถามได้เลย",
      platform: "line",
    };
  }
  if (n.includes("facebook") || n.includes("fb") || n.includes("เพจ")) {
    return {
      title: isPrimary ? `ทักเพจสั่งซื้อทาง ${name}` : name,
      subtitle: isPrimary
        ? "อัปเดตเครดิตทุกวัน · ทักอินบ็อกซ์ได้ตลอด"
        : "เพจหลักร้าน",
      platform: "facebook",
    };
  }
  if (n.includes("discord") || n.includes("ดิส")) {
    return {
      title: isPrimary ? `เข้าดิสคอร์ดร้าน ${name}` : name,
      subtitle: isPrimary
        ? "ห้องเช็กเครดิตและคุยกับทีมงานโดยตรง"
        : "ห้องเช็กเครดิต",
      platform: "discord",
    };
  }
  if (n.includes("instagram") || n.includes("ig") || n.includes("ไอจี")) {
    return {
      title: isPrimary ? `ทัก DM สั่งซื้อทาง ${name}` : name,
      subtitle: isPrimary
        ? "เช็กสตอรี่รีวิวและทักแชทได้เลย"
        : "ดูสตอรี่รีวิว",
      platform: "instagram",
    };
  }
  if (n.includes("tiktok") || n.includes("tt")) {
    return {
      title: name,
      subtitle: "ชมคลิปรีวิวร้าน",
      platform: "tiktok",
    };
  }
  if (n.includes("telegram") || n.includes("tg")) {
    return {
      title: isPrimary ? `ทักแชทด่วนทาง ${name}` : name,
      subtitle: "ช่องทางติดต่อสำรอง",
      platform: "telegram",
    };
  }
  return {
    title: isPrimary ? `ทักแชทสั่งซื้อทาง ${name}` : name,
    subtitle: isPrimary ? "กดเพื่อเปิดช่องทางติดต่อหลักของร้าน" : "เปิดลิงก์ช่องทาง",
    platform: "other",
  };
}

/**
 * Converts a 6-digit hex color to an "r, g, b" string for CSS rgba() variables.
 */
export function hexToRgbString(hex = "#F48FB1") {
  const clean = String(hex).replace("#", "").trim();
  const full =
    clean.length === 3
      ? clean
          .split("")
          .map((c) => c + c)
          .join("")
      : clean;
  if (!/^[0-9a-fA-F]{6}$/.test(full)) {
    return "244, 143, 177";
  }
  const num = parseInt(full, 16);
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  return `${r}, ${g}, ${b}`;
}
