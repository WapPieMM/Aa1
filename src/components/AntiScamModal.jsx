import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  BadgeCheck,
  Check,
  Copy,
  ExternalLink,
  ScrollText,
  Share2,
  ShieldAlert,
  X,
} from "lucide-react";

export function AntiScamModal({
  open,
  onClose,
  storeName,
  warningText,
  rateCardText,
  contacts = [],
  quickCopyLabel,
  quickCopyValue,
}) {
  const [copiedKey, setCopiedKey] = useState("");

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose]);

  async function copyText(key, value) {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(""), 2200);
    } catch {
      // Fallback ignored gracefully
    }
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="antiscam-backdrop"
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="เช็กช่องทางแท้และเรทค่ากลาง"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
        >
          <motion.div
            key="antiscam-panel"
            className="modal-panel antiscam-panel"
            initial={{ opacity: 0, scale: 0.93, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            transition={{ type: "spring", stiffness: 340, damping: 26 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <div>
                <span className="section-sticker-tag">ตรวจสอบก่อนโอนเงิน</span>
                <h2>เช็กช่องทางแท้ &amp; เรทค่ากลาง</h2>
              </div>
              <motion.button
                type="button"
                className="icon-close-btn"
                whileHover={{ scale: 1.07, rotate: 90 }}
                whileTap={{ scale: 0.94 }}
                onClick={onClose}
                aria-label="ปิดหน้าต่าง"
              >
                <X size={18} />
              </motion.button>
            </div>

            {warningText && (
              <div className="scam-alert-box">
                <ShieldAlert size={20} className="scam-alert-icon" />
                <div>
                  <strong>ระวังมิจฉาชีพแอบอ้างชื่อร้าน {storeName}</strong>
                  <p>{warningText}</p>
                </div>
              </div>
            )}

            {contacts.length > 0 && (
              <div className="verified-channels-block">
                <h3>
                  <BadgeCheck size={16} /> ช่องทางทางการของร้าน ({contacts.length})
                </h3>
                <ul className="verified-channels-list">
                  {contacts.map((c) => (
                    <li key={c.id}>
                      <a
                        href={c.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="verified-channel-link"
                      >
                        <span className="verified-channel-name">{c.name}</span>
                        <span className="verified-channel-url">{c.url}</span>
                        <ExternalLink size={14} className="verified-channel-ext" />
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {rateCardText && (
              <div className="rate-card-block">
                <h3>
                  <ScrollText size={16} /> เงื่อนไขการซื้อ-ขาย &amp; เรทค่ากลาง
                </h3>
                <p className="rate-card-text">{rateCardText}</p>
              </div>
            )}

            <div className="modal-copy-actions">
              {quickCopyValue && (
                <motion.button
                  type="button"
                  className="btn-accent"
                  whileTap={{ scale: 0.96 }}
                  onClick={() => copyText("id", quickCopyValue)}
                >
                  {copiedKey === "id" ? <Check size={15} /> : <Copy size={15} />}
                  <span>
                    {copiedKey === "id"
                      ? "คัดลอกแล้ว ♡"
                      : `คัดลอก ${quickCopyLabel || "ID"}: ${quickCopyValue}`}
                  </span>
                </motion.button>
              )}

              <motion.button
                type="button"
                className="btn-glass"
                whileTap={{ scale: 0.96 }}
                onClick={() => copyText("link", window.location.origin)}
              >
                {copiedKey === "link" ? <Check size={15} /> : <Share2 size={15} />}
                <span>
                  {copiedKey === "link"
                    ? "คัดลอกลิงก์ร้านแล้ว ♡"
                    : "คัดลอกลิงก์หน้าเครดิต"}
                </span>
              </motion.button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
