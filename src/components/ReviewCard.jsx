import React, { useRef } from "react";
import { motion } from "framer-motion";
import { BadgeCheck, Calendar, Expand, Pin } from "lucide-react";
import { Stars } from "./Stars";

function getInitials(name = "Anonymous") {
  const clean = name.trim();
  if (!clean) return "♡";
  return clean.slice(0, 2).toUpperCase();
}

export function formatThaiDate(dateStr) {
  if (!dateStr) return "";
  try {
    return new Date(dateStr).toLocaleDateString("th-TH", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  } catch {
    return "";
  }
}

export function ReviewCard({
  review,
  index = 0,
  isPinned = false,
  onOpenLightbox,
  onSelectGame,
}) {
  const cardRef = useRef(null);
  const proofImage = review.proof_image || review.image_url || "";
  const customerName = review.customer_name?.trim() || "ลูกค้าน่ารักไม่ระบุชื่อ";
  const formattedDate = formatThaiDate(review.created_at);

  function handlePointerMove(e) {
    if (e.pointerType !== "mouse" || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    cardRef.current.style.setProperty("--mx", `${e.clientX - rect.left}px`);
    cardRef.current.style.setProperty("--my", `${e.clientY - rect.top}px`);
  }

  return (
    <motion.article
      ref={cardRef}
      className={`review-card spotlight-card ${isPinned ? "is-pinned" : ""}`}
      onPointerMove={handlePointerMove}
      initial={{ opacity: 0, y: 26, scale: 0.95 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{
        type: "spring",
        stiffness: 300,
        damping: 20,
        mass: 0.8,
        delay: Math.min((index % 3) * 0.06, 0.18),
      }}
    >
      {/* Mouse-tracking pastel blush spotlight border & surface glow layers */}
      <span className="spotlight-border-glow" aria-hidden="true" />
      <span className="spotlight-surface-glow" aria-hidden="true" />

      <div className="review-card-inner">
        {isPinned && (
          <div className="pinned-ribbon">
            <Pin size={11} />
            <span>รีวิวปักหมุด ♡</span>
          </div>
        )}

        <div className="review-card-head">
          <div className="review-author-row">
            <div className="review-avatar" aria-hidden="true">
              {getInitials(customerName)}
            </div>
            <div className="review-author-meta">
              <div className="review-author-name-line">
                <strong className="review-author-name">{customerName}</strong>
                <BadgeCheck
                  size={14}
                  className="review-verified-icon"
                  aria-label="รีวิวยืนยันแล้ว"
                />
              </div>
              {formattedDate && (
                <time className="review-date" dateTime={review.created_at}>
                  <Calendar size={11} aria-hidden="true" />
                  {formattedDate}
                </time>
              )}
            </div>
          </div>
          <div className="review-rating-pill">
            <Stars value={review.rating} size={13} />
          </div>
        </div>

        {review.game_name && (
          <div className="review-game-tag-wrap">
            <button
              type="button"
              className="review-game-tag"
              onClick={() => onSelectGame?.(review.game_name)}
              title={`กรองรีวิวเกม ${review.game_name}`}
            >
              {review.game_name}
            </button>
          </div>
        )}

        <p className="review-body">{review.review_text}</p>

        {proofImage && (
          <motion.button
            type="button"
            className="review-proof-trigger"
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.97 }}
            transition={{ type: "spring", stiffness: 360, damping: 20 }}
            onClick={() => onOpenLightbox?.(review)}
            aria-label={`ดูภาพหลักฐานรีวิวจาก ${customerName}`}
          >
            <img
              src={proofImage}
              alt={`หลักฐานเครดิตจาก ${customerName}`}
              className="review-proof-thumb"
              loading="lazy"
            />
            <span className="review-proof-overlay">
              <Expand size={14} />
              <span>ดูรูปเต็ม</span>
            </span>
          </motion.button>
        )}
      </div>
    </motion.article>
  );
}
