import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, ExternalLink, X } from "lucide-react";
import { Stars } from "./Stars";
import { formatThaiDate } from "./ReviewCard";

const swipeConfidenceThreshold = 60;

export function LightboxModal({
  review,
  gallery = [],
  onSelectReview,
  onClose,
}) {
  const [direction, setDirection] = useState(0);
  const imageSrc = review ? review.proof_image || review.image_url : "";
  const isOpen = Boolean(review && imageSrc);

  const proofGallery = gallery.filter((r) => Boolean(r.proof_image || r.image_url));
  const currentIndex = review
    ? proofGallery.findIndex((r) => r.id === review.id)
    : -1;
  const hasMultiple = proofGallery.length > 1 && currentIndex !== -1;

  function goPrev() {
    if (!hasMultiple) return;
    setDirection(-1);
    const nextIdx =
      (currentIndex - 1 + proofGallery.length) % proofGallery.length;
    onSelectReview?.(proofGallery[nextIdx]);
  }

  function goNext() {
    if (!hasMultiple) return;
    setDirection(1);
    const nextIdx = (currentIndex + 1) % proofGallery.length;
    onSelectReview?.(proofGallery[nextIdx]);
  }

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose?.();
      if (e.key === "ArrowLeft") goPrev();
      if (e.key === "ArrowRight") goNext();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen, currentIndex, proofGallery.length]);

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
              damping: 26,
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
                {review.game_name && (
                  <span className="lightbox-game-pill">{review.game_name}</span>
                )}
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
                {hasMultiple && (
                  <span className="lightbox-counter">
                    {currentIndex + 1} / {proofGallery.length}
                  </span>
                )}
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
              {hasMultiple && (
                <motion.button
                  type="button"
                  className="lightbox-nav lightbox-nav-prev"
                  whileHover={{ scale: 1.08 }}
                  whileTap={{ scale: 0.92 }}
                  onClick={goPrev}
                  aria-label="รูปก่อนหน้า"
                >
                  <ChevronLeft size={22} />
                </motion.button>
              )}

              <AnimatePresence mode="wait" initial={false}>
                <motion.img
                  key={review.id || imageSrc}
                  src={imageSrc}
                  alt={`หลักฐานเครดิตจาก ${customerName}`}
                  className="lightbox-image"
                  drag={hasMultiple ? "x" : false}
                  dragConstraints={{ left: 0, right: 0 }}
                  dragElastic={0.4}
                  onDragEnd={(_e, info) => {
                    if (info.offset.x < -swipeConfidenceThreshold) {
                      goNext();
                    } else if (info.offset.x > swipeConfidenceThreshold) {
                      goPrev();
                    }
                  }}
                  initial={{ opacity: 0, x: direction * 36, scale: 0.97 }}
                  animate={{ opacity: 1, x: 0, scale: 1 }}
                  exit={{ opacity: 0, x: -direction * 36, scale: 0.97 }}
                  transition={{ type: "spring", stiffness: 360, damping: 30 }}
                />
              </AnimatePresence>

              {hasMultiple && (
                <motion.button
                  type="button"
                  className="lightbox-nav lightbox-nav-next"
                  whileHover={{ scale: 1.08 }}
                  whileTap={{ scale: 0.92 }}
                  onClick={goNext}
                  aria-label="รูปถัดไป"
                >
                  <ChevronRight size={22} />
                </motion.button>
              )}
            </div>

            {review.review_text && (
              <div className="lightbox-caption">
                <p>{review.review_text}</p>
                {hasMultiple && (
                  <small className="lightbox-swipe-hint">
                    เลื่อนซ้าย-ขวา หรือกดลูกศรเพื่อดูสลิปใบถัดไป
                  </small>
                )}
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
