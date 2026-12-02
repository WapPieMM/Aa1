import React from "react";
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
      return <MessageCircle size={20} strokeWidth={2.1} />;
    case "facebook":
      return <Facebook size={20} strokeWidth={2.1} />;
    case "discord":
      return <Gamepad2 size={20} strokeWidth={2.1} />;
    case "instagram":
      return <Instagram size={20} strokeWidth={2.1} />;
    case "tiktok":
      return <Music2 size={20} strokeWidth={2.1} />;
    case "telegram":
      return <Send size={19} strokeWidth={2.1} />;
    default:
      return <Globe size={20} strokeWidth={2.1} />;
  }
}

export function ContactHub({ contacts = [] }) {
  return (
    <section className="contact-hub" id="contact" aria-label="ช่องทางการติดต่อ">
      {contacts.length > 0 ? (
        <div className="contact-stack">
          {contacts.map((item, idx) => {
            const isPrimary = idx === 0;
            const copy = getContactCopy(item.name, isPrimary);
            return (
              <a
                key={item.id}
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className={`contact-btn ${isPrimary ? "contact-btn-primary" : "contact-btn-secondary"}`}
                data-platform={copy.platform}
              >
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
                  <ArrowUpRight size={18} />
                </span>
              </a>
            );
          })}
        </div>
      ) : (
        <div className="glass-empty contact-empty">
          <p>ช่องทางติดต่อจะอัปเดตเร็ว ๆ นี้</p>
        </div>
      )}
    </section>
  );
}
