import React from "react";
import { BadgeCheck, Calendar, Expand } from "lucide-react";
import { Stars } from "./Stars";

function getInitials(name = "Anonymous") {
  const clean = name.trim();
  if (!clean) return "C";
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

export function ReviewCard({ review, onOpenLightbox }) {
  const proofImage = review.proof_image || review.image_url || "";
  const customerName = review.customer_name?.trim() || "ลูกค้าไม่ระบุชื่อ";
  const formattedDate = formatThaiDate(review.created_at);

  return (
    <article className="review-card">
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
          <span className="review-game-tag">{review.game_name}</span>
        </div>
      )}

      <p className="review-body">{review.review_text}</p>

      {proofImage && (
        <button
          type="button"
          className="review-proof-trigger"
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
            <Expand size={15} />
            <span>ดูรูปเต็ม</span>
          </span>
        </button>
      )}
    </article>
  );
}
