import React, { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  BellRing,
  Check,
  Eye,
  EyeOff,
  ImagePlus,
  Images,
  Link2,
  LogOut,
  MessageSquareHeart,
  Palette,
  Pencil,
  Pin,
  PinOff,
  Plus,
  Send,
  Settings,
  ShieldAlert,
  Stamp,
  Store,
  Trash2,
  X,
} from "lucide-react";
import { siteConfig, THEME_PRESETS } from "../config/site";
import { Stars } from "./Stars";
import { formatThaiDate } from "./ReviewCard";
import { WatermarkStudio } from "./WatermarkStudio";
import { QrCodeCard } from "./QrCodeCard";

const emptyAdminReview = {
  customer_name: "",
  game_name: "",
  rating: 5,
  review_text: "",
  published: true,
  is_pinned: false,
};

const emptyBulkDefaults = {
  customer_prefix: "ลูกค้าเครดิตจริง",
  game_name: "",
  rating: 5,
  review_text: "ซื้อ-ขายจริง ส่งไว ปลอดภัย 100% เครดิตแน่น ♡",
  published: true,
};

const emptyContactForm = {
  name: "LINE",
  url: "",
};

export function AdminDashboard({
  isDemoMode = false,
  storeName,
  tagline,
  reviews,
  pinnedReviewIds = [],
  contacts,
  settings,
  setSettings,
  activeThemeStyle,
  activeAccentColor,
  watermarkConfig,
  loading,
  notice,
  onCreateAdminReview,
  onBulkUploadReviews,
  onModerateReview,
  onTogglePinReview,
  onDeleteReview,
  onSaveContact,
  onReorderContact,
  onDeleteContact,
  onToggleShop,
  onSaveSettings,
  onSaveThemeSettings,
  onTestWebhook,
  onOpenLightbox,
  onSignOut,
  onBackHome,
}) {
  const [activeTab, setActiveTab] = useState("reviews");
  const [uploadMode, setUploadMode] = useState("single"); // "single" | "bulk"
  const [reviewFilter, setReviewFilter] = useState("all");
  const [newReview, setNewReview] = useState(emptyAdminReview);
  const [newReviewFile, setNewReviewFile] = useState(null);

  // Bulk slip upload state
  const [bulkFiles, setBulkFiles] = useState([]);
  const [bulkMeta, setBulkMeta] = useState(emptyBulkDefaults);
  const [bulkProgress, setBulkProgress] = useState(null);

  // Contact form state
  const [contactForm, setContactForm] = useState(emptyContactForm);
  const [editingContactId, setEditingContactId] = useState(null);

  // Webhook server status state
  const [webhookStatus, setWebhookStatus] = useState({
    checked: false,
    discordConfigured: false,
    telegramConfigured: false,
  });

  useEffect(() => {
    if (isDemoMode || activeTab !== "protection" || webhookStatus.checked) return;
    fetch("/api/notify-review")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.ok) {
          setWebhookStatus({
            checked: true,
            discordConfigured: Boolean(data.discordConfigured),
            telegramConfigured: Boolean(data.telegramConfigured),
          });
        } else {
          setWebhookStatus((prev) => ({ ...prev, checked: true }));
        }
      })
      .catch(() => {
        setWebhookStatus((prev) => ({ ...prev, checked: true }));
      });
  }, [isDemoMode, activeTab, webhookStatus.checked]);

  // Clean up object URLs for bulk previews
  const bulkPreviews = useMemo(
    () =>
      bulkFiles.map((file, idx) => ({
        id: `${file.name}-${file.size}-${idx}`,
        file,
        url: URL.createObjectURL(file),
      })),
    [bulkFiles]
  );

  useEffect(() => {
    return () => {
      bulkPreviews.forEach((p) => URL.revokeObjectURL(p.url));
    };
  }, [bulkPreviews]);

  const pendingCount = useMemo(
    () => reviews.filter((r) => !r.published).length,
    [reviews]
  );
  const publishedCount = useMemo(
    () => reviews.filter((r) => r.published).length,
    [reviews]
  );

  const isReviewPinned = (review) =>
    Boolean(review.is_pinned) || pinnedReviewIds.includes(review.id);

  const filteredReviews = useMemo(() => {
    if (reviewFilter === "pending") return reviews.filter((r) => !r.published);
    if (reviewFilter === "published") return reviews.filter((r) => r.published);
    if (reviewFilter === "pinned") return reviews.filter(isReviewPinned);
    return reviews;
  }, [reviews, reviewFilter, pinnedReviewIds]);

  async function handleAddReview(e) {
    e.preventDefault();
    const ok = await onCreateAdminReview({
      ...newReview,
      file: newReviewFile,
    });
    if (ok) {
      setNewReview(emptyAdminReview);
      setNewReviewFile(null);
      e.target.reset();
    }
  }

  function handleSelectBulkFiles(e) {
    const incoming = Array.from(e.target.files || []).filter((f) =>
      f.type.startsWith("image/")
    );
    if (!incoming.length) return;
    setBulkFiles((prev) => [...prev, ...incoming].slice(0, 30));
    e.target.value = "";
  }

  function removeBulkFile(index) {
    setBulkFiles((prev) => prev.filter((_, idx) => idx !== index));
  }

  async function handleBulkSubmit(e) {
    e.preventDefault();
    if (!bulkFiles.length) return;
    setBulkProgress({ done: 0, total: bulkFiles.length });
    const ok = await onBulkUploadReviews(bulkFiles, bulkMeta, (done, total) => {
      setBulkProgress({ done, total });
    });
    setBulkProgress(null);
    if (ok) {
      setBulkFiles([]);
    }
  }

  async function handleContactSubmit(e) {
    e.preventDefault();
    const ok = await onSaveContact(contactForm, editingContactId);
    if (ok) {
      setContactForm(emptyContactForm);
      setEditingContactId(null);
    }
  }

  function updateThemeField(key, value) {
    setSettings((prev) => ({
      ...prev,
      theme: {
        ...(prev.theme || {}),
        themeVersion: 4,
        [key]: value,
      },
    }));
  }

  const tabs = [
    {
      id: "reviews",
      label: "จัดการรีวิว",
      icon: MessageSquareHeart,
      badge: pendingCount > 0 ? pendingCount : null,
      count: null,
    },
    {
      id: "contacts",
      label: "ช่องทางติดต่อ",
      icon: Link2,
      badge: null,
      count: contacts.length,
    },
    {
      id: "protection",
      label: "ลายน้ำ & ความปลอดภัย",
      icon: Stamp,
      badge: null,
      count: null,
    },
    {
      id: "settings",
      label: "ตั้งค่าร้าน, ธีม & QR",
      icon: Settings,
      badge: null,
      count: null,
    },
  ];

  return (
    <main className="admin-shell">
      <header className="admin-topbar glass-panel">
        <div className="admin-topbar-title">
          <span className="section-sticker-tag">
            {isDemoMode ? "โหมดดูตัวอย่างหลังบ้านชั่วคราว" : "ระบบจัดการหน้าร้าน"}
          </span>
          <h1>จัดการร้าน {storeName} ♡</h1>
        </div>
        <div className="admin-topbar-actions">
          <button type="button" className="btn-glass" onClick={onBackHome}>
            <ArrowLeft size={15} />
            <span>{isDemoMode ? "ดูหน้าร้านตัวอย่าง" : "ดูหน้าร้าน"}</span>
          </button>
          <button type="button" className="btn-danger-ghost" onClick={onSignOut}>
            <LogOut size={15} />
            <span>{isDemoMode ? "ออกจากโหมดตัวอย่าง" : "ออกจากระบบ"}</span>
          </button>
        </div>
      </header>

      {isDemoMode && (
        <div className="demo-mode-banner glass-panel" role="status">
          <span className="demo-mode-icon" aria-hidden="true">
            <Eye size={17} />
          </span>
          <div className="demo-mode-text">
            <strong>กำลังใช้งานโหมดหลังบ้านชั่วคราว (Demo Preview)</strong>
            <p>
              ทดลองกดใช้งานได้ทุกเมนู รวมถึงอัปโหลดสลิปใส่ลายน้ำและสลับไปดูหน้าร้านตัวอย่างได้ทันที —
              ข้อมูลจะเก็บเฉพาะในเครื่องชั่วคราวและรีเซ็ตเมื่อรีเฟรชหน้าเว็บ (ไม่กระทบฐานข้อมูลจริง)
            </p>
          </div>
        </div>
      )}

      {notice && (
        <div className="admin-notice glass-panel" role="status">
          {notice}
        </div>
      )}

      <nav className="admin-tabs" aria-label="หมวดหมู่การจัดการ">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              className={`admin-tab ${isActive ? "active" : ""}`}
              onClick={() => setActiveTab(tab.id)}
            >
              {isActive && (
                <motion.span
                  layoutId="adminTabBg"
                  className="admin-tab-bg"
                  transition={{ type: "spring", stiffness: 420, damping: 32 }}
                />
              )}
              <span className="admin-tab-inner">
                <Icon size={16} />
                <span>{tab.label}</span>
                {tab.badge && (
                  <span className="admin-tab-badge">{tab.badge}</span>
                )}
                {tab.count !== null && (
                  <span className="admin-tab-count">{tab.count}</span>
                )}
              </span>
            </button>
          );
        })}
      </nav>

      {/* ==================== TAB 1: MANAGE REVIEWS ==================== */}
      {activeTab === "reviews" && (
        <div className="admin-stack">
          <section className="glass-panel admin-section">
            <div className="admin-section-head wrap">
              <div>
                <h2>
                  {uploadMode === "bulk" ? (
                    <>
                      <Images size={18} /> อัปโหลดสลิปเครดิตทีละหลายรูป (Bulk Upload)
                    </>
                  ) : (
                    <>
                      <Plus size={18} /> เพิ่มรีวิว &amp; อัปโหลดสลิปเครดิต
                    </>
                  )}
                </h2>
                <p className="admin-help">
                  รูปที่อัปโหลดจะถูกย่อขนาดเป็น WebP อัตโนมัติ{" "}
                  {watermarkConfig?.enabled
                    ? `• เปิดลายน้ำ "${watermarkConfig.text || storeName}"`
                    : "• ปิดลายน้ำอยู่"}
                </p>
              </div>

              <div className="mode-toggle-group">
                <button
                  type="button"
                  className={`mode-toggle-btn ${uploadMode === "single" ? "active" : ""}`}
                  onClick={() => setUploadMode("single")}
                >
                  <Plus size={14} />
                  <span>ลงทีละรายการ</span>
                </button>
                <button
                  type="button"
                  className={`mode-toggle-btn ${uploadMode === "bulk" ? "active" : ""}`}
                  onClick={() => setUploadMode("bulk")}
                >
                  <Images size={14} />
                  <span>อัปทีละหลายรูป</span>
                </button>
              </div>
            </div>

            {uploadMode === "single" ? (
              <form
                className="hub-form admin-review-form"
                onSubmit={handleAddReview}
              >
                <div className="form-grid-2">
                  <label className="field">
                    <span>ชื่อลูกค้า</span>
                    <input
                      type="text"
                      maxLength={60}
                      value={newReview.customer_name}
                      onChange={(e) =>
                        setNewReview((prev) => ({
                          ...prev,
                          customer_name: e.target.value,
                        }))
                      }
                      placeholder="เช่น คุณเกมส์ / K.Boss"
                    />
                  </label>

                  <fieldset className="rating-fieldset compact">
                    <legend>คะแนนดาว</legend>
                    <Stars
                      value={newReview.rating}
                      interactive
                      size={20}
                      onChange={(rating) =>
                        setNewReview((prev) => ({ ...prev, rating }))
                      }
                    />
                  </fieldset>
                </div>

                <div className="field">
                  <span>แท็กเกม / ประเภทบริการ (ไม่บังคับ)</span>
                  <div className="chip-selector">
                    {siteConfig.gamePresets.map((game) => (
                      <button
                        key={game}
                        type="button"
                        className={`preset-chip ${newReview.game_name === game ? "active" : ""}`}
                        onClick={() =>
                          setNewReview((prev) => ({
                            ...prev,
                            game_name: prev.game_name === game ? "" : game,
                          }))
                        }
                      >
                        {game}
                      </button>
                    ))}
                  </div>
                  <input
                    type="text"
                    maxLength={40}
                    value={newReview.game_name}
                    onChange={(e) =>
                      setNewReview((prev) => ({
                        ...prev,
                        game_name: e.target.value,
                      }))
                    }
                    placeholder="หรือพิมพ์ชื่อเกมเอง เช่น ROV, Valorant, บริการกลาง..."
                  />
                </div>

                <label className="field">
                  <span>ข้อความรีวิว / รายละเอียดเครดิต</span>
                  <textarea
                    required
                    rows={3}
                    maxLength={1000}
                    value={newReview.review_text}
                    onChange={(e) =>
                      setNewReview((prev) => ({
                        ...prev,
                        review_text: e.target.value,
                      }))
                    }
                    placeholder="เช่น ซื้อไอดี ROV 2,500 บาท ส่งไว ปลอดภัย เปลี่ยนรหัสครบ 100%"
                  />
                </label>

                <div className="form-grid-2 align-end">
                  <label className="field">
                    <span>แนบรูปสลิป / แชทเครดิต (บีบอัด WebP อัตโนมัติ)</span>
                    <div className="file-upload-box">
                      <ImagePlus size={17} />
                      <span>
                        {newReviewFile
                          ? newReviewFile.name
                          : "เลือกรูปสลิป / แชท"}
                      </span>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/gif"
                        onChange={(e) =>
                          setNewReviewFile(e.target.files?.[0] || null)
                        }
                      />
                    </div>
                  </label>

                  <div className="inline-checks">
                    <label className="checkbox-field">
                      <input
                        type="checkbox"
                        checked={newReview.published}
                        onChange={(e) =>
                          setNewReview((prev) => ({
                            ...prev,
                            published: e.target.checked,
                          }))
                        }
                      />
                      <span>เผยแพร่ทันที</span>
                    </label>

                    <label className="checkbox-field">
                      <input
                        type="checkbox"
                        checked={newReview.is_pinned}
                        onChange={(e) =>
                          setNewReview((prev) => ({
                            ...prev,
                            is_pinned: e.target.checked,
                          }))
                        }
                      />
                      <span>ปักหมุดไว้บนสุด</span>
                    </label>
                  </div>
                </div>

                <button type="submit" className="btn-accent" disabled={loading}>
                  <Plus size={16} />
                  <span>{loading ? "กำลังบีบอัดและอัปโหลด..." : "บันทึกรีวิวใหม่ ♡"}</span>
                </button>
              </form>
            ) : (
              <form className="hub-form" onSubmit={handleBulkSubmit}>
                <label className="field">
                  <span>เลือกรูปสลิปหลายรูปพร้อมกัน (สูงสุดครั้งละ 30 รูป)</span>
                  <div className="file-upload-box bulk-dropzone">
                    <Images size={20} />
                    <span>
                      {bulkFiles.length
                        ? `เลือกไว้แล้ว ${bulkFiles.length} รูป (คลิกเพื่อเพิ่มรูปได้อีก)`
                        : "คลิกเลือกรูปสลิปเครดิตหลายไฟล์พร้อมกัน"}
                    </span>
                    <input
                      type="file"
                      multiple
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleSelectBulkFiles}
                    />
                  </div>
                </label>

                {bulkPreviews.length > 0 && (
                  <div className="bulk-preview-grid">
                    {bulkPreviews.map((item, idx) => (
                      <div key={item.id} className="bulk-thumb-card">
                        <img src={item.url} alt={item.file.name} />
                        <button
                          type="button"
                          className="bulk-thumb-remove"
                          onClick={() => removeBulkFile(idx)}
                          aria-label="เอารูปนี้ออก"
                        >
                          <X size={12} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                <div className="form-grid-2">
                  <label className="field">
                    <span>ชื่อลูกค้าร่วม (จะรันหมายเลขให้หากใส่คำนำหน้า)</span>
                    <input
                      type="text"
                      maxLength={45}
                      value={bulkMeta.customer_prefix}
                      onChange={(e) =>
                        setBulkMeta((prev) => ({
                          ...prev,
                          customer_prefix: e.target.value,
                        }))
                      }
                      placeholder="เช่น ลูกค้าเครดิตจริง"
                    />
                  </label>

                  <label className="field">
                    <span>แท็กเกม / บริการสำหรับชุดนี้</span>
                    <input
                      type="text"
                      maxLength={40}
                      value={bulkMeta.game_name}
                      onChange={(e) =>
                        setBulkMeta((prev) => ({
                          ...prev,
                          game_name: e.target.value,
                        }))
                      }
                      placeholder="เช่น ROV, Valorant, บริการกลาง"
                    />
                  </label>
                </div>

                <label className="field">
                  <span>ข้อความรีวิวเริ่มต้นสำหรับสลิปชุดนี้</span>
                  <input
                    type="text"
                    required
                    maxLength={500}
                    value={bulkMeta.review_text}
                    onChange={(e) =>
                      setBulkMeta((prev) => ({
                        ...prev,
                        review_text: e.target.value,
                      }))
                    }
                  />
                </label>

                <div className="form-grid-2 align-end">
                  <fieldset className="rating-fieldset compact">
                    <legend>คะแนนดาวชุดนี้</legend>
                    <Stars
                      value={bulkMeta.rating}
                      interactive
                      size={20}
                      onChange={(rating) =>
                        setBulkMeta((prev) => ({ ...prev, rating }))
                      }
                    />
                  </fieldset>

                  <label className="checkbox-field">
                    <input
                      type="checkbox"
                      checked={bulkMeta.published}
                      onChange={(e) =>
                        setBulkMeta((prev) => ({
                          ...prev,
                          published: e.target.checked,
                        }))
                      }
                    />
                    <span>เผยแพร่ขึ้นหน้าร้านทันทีทั้งหมด</span>
                  </label>
                </div>

                {bulkProgress && (
                  <div className="bulk-progress-bar">
                    <div
                      className="bulk-progress-fill"
                      style={{
                        width: `${Math.round((bulkProgress.done / bulkProgress.total) * 100)}%`,
                      }}
                    />
                    <span>
                      กำลังบีบอัด WebP + ใส่ลายน้ำ และอัปโหลด {bulkProgress.done} /{" "}
                      {bulkProgress.total} รูป...
                    </span>
                  </div>
                )}

                <div className="admin-btn-row">
                  <button
                    type="submit"
                    className="btn-accent"
                    disabled={loading || bulkFiles.length === 0}
                  >
                    <Images size={16} />
                    <span>
                      {loading
                        ? "กำลังอัปโหลดชุดสลิป..."
                        : `อัปโหลดทั้งหมด ${bulkFiles.length} รูป`}
                    </span>
                  </button>
                  {bulkFiles.length > 0 && !loading && (
                    <button
                      type="button"
                      className="btn-glass"
                      onClick={() => setBulkFiles([])}
                    >
                      ล้างรายการรูป
                    </button>
                  )}
                </div>
              </form>
            )}
          </section>

          <section className="glass-panel admin-section">
            <div className="admin-section-head wrap">
              <div>
                <h2>
                  <MessageSquareHeart size={18} /> รายการรีวิวทั้งหมด ({reviews.length})
                </h2>
                <p className="admin-help">
                  ตรวจสอบ อนุมัติ ปักหมุดรีวิวเด็ด ซ่อน หรือลบรูปเครดิตและรีวิวลูกค้า
                </p>
              </div>

              <div className="filter-pills">
                {[
                  { id: "all", label: `ทั้งหมด (${reviews.length})` },
                  { id: "pending", label: `รอตรวจสอบ (${pendingCount})` },
                  { id: "published", label: `เผยแพร่แล้ว (${publishedCount})` },
                  {
                    id: "pinned",
                    label: `ปักหมุด (${reviews.filter(isReviewPinned).length})`,
                  },
                ].map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    className={`filter-pill ${reviewFilter === f.id ? "active" : ""}`}
                    onClick={() => setReviewFilter(f.id)}
                  >
                    <span className="filter-pill-content">{f.label}</span>
                    {reviewFilter === f.id && (
                      <span className="filter-pill-bg" />
                    )}
                  </button>
                ))}
              </div>
            </div>

            <div className="admin-review-list">
              {filteredReviews.map((r) => {
                const proof = r.proof_image || r.image_url;
                const pinned = isReviewPinned(r);
                return (
                  <article className="admin-review-item" key={r.id}>
                    <div className="admin-review-content">
                      <div className="admin-review-meta">
                        <strong>{r.customer_name || "Anonymous"}</strong>
                        <Stars value={r.rating} size={13} />
                        {r.game_name && (
                          <span className="review-game-tag">{r.game_name}</span>
                        )}
                        <time>{formatThaiDate(r.created_at)}</time>
                        <span
                          className={`status-pill ${r.published ? "published" : "pending"}`}
                        >
                          {r.published ? "เผยแพร่แล้ว" : "รอตรวจสอบ"}
                        </span>
                        {pinned && (
                          <span className="status-pill pinned">
                            <Pin size={10} /> ปักหมุด
                          </span>
                        )}
                      </div>
                      <p className="admin-review-text">{r.review_text}</p>
                      {proof && (
                        <button
                          type="button"
                          className="admin-proof-btn"
                          onClick={() => onOpenLightbox?.(r)}
                        >
                          <img src={proof} alt="รูปหลักฐานรีวิว" />
                          <span>คลิกดูรูปสลิปเต็ม</span>
                        </button>
                      )}
                    </div>

                    <div className="admin-review-actions">
                      <button
                        type="button"
                        className={`btn-glass mini ${pinned ? "is-pinned-btn" : ""}`}
                        onClick={() => onTogglePinReview(r.id, !pinned)}
                        title={pinned ? "ถอนหมุดรีวิว" : "ปักหมุดไว้บนสุด"}
                      >
                        {pinned ? <PinOff size={14} /> : <Pin size={14} />}
                        <span>{pinned ? "ถอนหมุด" : "ปักหมุด"}</span>
                      </button>

                      {r.published ? (
                        <button
                          type="button"
                          className="btn-glass mini"
                          onClick={() => onModerateReview(r.id, false)}
                        >
                          <EyeOff size={14} />
                          <span>ซ่อน</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          className="btn-accent mini"
                          onClick={() => onModerateReview(r.id, true)}
                        >
                          <Check size={14} />
                          <span>อนุมัติ</span>
                        </button>
                      )}
                      <button
                        type="button"
                        className="btn-danger-ghost mini"
                        onClick={() => onDeleteReview(r.id)}
                        aria-label="ลบรีวิว"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </article>
                );
              })}

              {filteredReviews.length === 0 && (
                <div className="glass-empty">
                  <p>ไม่พบรายการรีวิวในหมวดหมู่นี้</p>
                </div>
              )}
            </div>
          </section>
        </div>
      )}

      {/* ==================== TAB 2: CONTACTS (WITH REORDER) ==================== */}
      {activeTab === "contacts" && (
        <section className="glass-panel admin-section">
          <div className="admin-section-head">
            <div>
              <h2>
                <Link2 size={18} /> จัดการและเรียงลำดับช่องทางติดต่อ
              </h2>
              <p className="admin-help">
                ช่องทางลำดับที่ 1 จะถูกไฮไลต์ด้วยสีหลักเป็นปุ่มติดต่อหลักบนหน้าแรก ใช้ลูกศรขึ้น/ลงเพื่อสลับลำดับได้ทันที
              </p>
            </div>
          </div>

          <form className="hub-form" onSubmit={handleContactSubmit}>
            <div className="form-grid-2">
              <label className="field">
                <span>ชื่อแพลตฟอร์ม / ช่องทาง</span>
                <input
                  required
                  maxLength={50}
                  value={contactForm.name}
                  onChange={(e) =>
                    setContactForm((prev) => ({ ...prev, name: e.target.value }))
                  }
                  placeholder="เช่น LINE, Facebook, Discord, TikTok"
                />
              </label>

              <label className="field">
                <span>ลิงก์ URL</span>
                <input
                  required
                  type="url"
                  value={contactForm.url}
                  onChange={(e) =>
                    setContactForm((prev) => ({ ...prev, url: e.target.value }))
                  }
                  placeholder="https://line.me/R/ti/p/@yourshop"
                />
              </label>
            </div>

            <div className="admin-btn-row">
              <button type="submit" className="btn-accent" disabled={loading}>
                {editingContactId ? "บันทึกการแก้ไข" : "เพิ่มช่องทางติดต่อ"}
              </button>
              {editingContactId && (
                <button
                  type="button"
                  className="btn-glass"
                  onClick={() => {
                    setContactForm(emptyContactForm);
                    setEditingContactId(null);
                  }}
                >
                  ยกเลิก
                </button>
              )}
            </div>
          </form>

          <div className="admin-contact-list">
            {contacts.map((c, index) => (
              <div className="admin-contact-row" key={c.id}>
                <div className="contact-order-btns">
                  <button
                    type="button"
                    className="order-btn"
                    disabled={loading || index === 0}
                    onClick={() => onReorderContact(index, -1)}
                    aria-label="เลื่อนขึ้น"
                    title="เลื่อนขึ้น"
                  >
                    <ArrowUp size={14} />
                  </button>
                  <button
                    type="button"
                    className="order-btn"
                    disabled={loading || index === contacts.length - 1}
                    onClick={() => onReorderContact(index, 1)}
                    aria-label="เลื่อนลง"
                    title="เลื่อนลง"
                  >
                    <ArrowDown size={14} />
                  </button>
                </div>

                <div className="admin-contact-info">
                  <div className="admin-contact-title">
                    <strong>{c.name}</strong>
                    {index === 0 && (
                      <span className="primary-tag">ช่องทางหลัก ★</span>
                    )}
                  </div>
                  <span className="admin-contact-url">{c.url}</span>
                </div>

                <div className="admin-review-actions">
                  <button
                    type="button"
                    className="btn-glass mini"
                    onClick={() => {
                      setContactForm({ name: c.name, url: c.url });
                      setEditingContactId(c.id);
                    }}
                  >
                    <Pencil size={13} />
                    <span>แก้ไข</span>
                  </button>
                  <button
                    type="button"
                    className="btn-danger-ghost mini"
                    onClick={() => onDeleteContact(c.id)}
                    aria-label="ลบช่องทางติดต่อ"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}

            {contacts.length === 0 && (
              <div className="glass-empty">
                <p>ยังไม่มีช่องทางติดต่อ เพิ่มช่องทางแรกได้เลยด้านบน</p>
              </div>
            )}
          </div>
        </section>
      )}

      {/* ==================== TAB 3: WATERMARK, ANTI-SCAM & WEBHOOKS ==================== */}
      {activeTab === "protection" && (
        <div className="admin-stack">
          <WatermarkStudio
            storeName={storeName}
            watermark={watermarkConfig}
            onChange={(nextWm) => updateThemeField("watermark", nextWm)}
            onSave={() => onSaveThemeSettings("บันทึกการตั้งค่าลายน้ำเรียบร้อยแล้ว ♡")}
            loading={loading}
          />

          <section className="glass-panel admin-section">
            <div className="admin-section-head">
              <div>
                <h2>
                  <ShieldAlert size={18} /> ป้ายเตือนเพจปลอม, เรทค่ากลาง &amp; ปุ่มคัดลอก ID ด่วน
                </h2>
                <p className="admin-help">
                  แสดงในปุ่ม &ldquo;เช็กช่องทางแท้ &amp; เรทค่ากลาง&rdquo; และปุ่มคัดลอกด่วนบนหน้าแรก
                </p>
              </div>
            </div>

            <div className="hub-form">
              <div className="form-grid-2">
                <label className="field">
                  <span>ชื่อปุ่มคัดลอกด่วน (เช่น LINE ID / Discord)</span>
                  <input
                    type="text"
                    maxLength={30}
                    value={settings.theme?.quickCopyLabel ?? siteConfig.quickCopyLabel}
                    onChange={(e) =>
                      updateThemeField("quickCopyLabel", e.target.value)
                    }
                    placeholder="LINE ID"
                  />
                </label>

                <label className="field">
                  <span>ไอดี / ข้อความที่จะให้ลูกค้ากดคัดลอก (ปล่อยว่างหากไม่ใช้)</span>
                  <input
                    type="text"
                    maxLength={80}
                    value={settings.theme?.quickCopyValue ?? ""}
                    onChange={(e) =>
                      updateThemeField("quickCopyValue", e.target.value)
                    }
                    placeholder="เช่น @aaronshop"
                  />
                </label>
              </div>

              <label className="field">
                <span>ข้อความเตือนมิจฉาชีพ / เพจปลอม</span>
                <textarea
                  rows={3}
                  maxLength={800}
                  value={
                    settings.theme?.antiScamWarning ??
                    siteConfig.antiScamWarning
                  }
                  onChange={(e) =>
                    updateThemeField("antiScamWarning", e.target.value)
                  }
                />
              </label>

              <label className="field">
                <span>ตารางเรทค่ากลาง &amp; เงื่อนไขการซื้อ-ขาย</span>
                <textarea
                  rows={4}
                  maxLength={1500}
                  value={
                    settings.theme?.rateCardText ?? siteConfig.rateCardText
                  }
                  onChange={(e) =>
                    updateThemeField("rateCardText", e.target.value)
                  }
                />
              </label>

              <button
                type="button"
                className="btn-accent"
                disabled={loading}
                onClick={() =>
                  onSaveThemeSettings(
                    "บันทึกข้อมูลเตือนเพจปลอมและเรทค่ากลางเรียบร้อยแล้ว ♡"
                  )
                }
              >
                {loading ? "กำลังบันทึก..." : "บันทึกข้อมูลความปลอดภัย & เรทค่ากลาง"}
              </button>
            </div>
          </section>

          <section className="glass-panel admin-section">
            <div className="admin-section-head wrap">
              <div>
                <h2>
                  <BellRing size={18} /> แจ้งเตือนรีวิวใหม่ (Discord / Telegram Webhook)
                </h2>
                <p className="admin-help">
                  ส่งข้อความแจ้งเตือนทันทีเมื่อลูกค้าฝากรีวิวใหม่เข้ามารออนุมัติ (ปลอดภัย 100% เก็บ Token ฝั่ง Server ผ่าน Vercel Env)
                </p>
              </div>

              <label className="switch-pill">
                <input
                  type="checkbox"
                  checked={settings.theme?.notifyOnReview !== false}
                  onChange={(e) =>
                    updateThemeField("notifyOnReview", e.target.checked)
                  }
                />
                <span>
                  {settings.theme?.notifyOnReview !== false
                    ? "เปิดรับแจ้งเตือน"
                    : "ปิดแจ้งเตือนชั่วคราว"}
                </span>
              </label>
            </div>

            <div className="webhook-status-row">
              <span
                className={`webhook-chip ${webhookStatus.discordConfigured ? "connected" : ""}`}
              >
                Discord:{" "}
                {webhookStatus.discordConfigured
                  ? "เชื่อมต่อแล้ว ✓"
                  : "ยังไม่ตั้งค่า DISCORD_WEBHOOK_URL"}
              </span>
              <span
                className={`webhook-chip ${webhookStatus.telegramConfigured ? "connected" : ""}`}
              >
                Telegram:{" "}
                {webhookStatus.telegramConfigured
                  ? "เชื่อมต่อแล้ว ✓"
                  : "ยังไม่ตั้งค่า TELEGRAM_BOT_TOKEN / CHAT_ID"}
              </span>
            </div>

            <p className="admin-help webhook-guide">
              วิธีเปิดใช้: ไปที่ <strong>Vercel → Settings → Environment Variables</strong>{" "}
              แล้วเพิ่ม <code>DISCORD_WEBHOOK_URL</code> และ/หรือ{" "}
              <code>TELEGRAM_BOT_TOKEN</code> + <code>TELEGRAM_CHAT_ID</code>{" "}
              จากนั้นกด Redeploy แล้วลองกดปุ่มทดสอบด้านล่างได้เลย
            </p>

            <div className="admin-btn-row" style={{ marginTop: 14 }}>
              <button
                type="button"
                className="btn-accent"
                disabled={loading}
                onClick={() =>
                  onSaveThemeSettings("บันทึกสถานะการแจ้งเตือนเรียบร้อยแล้ว ♡")
                }
              >
                บันทึกการตั้งค่าแจ้งเตือน
              </button>
              <button
                type="button"
                className="btn-glass"
                disabled={loading}
                onClick={onTestWebhook}
              >
                <Send size={15} />
                <span>ทดสอบส่งแจ้งเตือน</span>
              </button>
            </div>
          </section>
        </div>
      )}

      {/* ==================== TAB 4: STORE SETTINGS, THEME & QR ==================== */}
      {activeTab === "settings" && (
        <div className="admin-stack">
          <section className="glass-panel admin-section shop-status-card">
            <div>
              <h2>
                <Store size={18} /> สถานะร้านค้า
                <span
                  className={`status-pill ${settings.is_open ? "published" : "closed"}`}
                >
                  {settings.is_open ? "เปิดให้บริการ" : "ปิดชั่วคราว"}
                </span>
              </h2>
              <p className="admin-help">
                สลับสถานะเปิด-ปิดร้านได้ทันที จะแสดงเป็นป้ายสถานะบนโปรไฟล์หน้าร้าน
              </p>
            </div>
            <button
              type="button"
              className={settings.is_open ? "btn-glass" : "btn-accent"}
              onClick={onToggleShop}
            >
              {settings.is_open ? "ปิดร้านชั่วคราว" : "เปิดร้านให้บริการ"}
            </button>
          </section>

          <section className="glass-panel admin-section">
            <div className="admin-section-head">
              <div>
                <h2>
                  <Settings size={18} /> ข้อมูลร้าน, โลโก้ &amp; ภาพปกโปรไฟล์
                </h2>
                <p className="admin-help">
                  แก้ไขชื่อร้าน คำโปรย รายละเอียดประกาศ โลโก้ และภาพปกด้านบนการ์ดโปรไฟล์ได้ทันที
                </p>
              </div>
            </div>

            <form className="hub-form" onSubmit={onSaveSettings}>
              <label className="field">
                <span>ชื่อร้าน (Store Name)</span>
                <input
                  value={settings.shop_name || ""}
                  onChange={(e) =>
                    setSettings((prev) => ({
                      ...prev,
                      shop_name: e.target.value,
                    }))
                  }
                  placeholder="ชื่อร้านของคุณ"
                />
              </label>

              <label className="field">
                <span>คำโปรย / Bio</span>
                <input
                  value={settings.tagline || ""}
                  onChange={(e) =>
                    setSettings((prev) => ({ ...prev, tagline: e.target.value }))
                  }
                  placeholder="รับซื้อ-ขายไอดีเกม กลางไว ปลอดภัย 100% เครดิตแน่น ♡"
                />
              </label>

              <label className="field">
                <span>รายละเอียดเพิ่มเติม / ประกาศหน้าร้าน (ไม่บังคับ)</span>
                <textarea
                  rows={3}
                  maxLength={1200}
                  value={settings.theme?.shopDetails || ""}
                  onChange={(e) =>
                    updateThemeField("shopDetails", e.target.value)
                  }
                  placeholder="เช่น เวลาทำการ เงื่อนไขการกลาง หรือประกาศสำคัญ..."
                />
              </label>

              <div className="form-grid-2">
                <div className="field media-upload-card">
                  <span>โลโก้ร้าน (บีบอัด WebP อัตโนมัติ)</span>
                  <div className="media-preview-row">
                    <img
                      src={settings.logo_url || siteConfig.defaultLogoUrl}
                      alt="โลโก้ร้านปัจจุบัน"
                      className="admin-logo-thumb"
                    />
                    <div className="media-preview-meta">
                      <small>
                        {settings.logo_url
                          ? "กำลังใช้โลโก้ที่อัปโหลดเอง"
                          : "กำลังใช้โลโก้เริ่มต้นชั่วคราว"}
                      </small>
                      {settings.logo_url && (
                        <button
                          type="button"
                          className="btn-ghost mini reset-media-btn"
                          onClick={() =>
                            setSettings((prev) => ({
                              ...prev,
                              logo_url: "",
                              logo_file: null,
                            }))
                          }
                        >
                          กลับใช้โลโก้เริ่มต้น
                        </button>
                      )}
                    </div>
                  </div>
                  <div className="file-upload-box">
                    <ImagePlus size={17} />
                    <span>
                      {settings.logo_file
                        ? settings.logo_file.name
                        : "เลือกโลโก้ร้านใหม่"}
                    </span>
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/gif"
                      onChange={(e) =>
                        setSettings((prev) => ({
                          ...prev,
                          logo_file: e.target.files?.[0] || null,
                        }))
                      }
                    />
                  </div>
                </div>

                <div className="field media-upload-card">
                  <span>ภาพปกการ์ดโปรไฟล์ (แถบด้านบนสุด)</span>
                  <div className="media-preview-row">
                    {settings.cover_url ? (
                      <img
                        src={settings.cover_url}
                        alt="ภาพปกปัจจุบัน"
                        className="admin-cover-thumb"
                      />
                    ) : (
                      <div
                        className="admin-cover-thumb gingham-sample"
                        aria-hidden="true"
                      />
                    )}
                    <div className="media-preview-meta">
                      <small>
                        {settings.cover_url
                          ? "กำลังใช้ภาพปกที่อัปโหลดเอง"
                          : "กำลังใช้ลายกิงแฮมพาสเทลเริ่มต้น"}
                      </small>
                      {settings.cover_url && (
                        <button
                          type="button"
                          className="btn-ghost mini reset-media-btn"
                          onClick={() =>
                            setSettings((prev) => ({
                              ...prev,
                              cover_url: "",
                              cover_file: null,
                            }))
                          }
                        >
                          ลบรูปปก (ใช้ลายกิงแฮม)
                        </button>
                      )}
                    </div>
                  </div>
                  <div className="file-upload-box">
                    <ImagePlus size={17} />
                    <span>
                      {settings.cover_file
                        ? settings.cover_file.name
                        : "เลือกภาพปกใหม่ (แนะนำแนวนอน)"}
                    </span>
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/gif"
                      onChange={(e) =>
                        setSettings((prev) => ({
                          ...prev,
                          cover_file: e.target.files?.[0] || null,
                        }))
                      }
                    />
                  </div>
                </div>
              </div>

              <button type="submit" className="btn-accent" disabled={loading}>
                {loading ? "กำลังบันทึก..." : "บันทึกข้อมูลร้านค้า & รูปภาพ ♡"}
              </button>
            </form>
          </section>

          <section className="glass-panel admin-section">
            <div className="admin-section-head">
              <div>
                <h2>
                  <Palette size={18} /> สไตล์ธีมและสีหลัก (Accent Color)
                </h2>
                <p className="admin-help">
                  เลือกสไตล์ธีมและสีหลักของปุ่มติดต่อและไฮไลต์ทั่วทั้งหน้าเว็บ
                </p>
              </div>
            </div>

            <div className="preset-grid">
              {Object.values(THEME_PRESETS).map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  className={`preset-btn ${activeThemeStyle === preset.id ? "active" : ""}`}
                  onClick={() => {
                    updateThemeField("style", preset.id);
                    updateThemeField("accentColor", preset.accent);
                  }}
                >
                  <span
                    className="preset-swatch"
                    style={{ backgroundColor: preset.accent }}
                  />
                  <span>{preset.label}</span>
                </button>
              ))}
            </div>

            <div className="accent-picker-row">
              <label className="field accent-color-field">
                <span>สีหลัก (Primary Accent Hex)</span>
                <div className="color-input-group">
                  <input
                    type="color"
                    value={activeAccentColor}
                    onChange={(e) =>
                      updateThemeField("accentColor", e.target.value)
                    }
                    aria-label="เลือกสีหลัก"
                  />
                  <input
                    type="text"
                    value={activeAccentColor}
                    onChange={(e) =>
                      updateThemeField("accentColor", e.target.value)
                    }
                    placeholder="#F472B6"
                  />
                </div>
              </label>

              <button
                type="button"
                className="btn-accent"
                disabled={loading}
                onClick={() =>
                  onSaveThemeSettings("บันทึกสไตล์ธีมและสีหลักเรียบร้อยแล้ว ♡")
                }
              >
                {loading ? "กำลังบันทึก..." : "บันทึกธีมและสีหลัก"}
              </button>
            </div>
          </section>

          <QrCodeCard
            storeName={storeName}
            tagline={tagline}
            accentColor={activeAccentColor}
          />
        </div>
      )}
    </main>
  );
}
