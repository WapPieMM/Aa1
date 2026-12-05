import React, { useEffect, useMemo, useRef, useState } from "react";
import { motion, MotionConfig } from "framer-motion";
import {
  BadgeCheck,
  Check,
  Copy,
  Eye,
  Image as ImageIcon,
  LayoutGrid,
  LockKeyhole,
  PenLine,
  Rows3,
  Search,
  Share2,
  ShieldAlert,
  ShieldCheck,
  Star,
  X,
} from "lucide-react";
import { supabase, supabaseReady } from "./supabase";
import { hexToRgbString, siteConfig, THEME_PRESETS } from "./config/site";
import {
  formatBytes,
  processCoverImage,
  processLogoImage,
  processReviewImage,
} from "./utils/imageProcessor";
import { AtmosphericBackground } from "./components/AtmosphericBackground";
import { ContactHub } from "./components/ContactHub";
import { ReviewCard } from "./components/ReviewCard";
import { LightboxModal } from "./components/LightboxModal";
import { ReviewSubmitModal } from "./components/ReviewSubmitModal";
import { AntiScamModal } from "./components/AntiScamModal";
import { ContactSkeletons, ReviewSkeletons } from "./components/Skeletons";
import { LoginView } from "./components/LoginView";
import { AdminDashboard } from "./components/AdminDashboard";

const defaultSettings = {
  shop_name: siteConfig.storeName,
  tagline: siteConfig.tagline,
  logo_url: "",
  cover_url: "",
  is_open: true,
  theme: {
    themeVersion: 4,
    style: siteConfig.themeStyle,
    accentColor: siteConfig.accentColor,
    shopDetails: "",
    watermark: { ...siteConfig.watermark },
    antiScamWarning: siteConfig.antiScamWarning,
    rateCardText: siteConfig.rateCardText,
    quickCopyLabel: siteConfig.quickCopyLabel,
    quickCopyValue: siteConfig.quickCopyValue,
    notifyOnReview: siteConfig.notifyOnReview,
    pinnedReviewIds: [],
  },
};

function createInitialDemoSettings() {
  return {
    ...defaultSettings,
    theme: {
      ...defaultSettings.theme,
      watermark: { ...siteConfig.watermark },
      quickCopyValue: "@aaronshop",
      pinnedReviewIds: ["demo-rev-1"],
    },
  };
}

function createInitialDemoReviews() {
  return (siteConfig.previewReviews || []).map((item) => ({ ...item }));
}

function createInitialDemoContacts() {
  return (siteConfig.previewContacts || []).map((item, idx) => ({
    ...item,
    sort_order: idx,
  }));
}

const heroContainerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.09,
      delayChildren: 0.04,
    },
  },
};

const heroItemVariants = {
  hidden: { opacity: 0, y: 20, scale: 0.94 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      type: "spring",
      stiffness: 330,
      damping: 19,
      mass: 0.8,
    },
  },
};

function getPageFromPath(pathname) {
  const clean = (pathname || "/").replace(/\/+$/, "") || "/";
  if (clean === "/login") return "login";
  if (clean === "/admin") return "admin";
  return "home";
}

function getPathForPage(page) {
  if (page === "login") return "/login";
  if (page === "admin") return "/admin";
  return "/";
}

/**
 * Supports both native `game_name` DB column and graceful `[GameTag] text` fallback
 * when an older Supabase database hasn't added the optional `game_name` column yet.
 */
function normalizeReviewRow(row) {
  if (!row) return row;
  if (row.game_name && String(row.game_name).trim()) {
    return row;
  }
  const text = String(row.review_text || "");
  const match = text.match(/^\[([^\]]{1,36})\]\s+([\s\S]*)$/);
  if (match) {
    return {
      ...row,
      game_name: match[1].trim(),
      review_text: match[2],
    };
  }
  return row;
}

function isMissingColumnError(error) {
  if (!error) return false;
  const code = String(error.code || "");
  const msg = String(error.message || "").toLowerCase();
  return (
    code === "PGRST204" ||
    code === "42703" ||
    msg.includes("game_name") ||
    msg.includes("is_pinned") ||
    msg.includes("schema cache")
  );
}

export default function App() {
  const [page, setPage] = useState(() =>
    getPageFromPath(window.location.pathname)
  );
  const [session, setSession] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [contacts, setContacts] = useState([]);
  const [settings, setSettings] = useState(defaultSettings);

  // Isolated client-side Demo Admin sandbox (never reads private DB rows or writes to Supabase)
  const [demoAdmin, setDemoAdmin] = useState(false);
  const [demoReviews, setDemoReviews] = useState(createInitialDemoReviews);
  const [demoContacts, setDemoContacts] = useState(createInitialDemoContacts);
  const [demoSettings, setDemoSettings] = useState(createInitialDemoSettings);
  const demoObjectUrlsRef = useRef([]);

  const [dataLoading, setDataLoading] = useState(supabaseReady);
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState("");
  const [reviewMessage, setReviewMessage] = useState("");
  const [submitModalOpen, setSubmitModalOpen] = useState(false);
  const [antiScamOpen, setAntiScamOpen] = useState(false);
  const [lightboxReview, setLightboxReview] = useState(null);
  const [copiedQuick, setCopiedQuick] = useState("");

  // Gallery search, filter & view mode states
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedFilter, setSelectedFilter] = useState("all");
  const [viewMode, setViewMode] = useState("cards"); // "cards" | "slips"
  const [showAllReviews, setShowAllReviews] = useState(false);

  const isDemoAdmin = demoAdmin && !session;
  const activeReviews = isDemoAdmin ? demoReviews : reviews;
  const activeContacts = isDemoAdmin ? demoContacts : contacts;
  const activeSettings = isDemoAdmin ? demoSettings : settings;
  const setActiveSettings = isDemoAdmin ? setDemoSettings : setSettings;

  function registerDemoObjectUrl(file) {
    const url = URL.createObjectURL(file);
    demoObjectUrlsRef.current.push(url);
    return url;
  }

  function revokeDemoObjectUrls() {
    demoObjectUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
    demoObjectUrlsRef.current = [];
  }

  useEffect(() => {
    return () => {
      revokeDemoObjectUrls();
    };
  }, []);

  function navigate(nextPage, nextNotice = "") {
    setPage(nextPage);
    setNotice(nextNotice);
    const nextPath = getPathForPage(nextPage);
    if (window.location.pathname !== nextPath) {
      window.history.pushState({}, "", nextPath);
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleEnterDemoAdmin() {
    revokeDemoObjectUrls();
    setDemoReviews(createInitialDemoReviews());
    setDemoContacts(createInitialDemoContacts());
    setDemoSettings(createInitialDemoSettings());
    setDemoAdmin(true);
    navigate(
      "admin",
      "เข้าสู่โหมดหลังบ้านชั่วคราว (Demo Preview) แล้ว ♡ ทดลองใช้งานทุกเมนูได้เลยค่ะ"
    );
  }

  function handleExitDemoAdmin() {
    revokeDemoObjectUrls();
    setDemoAdmin(false);
    setDemoReviews(createInitialDemoReviews());
    setDemoContacts(createInitialDemoContacts());
    setDemoSettings(createInitialDemoSettings());
    setLightboxReview(null);
    navigate("home");
  }

  useEffect(() => {
    const onPopState = () => {
      setPage(getPageFromPath(window.location.pathname));
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  // Preserve Supabase Auth session listener without altering auth mechanics
  useEffect(() => {
    if (!supabaseReady) return;
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      if (data.session) setDemoAdmin(false);
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_e, s) => {
      setSession(s);
      if (s) setDemoAdmin(false);
    });
    return () => listener.subscription.unsubscribe();
  }, []);

  // Preserve original Supabase queries for reviews, contacts, and site_settings
  useEffect(() => {
    loadData();
  }, [session]);

  async function loadData(silent = false) {
    if (!supabaseReady) {
      setDataLoading(false);
      return;
    }
    if (!silent) setDataLoading(true);
    try {
      const [{ data: r }, { data: c }, { data: s }] = await Promise.all([
        supabase
          .from("reviews")
          .select("*")
          .order("created_at", { ascending: false }),
        supabase.from("contacts").select("*").order("sort_order"),
        supabase.from("site_settings").select("*").eq("id", 1).maybeSingle(),
      ]);
      setReviews((r || []).map(normalizeReviewRow));
      setContacts(c || []);
      if (s) {
        const normalizedShopName =
          !s.shop_name ||
          siteConfig.legacyStoreNames.includes(s.shop_name.trim().toLowerCase())
            ? siteConfig.storeName
            : s.shop_name;
        const normalizedTagline =
          !s.tagline || siteConfig.legacyTaglines.includes(s.tagline.trim())
            ? siteConfig.tagline
            : s.tagline;
        const incomingTheme = s.theme || {};
        const useV4Theme = Number(incomingTheme.themeVersion) >= 4;
        setSettings({
          ...defaultSettings,
          ...s,
          shop_name: normalizedShopName,
          tagline: normalizedTagline,
          theme: {
            ...defaultSettings.theme,
            ...incomingTheme,
            style: useV4Theme
              ? incomingTheme.style || siteConfig.themeStyle
              : siteConfig.themeStyle,
            accentColor: useV4Theme
              ? incomingTheme.accentColor || siteConfig.accentColor
              : siteConfig.accentColor,
            watermark: {
              ...siteConfig.watermark,
              ...(incomingTheme.watermark || {}),
            },
            pinnedReviewIds: Array.isArray(incomingTheme.pinnedReviewIds)
              ? incomingTheme.pinnedReviewIds
              : [],
          },
        });
      }
    } finally {
      setDataLoading(false);
    }
  }

  // Resolve active store identity & settings (isolated between live Supabase vs Demo Preview)
  const storeName = activeSettings.shop_name?.trim() || siteConfig.storeName;
  const tagline = activeSettings.tagline?.trim() || siteConfig.tagline;
  const activeThemeStyle =
    THEME_PRESETS[activeSettings.theme?.style]?.id || siteConfig.themeStyle;
  const activeAccentColor =
    activeSettings.theme?.accentColor || siteConfig.accentColor;
  const accentRgb = hexToRgbString(activeAccentColor);

  const watermarkConfig = useMemo(
    () => ({
      ...siteConfig.watermark,
      ...(activeSettings.theme?.watermark || {}),
    }),
    [activeSettings.theme?.watermark]
  );

  const pinnedReviewIds = useMemo(
    () =>
      Array.isArray(activeSettings.theme?.pinnedReviewIds)
        ? activeSettings.theme.pinnedReviewIds
        : [],
    [activeSettings.theme?.pinnedReviewIds]
  );

  const antiScamWarning =
    activeSettings.theme?.antiScamWarning ?? siteConfig.antiScamWarning;
  const rateCardText =
    activeSettings.theme?.rateCardText ?? siteConfig.rateCardText;
  const quickCopyLabel =
    activeSettings.theme?.quickCopyLabel ?? siteConfig.quickCopyLabel;
  const quickCopyValue = (activeSettings.theme?.quickCopyValue || "").trim();

  async function uploadRawFile(file, bucket, folder) {
    if (!file) return "";
    if (!file.type.startsWith("image/") || file.size > 5242880) {
      throw Error("กรุณาเลือกไฟล์รูปภาพไม่เกิน 5 MB");
    }
    const path =
      folder +
      "/" +
      Date.now() +
      "-" +
      Math.random().toString(36).slice(2, 6) +
      "-" +
      file.name.replace(/[^a-zA-Z0-9._-]/g, "-");
    const { error } = await supabase.storage.from(bucket).upload(path, file);
    if (error) throw error;
    return supabase.storage.from(bucket).getPublicUrl(path).data.publicUrl;
  }

  async function uploadProcessedReviewImage(file, applyWatermark) {
    if (!file) return { url: null, originalSize: 0, finalSize: 0 };
    if (!file.type.startsWith("image/") || file.size > 15728640) {
      throw Error("กรุณาเลือกไฟล์รูปภาพไม่เกิน 15 MB");
    }
    const processed = await processReviewImage(file, {
      watermark: applyWatermark ? watermarkConfig : { enabled: false },
    });
    if (isDemoAdmin) {
      return {
        url: registerDemoObjectUrl(processed.file),
        originalSize: processed.originalSize,
        finalSize: processed.finalSize,
        watermarked: processed.watermarked,
      };
    }
    const url = await uploadRawFile(processed.file, "review-images", "customer");
    return {
      url,
      originalSize: processed.originalSize,
      finalSize: processed.finalSize,
      watermarked: processed.watermarked,
    };
  }

  async function insertReviewRecord({
    customer_name,
    rating,
    review_text,
    game_name,
    image_url,
    published,
    is_pinned = false,
    returnRow = false,
  }) {
    const cleanGame = String(game_name || "").trim();
    const baseRow = {
      customer_name,
      rating,
      review_text,
      image_url,
      published,
    };
    const extendedRow = {
      ...baseRow,
      ...(cleanGame ? { game_name: cleanGame } : {}),
      ...(is_pinned ? { is_pinned: true } : {}),
    };

    let query = supabase.from("reviews").insert(extendedRow);
    let { data, error } = returnRow
      ? await query.select("id").maybeSingle()
      : await query;

    if (error && isMissingColumnError(error)) {
      const fallbackText = cleanGame
        ? `[${cleanGame}] ${review_text}`.slice(0, 1000)
        : review_text;
      const fallbackQuery = supabase.from("reviews").insert({
        ...baseRow,
        review_text: fallbackText,
      });
      const retry = returnRow
        ? await fallbackQuery.select("id").maybeSingle()
        : await fallbackQuery;
      data = retry.data;
      error = retry.error;
    }

    if (error) throw error;
    return data;
  }

  async function persistPinnedIds(nextIds) {
    const { logo_file, cover_file, ...toSave } = settings;
    const nextSettings = {
      ...toSave,
      id: 1,
      theme: {
        ...(toSave.theme || {}),
        themeVersion: 4,
        pinnedReviewIds: nextIds,
      },
    };
    const { error } = await supabase.from("site_settings").upsert(nextSettings);
    if (!error) {
      setSettings(nextSettings);
    }
    return error;
  }

  function dispatchWebhookNotification(payload) {
    if (settings.theme?.notifyOnReview === false) return;
    fetch("/api/notify-review", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        store_name: storeName,
        admin_url: `${window.location.origin}/admin`,
        ...payload,
      }),
    }).catch(() => {
      // Never interrupt customer flow if notification webhook is not configured
    });
  }

  // Customer public review submission (published: false, pending approval)
  async function handleSubmitCustomerReview({
    customer_name,
    game_name,
    rating,
    review_text,
    file,
  }) {
    if (!supabaseReady && !isDemoAdmin) {
      setReviewMessage("กรุณาเชื่อมต่อ Supabase ก่อนส่งรีวิว");
      return false;
    }
    setLoading(true);
    setReviewMessage("");
    try {
      const applyWm =
        Boolean(watermarkConfig.enabled) &&
        watermarkConfig.applyToCustomerUploads !== false;
      const uploaded = file
        ? await uploadProcessedReviewImage(file, applyWm)
        : { url: null };

      const cleanName = customer_name.trim() || "Anonymous";
      const cleanText = review_text.trim();

      if (isDemoAdmin) {
        const newDemoReview = {
          id: `demo-rev-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          customer_name: cleanName,
          game_name: String(game_name || "").trim(),
          rating: Number(rating) || 5,
          review_text: cleanText,
          image_url: uploaded.url,
          published: false,
          is_pinned: false,
          created_at: new Date().toISOString(),
        };
        setDemoReviews((prev) => [newDemoReview, ...prev]);
        setReviewMessage(
          "ส่งรีวิวตัวอย่างเรียบร้อยแล้ว ♡ กดกลับหน้าหลังบ้านเพื่อทดลองกดอนุมัติได้เลยค่ะ"
        );
        setLoading(false);
        return true;
      }

      await insertReviewRecord({
        customer_name: cleanName,
        game_name,
        rating,
        review_text: cleanText,
        image_url: uploaded.url,
        published: false,
      });

      dispatchWebhookNotification({
        customer_name: cleanName,
        game_name: String(game_name || "").trim(),
        rating,
        review_text: cleanText,
        image_url: uploaded.url,
      });

      setReviewMessage(
        "ส่งรีวิวเรียบร้อยแล้ว ♡ รีวิวจะแสดงหลังจากร้านตรวจสอบและอนุมัติค่ะ"
      );
      setLoading(false);
      return true;
    } catch (err) {
      setReviewMessage(err.message || "ส่งรีวิวไม่สำเร็จ กรุณาลองใหม่อีกครั้ง");
      setLoading(false);
      return false;
    }
  }

  // Admin direct single review & slip upload
  async function handleCreateAdminReview({
    customer_name,
    game_name,
    rating,
    review_text,
    published,
    is_pinned,
    file,
  }) {
    setLoading(true);
    setNotice("");
    try {
      const uploaded = file
        ? await uploadProcessedReviewImage(file, Boolean(watermarkConfig.enabled))
        : { url: null, originalSize: 0, finalSize: 0 };

      if (isDemoAdmin) {
        const newId = `demo-rev-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
        const newDemoReview = {
          id: newId,
          customer_name: customer_name.trim() || "Verified Customer",
          game_name: String(game_name || "").trim(),
          rating: Number(rating) || 5,
          review_text: review_text.trim(),
          image_url: uploaded.url,
          published: Boolean(published),
          is_pinned: Boolean(is_pinned),
          created_at: new Date().toISOString(),
        };
        setDemoReviews((prev) => [newDemoReview, ...prev]);
        if (is_pinned) {
          setDemoSettings((prev) => ({
            ...prev,
            theme: {
              ...(prev.theme || {}),
              pinnedReviewIds: [
                newId,
                ...(prev.theme?.pinnedReviewIds || []).filter(
                  (pid) => pid !== newId
                ),
              ],
            },
          }));
        }
        const sizeNote =
          uploaded.originalSize > 0
            ? ` (บีบอัด WebP: ${formatBytes(uploaded.originalSize)} → ${formatBytes(uploaded.finalSize)})`
            : "";
        setNotice(
          (published
            ? "เพิ่มและเผยแพร่รีวิวตัวอย่างเรียบร้อยแล้ว ♡"
            : "บันทึกรีวิวตัวอย่างเป็นแบบร่างเรียบร้อยแล้ว") +
            sizeNote +
            " [โหมดตัวอย่าง]"
        );
        setLoading(false);
        return true;
      }

      const inserted = await insertReviewRecord({
        customer_name: customer_name.trim() || "Verified Customer",
        game_name,
        rating,
        review_text: review_text.trim(),
        image_url: uploaded.url,
        published: Boolean(published),
        is_pinned: Boolean(is_pinned),
        returnRow: true,
      });

      if (is_pinned && inserted?.id && !pinnedReviewIds.includes(inserted.id)) {
        await persistPinnedIds([inserted.id, ...pinnedReviewIds]);
      }

      const sizeNote =
        uploaded.originalSize > 0
          ? ` (บีบอัด WebP: ${formatBytes(uploaded.originalSize)} → ${formatBytes(uploaded.finalSize)})`
          : "";
      setNotice(
        (published
          ? "เพิ่มและเผยแพร่รีวิวเครดิตเรียบร้อยแล้ว ♡"
          : "บันทึกรีวิวเป็นแบบร่างเรียบร้อยแล้ว") + sizeNote
      );
      await loadData(true);
      setLoading(false);
      return true;
    } catch (err) {
      setNotice(err.message || "ไม่สามารถบันทึกรีวิวได้");
      setLoading(false);
      return false;
    }
  }

  // Admin bulk slip upload (multi-file WebP compression + Watermark)
  async function handleBulkUploadReviews(files, meta, onProgress) {
    if (!files?.length) return false;
    setLoading(true);
    setNotice("");
    let successCount = 0;
    let totalOrig = 0;
    let totalFinal = 0;
    let lastError = "";
    const createdDemoItems = [];

    for (let i = 0; i < files.length; i += 1) {
      try {
        const uploaded = await uploadProcessedReviewImage(
          files[i],
          Boolean(watermarkConfig.enabled)
        );
        totalOrig += uploaded.originalSize;
        totalFinal += uploaded.finalSize;

        const prefix = (meta.customer_prefix || "ลูกค้าเครดิตจริง").trim();
        const labelName =
          files.length > 1 ? `${prefix} #${i + 1}` : prefix;

        if (isDemoAdmin) {
          createdDemoItems.push({
            id: `demo-bulk-${Date.now()}-${i}-${Math.random().toString(36).slice(2, 5)}`,
            customer_name: labelName.slice(0, 60),
            game_name: String(meta.game_name || "").trim(),
            rating: Number(meta.rating) || 5,
            review_text: (
              meta.review_text || "เครดิตซื้อ-ขายจริง ส่งไว ปลอดภัย 100% ♡"
            ).trim(),
            image_url: uploaded.url,
            published: Boolean(meta.published),
            is_pinned: false,
            created_at: new Date(Date.now() + i).toISOString(),
          });
        } else {
          await insertReviewRecord({
            customer_name: labelName.slice(0, 60),
            game_name: meta.game_name || "",
            rating: Number(meta.rating) || 5,
            review_text: (
              meta.review_text || "เครดิตซื้อ-ขายจริง ส่งไว ปลอดภัย 100% ♡"
            ).trim(),
            image_url: uploaded.url,
            published: Boolean(meta.published),
          });
        }
        successCount += 1;
      } catch (err) {
        lastError = err.message || "อัปโหลดบางไฟล์ไม่สำเร็จ";
      }
      onProgress?.(i + 1, files.length);
    }

    if (isDemoAdmin) {
      if (createdDemoItems.length) {
        setDemoReviews((prev) => [...createdDemoItems.reverse(), ...prev]);
      }
    } else {
      await loadData(true);
    }
    setLoading(false);

    if (successCount > 0) {
      const savedText =
        totalOrig > 0
          ? ` • บีบอัด WebP รวม ${formatBytes(totalOrig)} → ${formatBytes(totalFinal)}`
          : "";
      setNotice(
        `อัปโหลดสลิปเครดิตสำเร็จ ${successCount}/${files.length} รูป ♡${savedText}${
          isDemoAdmin ? " [โหมดตัวอย่าง]" : ""
        }${lastError ? ` (บางไฟล์ผิดพลาด: ${lastError})` : ""}`
      );
      return true;
    }
    setNotice(lastError || "ไม่สามารถอัปโหลดชุดสลิปได้");
    return false;
  }

  async function handleSignIn(loginName, password) {
    setNotice("");
    const email = loginName.trim().toLowerCase();
    if (!email) {
      setNotice("กรุณากรอกอีเมล");
      return false;
    }
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    setLoading(false);
    if (error) {
      setNotice("เข้าสู่ระบบไม่สำเร็จ กรุณาตรวจสอบอีเมลและรหัสผ่าน");
      return false;
    }
    setDemoAdmin(false);
    navigate("admin");
    return true;
  }

  async function handleModerateReview(id, published) {
    if (isDemoAdmin) {
      setDemoReviews((prev) =>
        prev.map((item) => (item.id === id ? { ...item, published } : item))
      );
      setNotice(
        published
          ? "อนุมัติเผยแพร่รีวิวแล้ว ♡ [โหมดตัวอย่าง]"
          : "ซ่อนรีวิวแล้ว [โหมดตัวอย่าง]"
      );
      return;
    }
    const { error } = await supabase
      .from("reviews")
      .update({ published })
      .eq("id", id);
    setNotice(
      error
        ? error.message
        : published
          ? "อนุมัติเผยแพร่รีวิวแล้ว ♡"
          : "ซ่อนรีวิวแล้ว"
    );
    await loadData(true);
  }

  async function handleTogglePinReview(id, nextPinned) {
    const nextIds = nextPinned
      ? [id, ...pinnedReviewIds.filter((pid) => pid !== id)]
      : pinnedReviewIds.filter((pid) => pid !== id);

    if (isDemoAdmin) {
      setDemoReviews((prev) =>
        prev.map((item) =>
          item.id === id ? { ...item, is_pinned: nextPinned } : item
        )
      );
      setDemoSettings((prev) => ({
        ...prev,
        theme: {
          ...(prev.theme || {}),
          pinnedReviewIds: nextIds,
        },
      }));
      setNotice(
        nextPinned
          ? "ปักหมุดรีวิวนี้ไว้ด้านบนสุดแล้ว ♡ [โหมดตัวอย่าง]"
          : "ถอนหมุดรีวิวแล้ว [โหมดตัวอย่าง]"
      );
      return;
    }

    // Always store in site_settings.theme.pinnedReviewIds (100% compatible with existing schema)
    const settingsErr = await persistPinnedIds(nextIds);

    // Best-effort sync to reviews.is_pinned column if migration has been applied
    await supabase
      .from("reviews")
      .update({ is_pinned: nextPinned })
      .eq("id", id)
      .then(() => {})
      .catch(() => {});

    setNotice(
      settingsErr
        ? settingsErr.message
        : nextPinned
          ? "ปักหมุดรีวิวนี้ไว้ด้านบนสุดแล้ว ♡"
          : "ถอนหมุดรีวิวแล้ว"
    );
    await loadData(true);
  }

  async function handleDeleteReview(id) {
    if (!window.confirm("ต้องการลบรีวิวนี้ใช่ไหม?")) return;
    if (isDemoAdmin) {
      setDemoReviews((prev) => prev.filter((item) => item.id !== id));
      setDemoSettings((prev) => ({
        ...prev,
        theme: {
          ...(prev.theme || {}),
          pinnedReviewIds: (prev.theme?.pinnedReviewIds || []).filter(
            (pid) => pid !== id
          ),
        },
      }));
      setNotice("ลบรีวิวเรียบร้อยแล้ว [โหมดตัวอย่าง]");
      return;
    }
    const { error } = await supabase.from("reviews").delete().eq("id", id);
    if (!error && pinnedReviewIds.includes(id)) {
      await persistPinnedIds(pinnedReviewIds.filter((pid) => pid !== id));
    }
    setNotice(error ? error.message : "ลบรีวิวเรียบร้อยแล้ว");
    await loadData(true);
  }

  async function handleSaveContact(contactData, editingId) {
    if (isDemoAdmin) {
      setDemoContacts((prev) =>
        editingId
          ? prev.map((item) =>
              item.id === editingId ? { ...item, ...contactData } : item
            )
          : [
              ...prev,
              {
                id: `demo-contact-${Date.now()}`,
                ...contactData,
                sort_order: prev.length,
              },
            ]
      );
      setNotice("บันทึกช่องทางติดต่อเรียบร้อยแล้ว ♡ [โหมดตัวอย่าง]");
      return true;
    }
    setLoading(true);
    const result = editingId
      ? await supabase
          .from("contacts")
          .update(contactData)
          .eq("id", editingId)
      : await supabase
          .from("contacts")
          .insert({ ...contactData, sort_order: contacts.length });
    setNotice(
      result.error ? result.error.message : "บันทึกช่องทางติดต่อเรียบร้อยแล้ว ♡"
    );
    if (!result.error) {
      await loadData(true);
    }
    setLoading(false);
    return !result.error;
  }

  async function handleReorderContact(index, delta) {
    if (isDemoAdmin) {
      const targetIndex = index + delta;
      if (targetIndex < 0 || targetIndex >= demoContacts.length) return;
      const reordered = [...demoContacts];
      const [moved] = reordered.splice(index, 1);
      reordered.splice(targetIndex, 0, moved);
      setDemoContacts(
        reordered.map((item, sortIdx) => ({ ...item, sort_order: sortIdx }))
      );
      setNotice("จัดลำดับช่องทางติดต่อเรียบร้อยแล้ว ♡ [โหมดตัวอย่าง]");
      return;
    }

    const targetIndex = index + delta;
    if (targetIndex < 0 || targetIndex >= contacts.length) return;
    setLoading(true);
    const reordered = [...contacts];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(targetIndex, 0, moved);

    // Optimistic UI update
    setContacts(reordered);

    try {
      await Promise.all(
        reordered.map((item, sortIdx) =>
          supabase
            .from("contacts")
            .update({ sort_order: sortIdx })
            .eq("id", item.id)
        )
      );
      setNotice("จัดลำดับช่องทางติดต่อเรียบร้อยแล้ว ♡");
      await loadData(true);
    } catch (err) {
      setNotice(err.message || "จัดลำดับไม่สำเร็จ");
      await loadData(true);
    }
    setLoading(false);
  }

  async function handleDeleteContact(id) {
    if (!window.confirm("ต้องการลบช่องทางติดต่อนี้ใช่ไหม?")) return;
    if (isDemoAdmin) {
      setDemoContacts((prev) => prev.filter((item) => item.id !== id));
      setNotice("ลบช่องทางติดต่อแล้ว [โหมดตัวอย่าง]");
      return;
    }
    const { error } = await supabase.from("contacts").delete().eq("id", id);
    setNotice(error ? error.message : "ลบช่องทางติดต่อแล้ว");
    await loadData(true);
  }

  async function handleToggleShop() {
    if (isDemoAdmin) {
      const next = !demoSettings.is_open;
      setDemoSettings((v) => ({ ...v, is_open: next }));
      setNotice(
        next
          ? "เปลี่ยนสถานะเป็น เปิดร้าน แล้ว ♡ [โหมดตัวอย่าง]"
          : "เปลี่ยนสถานะเป็น ปิดร้านชั่วคราว แล้ว [โหมดตัวอย่าง]"
      );
      return;
    }
    const next = !settings.is_open;
    const { logo_file, cover_file, ...toSave } = settings;
    const { error } = await supabase
      .from("site_settings")
      .upsert({ ...toSave, id: 1, is_open: next });
    if (error) {
      setNotice(error.message);
      return;
    }
    setSettings((v) => ({ ...v, is_open: next }));
    setNotice(
      next
        ? "เปลี่ยนสถานะเป็น เปิดร้าน แล้ว ♡"
        : "เปลี่ยนสถานะเป็น ปิดร้านชั่วคราว แล้ว"
    );
  }

  async function handleSaveSettings(e) {
    e.preventDefault();
    setLoading(true);
    try {
      if (isDemoAdmin) {
        const next = { ...demoSettings };
        if (next.logo_file) {
          const compressedLogo = await processLogoImage(next.logo_file);
          next.logo_url = registerDemoObjectUrl(compressedLogo);
        }
        if (next.cover_file) {
          const compressedCover = await processCoverImage(next.cover_file);
          next.cover_url = registerDemoObjectUrl(compressedCover);
        }
        delete next.logo_file;
        delete next.cover_file;
        setDemoSettings(next);
        setNotice("บันทึกข้อมูลร้านค้าและรูปภาพเรียบร้อยแล้ว ♡ [โหมดตัวอย่าง]");
        setLoading(false);
        return;
      }

      const next = { ...settings, id: 1 };
      if (next.logo_file) {
        const compressedLogo = await processLogoImage(next.logo_file);
        next.logo_url = await uploadRawFile(
          compressedLogo,
          "shop-images",
          "admin"
        );
      }
      if (next.cover_file) {
        const compressedCover = await processCoverImage(next.cover_file);
        next.cover_url = await uploadRawFile(
          compressedCover,
          "shop-images",
          "admin"
        );
      }
      delete next.logo_file;
      delete next.cover_file;
      const { error } = await supabase.from("site_settings").upsert(next);
      if (error) throw error;
      setSettings(next);
      setNotice("บันทึกข้อมูลร้านค้าและรูปภาพเรียบร้อยแล้ว ♡");
    } catch (err) {
      setNotice(err.message || "บันทึกข้อมูลไม่สำเร็จ");
    }
    setLoading(false);
  }

  async function handleSaveThemeSettings(
    successMsg = "บันทึกการตั้งค่าเรียบร้อยแล้ว ♡"
  ) {
    if (isDemoAdmin) {
      const { logo_file, cover_file, ...toSave } = demoSettings;
      setDemoSettings({
        ...toSave,
        theme: {
          ...(toSave.theme || {}),
          themeVersion: 4,
          style: activeThemeStyle,
          accentColor: activeAccentColor,
          watermark: watermarkConfig,
          pinnedReviewIds,
        },
      });
      setNotice(`${successMsg} [โหมดตัวอย่าง]`);
      return;
    }

    setLoading(true);
    const { logo_file, cover_file, ...toSave } = settings;
    const payload = {
      ...toSave,
      id: 1,
      theme: {
        ...(toSave.theme || {}),
        themeVersion: 4,
        style: activeThemeStyle,
        accentColor: activeAccentColor,
        watermark: watermarkConfig,
        pinnedReviewIds,
      },
    };
    const { error } = await supabase.from("site_settings").upsert(payload);
    setNotice(error ? error.message : successMsg);
    setLoading(false);
  }

  async function handleTestWebhook() {
    if (isDemoAdmin) {
      setNotice(
        "โหมดตัวอย่างจะไม่ส่งข้อความแจ้งเตือนจริงเข้า Discord/Telegram ค่ะ (ใช้งานได้จริงหลังล็อกอินแอดมินและตั้งค่า Vercel Env)"
      );
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/notify-review", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          test: true,
          store_name: storeName,
          admin_url: `${window.location.origin}/admin`,
        }),
      });
      const data = await res.json();
      if (data?.sent) {
        const channels = [
          data.discord ? "Discord" : null,
          data.telegram ? "Telegram" : null,
        ]
          .filter(Boolean)
          .join(" & ");
        setNotice(`ส่งข้อความทดสอบเข้า ${channels} สำเร็จแล้ว ♡`);
      } else {
        setNotice(
          "ยังไม่ได้ตั้งค่า DISCORD_WEBHOOK_URL หรือ TELEGRAM_BOT_TOKEN ใน Vercel Environment Variables"
        );
      }
    } catch {
      setNotice(
        "ทดสอบ Webhook ได้หลังจาก Deploy บน Vercel และตั้งค่า Environment Variables แล้ว"
      );
    }
    setLoading(false);
  }

  async function handleSignOut() {
    if (isDemoAdmin) {
      handleExitDemoAdmin();
      return;
    }
    await supabase.auth.signOut();
    navigate("home");
  }

  async function handleQuickCopy(key, text) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedQuick(key);
      setTimeout(() => setCopiedQuick(""), 2200);
    } catch {
      // Ignore clipboard failures
    }
  }

  useEffect(() => {
    document.title = `${storeName} ♡ เช็กเครดิตและช่องทางติดต่อแท้`;
  }, [storeName]);

  const themeVars = {
    "--accent": activeAccentColor,
    "--accent-rgb": accentRgb,
  };

  // Published reviews sorted with Pinned Reviews on top
  const publishedReviews = useMemo(() => {
    const pub = activeReviews.filter((r) => r.published);
    return [...pub].sort((a, b) => {
      const aPinned = Boolean(a.is_pinned) || pinnedReviewIds.includes(a.id);
      const bPinned = Boolean(b.is_pinned) || pinnedReviewIds.includes(b.id);
      if (aPinned !== bPinned) return aPinned ? -1 : 1;
      return new Date(b.created_at) - new Date(a.created_at);
    });
  }, [activeReviews, pinnedReviewIds]);

  const averageRating = useMemo(() => {
    if (!publishedReviews.length) return "5.0";
    const sum = publishedReviews.reduce(
      (acc, r) => acc + (Number(r.rating) || 5),
      0
    );
    return (sum / publishedReviews.length).toFixed(1);
  }, [publishedReviews]);

  const gameFilters = useMemo(() => {
    const names = new Set();
    publishedReviews.forEach((r) => {
      if (r.game_name && String(r.game_name).trim()) {
        names.add(String(r.game_name).trim());
      }
    });
    return Array.from(names);
  }, [publishedReviews]);

  const proofCount = useMemo(
    () =>
      publishedReviews.filter((r) => Boolean(r.proof_image || r.image_url))
        .length,
    [publishedReviews]
  );

  const filteredReviews = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return publishedReviews.filter((r) => {
      if (selectedFilter === "with-proof" && !(r.proof_image || r.image_url)) {
        return false;
      }
      if (
        selectedFilter !== "all" &&
        selectedFilter !== "with-proof" &&
        String(r.game_name || "").trim() !== selectedFilter
      ) {
        return false;
      }
      if (!q) return true;
      const haystack = [
        r.customer_name || "",
        r.review_text || "",
        r.game_name || "",
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [publishedReviews, searchQuery, selectedFilter]);

  const displayedFiltered = useMemo(() => {
    if (viewMode === "slips") {
      return filteredReviews.filter((r) => Boolean(r.proof_image || r.image_url));
    }
    return filteredReviews;
  }, [filteredReviews, viewMode]);

  const visibleReviews = showAllReviews
    ? displayedFiltered
    : displayedFiltered.slice(0, 12);

  const isDataLoading = isDemoAdmin ? false : dataLoading;
  const displayContacts = isDemoAdmin
    ? demoContacts
    : supabaseReady
      ? contacts
      : siteConfig.previewContacts;
  const currentYear = new Date().getFullYear();

  const filterItems = useMemo(() => {
    const items = [
      { id: "all", label: `ทั้งหมด (${publishedReviews.length})`, icon: null },
    ];
    if (proofCount > 0) {
      items.push({
        id: "with-proof",
        label: `มีรูปสลิป (${proofCount})`,
        icon: "image",
      });
    }
    gameFilters.forEach((game) => {
      items.push({ id: game, label: game, icon: null });
    });
    return items;
  }, [publishedReviews.length, proofCount, gameFilters]);

  const lightboxGallery = page === "admin" ? activeReviews : displayedFiltered;

  return (
    <MotionConfig reducedMotion="user">
      <div className={`hub-root theme-${activeThemeStyle}`} style={themeVars}>
        <AtmosphericBackground />

        {isDemoAdmin && page === "home" ? (
          <div className="env-banner demo-home-banner" role="status">
            <span className="demo-home-banner-text">
              <Eye size={14} />
              <span>
                กำลังดูตัวอย่างหน้าร้านจากโหมดหลังบ้านชั่วคราว (ข้อมูลยังไม่บันทึกลงฐานข้อมูลจริง)
              </span>
            </span>
            <span className="demo-home-banner-actions">
              <button
                type="button"
                className="demo-banner-btn primary"
                onClick={() => navigate("admin")}
              >
                กลับหน้าหลังบ้าน
              </button>
              <button
                type="button"
                className="demo-banner-btn"
                onClick={handleExitDemoAdmin}
              >
                ออกจากโหมดตัวอย่าง
              </button>
            </span>
          </div>
        ) : (
          !supabaseReady &&
          page === "home" && (
            <div className="env-banner" role="status">
              <span>
                โหมดแสดงตัวอย่าง (ยังไม่เชื่อมต่อ Supabase — กรุณาตั้งค่า{" "}
                <code>.env</code> เพื่อดึงรีวิวและช่องทางติดต่อจริง)
              </span>
            </div>
          )
        )}

        {page === "home" && (
          <div className="hub-container">
            {/* 1. Japanese Stationery Notebook Profile Card with My Melody Frame Decor */}
            <motion.header
              className="notebook-profile-card"
              variants={heroContainerVariants}
              initial="hidden"
              animate="visible"
            >
              {/* My Melody peeking top-left over card border (matching reference layout) */}
              <img
                src="/images/melody-peek.png?v=2"
                alt=""
                aria-hidden="true"
                className="melody-sticker melody-peek"
              />

              {/* Stitched pink heart charm on upper-left edge */}
              <img
                src="/images/melody-heart.png?v=2"
                alt=""
                aria-hidden="true"
                className="melody-sticker melody-heart"
              />

              {/* Translucent Washi Tape pinned on top-right */}
              <span className="notebook-washi-tape" aria-hidden="true" />

              {/* Custom Cover Photo (from /admin) OR Pastel Gingham Banner Strip */}
              <div
                className={`notebook-cover-strip ${activeSettings.cover_url ? "has-cover-photo" : ""}`}
              >
                {activeSettings.cover_url && (
                  <img
                    src={activeSettings.cover_url}
                    alt={`ภาพปกร้าน ${storeName}`}
                    className="notebook-cover-photo"
                  />
                )}
                <span
                  className={`cafe-signboard ${activeSettings.is_open ? "is-open" : "is-closed"}`}
                >
                  <span className="sign-dot" aria-hidden="true" />
                  <span>
                    {activeSettings.is_open ? "เปิดร้านอยู่ ♡" : "พักร้านชั่วคราว"}
                  </span>
                </span>
              </div>

              {/* Overlapping Sticker-Cut Avatar (uses temporary anime logo until admin uploads one) */}
              <motion.div
                className="notebook-avatar-wrap"
                variants={heroItemVariants}
              >
                <div className="sticker-avatar-frame">
                  <img
                    src={activeSettings.logo_url || siteConfig.defaultLogoUrl}
                    alt={storeName}
                    className="avatar-img"
                  />
                  <span
                    className="verified-sticker-seal"
                    title={siteConfig.verifiedLabel}
                    aria-label={siteConfig.verifiedLabel}
                  >
                    <BadgeCheck size={17} strokeWidth={2.5} />
                  </span>
                </div>
              </motion.div>

              {/* Store Title & Handwritten-Feel Tagline */}
              <motion.div
                className="profile-identity"
                variants={heroItemVariants}
              >
                <div className="store-name-row">
                  <h1 className="store-name">{storeName}</h1>
                  <span className="verified-ink-badge">
                    <ShieldCheck size={13} />
                    <span>{siteConfig.verifiedLabel}</span>
                  </span>
                </div>
                <p className="store-tagline">{tagline}</p>
              </motion.div>

              {/* Tactile Rubber-Stamp Trust Stats */}
              <motion.div
                className="trust-stamps"
                aria-label="สถิติความน่าเชื่อถือ"
                variants={heroItemVariants}
              >
                <div className="trust-stamp">
                  <ShieldCheck size={14} className="trust-stamp-icon accent" />
                  <span>เครดิตยืนยัน</span>
                  <strong>
                    {publishedReviews.length.toLocaleString("th-TH")} รายการ
                  </strong>
                </div>

                <div className="trust-stamp">
                  <Star
                    size={14}
                    className="trust-stamp-icon star"
                    fill="currentColor"
                  />
                  <span>คะแนนเฉลี่ย</span>
                  <strong>{averageRating} / 5.0</strong>
                </div>
              </motion.div>

              {/* Optional Shop Memo Note */}
              {activeSettings.theme?.shopDetails?.trim() && (
                <motion.div
                  className="store-memo-note"
                  variants={heroItemVariants}
                >
                  <span className="memo-note-pin" aria-hidden="true">
                    โน้ตจากร้าน ✎
                  </span>
                  <p>{activeSettings.theme.shopDetails}</p>
                </motion.div>
              )}

              {/* Sitting My Melody holding daisy at bottom-right corner */}
              <img
                src="/images/melody-sit.png?v=2"
                alt=""
                aria-hidden="true"
                className="melody-sticker melody-sit"
              />
            </motion.header>

            {/* Hand-drawn Pink Ribbon Accent bridging Profile & Contacts */}
            <div className="ribbon-divider-wrap" aria-hidden="true">
              <img
                src="/images/ribbon-bow-wide.png"
                alt=""
                className="kawaii-ribbon-img ribbon-wide"
              />
            </div>

            {/* 2. Contact Channels Sticker Hub + Quick Trust/Share Bar */}
            {isDataLoading ? (
              <ContactSkeletons count={3} />
            ) : (
              <>
                <ContactHub contacts={displayContacts} />

                <div className="quick-trust-bar">
                  <button
                    type="button"
                    className="quick-chip quick-chip-highlight"
                    onClick={() => setAntiScamOpen(true)}
                  >
                    <ShieldAlert size={14} />
                    <span>เช็กช่องทางแท้ &amp; เรทค่ากลาง</span>
                  </button>

                  {quickCopyValue && (
                    <button
                      type="button"
                      className="quick-chip"
                      onClick={() => handleQuickCopy("id", quickCopyValue)}
                    >
                      {copiedQuick === "id" ? (
                        <Check size={14} />
                      ) : (
                        <Copy size={14} />
                      )}
                      <span>
                        {copiedQuick === "id"
                          ? "คัดลอก ID แล้ว ♡"
                          : `คัดลอก ${quickCopyLabel}`}
                      </span>
                    </button>
                  )}

                  <button
                    type="button"
                    className="quick-chip"
                    onClick={() =>
                      handleQuickCopy("share", window.location.origin)
                    }
                  >
                    {copiedQuick === "share" ? (
                      <Check size={14} />
                    ) : (
                      <Share2 size={14} />
                    )}
                    <span>
                      {copiedQuick === "share"
                        ? "คัดลอกลิงก์แล้ว ♡"
                        : "แชร์หน้าเครดิต"}
                    </span>
                  </button>
                </div>
              </>
            )}

            {/* Delicate Wavy Ribbon Divider above Reviews Gallery */}
            <div className="ribbon-divider-wrap ribbon-section-top" aria-hidden="true">
              <img
                src="/images/ribbon-bow-delicate.png"
                alt=""
                className="kawaii-ribbon-img ribbon-delicate"
              />
            </div>

            {/* 3. Notebook Reviews & Polaroid Credits Gallery */}
            <section
              className="reviews-section"
              id="reviews"
              aria-label="สมุดรีวิวและเครดิตจากลูกค้า"
            >
              <div className="reviews-header">
                <div>
                  <span className="section-sticker-tag">สมุดสะสมเครดิตร้าน</span>
                  <h2>
                    รีวิวจากลูกค้าจริง
                    <span className="reviews-total-badge">
                      {publishedReviews.length}
                    </span>
                  </h2>
                </div>

                <div className="reviews-header-actions">
                  {proofCount > 0 && (
                    <div
                      className="view-switch"
                      role="group"
                      aria-label="เลือกรูปแบบการแสดงรีวิว"
                    >
                      <button
                        type="button"
                        className={`view-switch-btn ${viewMode === "cards" ? "active" : ""}`}
                        onClick={() => setViewMode("cards")}
                      >
                        <Rows3 size={14} />
                        <span>การ์ดรีวิว</span>
                      </button>
                      <button
                        type="button"
                        className={`view-switch-btn ${viewMode === "slips" ? "active" : ""}`}
                        onClick={() => setViewMode("slips")}
                      >
                        <LayoutGrid size={14} />
                        <span>รวมรูปสลิป</span>
                      </button>
                    </div>
                  )}

                  {(supabaseReady || isDemoAdmin) && (
                    <button
                      type="button"
                      className="btn-glass write-review-btn"
                      onClick={() => {
                        setReviewMessage("");
                        setSubmitModalOpen(true);
                      }}
                    >
                      <PenLine size={15} />
                      <span>ฝากรีวิว</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Search & Filter Controls */}
              <div className="reviews-controls">
                <label className="search-box">
                  <Search
                    size={16}
                    className="search-icon"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setShowAllReviews(false);
                    }}
                    placeholder="ค้นหารีวิว ชื่อลูกค้า หรือชื่อเกม..."
                    aria-label="ค้นหารีวิว"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      className="search-clear"
                      onClick={() => setSearchQuery("")}
                      aria-label="ล้างคำค้นหา"
                    >
                      <X size={14} />
                    </button>
                  )}
                </label>

                {filterItems.length > 1 && (
                  <div
                    className="filter-pills"
                    role="tablist"
                    aria-label="ตัวกรองรีวิว"
                  >
                    {filterItems.map((item) => {
                      const active = selectedFilter === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          className={`filter-pill ${active ? "active" : ""}`}
                          onClick={() => {
                            setSelectedFilter(item.id);
                            setShowAllReviews(false);
                          }}
                        >
                          {active && (
                            <motion.span
                              layoutId="reviewFilterPill"
                              className="filter-pill-bg"
                              transition={{
                                type: "spring",
                                stiffness: 420,
                                damping: 32,
                              }}
                            />
                          )}
                          <span className="filter-pill-content">
                            {item.icon === "image" && <ImageIcon size={13} />}
                            <span>{item.label}</span>
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Skeletons or Memo Masonry / Polaroid Slip Grid */}
              {isDataLoading ? (
                <ReviewSkeletons count={6} />
              ) : visibleReviews.length > 0 ? (
                <>
                  <div
                    className={
                      viewMode === "slips" ? "polaroid-grid" : "reviews-masonry"
                    }
                  >
                    {visibleReviews.map((review, idx) => (
                      <ReviewCard
                        key={review.id}
                        review={review}
                        index={idx}
                        viewMode={viewMode}
                        isPinned={
                          Boolean(review.is_pinned) ||
                          pinnedReviewIds.includes(review.id)
                        }
                        onOpenLightbox={setLightboxReview}
                        onSelectGame={(game) => {
                          setSelectedFilter(game);
                          setShowAllReviews(false);
                        }}
                      />
                    ))}
                  </div>

                  {displayedFiltered.length > 12 && (
                    <div className="reviews-more-wrap">
                      <button
                        type="button"
                        className="btn-glass"
                        onClick={() => setShowAllReviews((prev) => !prev)}
                      >
                        {showAllReviews
                          ? "แสดงน้อยลง"
                          : `ดูเพิ่มเติมทั้งหมด (${displayedFiltered.length})`}
                      </button>
                    </div>
                  )}
                </>
              ) : (
                <div className="stationery-empty reviews-empty">
                  <ShieldCheck size={28} className="empty-icon" />
                  <h3>
                    {searchQuery || selectedFilter !== "all" || viewMode === "slips"
                      ? "ไม่พบรีวิวในหมวดนี้"
                      : "ยังไม่มีรีวิวที่เผยแพร่ในตอนนี้"}
                  </h3>
                  <p>
                    {searchQuery || selectedFilter !== "all" || viewMode === "slips"
                      ? "ลองเปลี่ยนคำค้นหา หรือกดดูรีวิวทั้งหมดได้เลยค่ะ"
                      : "ลูกค้าสามารถกดปุ่มฝากรีวิวด้านบน หรือแอดมินลงสลิปเครดิตจากหน้าหลังบ้านได้ทันที"}
                  </p>
                  {(searchQuery || selectedFilter !== "all" || viewMode === "slips") && (
                    <button
                      type="button"
                      className="btn-glass"
                      onClick={() => {
                        setSearchQuery("");
                        setSelectedFilter("all");
                        setViewMode("cards");
                      }}
                    >
                      แสดงรีวิวทั้งหมด
                    </button>
                  )}
                </div>
              )}
            </section>

            {/* 4. Minimal Stationery Footer with Ribbon Bow */}
            <footer className="hub-footer">
              <img
                src="/images/ribbon-bow-delicate.png"
                alt=""
                aria-hidden="true"
                className="kawaii-ribbon-img ribbon-footer"
              />
              <p className="footer-copy">
                © {currentYear} {storeName} ♡ ขอบคุณที่ไว้ใจใช้บริการนะคะ
              </p>
              <a
                href="/admin"
                className="footer-admin-link"
                onClick={(e) => {
                  e.preventDefault();
                  navigate(session || isDemoAdmin ? "admin" : "login");
                }}
              >
                <LockKeyhole size={12} />
                <span>
                  {isDemoAdmin
                    ? "กลับหน้าหลังบ้าน (โหมดตัวอย่าง)"
                    : "เข้าสู่ระบบเจ้าของร้าน"}
                </span>
              </a>
            </footer>
          </div>
        )}

        {page === "login" && (
          <LoginView
            storeName={storeName}
            supabaseReady={supabaseReady}
            loading={loading}
            notice={notice}
            onSignIn={handleSignIn}
            onEnterDemoAdmin={handleEnterDemoAdmin}
            onBack={() => navigate("home")}
          />
        )}

        {page === "admin" &&
          (session || isDemoAdmin ? (
            <AdminDashboard
              isDemoMode={isDemoAdmin}
              storeName={storeName}
              tagline={tagline}
              reviews={activeReviews}
              pinnedReviewIds={pinnedReviewIds}
              contacts={activeContacts}
              settings={activeSettings}
              setSettings={setActiveSettings}
              activeThemeStyle={activeThemeStyle}
              activeAccentColor={activeAccentColor}
              watermarkConfig={watermarkConfig}
              loading={loading}
              notice={notice}
              onCreateAdminReview={handleCreateAdminReview}
              onBulkUploadReviews={handleBulkUploadReviews}
              onModerateReview={handleModerateReview}
              onTogglePinReview={handleTogglePinReview}
              onDeleteReview={handleDeleteReview}
              onSaveContact={handleSaveContact}
              onReorderContact={handleReorderContact}
              onDeleteContact={handleDeleteContact}
              onToggleShop={handleToggleShop}
              onSaveSettings={handleSaveSettings}
              onSaveThemeSettings={handleSaveThemeSettings}
              onTestWebhook={handleTestWebhook}
              onOpenLightbox={setLightboxReview}
              onSignOut={handleSignOut}
              onBackHome={() => navigate("home")}
            />
          ) : (
            <LoginView
              storeName={storeName}
              supabaseReady={supabaseReady}
              loading={loading}
              notice={notice}
              onSignIn={handleSignIn}
              onEnterDemoAdmin={handleEnterDemoAdmin}
              onBack={() => navigate("home")}
            />
          ))}

        {/* Full-Screen Swipeable Proof Image Lightbox Modal */}
        <LightboxModal
          review={lightboxReview}
          gallery={lightboxGallery}
          onSelectReview={setLightboxReview}
          onClose={() => setLightboxReview(null)}
        />

        {/* Customer Review Submission Modal */}
        <ReviewSubmitModal
          open={submitModalOpen}
          onClose={() => setSubmitModalOpen(false)}
          onSubmit={handleSubmitCustomerReview}
          loading={loading}
          message={reviewMessage}
          watermarkActive={
            Boolean(watermarkConfig.enabled) &&
            watermarkConfig.applyToCustomerUploads !== false
          }
        />

        {/* Anti-Scam Official Verification & Middleman Rate Card Modal */}
        <AntiScamModal
          open={antiScamOpen}
          onClose={() => setAntiScamOpen(false)}
          storeName={storeName}
          warningText={antiScamWarning}
          rateCardText={rateCardText}
          contacts={displayContacts}
          quickCopyLabel={quickCopyLabel}
          quickCopyValue={quickCopyValue}
        />
      </div>
    </MotionConfig>
  );
}