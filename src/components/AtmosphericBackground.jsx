import React from "react";

const DRIFT_MOTES = [
  { id: 1, left: "9%", size: 4, duration: "13s", delay: "-2s" },
  { id: 2, left: "24%", size: 3, duration: "16s", delay: "-7s" },
  { id: 3, left: "46%", size: 4, duration: "14s", delay: "-4s" },
  { id: 4, left: "67%", size: 3, duration: "17s", delay: "-10s" },
  { id: 5, left: "82%", size: 4, duration: "15s", delay: "-5s" },
  { id: 6, left: "93%", size: 3, duration: "18s", delay: "-12s" },
];

export function AtmosphericBackground() {
  return (
    <div className="atmosphere-layer" aria-hidden="true">
      {/* Slow-moving GPU-accelerated radial mesh orbs */}
      <div className="mesh-orb mesh-orb-1" />
      <div className="mesh-orb mesh-orb-2" />
      <div className="mesh-orb mesh-orb-3" />

      {/* Subtle architectural dot-grid with radial mask fade */}
      <div className="atmosphere-grid" />

      {/* Restored signature subtle starlight twinkle & drifting light motes */}
      <div className="starfield-twinkle" />
      <div className="mote-field">
        {DRIFT_MOTES.map((mote) => (
          <span
            key={mote.id}
            className="drift-mote"
            style={{
              left: mote.left,
              width: `${mote.size}px`,
              height: `${mote.size}px`,
              animationDuration: mote.duration,
              animationDelay: mote.delay,
            }}
          />
        ))}
      </div>

      {/* Faint film-grain noise texture overlay for layered surface depth */}
      <div className="noise-overlay" />
    </div>
  );
}
