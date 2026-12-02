import React, { useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Check,
  EyeOff,
  ImagePlus,
  Link2,
  LogOut,
  MessageSquareHeart,
  Palette,
  Pencil,
  Plus,
  Settings,
  Store,
  Trash2,
} from "lucide-react";
import { THEME_PRESETS } from "../config/site";
import { Stars } from "./Stars";
import { formatThaiDate } from "./ReviewCard";

const emptyAdminReview = {
  customer_name: "",
  rating: 5,
  review_text: "",
  published: true,
};

const emptyContactForm = {
  name: "LINE",
  url: "",
};

export function AdminDashboard({
  storeName,
  reviews,
  contacts,
  settings,
  setSettings,
  activeThemeStyle,
  activeAccentColor,
  loading,
  notice,
  onCreateAdminReview,
  onModerateReview,
  onDeleteReview,
  onSaveContact,
  onDeleteContact,
  onToggleShop,
  onSaveSettings,
  onSaveTheme,
  onOpenLightbox,
  onSignOut,
  onBackHome,
}) {
  const [activeTab, setActiveTab] = useState("reviews");
  const [reviewFilter, setReviewFilter] = useState("all");
  const [newReview, setNewReview] = useState(emptyAdminReview);
  const [newReviewFile, setNewReviewFile] = useState(null);
  const [contactForm, setContactForm] = useState(emptyContactForm);
  const [editingContactId, setEditingContactId] = useState(null);

  const pendingCount = useMemo(
    () => reviews.filter((r) => !r.published).length,
    [reviews]
  );
  const publishedCount = useMemo(
    () => reviews.filter((r) => r.published).length,
    [reviews]
  );

  const filteredReviews = useMemo(() => {
    if (reviewFilter === "pending") return reviews.filter((r) => !r.published);
    if (reviewFilter === "published") return reviews.filter((r) => r.published);
    return reviews;
  }, [reviews, reviewFilter]);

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
        themeVersion: 3,
        [key]: value,
      },
    }));
  }

  return (
    <main className="admin-shell">
      <header className="admin-topbar glass-panel">
        <div className="admin-topbar-title">
          <p className="eyebrow">ADMIN CONTROL PANEL</p>
          <h1>จัดการร้าน {storeName}</h1>
        </div>
        <div className="admin-topbar-actions">
          <button type="button" className="btn-glass" onClick={onBackHome}>
            <ArrowLeft size={15} />
            <span>ดูหน้าร้าน</span>
          </button>
          <button type="button" className="btn-danger-ghost" onClick={onSignOut}>
            <LogOut size={15} />
            <span>ออกจากระบบ</span>
          </button>
        </div>
      </header>

      {notice && (
        <div className="admin-notice glass-panel" role="status">
          {notice}
        </div>
      )}

      <nav className="admin-tabs" aria-label="หมวดหมู่การจัดการ">
        <button
          type="button"
          className={`admin-tab ${activeTab === "reviews" ? "active" : ""}`}
          onClick={() => setActiveTab("reviews")}
        >
          {activeTab === "reviews" && (
            <motion.span
              layoutId="adminTabBg"
              className="admin-tab-bg"
              transition={{ type: "spring", stiffness: 420, damping: 32 }}
            />
          )}
          <span className="admin-tab-inner">
            <MessageSquareHeart size={16} />
            <span>จัดการรีวิว</span>
            {pendingCount > 0 && (
              <span className="admin-tab-badge">{pendingCount}</span>
            )}
          </span>
        </button>

        <button
          type="button"
          className={`admin-tab ${activeTab === "contacts" ? "active" : ""}`}
          onClick={() => setActiveTab("contacts")}
        >
          {activeTab === "contacts" && (
            <motion.span
              layoutId="adminTabBg"
              className="admin-tab-bg"
              transition={{ type: "spring", stiffness: 420, damping: 32 }}
            />
          )}
          <span className="admin-tab-inner">
            <Link2 size={16} />
            <span>ช่องทางติดต่อ</span>
            <span className="admin-tab-count">{contacts.length}</span>
          </span>
        </button>

        <button
          type="button"
          className={`admin-tab ${activeTab === "settings" ? "active" : ""}`}
          onClick={() => setActiveTab("settings")}
        >
          {activeTab === "settings" && (
            <motion.span
              layoutId="adminTabBg"
              className="admin-tab-bg"
              transition={{ type: "spring", stiffness: 420, damping: 32 }}
            />
          )}
          <span className="admin-tab-inner">
            <Settings size={16} />
            <span>ตั้งค่าร้าน & ธีม</span>
          </span>
        </button>
      </nav>

      {activeTab === "reviews" && (
        <div className="admin-stack">
          <section className="glass-panel admin-section">
            <div className="admin-section-head">
              <div>
                <h2>
                  <Plus size={18} /> เพิ่มรีวิว & อัปโหลดสลิปเครดิต
                </h2>
                <p className="admin-help">
                  อัปโหลดเครดิตลูกค้าและรูปสลิป/แชทได้โดยตรง เผยแพร่ขึ้นหน้าแรกทันที
                </p>
              </div>
            </div>

            <form className="hub-form admin-review-form" onSubmit={handleAddReview}>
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
                  <span>แนบรูปสลิป / แชทเครดิต (ไม่เกิน 5 MB)</span>
                  <div className="file-upload-box">
                    <ImagePlus size={17} />
                    <span>
                      {newReviewFile ? newReviewFile.name : "เลือกรูปสลิป / แชท"}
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
                  <span>เผยแพร่บนหน้าร้านทันที</span>
                </label>
              </div>

              <button type="submit" className="btn-accent" disabled={loading}>
                <Plus size={16} />
                <span>{loading ? "กำลังอัปโหลด..." : "บันทึกรีวิวใหม่"}</span>
              </button>
            </form>
          </section>

          <section className="glass-panel admin-section">
            <div className="admin-section-head wrap">
              <div>
                <h2>
                  <MessageSquareHeart size={18} /> รายการรีวิวทั้งหมด ({reviews.length})
                </h2>
                <p className="admin-help">
                  ตรวจสอบ อนุมัติ ซ่อน หรือลบรูปเครดิตและรีวิวลูกค้า
                </p>
              </div>

              <div className="filter-pills">
                <button
                  type="button"
                  className={`filter-pill ${reviewFilter === "all" ? "active" : ""}`}
                  onClick={() => setReviewFilter("all")}
                >
                  ทั้งหมด ({reviews.length})
                </button>
                <button
                  type="button"
                  className={`filter-pill ${reviewFilter === "pending" ? "active" : ""}`}
                  onClick={() => setReviewFilter("pending")}
                >
                  รอตรวจสอบ ({pendingCount})
                </button>
                <button
                  type="button"
                  className={`filter-pill ${reviewFilter === "published" ? "active" : ""}`}
                  onClick={() => setReviewFilter("published")}
                >
                  เผยแพร่แล้ว ({publishedCount})
                </button>
              </div>
            </div>

            <div className="admin-review-list">
              {filteredReviews.map((r) => {
                const proof = r.proof_image || r.image_url;
                return (
                  <article className="admin-review-item" key={r.id}>
                    <div className="admin-review-content">
                      <div className="admin-review-meta">
                        <strong>{r.customer_name || "Anonymous"}</strong>
                        <Stars value={r.rating} size={13} />
                        <time>{formatThaiDate(r.created_at)}</time>
                        <span
                          className={`status-pill ${r.published ? "published" : "pending"}`}
                        >
                          {r.published ? "เผยแพร่แล้ว" : "รอตรวจสอบ"}
                        </span>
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

      {activeTab === "contacts" && (
        <section className="glass-panel admin-section">
          <div className="admin-section-head">
            <div>
              <h2>
                <Link2 size={18} /> จัดการช่องทางติดต่อ
              </h2>
              <p className="admin-help">
                ช่องทางลำดับแรกจะถูกไฮไลต์ด้วยสีหลักเป็นปุ่มติดต่อหลักบนหน้าแรก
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
                <div className="admin-contact-info">
                  <div className="admin-contact-title">
                    <strong>{c.name}</strong>
                    {index === 0 && (
                      <span className="primary-tag">ช่องทางหลัก</span>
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
                  <Settings size={18} /> ข้อมูลร้าน & โลโก้
                </h2>
                <p className="admin-help">
                  แก้ไขชื่อร้าน คำโปรย รายละเอียดประกาศ และรูปโปรไฟล์ร้าน
                </p>
              </div>
            </div>

            <form className="hub-form" onSubmit={onSaveSettings}>
              <label className="field">
                <span>ชื่อร้าน (Store Name)</span>
                <input
                  value={settings.shop_name || ""}
                  onChange={(e) =>
                    setSettings((prev) => ({ ...prev, shop_name: e.target.value }))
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
                  placeholder="รับซื้อ-ขายไอดีเกม กลางไว ปลอดภัย 100% เครดิตแน่น"
                />
              </label>

              <label className="field">
                <span>รายละเอียดเพิ่มเติม / ประกาศหน้าร้าน (ไม่บังคับ)</span>
                <textarea
                  rows={3}
                  maxLength={1200}
                  value={settings.theme?.shopDetails || ""}
                  onChange={(e) => updateThemeField("shopDetails", e.target.value)}
                  placeholder="เช่น เวลาทำการ เงื่อนไขการกลาง หรือประกาศสำคัญ..."
                />
              </label>

              <label className="field">
                <span>อัปโหลดโลโก้ร้านใหม่</span>
                <div className="file-upload-box">
                  <ImagePlus size={17} />
                  <span>
                    {settings.logo_file
                      ? settings.logo_file.name
                      : "เลือกรูปโลโก้ (PNG / JPG / WEBP)"}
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
              </label>

              <button type="submit" className="btn-accent" disabled={loading}>
                {loading ? "กำลังบันทึก..." : "บันทึกข้อมูลร้านค้า"}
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
                    placeholder="#3B82F6"
                  />
                </div>
              </label>

              <button
                type="button"
                className="btn-accent"
                disabled={loading}
                onClick={onSaveTheme}
              >
                {loading ? "กำลังบันทึก..." : "บันทึกธีมและสีหลัก"}
              </button>
            </div>
          </section>
        </div>
      )}
    </main>
  );
}
