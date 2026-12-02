import React, { useEffect, useMemo, useState } from "react";
import { motion, MotionConfig } from "framer-motion";
import {
  BadgeCheck,
  Image as ImageIcon,
  LockKeyhole,
  PenLine,
  Search,
  ShieldCheck,
  Star,
  X,
} from "lucide-react";
import { supabase, supabaseReady } from "./supabase";
import { hexToRgbString, siteConfig, THEME_PRESETS } from "./config/site";
import { AtmosphericBackground } from "./components/AtmosphericBackground";
import { ContactHub } from "./components/ContactHub";
import { ReviewCard } from "./components/ReviewCard";
import { LightboxModal } from "./components/LightboxModal";
import { ReviewSubmitModal } from "./components/ReviewSubmitModal";
import { LoginView } from "./components/LoginView";
import { AdminDashboard } from "./components/AdminDashboard";

const defaultSettings = {
  shop_name: siteConfig.storeName,
  tagline: siteConfig.tagline,
  logo_url: "",
  cover_url: "",
  is_open: true,
  theme: {
    themeVersion: 3,
    style: siteConfig.themeStyle,
    accentColor: siteConfig.accentColor,
    shopDetails: "",
  },
};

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

export default function App() {
  const [page, setPage] = useState(() =>
    getPageFromPath(window.location.pathname)
  );
  const [session, setSession] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [contacts, setContacts] = useState([]);
  const [settings, setSettings] = useState(defaultSettings);
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState("");
  const [reviewMessage, setReviewMessage] = useState("");
  const [submitModalOpen, setSubmitModalOpen] = useState(false);
  const [lightboxReview, setLightboxReview] = useState(null);

  // Gallery search & filter states
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedFilter, setSelectedFilter] = useState("all");
  const [showAllReviews, setShowAllReviews] = useState(false);

  function navigate(nextPage) {
    setPage(nextPage);
    setNotice("");
    const nextPath = getPathForPage(nextPage);
    if (window.location.pathname !== nextPath) {
      window.history.pushState({}, "", nextPath);
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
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
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data: listener } = supabase.auth.onAuthStateChange((_e, s) =>
      setSession(s)
    );
    return () => listener.subscription.unsubscribe();
  }, []);

  // Preserve original Supabase queries for reviews, contacts, and site_settings
  useEffect(() => {
    loadData();
  }, [session]);

  async function loadData() {
    if (!supabaseReady) return;
    const [{ data: r }, { data: c }, { data: s }] = await Promise.all([
      supabase
        .from("reviews")
        .select("*")
        .order("created_at", { ascending: false }),
      supabase.from("contacts").select("*").order("sort_order"),
      supabase.from("site_settings").select("*").eq("id", 1).maybeSingle(),
    ]);
    setReviews(r || []);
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
      const useV3Theme = Number(incomingTheme.themeVersion) >= 3;
      setSettings({
        ...defaultSettings,
        ...s,
        shop_name: normalizedShopName,
        tagline: normalizedTagline,
        theme: {
          ...defaultSettings.theme,
          ...incomingTheme,
          style: useV3Theme
            ? incomingTheme.style || siteConfig.themeStyle
            : siteConfig.themeStyle,
          accentColor: useV3Theme
            ? incomingTheme.accentColor || siteConfig.accentColor
            : siteConfig.accentColor,
        },
      });
    }
  }

  async function upload(file, bucket, folder) {
    if (!file) return "";
    if (!file.type.startsWith("image/") || file.size > 5242880) {
      throw Error("กรุณาเลือกไฟล์รูปภาพไม่เกิน 5 MB");
    }
    const path =
      folder +
      "/" +
      Date.now() +
      "-" +
      file.name.replace(/[^a-zA-Z0-9._-]/g, "-");
    const { error } = await supabase.storage.from(bucket).upload(path, file);
    if (error) throw error;
    return supabase.storage.from(bucket).getPublicUrl(path).data.publicUrl;
  }

  // Customer public review submission (published: false, pending approval)
  async function handleSubmitCustomerReview({
    customer_name,
    rating,
    review_text,
    file,
  }) {
    if (!supabaseReady) {
      setReviewMessage("กรุณาเชื่อมต่อ Supabase ก่อนส่งรีวิว");
      return false;
    }
    setLoading(true);
    setReviewMessage("");
    try {
      const image_url = file
        ? await upload(file, "review-images", "customer")
        : null;
      const { error } = await supabase.from("reviews").insert({
        customer_name: customer_name.trim() || "Anonymous",
        rating,
        review_text: review_text.trim(),
        image_url,
        published: false,
      });
      if (error) throw error;
      setReviewMessage("ส่งรีวิวเรียบร้อยแล้ว รีวิวจะแสดงหลังจากร้านตรวจสอบและอนุมัติ");
      setLoading(false);
      return true;
    } catch (err) {
      setReviewMessage(err.message || "ส่งรีวิวไม่สำเร็จ กรุณาลองใหม่อีกครั้ง");
      setLoading(false);
      return false;
    }
  }

  // Admin direct review & slip upload (uses existing review-images/customer RLS folder)
  async function handleCreateAdminReview({
    customer_name,
    rating,
    review_text,
    published,
    file,
  }) {
    setLoading(true);
    setNotice("");
    try {
      const image_url = file
        ? await upload(file, "review-images", "customer")
        : null;
      const { error } = await supabase.from("reviews").insert({
        customer_name: customer_name.trim() || "Verified Customer",
        rating,
        review_text: review_text.trim(),
        image_url,
        published: Boolean(published),
      });
      if (error) throw error;
      setNotice(
        published
          ? "เพิ่มและเผยแพร่รีวิวเครดิตเรียบร้อยแล้ว"
          : "บันทึกรีวิวเป็นแบบร่างเรียบร้อยแล้ว"
      );
      await loadData();
      setLoading(false);
      return true;
    } catch (err) {
      setNotice(err.message || "ไม่สามารถบันทึกรีวิวได้");
      setLoading(false);
      return false;
    }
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
    navigate("admin");
    return true;
  }

  async function handleModerateReview(id, published) {
    const { error } = await supabase
      .from("reviews")
      .update({ published })
      .eq("id", id);
    setNotice(
      error ? error.message : published ? "อนุมัติเผยแพร่รีวิวแล้ว" : "ซ่อนรีวิวแล้ว"
    );
    await loadData();
  }

  async function handleDeleteReview(id) {
    if (!window.confirm("ต้องการลบรีวิวนี้ใช่ไหม?")) return;
    const { error } = await supabase.from("reviews").delete().eq("id", id);
    setNotice(error ? error.message : "ลบรีวิวเรียบร้อยแล้ว");
    await loadData();
  }

  async function handleSaveContact(contactData, editingId) {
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
      result.error ? result.error.message : "บันทึกช่องทางติดต่อเรียบร้อยแล้ว"
    );
    if (!result.error) {
      await loadData();
    }
    setLoading(false);
    return !result.error;
  }

  async function handleDeleteContact(id) {
    if (!window.confirm("ต้องการลบช่องทางติดต่อนี้ใช่ไหม?")) return;
    const { error } = await supabase.from("contacts").delete().eq("id", id);
    setNotice(error ? error.message : "ลบช่องทางติดต่อแล้ว");
    await loadData();
  }

  async function handleToggleShop() {
    const next = !settings.is_open;
    const { logo_file, ...toSave } = settings;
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
        ? "เปลี่ยนสถานะเป็น เปิดร้าน แล้ว"
        : "เปลี่ยนสถานะเป็น ปิดร้านชั่วคราว แล้ว"
    );
  }

  async function handleSaveSettings(e) {
    e.preventDefault();
    setLoading(true);
    try {
      const next = { ...settings, id: 1 };
      if (next.logo_file) {
        next.logo_url = await upload(next.logo_file, "shop-images", "admin");
      }
      delete next.logo_file;
      const { error } = await supabase.from("site_settings").upsert(next);
      if (error) throw error;
      setSettings(next);
      setNotice("บันทึกข้อมูลร้านค้าเรียบร้อยแล้ว");
    } catch (err) {
      setNotice(err.message || "บันทึกข้อมูลไม่สำเร็จ");
    }
    setLoading(false);
  }

  async function handleSaveTheme() {
    setLoading(true);
    const { logo_file, ...toSave } = settings;
    const payload = {
      ...toSave,
      id: 1,
      theme: {
        ...(toSave.theme || {}),
        themeVersion: 3,
        style: activeThemeStyle,
        accentColor: activeAccentColor,
      },
    };
    const { error } = await supabase.from("site_settings").upsert(payload);
    setNotice(
      error ? error.message : "บันทึกสไตล์ธีมและสีหลักเรียบร้อยแล้ว ♡"
    );
    setLoading(false);
  }

  async function handleSignOut() {
    await supabase.auth.signOut();
    navigate("home");
  }

  // Resolve active store identity & theme variables
  const storeName = settings.shop_name?.trim() || siteConfig.storeName;
  const tagline = settings.tagline?.trim() || siteConfig.tagline;
  const activeThemeStyle =
    THEME_PRESETS[settings.theme?.style]?.id || siteConfig.themeStyle;
  const activeAccentColor =
    settings.theme?.accentColor || siteConfig.accentColor;
  const accentRgb = hexToRgbString(activeAccentColor);

  useEffect(() => {
    document.title = `${storeName} ♡ Verified Credits & Contact Hub`;
  }, [storeName]);

  const themeVars = {
    "--accent": activeAccentColor,
    "--accent-rgb": accentRgb,
  };

  // Published reviews & dynamic trust stats
  const publishedReviews = useMemo(
    () => reviews.filter((r) => r.published),
    [reviews]
  );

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

  const visibleReviews = showAllReviews
    ? filteredReviews
    : filteredReviews.slice(0, 12);

  const displayContacts = supabaseReady ? contacts : siteConfig.previewContacts;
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

  return (
    <MotionConfig reducedMotion="user">
      <div className={`hub-root theme-${activeThemeStyle}`} style={themeVars}>
        <AtmosphericBackground />

        {!supabaseReady && page === "home" && (
          <div className="env-banner" role="status">
            <span>
              โหมดแสดงตัวอย่าง (ยังไม่เชื่อมต่อ Supabase — กรุณาตั้งค่า{" "}
              <code>.env</code> เพื่อดึงรีวิวและช่องทางติดต่อจริง)
            </span>
          </div>
        )}

        {page === "home" && (
          <div className="hub-container">
            {/* 1. Profile & Trust Header with Staggered Spring Entrance */}
            <motion.header
              className="profile-header"
              variants={heroContainerVariants}
              initial="hidden"
              animate="visible"
            >
              <motion.div className="avatar-shell" variants={heroItemVariants}>
                <motion.span
                  className="avatar-charm avatar-charm-left"
                  aria-hidden="true"
                  animate={{ y: [0, -6, 0], rotate: [-8, 6, -8] }}
                  transition={{ duration: 4.2, repeat: Infinity, ease: "easeInOut" }}
                >
                  ♡
                </motion.span>
                <motion.span
                  className="avatar-charm avatar-charm-right"
                  aria-hidden="true"
                  animate={{ y: [0, 5, 0], scale: [1, 1.16, 1] }}
                  transition={{ duration: 3.6, repeat: Infinity, ease: "easeInOut", delay: 0.6 }}
                >
                  ✦
                </motion.span>
                <motion.div
                  className="avatar-levitate"
                  animate={{ y: [0, -7, 0], rotate: [-1.2, 1.2, -1.2] }}
                  transition={{
                    duration: 5.2,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                >
                  <span className="avatar-ambient-halo" aria-hidden="true" />
                  <div className="avatar-ring">
                    <span className="avatar-ring-beam" aria-hidden="true" />
                    <div className="avatar-ring-core">
                      {settings.logo_url ? (
                        <img
                          src={settings.logo_url}
                          alt={storeName}
                          className="avatar-img"
                        />
                      ) : (
                        <div className="avatar-fallback" aria-hidden="true">
                          {storeName.slice(0, 2).toUpperCase()}
                        </div>
                      )}
                    </div>
                  </div>
                  <motion.span
                    className="verified-avatar-badge"
                    title={siteConfig.verifiedLabel}
                    aria-label={siteConfig.verifiedLabel}
                    initial={{ scale: 0.5, rotate: -20, opacity: 0 }}
                    animate={{ scale: 1, rotate: 0, opacity: 1 }}
                    transition={{
                      type: "spring",
                      stiffness: 380,
                      damping: 20,
                      delay: 0.25,
                    }}
                  >
                    <BadgeCheck size={18} strokeWidth={2.4} />
                  </motion.span>
                </motion.div>
              </motion.div>

              <motion.div
                className="profile-identity"
                variants={heroItemVariants}
              >
                <div className="store-name-row">
                  <h1 className="store-name">{storeName}</h1>
                  <span className="verified-tag">
                    <ShieldCheck size={13} />
                    <span>{siteConfig.verifiedLabel}</span>
                  </span>
                </div>
                <p className="store-tagline">{tagline}</p>
              </motion.div>

              <motion.div
                className="trust-pills"
                aria-label="สถิติความน่าเชื่อถือ"
                variants={heroItemVariants}
              >
                <motion.div
                  className="trust-pill"
                  whileHover={{ y: -2, scale: 1.02 }}
                  transition={{ type: "spring", stiffness: 420, damping: 24 }}
                >
                  <ShieldCheck size={14} className="trust-pill-icon accent" />
                  <strong>
                    {publishedReviews.length.toLocaleString("th-TH")}
                  </strong>
                  <span>รีวิวเครดิตยืนยันแล้ว</span>
                </motion.div>

                <motion.div
                  className="trust-pill"
                  whileHover={{ y: -2, scale: 1.02 }}
                  transition={{ type: "spring", stiffness: 420, damping: 24 }}
                >
                  <Star
                    size={14}
                    className="trust-pill-icon star"
                    fill="currentColor"
                  />
                  <strong>{averageRating} ★</strong>
                  <span>Rating</span>
                </motion.div>

                <motion.div
                  className={`trust-pill status ${settings.is_open ? "is-open" : "is-closed"}`}
                  whileHover={{ y: -2, scale: 1.02 }}
                  transition={{ type: "spring", stiffness: 420, damping: 24 }}
                >
                  <span className="status-indicator" aria-hidden="true" />
                  <span>
                    {settings.is_open ? "เปิดให้บริการ" : "ปิดชั่วคราว"}
                  </span>
                </motion.div>
              </motion.div>

              {settings.theme?.shopDetails?.trim() && (
                <motion.div
                  className="store-announcement glass-panel"
                  variants={heroItemVariants}
                >
                  <p>{settings.theme.shopDetails}</p>
                </motion.div>
              )}
            </motion.header>

            {/* 2. Contact Channels Section */}
            <ContactHub contacts={displayContacts} />

            {/* 3. Reviews & Credits Gallery */}
            <section
              className="reviews-section"
              id="reviews"
              aria-label="รีวิวและเครดิตจากลูกค้า"
            >
              <motion.div
                className="reviews-header"
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ type: "spring", stiffness: 260, damping: 26 }}
              >
                <div>
                  <p className="eyebrow">VERIFIED CREDITS &amp; REVIEWS</p>
                  <h2>
                    รีวิว &amp; เครดิตจากลูกค้า
                    <span className="reviews-total-badge">
                      {publishedReviews.length}
                    </span>
                  </h2>
                </div>

                {supabaseReady && (
                  <motion.button
                    type="button"
                    className="btn-glass write-review-btn"
                    whileHover={{ y: -2 }}
                    whileTap={{ scale: 0.96 }}
                    transition={{ type: "spring", stiffness: 420, damping: 26 }}
                    onClick={() => {
                      setReviewMessage("");
                      setSubmitModalOpen(true);
                    }}
                  >
                    <PenLine size={15} />
                    <span>ฝากรีวิว</span>
                  </motion.button>
                )}
              </motion.div>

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
                    placeholder="ค้นหารีวิว ชื่อลูกค้า หรือเกม..."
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

              {/* Responsive Masonry / 2-3 Column Grid */}
              {visibleReviews.length > 0 ? (
                <>
                  <div className="reviews-masonry">
                    {visibleReviews.map((review, idx) => (
                      <ReviewCard
                        key={review.id}
                        review={review}
                        index={idx}
                        onOpenLightbox={setLightboxReview}
                      />
                    ))}
                  </div>

                  {filteredReviews.length > 12 && (
                    <div className="reviews-more-wrap">
                      <motion.button
                        type="button"
                        className="btn-glass"
                        whileHover={{ y: -2 }}
                        whileTap={{ scale: 0.97 }}
                        onClick={() => setShowAllReviews((prev) => !prev)}
                      >
                        {showAllReviews
                          ? "แสดงน้อยลง"
                          : `ดูรีวิวทั้งหมด (${filteredReviews.length})`}
                      </motion.button>
                    </div>
                  )}
                </>
              ) : (
                <motion.div
                  className="glass-empty reviews-empty"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25 }}
                >
                  <ShieldCheck size={28} className="empty-icon" />
                  <h3>
                    {searchQuery || selectedFilter !== "all"
                      ? "ไม่พบรีวิวที่ตรงกับเงื่อนไข"
                      : "ยังไม่มีรีวิวที่เผยแพร่ในขณะนี้"}
                  </h3>
                  <p>
                    {searchQuery || selectedFilter !== "all"
                      ? "ลองเปลี่ยนคำค้นหาหรือเลือกดูรีวิวทั้งหมด"
                      : "ลูกค้าสามารถกดปุ่มฝากรีวิวด้านบน หรือแอดมินสามารถอัปโหลดเครดิตได้จากระบบหลังบ้าน"}
                  </p>
                  {(searchQuery || selectedFilter !== "all") && (
                    <motion.button
                      type="button"
                      className="btn-glass"
                      whileTap={{ scale: 0.97 }}
                      onClick={() => {
                        setSearchQuery("");
                        setSelectedFilter("all");
                      }}
                    >
                      แสดงรีวิวทั้งหมด
                    </motion.button>
                  )}
                </motion.div>
              )}
            </section>

            {/* 4. Minimal Footer */}
            <footer className="hub-footer">
              <p className="footer-copy">
                © {currentYear} {storeName}. All rights reserved.
              </p>
              <a
                href="/admin"
                className="footer-admin-link"
                onClick={(e) => {
                  e.preventDefault();
                  navigate(session ? "admin" : "login");
                }}
              >
                <LockKeyhole size={12} />
                <span>Admin Login</span>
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
            onBack={() => navigate("home")}
          />
        )}

        {page === "admin" &&
          (session ? (
            <AdminDashboard
              storeName={storeName}
              reviews={reviews}
              contacts={contacts}
              settings={settings}
              setSettings={setSettings}
              activeThemeStyle={activeThemeStyle}
              activeAccentColor={activeAccentColor}
              loading={loading}
              notice={notice}
              onCreateAdminReview={handleCreateAdminReview}
              onModerateReview={handleModerateReview}
              onDeleteReview={handleDeleteReview}
              onSaveContact={handleSaveContact}
              onDeleteContact={handleDeleteContact}
              onToggleShop={handleToggleShop}
              onSaveSettings={handleSaveSettings}
              onSaveTheme={handleSaveTheme}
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
              onBack={() => navigate("home")}
            />
          ))}

        {/* Full-Screen Proof Image Lightbox Modal */}
        <LightboxModal
          review={lightboxReview}
          onClose={() => setLightboxReview(null)}
        />

        {/* Customer Review Submission Modal */}
        <ReviewSubmitModal
          open={submitModalOpen}
          onClose={() => setSubmitModalOpen(false)}
          onSubmit={handleSubmitCustomerReview}
          loading={loading}
          message={reviewMessage}
        />
      </div>
    </MotionConfig>
  );
}