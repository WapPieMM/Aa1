import React, { useRef } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";
import {
  ArrowUpRight,
  Facebook,
  Gamepad2,
  Globe,
  Instagram,
  MessageCircle,
  Music2,
  Send,
} from "lucide-react";
import { getContactCopy } from "../config/site";

function PlatformIcon({ platform }) {
  switch (platform) {
    case "line":
      return <MessageCircle size={20} strokeWidth={2.2} />;
    case "facebook":
      return <Facebook size={20} strokeWidth={2.2} />;
    case "discord":
      return <Gamepad2 size={20} strokeWidth={2.2} />;
    case "instagram":
      return <Instagram size={20} strokeWidth={2.2} />;
    case "tiktok":
      return <Music2 size={20} strokeWidth={2.2} />;
    case "telegram":
      return <Send size={19} strokeWidth={2.2} />;
    default:
      return <Globe size={20} strokeWidth={2.2} />;
  }
}

const listVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.085,
      delayChildren: 0.24,
    },
  },
};

const buttonVariants = {
  hidden: { opacity: 0, y: 20, scale: 0.94 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      type: "spring",
      stiffness: 340,
      damping: 19,
      mass: 0.8,
    },
  },
};

function MagneticContactButton({ item, isPrimary }) {
  const btnRef = useRef(null);
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const x = useSpring(rawX, { stiffness: 300, damping: 18, mass: 0.45 });
  const y = useSpring(rawY, { stiffness: 300, damping: 18, mass: 0.45 });

  const copy = getContactCopy(item.name, isPrimary);

  function handlePointerMove(e) {
    if (e.pointerType !== "mouse" || !btnRef.current) return;
    const rect = btnRef.current.getBoundingClientRect();
    const localX = e.clientX - rect.left;
    const localY = e.clientY - rect.top;

    btnRef.current.style.setProperty("--mx", `${localX}px`);
    btnRef.current.style.setProperty("--my", `${localY}px`);

    const offsetX = ((localX - rect.width / 2) / rect.width) * 6;
    const offsetY = ((localY - rect.height / 2) / rect.height) * 4.5;
    rawX.set(offsetX);
    rawY.set(offsetY);
  }

  function handlePointerLeave() {
    rawX.set(0);
    rawY.set(0);
  }

  return (
    <motion.a
      ref={btnRef}
      href={item.url}
      target="_blank"
      rel="noopener noreferrer"
      variants={buttonVariants}
      style={{ x, y }}
      whileHover={{ y: -4, scale: 1.015 }}
      whileTap={{ scale: 0.955 }}
      transition={{ type: "spring", stiffness: 380, damping: 18 }}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={`contact-btn ${isPrimary ? "contact-btn-primary" : "contact-btn-secondary"}`}
      data-platform={copy.platform}
    >
      {isPrimary ? (
        <>
          <span className="btn-beam-border" aria-hidden="true" />
          <span className="btn-shimmer-sweep" aria-hidden="true" />
        </>
      ) : (
        <span className="btn-cursor-glow" aria-hidden="true" />
      )}

      <span className="contact-btn-icon" aria-hidden="true">
        <PlatformIcon platform={copy.platform} />
      </span>

      <span className="contact-btn-text">
        <span className="contact-btn-title">{copy.title}</span>
        <span className="contact-btn-sub">
          {item.subtitle || copy.subtitle}
        </span>
      </span>

      <span className="contact-btn-arrow" aria-hidden="true">
        <span className="arrow-track">
          <ArrowUpRight size={18} className="arrow-primary" />
          <ArrowUpRight size={18} className="arrow-clone" />
        </span>
      </span>
    </motion.a>
  );
}

export function ContactHub({ contacts = [] }) {
  return (
    <section className="contact-hub" id="contact" aria-label="ช่องทางการติดต่อ">
      {contacts.length > 0 ? (
        <motion.div
          className="contact-stack"
          variants={listVariants}
          initial="hidden"
          animate="visible"
        >
          {contacts.map((item, idx) => (
            <MagneticContactButton
              key={item.id}
              item={item}
              isPrimary={idx === 0}
            />
          ))}
        </motion.div>
      ) : (
        <div className="glass-empty contact-empty">
          <p>ช่องทางติดต่อจะอัปเดตเร็ว ๆ นี้น้า ♡</p>
        </div>
      )}
    </section>
  );
}
