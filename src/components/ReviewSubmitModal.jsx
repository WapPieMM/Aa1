import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ImagePlus, Send, X } from "lucide-react";
import { Stars } from "./Stars";

const initialForm = {
  customer_name: "",
  rating: 5,
  review_text: "",
};

export function ReviewSubmitModal({ open, onClose, onSubmit, loading, message }) {
  const [form, setForm] = useState(initialForm);
  const [file, setFile] = useState(null);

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

  async function handleSubmit(e) {
    e.preventDefault();
    const ok = await onSubmit({
      customer_name: form.customer_name,
      rating: form.rating,
      review_text: form.review_text,
      file,
    });
    if (ok) {
      setForm(initialForm);
      setFile(null);
      e.target.reset();
    }
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="submit-modal-backdrop"
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="ฝากรีวิวและเครดิตร้าน"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2, ease: "easeOut" }}
          onClick={onClose}
        >
          <motion.div
            key="submit-modal-panel"
            className="modal-panel"
            initial={{ opacity: 0, scale: 0.93, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            transition={{
              type: "spring",
              stiffness: 340,
              damping: 28,
              mass: 0.85,
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <div>
                <p className="eyebrow">VERIFIED CUSTOMER FEEDBACK</p>
                <h2>ฝากรีวิวให้ร้าน</h2>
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

            <p className="modal-desc">
              แชร์ประสบการณ์ซื้อ-ขายหรือใช้บริการกลาง รีวิวจะแสดงบนหน้าเว็บหลังร้านตรวจสอบเรียบร้อย
            </p>

            <form className="hub-form" onSubmit={handleSubmit}>
              <label className="field">
                <span>
                  ชื่อที่ต้องการให้แสดง <small>(ไม่บังคับ)</small>
                </span>
                <input
                  type="text"
                  maxLength={60}
                  value={form.customer_name}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      customer_name: e.target.value,
                    }))
                  }
                  placeholder="เช่น คุณบอส / Anonymous"
                />
              </label>

              <fieldset className="rating-fieldset">
                <legend>ให้คะแนนความประทับใจ</legend>
                <Stars
                  value={form.rating}
                  interactive
                  onChange={(rating) =>
                    setForm((prev) => ({ ...prev, rating }))
                  }
                />
              </fieldset>

              <label className="field">
                <span>ข้อความรีวิว</span>
                <textarea
                  required
                  maxLength={1000}
                  rows={4}
                  value={form.review_text}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      review_text: e.target.value,
                    }))
                  }
                  placeholder="เล่าความประทับใจ เช่น ตอบไว ส่งไอดีจริง กลางปลอดภัย..."
                />
              </label>

              <label className="field">
                <span>
                  แนบรูปสลิป / แชทเครดิต{" "}
                  <small>(ไม่บังคับ · JPG / PNG / WEBP ไม่เกิน 5 MB)</small>
                </span>
                <div className="file-upload-box">
                  <ImagePlus size={18} />
                  <span>{file ? file.name : "เลือกไฟล์รูปภาพหลักฐาน"}</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    onChange={(e) => setFile(e.target.files?.[0] || null)}
                  />
                </div>
              </label>

              <motion.button
                type="submit"
                className="btn-accent"
                whileTap={{ scale: 0.97 }}
                disabled={loading}
              >
                <Send size={16} />
                <span>
                  {loading ? "กำลังส่งรีวิว..." : "ส่งรีวิวให้ร้านตรวจสอบ"}
                </span>
              </motion.button>

              {message && <p className="form-feedback">{message}</p>}
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
