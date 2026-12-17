import React from "react";

const SNOWFLAKES = [
  { x: 48, y: 54, r: 4, o: 0.7 },
  { x: 132, y: 112, r: 3, o: 0.5 },
  { x: 218, y: 42, r: 5, o: 0.65 },
  { x: 315, y: 92, r: 3, o: 0.45 },
  { x: 440, y: 58, r: 4, o: 0.6 },
  { x: 560, y: 38, r: 3, o: 0.5 },
  { x: 690, y: 74, r: 4, o: 0.65 },
  { x: 830, y: 46, r: 5, o: 0.7 },
  { x: 960, y: 88, r: 3, o: 0.5 },
  { x: 1085, y: 52, r: 4, o: 0.75 },
  { x: 1140, y: 145, r: 3, o: 0.5 },
  { x: 76, y: 230, r: 3, o: 0.45 },
  { x: 412, y: 195, r: 4, o: 0.55 },
  { x: 520, y: 265, r: 3, o: 0.4 },
  { x: 1110, y: 290, r: 4, o: 0.6 },
  { x: 64, y: 420, r: 5, o: 0.6 },
  { x: 472, y: 440, r: 3, o: 0.45 },
  { x: 1055, y: 465, r: 4, o: 0.55 },
  { x: 1142, y: 530, r: 5, o: 0.7 },
  { x: 150, y: 545, r: 3, o: 0.5 },
  { x: 620, y: 565, r: 4, o: 0.55 },
  { x: 890, y: 550, r: 3, o: 0.45 },
];

const TREE_LIGHTS = [
  { cx: 142, cy: 114, color: "#f4c430" },
  { cx: 162, cy: 108, color: "#e63946" },
  { cx: 178, cy: 120, color: "#34d399" },
  { cx: 120, cy: 166, color: "#e63946" },
  { cx: 148, cy: 172, color: "#f4c430" },
  { cx: 174, cy: 166, color: "#34d399" },
  { cx: 198, cy: 160, color: "#f4c430" },
  { cx: 102, cy: 224, color: "#34d399" },
  { cx: 134, cy: 232, color: "#e63946" },
  { cx: 164, cy: 228, color: "#f4c430" },
  { cx: 194, cy: 224, color: "#e63946" },
  { cx: 220, cy: 214, color: "#f4c430" },
  { cx: 82, cy: 284, color: "#f4c430" },
  { cx: 116, cy: 294, color: "#34d399" },
  { cx: 150, cy: 292, color: "#e63946" },
  { cx: 186, cy: 290, color: "#f4c430" },
  { cx: 220, cy: 282, color: "#34d399" },
  { cx: 244, cy: 274, color: "#e63946" },
];

export function SecretSantaOgCard({
  headline,
  subtitle,
  badgeText,
  ctaText = "Be My Secret Santa",
}: {
  headline: string;
  subtitle: string;
  badgeText: string;
  ctaText?: string;
}) {
  return (
    <div
      style={{
        width: 1200,
        height: 630,
        display: "flex",
        position: "relative",
        overflow: "hidden",
        backgroundColor: "#0b132b",
        backgroundImage:
          "radial-gradient(circle at 26% 50%, rgba(28, 56, 118, 0.85) 0%, rgba(11, 19, 43, 0.96) 54%, #060a18 100%)",
        color: "#f8fafc",
        fontFamily: "sans-serif",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "48px 68px",
      }}
    >
      {/* Subtle outer gold frame */}
      <div
        style={{
          position: "absolute",
          top: 22,
          left: 22,
          right: 22,
          bottom: 22,
          borderRadius: 28,
          border: "2px solid rgba(244, 196, 48, 0.28)",
          display: "flex",
        }}
      />

      {/* Warm golden halo behind the Christmas tree */}
      <div
        style={{
          position: "absolute",
          left: 60,
          top: 75,
          width: 440,
          height: 480,
          borderRadius: 9999,
          backgroundImage:
            "radial-gradient(circle, rgba(244,196,48,0.24) 0%, rgba(16,185,129,0.14) 44%, rgba(11,19,43,0) 72%)",
          display: "flex",
        }}
      />

      {/* Falling snowflakes & golden star flecks */}
      {SNOWFLAKES.map((f, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: f.x,
            top: f.y,
            width: f.r * 2,
            height: f.r * 2,
            borderRadius: 9999,
            backgroundColor: i % 4 === 0 ? "#fde68a" : "#ffffff",
            opacity: f.o,
            display: "flex",
          }}
        />
      ))}

      {/* Left: Glowing Christmas Tree SVG */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          width: 410,
          height: 520,
          position: "relative",
        }}
      >
        <svg width="390" height="478" viewBox="0 0 320 392" fill="none">
          <defs>
            <linearGradient id="og-t1" x1="160" y1="64" x2="160" y2="148" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#1e8e5d" />
              <stop offset="100%" stopColor="#0c4a30" />
            </linearGradient>
            <linearGradient id="og-t2" x1="160" y1="114" x2="160" y2="206" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#197d51" />
              <stop offset="100%" stopColor="#093f28" />
            </linearGradient>
            <linearGradient id="og-t3" x1="160" y1="168" x2="160" y2="270" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#146d46" />
              <stop offset="100%" stopColor="#073320" />
            </linearGradient>
            <linearGradient id="og-t4" x1="160" y1="226" x2="160" y2="334" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#115e3c" />
              <stop offset="100%" stopColor="#052618" />
            </linearGradient>
            <linearGradient id="og-star" x1="142" y1="14" x2="178" y2="66" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#fff9db" />
              <stop offset="50%" stopColor="#f4c430" />
              <stop offset="100%" stopColor="#d97706" />
            </linearGradient>
          </defs>

          {/* Snow mound */}
          <ellipse cx="160" cy="366" rx="116" ry="20" fill="rgba(241,245,249,0.28)" />
          {/* Trunk */}
          <path d="M142 322H178L182 362C171 366 149 366 138 362L142 322Z" fill="#5c341a" />
          {/* 4 Tree Tiers */}
          <path d="M160 206L40 318C35 323 39 332 47 331C84 328 118 336 160 336C202 336 236 328 273 331C281 332 285 323 280 318L160 206Z" fill="url(#og-t4)" />
          <path d="M160 154L64 256C59 261 63 269 70 268C101 264 129 272 160 272C191 272 219 264 250 268C257 269 261 261 256 256L160 154Z" fill="url(#og-t3)" />
          <path d="M160 104L90 194C86 199 90 207 97 206C119 202 138 208 160 208C182 208 201 202 223 206C230 207 234 199 230 194L160 104Z" fill="url(#og-t2)" />
          <path d="M160 56L114 138C111 144 116 150 122 148C136 144 148 148 160 148C172 148 184 144 198 148C204 150 209 144 206 138L160 56Z" fill="url(#og-t1)" />

          {/* Golden tinsel */}
          <path d="M108 162C142 184 184 180 212 152" stroke="#fde68a" strokeWidth="2.6" strokeLinecap="round" strokeDasharray="2 7" opacity="0.82" />
          <path d="M84 222C132 252 192 246 236 208" stroke="#f4c430" strokeWidth="2.8" strokeLinecap="round" strokeDasharray="2 7" opacity="0.82" />
          <path d="M62 282C122 316 196 310 258 268" stroke="#fde68a" strokeWidth="3" strokeLinecap="round" strokeDasharray="2 7" opacity="0.8" />

          {/* Glowing string lights */}
          {TREE_LIGHTS.map((l, idx) => (
            <g key={idx}>
              <circle cx={l.cx} cy={l.cy} r="8" fill={l.color} opacity="0.32" />
              <circle cx={l.cx} cy={l.cy} r="3.8" fill={l.color} />
            </g>
          ))}

          {/* Gift boxes under the tree */}
          <rect x="78" y="330" width="34" height="28" rx="4" fill="#c1121f" />
          <rect x="92" y="330" width="6" height="28" fill="#f4c430" />
          <rect x="78" y="341" width="34" height="5" fill="#f4c430" />

          <rect x="208" y="332" width="36" height="26" rx="4" fill="#10b981" />
          <rect x="223" y="332" width="6" height="26" fill="#fde68a" />
          <rect x="208" y="342" width="36" height="5" fill="#fde68a" />

          {/* Star topper */}
          <circle cx="160" cy="42" r="32" fill="rgba(244,196,48,0.32)" />
          <path
            d="M160 12L168.4 29.8L188 32.3L173.6 45.8L177.3 65.2L160 55.7L142.7 65.2L146.4 45.8L132 32.3L151.6 29.8L160 12Z"
            fill="url(#og-star)"
            stroke="#fffbeb"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
        </svg>
      </div>

      {/* Right: Headline, Subtitle & Prominent CTA Button */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-start",
          justifyContent: "center",
          width: 630,
          position: "relative",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            padding: "8px 20px",
            borderRadius: 9999,
            border: "1.5px solid rgba(244, 196, 48, 0.55)",
            backgroundColor: "rgba(244, 196, 48, 0.14)",
            color: "#fde68a",
            fontSize: 18,
            fontWeight: 700,
            letterSpacing: "0.14em",
            textTransform: "uppercase",
            marginBottom: 22,
          }}
        >
          {badgeText}
        </div>

        <div
          style={{
            fontSize: 58,
            fontWeight: 800,
            lineHeight: 1.08,
            color: "#ffffff",
            marginBottom: 18,
            display: "flex",
            flexWrap: "wrap",
          }}
        >
          {headline}
        </div>

        <div
          style={{
            fontSize: 25,
            lineHeight: 1.4,
            color: "#cbd5e1",
            marginBottom: 34,
            display: "flex",
          }}
        >
          {subtitle}
        </div>

        {/* Bold Interactive-looking CTA Button */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "22px 42px",
            borderRadius: 9999,
            backgroundImage:
              "linear-gradient(115deg, #c1121f 0%, #e12b38 52%, #d97706 100%)",
            border: "2px solid rgba(253, 230, 138, 0.78)",
            boxShadow: "0 14px 36px rgba(193, 18, 31, 0.52)",
            color: "#ffffff",
            fontSize: 28,
            fontWeight: 800,
            letterSpacing: "0.01em",
          }}
        >
          {ctaText} →
        </div>

        <div
          style={{
            marginTop: 28,
            fontSize: 18,
            fontWeight: 600,
            color: "rgba(253, 230, 138, 0.82)",
            display: "flex",
          }}
        >
          100% Anonymous • Secret Santa by S.K.Tech
        </div>
      </div>
    </div>
  );
}
