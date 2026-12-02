import React, { useEffect } from "react";
import { ExternalLink, X } from "lucide-react";
import { Stars } from "./Stars";
import { formatThaiDate } from "./ReviewCard";

export function LightboxModal({ review, onClose }) {
  useEffect(() => {
    if (!review) return;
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
  }, [review, onClose]);

  if (!review) return null;
  const imageSrc = review.proof_image || review.image_url;
  if (!imageSrc) return null;

  const customerName = review.customer_name?.trim() || "ลูกค้าไม่ระบุชื่อ";

  return (
    <div
      className="lightbox-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={`ภาพหลักฐานรีวิวจาก ${customerName}`}
      onClick={onClose}
    >
      <div className="lightbox-dialog" onClick={(e) => e.stopPropagation()}>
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
            <a
              href={imageSrc}
              target="_blank"
              rel="noopener noreferrer"
              className="lightbox-icon-btn"
              title="เปิดรูปต้นฉบับในแท็บใหม่"
              aria-label="เปิดรูปต้นฉบับในแท็บใหม่"
            >
              <ExternalLink size={17} />
            </a>
            <button
              type="button"
              className="lightbox-icon-btn"
              onClick={onClose}
              aria-label="ปิดหน้าต่าง"
            >
              <X size={19} />
            </button>
          </div>
        </div>

        <div className="lightbox-stage">
          <img
            src={imageSrc}
            alt={`หลักฐานเครดิตจาก ${customerName}`}
            className="lightbox-image"
          />
        </div>

        {review.review_text && (
          <div className="lightbox-caption">
            <p>{review.review_text}</p>
          </div>
        )}
      </div>
    </div>
  );
}
