import React from "react";
import { motion } from "framer-motion";
import { Calendar, Check, Expand, Pin } from "lucide-react";
import { Stars } from "./Stars";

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
  viewMode = "cards",
  onOpenLightbox,
  onSelectGame,
}) {
  const proofImage = review.proof_image || review.image_url || "";
  const customerName = review.customer_name?.trim() || "ลูกค้าไม่ระบุชื่อ";
  const formattedDate = formatThaiDate(review.created_at);

  // Polaroid Slip-First Grid Mode (for scanning transfer slips quickly)
  if (viewMode === "slips") {
    return (
      <motion.article
        className={`polaroid-card ${isPinned ? "is-pinned" : ""}`}
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.1 }}
        transition={{
          type: "spring",
          stiffness: 320,
          damping: 24,
          delay: Math.min((index % 3) * 0.04, 0.14),
        }}
      >
        {isPinned && (
          <span className="washi-tape-pin" aria-label="รีวิวปักหมุด">
            <Pin size={10} /> ปักหมุด ♡
          </span>
        )}

        <button
          type="button"
          className="polaroid-photo-btn"
          onClick={() => onOpenLightbox?.(review)}
          aria-label={`ดูรูปสลิปเครดิตจาก ${customerName}`}
        >
          <img
            src={proofImage}
            alt={`สลิปเครดิตจาก ${customerName}`}
            className="polaroid-photo"
            loading="lazy"
          />
          <span className="polaroid-zoom-chip">
            <Expand size={12} />
          </span>
        </button>

        <div className="polaroid-caption">
          <div className="polaroid-caption-top">
            <strong className="polaroid-author">{customerName}</strong>
            <Stars value={review.rating} size={11} />
          </div>
          <div className="polaroid-caption-bottom">
            {review.game_name ? (
              <button
                type="button"
                className="memo-game-sticker mini-sticker"
                onClick={() => onSelectGame?.(review.game_name)}
              >
                {review.game_name}
              </button>
            ) : (
              <span className="memo-verified-stamp">
                <Check size={10} strokeWidth={3} /> เครดิตจริง
              </span>
            )}
            {formattedDate && <time>{formattedDate}</time>}
          </div>
        </div>
      </motion.article>
    );
  }

  // Standard Japanese Memo Paper Card Mode (clean, zero SaaS circular avatars)
  return (
    <motion.article
      className={`memo-review-card ${isPinned ? "is-pinned" : ""}`}
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{
        type: "spring",
        stiffness: 320,
        damping: 24,
        delay: Math.min((index % 3) * 0.045, 0.15),
      }}
    >
      {isPinned && (
        <span className="washi-tape-pin" aria-label="รีวิวปักหมุด">
          <Pin size={10} /> ปักหมุด ♡
        </span>
      )}

      <div className="memo-card-head">
        <div className="memo-author-block">
          <div className="memo-author-row">
            <strong className="memo-author-name">{customerName}</strong>
            <span className="memo-verified-stamp">
              <Check size={10} strokeWidth={3} /> เครดิตจริง
            </span>
          </div>
          {formattedDate && (
            <time className="memo-date" dateTime={review.created_at}>
              <Calendar size={11} aria-hidden="true" />
              {formattedDate}
            </time>
          )}
        </div>

        <div className="memo-stars-badge">
          <Stars value={review.rating} size={12} />
        </div>
      </div>

      {review.game_name && (
        <div className="memo-game-row">
          <button
            type="button"
            className="memo-game-sticker"
            onClick={() => onSelectGame?.(review.game_name)}
            title={`ดูเฉพาะรีวิว ${review.game_name}`}
          >
            # {review.game_name}
          </button>
        </div>
      )}

      <p className="memo-review-body">{review.review_text}</p>

      {proofImage && (
        <button
          type="button"
          className="memo-slip-frame"
          onClick={() => onOpenLightbox?.(review)}
          aria-label={`ดูภาพหลักฐานรีวิวจาก ${customerName}`}
        >
          <img
            src={proofImage}
            alt={`หลักฐานเครดิตจาก ${customerName}`}
            className="memo-slip-img"
            loading="lazy"
          />
          <span className="memo-slip-zoom">
            <Expand size={13} />
            <span>ดูสลิปเต็ม</span>
          </span>
        </button>
      )}
    </motion.article>
  );
}
