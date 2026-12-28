"use client";

import type { MouseEvent } from "react";

const GALLERY_CARDS = [
  {
    tag: "Speaking Café",
    title: "Friday Open-Floor Dialogues",
    year: "2026",
    accent: "#1E3A8A",
    secondary: "#2563EB",
  },
  {
    tag: "Debate Lab",
    title: "British Parliamentary Sparring",
    year: "2026",
    accent: "#0A192F",
    secondary: "#1D4ED8",
  },
  {
    tag: "English Camp",
    title: "Annual Immersion Retreat",
    year: "2026",
    accent: "#1E3A8A",
    secondary: "#3B82F6",
  },
  {
    tag: "External Relations",
    title: "Inter-Varsity Cultural Night",
    year: "2026",
    accent: "#0F2544",
    secondary: "#2563EB",
  },
  {
    tag: "Public Speaking",
    title: "Keynote & Pitching Clinic",
    year: "2026",
    accent: "#1D4ED8",
    secondary: "#0A192F",
  },
];

function PortraitGlassCard({
  card,
}: {
  card: (typeof GALLERY_CARDS)[number];
}) {
  function handleMove(e: MouseEvent<HTMLElement>) {
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    const nx = (e.clientX - r.left) / r.width - 0.5;
    const ny = (e.clientY - r.top) / r.height - 0.5;
    el.style.transform = `perspective(900px) rotateX(${(-ny * 9).toFixed(2)}deg) rotateY(${(nx * 11).toFixed(2)}deg) translateY(-6px)`;
  }

  function handleLeave(e: MouseEvent<HTMLElement>) {
    e.currentTarget.style.transform =
      "perspective(900px) rotateX(0deg) rotateY(0deg) translateY(0px)";
  }

  return (
    <figure
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      className="group relative flex h-[430px] w-[300px] shrink-0 flex-col justify-between overflow-hidden rounded-[28px] border border-slate-200/80 bg-white/65 p-4 shadow-[0_14px_36px_-14px_rgba(10,25,47,0.12)] transition-transform duration-300 ease-out sm:h-[480px] sm:w-[340px]"
      style={{ willChange: "transform" }}
    >
      {/* Inner Portrait Photo Frame with Corner Gradient Effects */}
      <div className="relative flex-1 overflow-hidden rounded-[20px] border border-white/60 bg-[#0A192F]">
        {/* Base photo-tone gradient */}
        <div
          className="absolute inset-0"
          style={{
            background: `linear-gradient(155deg, ${card.accent} 0%, #0F2544 55%, #0A192F 100%)`,
          }}
        />
        {/* Corner Gradient Highlights (Top-Left & Bottom-Right) */}
        <div
          className="pointer-events-none absolute -left-8 -top-8 h-44 w-44 rounded-full opacity-75 transition-transform duration-500 group-hover:scale-110"
          style={{
            background: `radial-gradient(circle, ${card.secondary} 0%, rgba(37,99,235,0) 72%)`,
          }}
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-10 -right-10 h-52 w-52 rounded-full opacity-80 transition-transform duration-500 group-hover:scale-110"
          style={{
            background:
              "radial-gradient(circle, rgba(147,197,253,0.45) 0%, rgba(30,58,138,0) 72%)",
          }}
          aria-hidden="true"
        />

        {/* Crisp Vector Rings inside Portrait Frame */}
        <svg
          className="pointer-events-none absolute inset-0 h-full w-full opacity-20"
          viewBox="0 0 320 360"
          fill="none"
          aria-hidden="true"
        >
          <circle cx="160" cy="170" r="105" stroke="#93C5FD" strokeWidth="1.25" />
          <circle cx="160" cy="170" r="65" stroke="#FFFFFF" strokeWidth="1" />
        </svg>

        {/* Top Badges inside Photo */}
        <div className="relative z-10 flex items-center justify-between p-4">
          <span className="rounded-full border border-white/25 bg-white/15 px-3 py-1 text-[11px] font-semibold text-white">
            {card.tag}
          </span>
          <span className="font-mono text-xs text-blue-200">{card.year}</span>
        </div>
      </div>

      {/* Caption Area on Transparent Glass Card */}
      <figcaption className="px-2 pb-1 pt-4">
        <p className="font-display text-lg font-bold leading-snug tracking-tight text-[#0A192F] sm:text-xl">
          {card.title}
        </p>
        <p className="mt-1 text-xs font-medium text-slate-500">
          English Club Documentation
        </p>
      </figcaption>
    </figure>
  );
}

export function PhotoMarquee() {
  const items = [...GALLERY_CARDS, ...GALLERY_CARDS];

  return (
    <section
      id="gallery"
      data-reveal="fade-up"
      className="overflow-hidden bg-white py-20 lg:py-24"
    >
      <div className="mx-auto mb-12 flex max-w-6xl flex-col justify-between gap-4 px-6 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#1E3A8A]">
            Photo Gallery
          </p>
          <h2 className="mt-2 font-display text-3xl font-bold tracking-[-0.03em] text-[#0A192F] sm:text-4xl">
            Moments in motion.
          </h2>
        </div>
        <p className="text-xs font-medium text-slate-500">
          Hover any portrait card to pause and tilt in 3D.
        </p>
      </div>

      <div
        className="ec-marquee-wrapper relative w-full overflow-hidden py-4"
        style={{
          maskImage:
            "linear-gradient(to right, transparent, black 6%, black 94%, transparent)",
          WebkitMaskImage:
            "linear-gradient(to right, transparent, black 6%, black 94%, transparent)",
        }}
      >
        <div className="ec-marquee-track gap-6 px-4">
          {items.map((card, idx) => (
            <PortraitGlassCard key={`${card.title}-${idx}`} card={card} />
          ))}
        </div>
      </div>
    </section>
  );
}
