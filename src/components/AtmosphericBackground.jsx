import React from "react";

const FLOATING_CHARMS = [
  { id: 1, symbol: "♡", left: "7%", size: 16, duration: "16s", delay: "-2s", tone: "pink" },
  { id: 2, symbol: "✦", left: "18%", size: 13, duration: "19s", delay: "-9s", tone: "cream" },
  { id: 3, symbol: "✿", left: "31%", size: 15, duration: "21s", delay: "-5s", tone: "peach" },
  { id: 4, symbol: "✧", left: "54%", size: 14, duration: "18s", delay: "-11s", tone: "pink" },
  { id: 5, symbol: "♡", left: "71%", size: 17, duration: "20s", delay: "-6s", tone: "peach" },
  { id: 6, symbol: "✦", left: "84%", size: 13, duration: "17s", delay: "-13s", tone: "cream" },
  { id: 7, symbol: "♡", left: "92%", size: 15, duration: "22s", delay: "-3s", tone: "pink" },
];

const PEARL_BUBBLES = [
  { id: 1, left: "13%", size: 18, duration: "15s", delay: "-4s" },
  { id: 2, left: "41%", size: 12, duration: "18s", delay: "-10s" },
  { id: 3, left: "63%", size: 22, duration: "21s", delay: "-7s" },
  { id: 4, left: "88%", size: 14, duration: "16s", delay: "-12s" },
];

export function AtmosphericBackground() {
  return (
    <div className="atmosphere-layer" aria-hidden="true">
      {/* Creamy pastel cloud-mesh orbs (strawberry milk, vanilla cream, peach) */}
      <div className="mesh-orb mesh-orb-1" />
      <div className="mesh-orb mesh-orb-2" />
      <div className="mesh-orb mesh-orb-3" />

      {/* Delicate milky polka-dot lace pattern with soft radial fade */}
      <div className="atmosphere-grid" />

      {/* Soft twinkling pastel sugar sparkles */}
      <div className="starfield-twinkle" />

      {/* Floating kawaii charms & pearlescent bubbles drifting gently upward */}
      <div className="mote-field">
        {FLOATING_CHARMS.map((charm) => (
          <span
            key={charm.id}
            className={`floating-charm tone-${charm.tone}`}
            style={{
              left: charm.left,
              fontSize: `${charm.size}px`,
              animationDuration: charm.duration,
              animationDelay: charm.delay,
            }}
          >
            {charm.symbol}
          </span>
        ))}
        {PEARL_BUBBLES.map((bubble) => (
          <span
            key={`b-${bubble.id}`}
            className="pearl-bubble"
            style={{
              left: bubble.left,
              width: `${bubble.size}px`,
              height: `${bubble.size}px`,
              animationDuration: bubble.duration,
              animationDelay: bubble.delay,
            }}
          />
        ))}
      </div>

      {/* Ultra-soft stationery paper texture overlay */}
      <div className="noise-overlay" />
    </div>
  );
}
