import React from "react";
import { Star } from "lucide-react";

export function Stars({ value = 5, interactive = false, onChange, size }) {
  const starSize = size || (interactive ? 24 : 14);
  return (
    <div
      className={`stars ${interactive ? "stars-interactive" : ""}`}
      role={interactive ? "radiogroup" : "img"}
      aria-label={`คะแนน ${value} จาก 5 ดาว`}
    >
      {[1, 2, 3, 4, 5].map((n) => {
        const active = n <= value;
        if (!interactive) {
          return (
            <span
              key={n}
              className={`star-item ${active ? "active" : ""}`}
              aria-hidden="true"
            >
              <Star size={starSize} fill={active ? "currentColor" : "none"} />
            </span>
          );
        }
        return (
          <button
            key={n}
            type="button"
            onClick={() => onChange?.(n)}
            className={`star-btn ${active ? "active" : ""}`}
            aria-label={`ให้คะแนน ${n} ดาว`}
            aria-pressed={active}
          >
            <Star size={starSize} fill={active ? "currentColor" : "none"} />
          </button>
        );
      })}
    </div>
  );
}
