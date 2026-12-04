import React, { useEffect, useRef, useState } from "react";
import QRCode from "qrcode";
import { Check, Copy, Download, QrCode } from "lucide-react";

export function QrCodeCard({ storeName, tagline, accentColor = "#F472B6" }) {
  const canvasRef = useRef(null);
  const [copied, setCopied] = useState(false);
  const storeUrl =
    typeof window !== "undefined" ? window.location.origin : "https://example.com";

  useEffect(() => {
    if (!canvasRef.current) return;
    QRCode.toCanvas(
      canvasRef.current,
      storeUrl,
      {
        width: 220,
        margin: 2,
        color: {
          dark: "#4a3544",
          light: "#ffffff",
        },
        errorCorrectionLevel: "M",
      },
      () => {}
    );
  }, [storeUrl, accentColor]);

  async function handleDownloadCard() {
    const qrDataUrl = await QRCode.toDataURL(storeUrl, {
      width: 440,
      margin: 2,
      color: { dark: "#4a3544", light: "#ffffff" },
      errorCorrectionLevel: "H",
    });

    const img = new Image();
    img.onload = () => {
      const card = document.createElement("canvas");
      card.width = 720;
      card.height = 920;
      const ctx = card.getContext("2d");

      // Warm milk-cream stationery background
      ctx.fillStyle = "#faf4eb";
      ctx.fillRect(0, 0, 720, 920);

      // Subtle graph paper lines
      ctx.strokeStyle = "rgba(180, 155, 135, 0.16)";
      ctx.lineWidth = 1;
      for (let x = 28; x < 720; x += 28) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, 920);
        ctx.stroke();
      }
      for (let y = 28; y < 920; y += 28) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(720, y);
        ctx.stroke();
      }

      // Hard offset sticker shadow
      ctx.fillStyle = "rgba(244, 143, 177, 0.35)";
      ctx.beginPath();
      ctx.roundRect(56, 58, 624, 816, 36);
      ctx.fill();

      // Crisp paper card with warm cocoa outline
      ctx.fillStyle = "#ffffff";
      ctx.strokeStyle = "#543e39";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.roundRect(48, 48, 624, 816, 36);
      ctx.fill();
      ctx.stroke();

      // Washi tape strip on top
      ctx.save();
      ctx.translate(360, 48);
      ctx.rotate(-0.03);
      ctx.fillStyle = "rgba(244, 143, 177, 0.45)";
      ctx.fillRect(-110, -18, 220, 36);
      ctx.restore();

      // Store name header
      ctx.textAlign = "center";
      ctx.fillStyle = accentColor;
      ctx.font = '600 22px "Mitr", "Noto Sans Thai", sans-serif';
      ctx.fillText("สมุดเช็กเครดิตและช่องทางติดต่อแท้", 360, 128);

      ctx.fillStyle = "#43302b";
      ctx.font = '600 46px "Mitr", "Noto Sans Thai", sans-serif';
      ctx.fillText(`${storeName} ♡`, 360, 188);

      // QR frame
      ctx.fillStyle = "#fffcf7";
      ctx.strokeStyle = "#e8d8cc";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(126, 230, 468, 468, 28);
      ctx.fill();
      ctx.stroke();

      ctx.drawImage(img, 140, 244, 440, 440);

      // Footer caption & URL
      ctx.fillStyle = "#43302b";
      ctx.font = '600 22px "Noto Sans Thai", sans-serif';
      ctx.fillText("สแกนเพื่อเช็กเครดิตรีวิวและช่องทางติดต่อแท้", 360, 754);

      ctx.fillStyle = "#7d655e";
      ctx.font = '500 18px "Mitr", sans-serif';
      ctx.fillText(storeUrl.replace(/^https?:\/\//, ""), 360, 796);

      if (tagline) {
        ctx.fillStyle = "#a58e86";
        ctx.font = '400 16px "Noto Sans Thai", sans-serif';
        ctx.fillText(tagline.slice(0, 56), 360, 832);
      }

      const link = document.createElement("a");
      link.download = `${storeName.toLowerCase().replace(/[^a-z0-9]+/g, "-") || "store"}-qr-card.png`;
      link.href = card.toDataURL("image/png");
      link.click();
    };
    img.src = qrDataUrl;
  }

  async function handleCopyUrl() {
    try {
      await navigator.clipboard.writeText(storeUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // Ignore clipboard failures
    }
  }

  return (
    <section className="glass-panel admin-section">
      <div className="admin-section-head">
        <div>
          <h2>
            <QrCode size={18} /> QR Code &amp; ลิงก์แชร์หน้าร้าน
          </h2>
          <p className="admin-help">
            ดาวน์โหลดการ์ด QR Code ไปแปะหน้าปกเพจ สตอรี่ หรือส่งให้ลูกค้าสแกนเช็กเครดิตได้ทันที
          </p>
        </div>
      </div>

      <div className="qr-layout">
        <div className="qr-preview-box">
          <canvas ref={canvasRef} className="qr-canvas" />
          <span className="qr-url-label">{storeUrl}</span>
        </div>

        <div className="qr-actions-col">
          <p className="qr-tip">
            การ์ดที่ดาวน์โหลดจะใส่ชื่อร้าน <strong>{storeName} ♡</strong>{" "}
            พร้อมกรอบพาสเทลครีมความละเอียดสูง (720×920px) พร้อมนำไปโพสต์ได้เลย
          </p>
          <div className="admin-btn-row">
            <button
              type="button"
              className="btn-accent"
              onClick={handleDownloadCard}
            >
              <Download size={16} />
              <span>ดาวน์โหลดการ์ด QR (PNG)</span>
            </button>
            <button
              type="button"
              className="btn-glass"
              onClick={handleCopyUrl}
            >
              {copied ? <Check size={15} /> : <Copy size={15} />}
              <span>{copied ? "คัดลอกลิงก์แล้ว ♡" : "คัดลอกลิงก์หน้าร้าน"}</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
