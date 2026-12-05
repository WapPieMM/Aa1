/**
 * Client-side Image Processing Pipeline:
 * 1. Resize & WebP compression (saves 80-95% Supabase Storage bandwidth & space)
 * 2. Configurable Anti-Scam Watermark overlay drawn on Canvas before upload
 * 3. Live sample slip preview generator for the Admin Watermark Studio
 */

export function formatBytes(bytes = 0) {
  if (!bytes || bytes < 1024) return `${bytes || 0} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function loadImageFromFile(file) {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("ไม่สามารถอ่านไฟล์รูปภาพนี้ได้"));
    };
    img.src = objectUrl;
  });
}

function getWatermarkPalette(colorMode = "white-shadow") {
  if (colorMode === "pink") {
    return {
      fill: "#f472b6",
      stroke: "rgba(255, 255, 255, 0.92)",
      shadow: "rgba(74, 53, 68, 0.25)",
      pillBg: "rgba(255, 245, 250, 0.88)",
    };
  }
  if (colorMode === "dark") {
    return {
      fill: "#2a1f28",
      stroke: "rgba(255, 255, 255, 0.92)",
      shadow: "rgba(255, 255, 255, 0.55)",
      pillBg: "rgba(255, 255, 255, 0.85)",
    };
  }
  // default: white-shadow (readable on both light slips and dark screenshots)
  return {
    fill: "#ffffff",
    stroke: "rgba(42, 31, 40, 0.72)",
    shadow: "rgba(20, 14, 24, 0.58)",
    pillBg: "rgba(42, 31, 40, 0.65)",
  };
}

/**
 * Draws configured watermark onto a 2D canvas context.
 */
export function drawWatermarkOnCanvas(ctx, width, height, watermark = {}) {
  if (!watermark?.enabled) return;
  const text = String(watermark.text || "").trim();
  if (!text) return;

  const position = watermark.position || "tiled";
  const opacity = Math.min(0.85, Math.max(0.08, Number(watermark.opacity ?? 0.32)));
  const scale = Math.min(1.6, Math.max(0.65, Number(watermark.scale ?? 1)));
  const palette = getWatermarkPalette(watermark.color || "white-shadow");

  const minSide = Math.min(width, height);
  ctx.save();
  ctx.globalAlpha = opacity;
  ctx.textBaseline = "middle";
  ctx.lineJoin = "round";

  if (position === "tiled") {
    const fontSize = Math.max(16, Math.round(minSide * 0.052 * scale));
    ctx.font = `700 ${fontSize}px "Mitr", "Noto Sans Thai", sans-serif`;
    ctx.textAlign = "center";
    ctx.fillStyle = palette.fill;
    ctx.strokeStyle = palette.stroke;
    ctx.lineWidth = Math.max(2, fontSize * 0.11);
    ctx.shadowColor = palette.shadow;
    ctx.shadowBlur = Math.max(4, fontSize * 0.16);

    const textWidth = ctx.measureText(text).width;
    const stepX = Math.max(textWidth + fontSize * 2.2, width * 0.42);
    const stepY = Math.max(fontSize * 3.6, height * 0.22);

    ctx.translate(width / 2, height / 2);
    ctx.rotate(-26 * (Math.PI / 180));

    const diag = Math.hypot(width, height);
    let row = 0;
    for (let y = -diag / 2 - stepY; y <= diag / 2 + stepY; y += stepY) {
      const xOffset = (row % 2) * (stepX / 2);
      for (let x = -diag / 2 - stepX; x <= diag / 2 + stepX; x += stepX) {
        ctx.strokeText(text, x + xOffset, y);
        ctx.fillText(text, x + xOffset, y);
      }
      row += 1;
    }
  } else if (position === "diagonal") {
    const fontSize = Math.max(24, Math.round(minSide * 0.095 * scale));
    ctx.font = `700 ${fontSize}px "Mitr", "Noto Sans Thai", sans-serif`;
    ctx.textAlign = "center";
    ctx.fillStyle = palette.fill;
    ctx.strokeStyle = palette.stroke;
    ctx.lineWidth = Math.max(3, fontSize * 0.11);
    ctx.shadowColor = palette.shadow;
    ctx.shadowBlur = Math.max(8, fontSize * 0.2);

    ctx.translate(width / 2, height / 2);
    ctx.rotate(-28 * (Math.PI / 180));
    ctx.strokeText(text, 0, 0);
    ctx.fillText(text, 0, 0);
  } else if (position === "center") {
    const fontSize = Math.max(22, Math.round(minSide * 0.085 * scale));
    ctx.font = `700 ${fontSize}px "Mitr", "Noto Sans Thai", sans-serif`;
    ctx.textAlign = "center";
    ctx.fillStyle = palette.fill;
    ctx.strokeStyle = palette.stroke;
    ctx.lineWidth = Math.max(3, fontSize * 0.11);
    ctx.shadowColor = palette.shadow;
    ctx.shadowBlur = Math.max(8, fontSize * 0.2);

    ctx.strokeText(text, width / 2, height / 2);
    ctx.fillText(text, width / 2, height / 2);
  } else {
    // bottom-right badge pill
    const fontSize = Math.max(15, Math.round(minSide * 0.044 * scale));
    ctx.font = `700 ${fontSize}px "Mitr", "Noto Sans Thai", sans-serif`;
    const metrics = ctx.measureText(text);
    const padX = Math.round(fontSize * 0.85);
    const padY = Math.round(fontSize * 0.48);
    const boxW = metrics.width + padX * 2;
    const boxH = fontSize + padY * 2;
    const margin = Math.max(14, Math.round(minSide * 0.03));
    const x = width - boxW - margin;
    const y = height - boxH - margin;
    const radius = Math.round(boxH / 2);

    // Draw rounded pill background
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + boxW - radius, y);
    ctx.quadraticCurveTo(x + boxW, y, x + boxW, y + radius);
    ctx.lineTo(x + boxW, y + boxH - radius);
    ctx.quadraticCurveTo(x + boxW, y + boxH, x + boxW - radius, y + boxH);
    ctx.lineTo(x + radius, y + boxH);
    ctx.quadraticCurveTo(x, y + boxH, x, y + boxH - radius);
    ctx.lineTo(x, y + radius);
    ctx.quadraticCurveTo(x, y, x + radius, y);
    ctx.closePath();

    ctx.fillStyle = palette.pillBg;
    ctx.fill();

    ctx.globalAlpha = Math.min(1, opacity + 0.35);
    ctx.textAlign = "center";
    ctx.fillStyle = palette.fill;
    ctx.fillText(text, x + boxW / 2, y + boxH / 2 + 1);
  }

  ctx.restore();
}

function canvasToBlob(canvas, mimeType, quality) {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), mimeType, quality);
  });
}

/**
 * Compresses & resizes a review/slip image to WebP and stamps configured watermark.
 * Returns { file, originalSize, finalSize, watermarked }.
 */
export async function processReviewImage(file, options = {}) {
  if (!file) return null;
  if (!file.type.startsWith("image/")) {
    throw new Error("กรุณาเลือกไฟล์รูปภาพเท่านั้น");
  }
  if (file.size > 15 * 1024 * 1024) {
    throw new Error("ไฟล์ต้นฉบับใหญ่เกิน 15 MB กรุณาลองเลือกไฟล์ที่เล็กลง");
  }

  // Keep animated GIFs intact only if watermark is disabled and under 5 MB
  if (file.type === "image/gif" && !options.watermark?.enabled && file.size <= 5242880) {
    return {
      file,
      originalSize: file.size,
      finalSize: file.size,
      watermarked: false,
    };
  }

  const maxDimension = options.maxDimension || 1400;
  const quality = options.quality || 0.82;
  const img = await loadImageFromFile(file);

  let targetW = img.naturalWidth || img.width;
  let targetH = img.naturalHeight || img.height;
  if (targetW > maxDimension || targetH > maxDimension) {
    const ratio = Math.min(maxDimension / targetW, maxDimension / targetH);
    targetW = Math.max(1, Math.round(targetW * ratio));
    targetH = Math.max(1, Math.round(targetH * ratio));
  }

  const canvas = document.createElement("canvas");
  canvas.width = targetW;
  canvas.height = targetH;
  const ctx = canvas.getContext("2d");
  ctx.drawImage(img, 0, 0, targetW, targetH);

  const shouldWatermark = Boolean(
    options.watermark?.enabled && String(options.watermark?.text || "").trim()
  );
  if (shouldWatermark) {
    drawWatermarkOnCanvas(ctx, targetW, targetH, options.watermark);
  }

  // Prefer WebP; fall back to JPEG if unsupported
  let blob = await canvasToBlob(canvas, "image/webp", quality);
  let ext = "webp";
  let mime = "image/webp";
  if (!blob || blob.type !== "image/webp") {
    blob = await canvasToBlob(canvas, "image/jpeg", 0.85);
    ext = "jpg";
    mime = "image/jpeg";
  }

  if (!blob) {
    throw new Error("ไม่สามารถบีบอัดรูปภาพได้");
  }

  // Re-compress slightly if somehow still > 4.8 MB
  if (blob.size > 4800000) {
    blob = await canvasToBlob(canvas, mime, 0.65);
  }

  const baseName = file.name.replace(/\.[^.]+$/, "").replace(/[^a-zA-Z0-9._-]/g, "-") || "slip";
  const processedFile = new File([blob], `${baseName}.${ext}`, {
    type: mime,
    lastModified: Date.now(),
  });

  return {
    file: processedFile,
    originalSize: file.size,
    finalSize: processedFile.size,
    watermarked: shouldWatermark,
  };
}

/**
 * Compresses & resizes a store logo (preserves transparency, no watermark).
 */
export async function processLogoImage(file) {
  if (!file) return null;
  if (!file.type.startsWith("image/")) {
    throw new Error("กรุณาเลือกไฟล์รูปภาพสำหรับโลโก้");
  }

  const img = await loadImageFromFile(file);
  const maxDim = 512;
  let w = img.naturalWidth || img.width;
  let h = img.naturalHeight || img.height;
  if (w > maxDim || h > maxDim) {
    const ratio = Math.min(maxDim / w, maxDim / h);
    w = Math.max(1, Math.round(w * ratio));
    h = Math.max(1, Math.round(h * ratio));
  }

  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  ctx.clearRect(0, 0, w, h);
  ctx.drawImage(img, 0, 0, w, h);

  let blob = await canvasToBlob(canvas, "image/webp", 0.9);
  let ext = "webp";
  let mime = "image/webp";
  if (!blob || blob.type !== "image/webp") {
    blob = await canvasToBlob(canvas, "image/png");
    ext = "png";
    mime = "image/png";
  }

  const baseName = file.name.replace(/\.[^.]+$/, "").replace(/[^a-zA-Z0-9._-]/g, "-") || "logo";
  return new File([blob], `${baseName}.${ext}`, {
    type: mime,
    lastModified: Date.now(),
  });
}

/**
 * Compresses & resizes a profile cover banner image (max 1400px, crisp WebP, no watermark).
 */
export async function processCoverImage(file) {
  if (!file) return null;
  if (!file.type.startsWith("image/")) {
    throw new Error("กรุณาเลือกไฟล์รูปภาพสำหรับภาพปก");
  }
  if (file.size > 15 * 1024 * 1024) {
    throw new Error("ไฟล์ภาพปกใหญ่เกิน 15 MB");
  }

  const img = await loadImageFromFile(file);
  const maxDim = 1400;
  let w = img.naturalWidth || img.width;
  let h = img.naturalHeight || img.height;
  if (w > maxDim || h > maxDim) {
    const ratio = Math.min(maxDim / w, maxDim / h);
    w = Math.max(1, Math.round(w * ratio));
    h = Math.max(1, Math.round(h * ratio));
  }

  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  ctx.drawImage(img, 0, 0, w, h);

  let blob = await canvasToBlob(canvas, "image/webp", 0.86);
  let ext = "webp";
  let mime = "image/webp";
  if (!blob || blob.type !== "image/webp") {
    blob = await canvasToBlob(canvas, "image/jpeg", 0.88);
    ext = "jpg";
    mime = "image/jpeg";
  }

  const baseName = file.name.replace(/\.[^.]+$/, "").replace(/[^a-zA-Z0-9._-]/g, "-") || "cover";
  return new File([blob], `${baseName}.${ext}`, {
    type: mime,
    lastModified: Date.now(),
  });
}

/**
 * Generates a realistic live preview of how the watermark looks on a sample bank slip.
 */
export function drawSampleSlipPreview(canvas, watermark, storeName = "Aaron") {
  if (!canvas) return;
  const width = 560;
  const height = 340;
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");

  // Soft pastel transfer-slip background
  const grad = ctx.createLinearGradient(0, 0, width, height);
  grad.addColorStop(0, "#fffdf9");
  grad.addColorStop(0.55, "#fff4f9");
  grad.addColorStop(1, "#fef6ec");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  // Subtle decorative card inside sample slip
  ctx.fillStyle = "#ffffff";
  ctx.strokeStyle = "rgba(244, 114, 182, 0.22)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(24, 22, width - 48, height - 44, 20);
  ctx.fill();
  ctx.stroke();

  // Sample success checkmark badge
  ctx.fillStyle = "#10b981";
  ctx.beginPath();
  ctx.arc(width / 2, 74, 22, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 3.5;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(width / 2 - 9, 74);
  ctx.lineTo(width / 2 - 2, 81);
  ctx.lineTo(width / 2 + 10, 67);
  ctx.stroke();

  // Sample slip typography
  ctx.textAlign = "center";
  ctx.fillStyle = "#4a3544";
  ctx.font = '700 18px "Fredoka", "Noto Sans Thai", sans-serif';
  ctx.fillText("โอนเงินสำเร็จ (ตัวอย่างสลิป)", width / 2, 118);

  ctx.fillStyle = "#83697c";
  ctx.font = '500 13px "Noto Sans Thai", sans-serif';
  ctx.fillText(`ผู้รับเงิน: ร้าน ${storeName} • รหัสอ้างอิง #CR-2026`, width / 2, 144);

  ctx.fillStyle = "#f472b6";
  ctx.font = '700 28px "Fredoka", sans-serif';
  ctx.fillText("฿ 2,490.00", width / 2, 188);

  // Mock detail bars
  ctx.fillStyle = "rgba(244, 114, 182, 0.1)";
  ctx.beginPath();
  ctx.roundRect(68, 214, width - 136, 74, 14);
  ctx.fill();

  ctx.fillStyle = "#7a5e72";
  ctx.font = '600 13px "Noto Sans Thai", sans-serif';
  ctx.fillText("รายการ: ซื้อ-ขายไอดีเกม + บริการกลางปลอดภัย", width / 2, 242);
  ctx.fillStyle = "#a3879b";
  ctx.font = '400 12px "Noto Sans Thai", sans-serif';
  ctx.fillText("รูปสลิปจริงจะถูกบีบอัดเป็น WebP และติดลายน้ำนี้โดยอัตโนมัติ", width / 2, 266);

  // Stamp the live watermark configuration on top
  drawWatermarkOnCanvas(ctx, width, height, watermark);
}
