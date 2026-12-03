/**
 * Vercel Serverless Function: /api/notify-review
 * Securely dispatches new review alerts to Discord Webhook and/or Telegram Bot
 * using server-side Environment Variables (never exposed to the client).
 *
 * Env Vars:
 *   DISCORD_WEBHOOK_URL  (optional)
 *   TELEGRAM_BOT_TOKEN   (optional)
 *   TELEGRAM_CHAT_ID     (optional)
 */

function sanitizeText(val, maxLen = 500) {
  return String(val || "")
    .replace(/\u0000/g, "")
    .trim()
    .slice(0, maxLen);
}

function isSafeHttpUrl(url) {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");

  const discordUrl = process.env.DISCORD_WEBHOOK_URL?.trim() || "";
  const telegramToken = process.env.TELEGRAM_BOT_TOKEN?.trim() || "";
  const telegramChatId = process.env.TELEGRAM_CHAT_ID?.trim() || "";
  const telegramReady = Boolean(telegramToken && telegramChatId);

  if (req.method === "GET") {
    return res.status(200).json({
      ok: true,
      discordConfigured: Boolean(discordUrl),
      telegramConfigured: telegramReady,
    });
  }

  if (req.method !== "POST") {
    return res.status(405).json({ ok: false, error: "Method not allowed" });
  }

  if (!discordUrl && !telegramReady) {
    return res.status(200).json({
      ok: true,
      sent: false,
      reason: "No webhook environment variables configured",
    });
  }

  const body =
    typeof req.body === "string"
      ? (() => {
          try {
            return JSON.parse(req.body);
          } catch {
            return {};
          }
        })()
      : req.body || {};

  const isTest = Boolean(body.test);
  const storeName = sanitizeText(body.store_name || "Aaron", 80);
  const customerName = sanitizeText(
    body.customer_name || (isTest ? "แอดมิน (ทดสอบระบบ)" : "Anonymous"),
    80
  );
  const ratingNum = Math.min(5, Math.max(1, Number(body.rating) || 5));
  const starsText = "★".repeat(ratingNum) + "☆".repeat(5 - ratingNum);
  const gameName = sanitizeText(body.game_name || "", 60);
  const reviewText = sanitizeText(
    body.review_text ||
      (isTest
        ? "นี่คือข้อความทดสอบระบบแจ้งเตือนรีวิวใหม่จากหน้าหลังบ้าน ♡"
        : ""),
    800
  );
  const imageUrl = isSafeHttpUrl(body.image_url) ? body.image_url : "";
  const adminUrl = isSafeHttpUrl(body.admin_url) ? body.admin_url : "";

  const results = { discord: false, telegram: false, errors: [] };

  // 1. Send Discord Embed
  if (discordUrl) {
    try {
      const fields = [
        { name: "ลูกค้า", value: customerName, inline: true },
        { name: "คะแนน", value: `${starsText} (${ratingNum}/5)`, inline: true },
      ];
      if (gameName) {
        fields.push({ name: "เกม / บริการ", value: gameName, inline: true });
      }
      fields.push({
        name: "ข้อความรีวิว",
        value: reviewText || "-",
        inline: false,
      });
      if (adminUrl) {
        fields.push({
          name: "ตรวจสอบ & อนุมัติ",
          value: `[เปิดหน้าหลังบ้าน /admin](${adminUrl})`,
          inline: false,
        });
      }

      const embed = {
        title: isTest
          ? `🧪 ทดสอบแจ้งเตือนร้าน ${storeName}`
          : `💌 มีรีวิวใหม่รออนุมัติ — ${storeName}`,
        color: 0xf472b6,
        fields,
        timestamp: new Date().toISOString(),
        footer: { text: `${storeName} • Credit & Review Hub` },
      };

      if (imageUrl) {
        embed.image = { url: imageUrl };
      }

      const dRes = await fetch(discordUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: `${storeName} Review Bot`,
          embeds: [embed],
        }),
      });
      if (!dRes.ok) {
        results.errors.push(`Discord HTTP ${dRes.status}`);
      } else {
        results.discord = true;
      }
    } catch (err) {
      results.errors.push(`Discord: ${err.message}`);
    }
  }

  // 2. Send Telegram Message
  if (telegramReady) {
    try {
      const lines = [
        isTest
          ? `🧪 ทดสอบแจ้งเตือนร้าน ${storeName}`
          : `💌 มีรีวิวใหม่รออนุมัติ — ${storeName}`,
        `👤 ลูกค้า: ${customerName}`,
        `⭐ คะแนน: ${starsText} (${ratingNum}/5)`,
      ];
      if (gameName) lines.push(`🎮 เกม/บริการ: ${gameName}`);
      if (reviewText) lines.push(`💬 ข้อความ: ${reviewText}`);
      if (imageUrl) lines.push(`🖼 รูปแนบ: ${imageUrl}`);
      if (adminUrl) lines.push(`🔐 อนุมัติรีวิว: ${adminUrl}`);

      const tRes = await fetch(
        `https://api.telegram.org/bot${telegramToken}/sendMessage`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            chat_id: telegramChatId,
            text: lines.join("\n"),
            disable_web_page_preview: false,
          }),
        }
      );
      if (!tRes.ok) {
        results.errors.push(`Telegram HTTP ${tRes.status}`);
      } else {
        results.telegram = true;
      }
    } catch (err) {
      results.errors.push(`Telegram: ${err.message}`);
    }
  }

  const anySent = results.discord || results.telegram;
  return res.status(anySent || results.errors.length === 0 ? 200 : 502).json({
    ok: anySent,
    sent: anySent,
    ...results,
  });
}
