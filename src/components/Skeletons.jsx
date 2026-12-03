import React from "react";

export function ContactSkeletons({ count = 3 }) {
  return (
    <div className="contact-hub" aria-busy="true" aria-label="กำลังโหลดช่องทางติดต่อ">
      <div className="contact-stack">
        {Array.from({ length: count }).map((_, i) => (
          <div key={i} className="skeleton-contact-card">
            <span className="skeleton-shimmer skeleton-circle" />
            <div className="skeleton-lines">
              <span className="skeleton-shimmer skeleton-line w-60" />
              <span className="skeleton-shimmer skeleton-line w-85 short" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function ReviewSkeletons({ count = 6 }) {
  return (
    <div
      className="reviews-masonry"
      aria-busy="true"
      aria-label="กำลังโหลดรีวิวจากลูกค้า"
    >
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="skeleton-review-card">
          <div className="skeleton-review-head">
            <span className="skeleton-shimmer skeleton-avatar" />
            <div className="skeleton-lines">
              <span className="skeleton-shimmer skeleton-line w-55" />
              <span className="skeleton-shimmer skeleton-line w-35 short" />
            </div>
            <span className="skeleton-shimmer skeleton-pill" />
          </div>
          <div className="skeleton-body">
            <span className="skeleton-shimmer skeleton-line w-100" />
            <span className="skeleton-shimmer skeleton-line w-85" />
          </div>
          {i % 2 === 0 && <div className="skeleton-shimmer skeleton-photo" />}
        </div>
      ))}
    </div>
  );
}
