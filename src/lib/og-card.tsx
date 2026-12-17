import React from "react";

const SNOWFLAKES = [
  { x: 48, y: 54, r: 5, o: 0.72 },
  { x: 132, y: 112, r: 3.5, o: 0.55 },
  { x: 218, y: 42, r: 6, o: 0.65 },
  { x: 315, y: 92, r: 3.5, o: 0.48 },
  { x: 440, y: 58, r: 5, o: 0.6 },
  { x: 560, y: 38, r: 3.5, o: 0.5 },
  { x: 690, y: 74, r: 5, o: 0.65 },
  { x: 830, y: 46, r: 6, o: 0.72 },
  { x: 960, y: 88, r: 3.5, o: 0.52 },
  { x: 1085, y: 52, r: 5, o: 0.75 },
  { x: 1140, y: 145, r: 4, o: 0.52 },
  { x: 76, y: 230, r: 4, o: 0.48 },
  { x: 412, y: 195, r: 5, o: 0.58 },
  { x: 520, y: 265, r: 3.5, o: 0.42 },
  { x: 1110, y: 290, r: 5, o: 0.6 },
  { x: 64, y: 420, r: 6, o: 0.62 },
  { x: 472, y: 440, r: 4, o: 0.48 },
  { x: 1055, y: 465, r: 5, o: 0.55 },
  { x: 1142, y: 530, r: 6, o: 0.7 },
  { x: 150, y: 545, r: 4, o: 0.52 },
  { x: 620, y: 565, r: 5, o: 0.55 },
  { x: 890, y: 550, r: 3.5, o: 0.48 },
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

/**
 * Pure vector/CSS 1200x630 OpenGraph card (~165 KB PNG — strictly under
 * WhatsApp's 300 KB og:image limit so WhatsApp renders the LARGE full-width
 * clickable banner instead of falling back to a tiny favicon thumbnail).
 */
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
        backgroundColor: "#071024",
        backgroundImage:
          "radial-gradient(circle at 26% 50%, rgba(28, 56, 118, 0.88) 0%, rgba(9, 20, 43, 0.98) 54%, #050b18 100%)",
        color: "#f8fafc",
        fontFamily: "sans-serif",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "44px 64px",
      }}
    >
      {/* Subtle outer gold frame */}
      <div
        style={{
          position: "absolute",
          top: 20,
          left: 20,
          right: 20,
          bottom: 20,
          borderRadius: 28,
          border: "2px solid rgba(253, 230, 138, 0.28)",
          display: "flex",
        }}
      />

      {/* Warm golden halo behind the Christmas tree */}
      <div
        style={{
          position: "absolute",
          left: 55,
          top: 70,
          width: 450,
          height: 490,
          borderRadius: 9999,
          backgroundImage:
            "radial-gradient(circle, rgba(244,196,48,0.26) 0%, rgba(16,185,129,0.14) 44%, rgba(7,16,36,0) 72%)",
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

      {/* Left: Rich Glowing Christmas Tree SVG */}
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
        <svg width="396" height="486" viewBox="0 0 320 392" fill="none">
          <defs>
            <linearGradient id="og-t1" x1="160" y1="64" x2="160" y2="148" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#22a06b" />
              <stop offset="100%" stopColor="#0c4a30" />
            </linearGradient>
            <linearGradient id="og-t2" x1="160" y1="114" x2="160" y2="206" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#1b8a5a" />
              <stop offset="100%" stopColor="#093f28" />
            </linearGradient>
            <linearGradient id="og-t3" x1="160" y1="168" x2="160" y2="270" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#16784d" />
              <stop offset="100%" stopColor="#073320" />
            </linearGradient>
            <linearGradient id="og-t4" x1="160" y1="226" x2="160" y2="334" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#126641" />
              <stop offset="100%" stopColor="#052618" />
            </linearGradient>
            <linearGradient id="og-star" x1="142" y1="14" x2="178" y2="66" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#fff9db" />
              <stop offset="50%" stopColor="#f4c430" />
              <stop offset="100%" stopColor="#d97706" />
            </linearGradient>
          </defs>

          {/* Soft snow mound */}
          <ellipse cx="160" cy="366" rx="120" ry="22" fill="rgba(241,245,249,0.3)" />
          {/* Trunk */}
          <path d="M142 322H178L182 362C171 366 149 366 138 362L142 322Z" fill="#5c341a" />
          {/* 4 Tree Tiers */}
          <path d="M160 206L40 318C35 323 39 332 47 331C84 328 118 336 160 336C202 336 236 328 273 331C281 332 285 323 280 318L160 206Z" fill="url(#og-t4)" />
          <path d="M160 154L64 256C59 261 63 269 70 268C101 264 129 272 160 272C191 272 219 264 250 268C257 269 261 261 256 256L160 154Z" fill="url(#og-t3)" />
          <path d="M160 104L90 194C86 199 90 207 97 206C119 202 138 208 160 208C182 208 201 202 223 206C230 207 234 199 230 194L160 104Z" fill="url(#og-t2)" />
          <path d="M160 56L114 138C111 144 116 150 122 148C136 144 148 148 160 148C172 148 184 144 198 148C204 150 209 144 206 138L160 56Z" fill="url(#og-t1)" />

          {/* Golden tinsel */}
          <path d="M108 162C142 184 184 180 212 152" stroke="#fde68a" strokeWidth="2.8" strokeLinecap="round" strokeDasharray="2 7" opacity="0.85" />
          <path d="M84 222C132 252 192 246 236 208" stroke="#f4c430" strokeWidth="3" strokeLinecap="round" strokeDasharray="2 7" opacity="0.85" />
          <path d="M62 282C122 316 196 310 258 268" stroke="#fde68a" strokeWidth="3.2" strokeLinecap="round" strokeDasharray="2 7" opacity="0.82" />

          {/* Glowing string lights */}
          {TREE_LIGHTS.map((l, idx) => (
            <g key={idx}>
              <circle cx={l.cx} cy={l.cy} r="9" fill={l.color} opacity="0.34" />
              <circle cx={l.cx} cy={l.cy} r="4" fill={l.color} />
            </g>
          ))}

          {/* Gift boxes under the tree */}
          <rect x="74" y="328" width="36" height="30" rx="5" fill="#dc2626" />
          <rect x="89" y="328" width="6" height="30" fill="#fde68a" />
          <rect x="74" y="340" width="36" height="5" fill="#fde68a" />

          <rect x="116" y="340" width="24" height="20" rx="4" fill="#f4c430" />
          <rect x="126" y="340" width="4" height="20" fill="#dc2626" />

          <rect x="186" y="340" width="24" height="20" rx="4" fill="#e11d48" />
          <rect x="196" y="340" width="4" height="20" fill="#fde68a" />

          <rect x="214" y="328" width="38" height="30" rx="5" fill="#10b981" />
          <rect x="230" y="328" width="6" height="30" fill="#fde68a" />
          <rect x="214" y="340" width="38" height="5" fill="#fde68a" />

          {/* Star topper */}
          <circle cx="160" cy="42" r="36" fill="rgba(244,196,48,0.34)" />
          <path
            d="M160 12L168.4 29.8L188 32.3L173.6 45.8L177.3 65.2L160 55.7L142.7 65.2L146.4 45.8L132 32.3L151.6 29.8L160 12Z"
            fill="url(#og-star)"
            stroke="#fffbeb"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
        </svg>
      </div>

      {/* Right: Headline, Subtitle & Prominent Orange-Red/Crimson Pill Button */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-start",
          justifyContent: "center",
          width: 640,
          position: "relative",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            padding: "8px 20px",
            borderRadius: 9999,
            border: "1.5px solid rgba(253, 230, 138, 0.55)",
            backgroundColor: "rgba(244, 196, 48, 0.14)",
            color: "#fde68a",
            fontSize: 17,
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
            marginBottom: 16,
            display: "flex",
            flexWrap: "wrap",
          }}
        >
          {headline}
        </div>

        <div
          style={{
            fontSize: 24,
            lineHeight: 1.4,
            color: "#cbd5e1",
            marginBottom: 34,
            display: "flex",
          }}
        >
          {subtitle}
        </div>

        {/* Glowing Pill Button matching the status design */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "22px 48px",
            borderRadius: 9999,
            backgroundImage:
              "linear-gradient(95deg, #f5622c 0%, #dc2626 52%, #b91428 100%)",
            border: "3px solid rgba(253, 230, 138, 0.88)",
            boxShadow: "0 12px 34px rgba(244, 130, 48, 0.52)",
            color: "#ffffff",
            fontSize: 30,
            fontWeight: 800,
            letterSpacing: "0.01em",
          }}
        >
          {ctaText}
        </div>

        <div
          style={{
            marginTop: 28,
            fontSize: 18,
            fontWeight: 600,
            color: "rgba(203, 213, 225, 0.82)",
            display: "flex",
          }}
        >
          Tap card to open • Secret Santa by S.K.Tech
        </div>
      </div>
    </div>
  );
}
