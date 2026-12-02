/**
 * Client Customization & Storefront Configuration
 * Edit these defaults to customize store identity, theme preset, and accent color.
 * Values saved in Supabase `site_settings` will automatically override storeName, tagline, logo, and theme.
 */
export const siteConfig = {
  storeName: "fourkub",
  tagline: "รับซื้อ-ขายไอดีเกม กลางไว ปลอดภัย 100% เครดิตแน่น",
  verifiedLabel: "Verified Store",
  themeStyle: "dark-glassmorphism", // "dark-glassmorphism" | "clean-minimal-white" | "tactical-gaming" | "pastel-cute"
  accentColor: "#3B82F6",
  copyrightName: "fourkub",

  // Legacy placeholder tagline from previous template so existing DB rows upgrade smoothly
  legacyTaglines: ["a little angelic corner made with love ♡"],

  // Preview contacts shown only when Supabase is not yet connected locally
  previewContacts: [
    {
      id: "preview-line",
      name: "LINE Official",
      url: "https://line.me",
      subtitle: "ตอบไวสุด · สั่งซื้อ / กลาง / สอบถามราคา",
    },
    {
      id: "preview-facebook",
      name: "Facebook Page",
      url: "https://facebook.com",
      subtitle: "อัปเดตเครดิตและโปรโมชันประจำวัน",
    },
    {
      id: "preview-discord",
      name: "Discord Community",
      url: "https://discord.com",
      subtitle: "เช็กเครดิตและพูดคุยในดิสคอร์ดร้าน",
    },
  ],
};

export const THEME_PRESETS = {
  "dark-glassmorphism": {
    id: "dark-glassmorphism",
    label: "Dark Glassmorphism",
    accent: "#3B82F6",
    mode: "dark",
  },
  "clean-minimal-white": {
    id: "clean-minimal-white",
    label: "Clean Minimal White",
    accent: "#3B82F6",
    mode: "light",
  },
  "tactical-gaming": {
    id: "tactical-gaming",
    label: "Tactical Gaming",
    accent: "#FF4655",
    mode: "dark",
  },
  "pastel-cute": {
    id: "pastel-cute",
    label: "Pastel Cute",
    accent: "#EC4899",
    mode: "light",
  },
};

/**
 * Generates high-conversion Thai action copy for a given contact channel name.
 */
export function getContactCopy(name = "", isPrimary = false) {
  const n = name.toLowerCase();
  if (n.includes("line")) {
    return {
      title: isPrimary ? `ทักแชทสั่งซื้อ / สอบถามทาง ${name}` : `ติดต่อทาง ${name}`,
      subtitle: "ตอบแชทไว · ซื้อ-ขาย / บริการกลาง ปลอดภัย 100%",
      platform: "line",
    };
  }
  if (n.includes("facebook") || n.includes("fb") || n.includes("เพจ")) {
    return {
      title: isPrimary ? `ทักแชทสั่งซื้อ / สอบถามทาง ${name}` : `ติดตาม & ทักเพจ ${name}`,
      subtitle: "ดูอัปเดตเครดิตและทักอินบ็อกซ์เพจได้ตลอด",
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
      subtitle: "ชมคลิปอัปเดตและรีวิวจากลูกค้าจริง",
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
    subtitle: "คลิกเพื่อเปิดลิงก์ช่องทางติดต่อร้าน",
    platform: "other",
  };
}

/**
 * Converts a 6-digit hex color to an "r, g, b" string for CSS rgba() variables.
 */
export function hexToRgbString(hex = "#3B82F6") {
  const clean = String(hex).replace("#", "").trim();
  const full =
    clean.length === 3
      ? clean
          .split("")
          .map((c) => c + c)
          .join("")
      : clean;
  if (!/^[0-9a-fA-F]{6}$/.test(full)) {
    return "59, 130, 246";
  }
  const num = parseInt(full, 16);
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  return `${r}, ${g}, ${b}`;
}
