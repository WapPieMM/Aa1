import React, { useEffect, useRef } from "react";
import { ShieldCheck, Stamp } from "lucide-react";
import { WATERMARK_COLORS, WATERMARK_POSITIONS } from "../config/site";
import { drawSampleSlipPreview } from "../utils/imageProcessor";

export function WatermarkStudio({
  storeName,
  watermark,
  onChange,
  onSave,
  loading,
}) {
  const previewCanvasRef = useRef(null);

  useEffect(() => {
    drawSampleSlipPreview(previewCanvasRef.current, watermark, storeName);
  }, [watermark, storeName]);

  function patch(field, value) {
    onChange({
      ...watermark,
      [field]: value,
    });
  }

  return (
    <section className="glass-panel admin-section">
      <div className="admin-section-head wrap">
        <div>
          <h2>
            <Stamp size={18} /> ตั้งค่าลายน้ำป้องกันมิจฉาชีพดูดสลิป (Auto-Watermark)
          </h2>
          <p className="admin-help">
            ระบบจะบีบอัดรูปเป็น WebP และประทับลายน้ำชื่อร้านให้อัตโนมัติก่อนอัปโหลดขึ้นฐานข้อมูลทุกรูป
          </p>
        </div>

        <label className="switch-pill">
          <input
            type="checkbox"
            checked={Boolean(watermark.enabled)}
            onChange={(e) => patch("enabled", e.target.checked)}
          />
          <span>{watermark.enabled ? "เปิดใช้งานลายน้ำ" : "ปิดลายน้ำชั่วคราว"}</span>
        </label>
      </div>

      <div className="watermark-studio-grid">
        <div className="hub-form">
          <label className="field">
            <span>ข้อความลายน้ำบนรูปสลิป</span>
            <input
              type="text"
              maxLength={60}
              value={watermark.text || ""}
              onChange={(e) => patch("text", e.target.value)}
              placeholder={`เช่น Credit: ${storeName} ♡`}
              disabled={!watermark.enabled}
            />
          </label>

          <div className="form-grid-2">
            <label className="field">
              <span>รูปแบบ / ตำแหน่งลายน้ำ</span>
              <select
                value={watermark.position || "tiled"}
                onChange={(e) => patch("position", e.target.value)}
                disabled={!watermark.enabled}
              >
                {WATERMARK_POSITIONS.map((pos) => (
                  <option key={pos.id} value={pos.id}>
                    {pos.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="field">
              <span>โทนสีลายน้ำ</span>
              <select
                value={watermark.color || "white-shadow"}
                onChange={(e) => patch("color", e.target.value)}
                disabled={!watermark.enabled}
              >
                {WATERMARK_COLORS.map((col) => (
                  <option key={col.id} value={col.id}>
                    {col.label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="form-grid-2">
            <label className="field">
              <span>
                ความชัด / ความทึบ ({Math.round((watermark.opacity ?? 0.32) * 100)}%)
              </span>
              <input
                type="range"
                min="0.12"
                max="0.7"
                step="0.02"
                className="range-slider"
                value={watermark.opacity ?? 0.32}
                onChange={(e) => patch("opacity", Number(e.target.value))}
                disabled={!watermark.enabled}
              />
            </label>

            <label className="field">
              <span>
                ขนาดตัวอักษร ({Math.round((watermark.scale ?? 1) * 100)}%)
              </span>
              <input
                type="range"
                min="0.7"
                max="1.5"
                step="0.05"
                className="range-slider"
                value={watermark.scale ?? 1}
                onChange={(e) => patch("scale", Number(e.target.value))}
                disabled={!watermark.enabled}
              />
            </label>
          </div>

          <label className="checkbox-field">
            <input
              type="checkbox"
              checked={watermark.applyToCustomerUploads !== false}
              onChange={(e) =>
                patch("applyToCustomerUploads", e.target.checked)
              }
              disabled={!watermark.enabled}
            />
            <span>ใส่ลายน้ำอัตโนมัติกับรูปที่ลูกค้าแนบส่งมาจากหน้าแรกด้วย</span>
          </label>

          <button
            type="button"
            className="btn-accent"
            disabled={loading}
            onClick={onSave}
          >
            <ShieldCheck size={16} />
            <span>{loading ? "กำลังบันทึก..." : "บันทึกการตั้งค่าลายน้ำ ♡"}</span>
          </button>
        </div>

        <div className="watermark-preview-wrap">
          <div className="watermark-preview-label">
            <span>ตัวอย่างสลิปจริงแบบเรียลไทม์</span>
            <small>{watermark.enabled ? "เปิดลายน้ำ" : "ไม่ใส่ลายน้ำ"}</small>
          </div>
          <canvas
            ref={previewCanvasRef}
            className="watermark-preview-canvas"
          />
          <p className="watermark-preview-note">
            การตั้งค่านี้มีผลกับรูปที่อัปโหลดใหม่ทั้งหมด (ทั้งอัปโหลดเดี่ยว อัปโหลดหลายรูป และรูปรีวิวจากลูกค้า)
          </p>
        </div>
      </div>
    </section>
  );
}
