import React, { useState } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, LockKeyhole, ShieldCheck } from "lucide-react";

export function LoginView({
  storeName,
  supabaseReady,
  loading,
  notice,
  onSignIn,
  onBack,
}) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    const ok = await onSignIn(email, password);
    if (ok) {
      setPassword("");
    }
  }

  return (
    <main className="auth-shell">
      <motion.div
        className="auth-card glass-panel"
        initial={{ opacity: 0, y: 20, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: "spring", stiffness: 280, damping: 25 }}
      >
        <div className="auth-badge">
          <LockKeyhole size={22} />
        </div>
        <span className="section-sticker-tag auth-tag">สำหรับเจ้าของร้าน</span>
        <h1>เข้าสู่ระบบหลังบ้าน</h1>
        <p className="auth-sub">จัดการรีวิว เครดิต และช่องทางติดต่อของ {storeName}</p>

        {!supabaseReady ? (
          <div className="setup-notice-box">
            <ShieldCheck size={20} />
            <div>
              <strong>ยังไม่ได้ตั้งค่า Supabase</strong>
              <p>
                กรุณาคัดลอก <code>.env.example</code> เป็น <code>.env</code>{" "}
                แล้วกรอก <code>VITE_SUPABASE_URL</code> และ{" "}
                <code>VITE_SUPABASE_ANON_KEY</code> ก่อนเข้าสู่ระบบแอดมิน
              </p>
            </div>
          </div>
        ) : (
          <form className="hub-form" onSubmit={handleSubmit}>
            <label className="field">
              <span>อีเมลผู้ดูแลระบบ</span>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="username"
                placeholder="admin@example.com"
                required
              />
            </label>

            <label className="field">
              <span>รหัสผ่าน</span>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                placeholder="••••••••"
                required
              />
            </label>

            <motion.button
              type="submit"
              className="btn-accent"
              whileTap={{ scale: 0.97 }}
              disabled={loading}
            >
              {loading ? "กำลังตรวจสอบ..." : "เข้าสู่ระบบ"}
            </motion.button>

            {notice && <p className="form-feedback error">{notice}</p>}
          </form>
        )}

        <button type="button" className="btn-ghost auth-back" onClick={onBack}>
          <ArrowLeft size={15} />
          <span>กลับหน้าร้านค้า</span>
        </button>
      </motion.div>
    </main>
  );
}
