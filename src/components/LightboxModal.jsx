import React, { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ExternalLink, X } from "lucide-react";
import { Stars } from "./Stars";
import { formatThaiDate } from "./ReviewCard";

export function LightboxModal({ review, onClose }) {
  const imageSrc = review ? review.proof_image || review.image_url : "";
  const isOpen = Boolean(review && imageSrc);

  useEffect(() => {
    if (!isOpen) return;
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
  }, [isOpen, onClose]);

  const customerName = review?.customer_name?.trim() || "ลูกค้าไม่ระบุชื่อ";

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="lightbox-backdrop"
          className="lightbox-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={`ภาพหลักฐานรีวิวจาก ${customerName}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22, ease: "easeOut" }}
          onClick={onClose}
        >
          <motion.div
            key="lightbox-dialog"
            className="lightbox-dialog"
            initial={{ opacity: 0, scale: 0.92, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 12 }}
            transition={{
              type: "spring",
              stiffness: 340,
              damping: 28,
              mass: 0.85,
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="lightbox-toolbar">
              <div className="lightbox-meta">
                <strong>{customerName}</strong>
                <span className="lightbox-sep" aria-hidden="true">
                  ·
                </span>
                <Stars value={review.rating} size={13} />
                {review.created_at && (
                  <>
                    <span className="lightbox-sep" aria-hidden="true">
                      ·
                    </span>
                    <time>{formatThaiDate(review.created_at)}</time>
                  </>
                )}
              </div>
              <div className="lightbox-actions">
                <motion.a
                  href={imageSrc}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="lightbox-icon-btn"
                  whileHover={{ scale: 1.07 }}
                  whileTap={{ scale: 0.94 }}
                  title="เปิดรูปต้นฉบับในแท็บใหม่"
                  aria-label="เปิดรูปต้นฉบับในแท็บใหม่"
                >
                  <ExternalLink size={17} />
                </motion.a>
                <motion.button
                  type="button"
                  className="lightbox-icon-btn"
                  whileHover={{ scale: 1.07, rotate: 90 }}
                  whileTap={{ scale: 0.94 }}
                  transition={{ type: "spring", stiffness: 360, damping: 22 }}
                  onClick={onClose}
                  aria-label="ปิดหน้าต่าง"
                >
                  <X size={19} />
                </motion.button>
              </div>
            </div>

            <div className="lightbox-stage">
              <motion.img
                src={imageSrc}
                alt={`หลักฐานเครดิตจาก ${customerName}`}
                className="lightbox-image"
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.24, ease: "easeOut" }}
              />
            </div>

            {review.review_text && (
              <div className="lightbox-caption">
                <p>{review.review_text}</p>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
