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

      // Creamy pastel gradient background
      const grad = ctx.createLinearGradient(0, 0, 720, 920);
      grad.addColorStop(0, "#fff8fb");
      grad.addColorStop(0.55, "#fffdf9");
      grad.addColorStop(1, "#fff2e8");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 720, 920);

      // Rounded white frame
      ctx.fillStyle = "#ffffff";
      ctx.strokeStyle = "rgba(244, 114, 182, 0.28)";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.roundRect(48, 48, 624, 824, 42);
      ctx.fill();
      ctx.stroke();

      // Store name header
      ctx.textAlign = "center";
      ctx.fillStyle = accentColor;
      ctx.font = '700 22px "Fredoka", "Noto Sans Thai", sans-serif';
      ctx.fillText("VERIFIED CREDITS & CONTACT HUB", 360, 128);

      ctx.fillStyle = "#4a3544";
      ctx.font = '700 46px "Fredoka", "Noto Sans Thai", sans-serif';
      ctx.fillText(`${storeName} ♡`, 360, 188);

      // QR frame
      ctx.fillStyle = "#fff9fc";
      ctx.strokeStyle = "rgba(244, 114, 182, 0.25)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(126, 230, 468, 468, 32);
      ctx.fill();
      ctx.stroke();

      ctx.drawImage(img, 140, 244, 440, 440);

      // Footer caption & URL
      ctx.fillStyle = "#83697c";
      ctx.font = '600 22px "Noto Sans Thai", sans-serif';
      ctx.fillText("สแกนเพื่อเช็กเครดิตรีวิวและช่องทางติดต่อแท้", 360, 756);

      ctx.fillStyle = "#a68c9f";
      ctx.font = '500 18px "Fredoka", sans-serif';
      ctx.fillText(storeUrl.replace(/^https?:\/\//, ""), 360, 798);

      if (tagline) {
        ctx.fillStyle = "#b59aac";
        ctx.font = '400 16px "Noto Sans Thai", sans-serif';
        ctx.fillText(tagline.slice(0, 56), 360, 834);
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
