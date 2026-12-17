import React from "react";
import fs from "node:fs";
import path from "node:path";

const SNOWFLAKES = [
  { x: 48, y: 54, r: 4, o: 0.7 },
  { x: 132, y: 112, r: 3, o: 0.5 },
  { x: 465, y: 58, r: 4, o: 0.65 },
  { x: 560, y: 38, r: 3, o: 0.5 },
  { x: 690, y: 74, r: 4, o: 0.65 },
  { x: 830, y: 46, r: 5, o: 0.7 },
  { x: 960, y: 88, r: 3, o: 0.5 },
  { x: 1085, y: 52, r: 4, o: 0.75 },
  { x: 1140, y: 145, r: 3, o: 0.5 },
  { x: 495, y: 215, r: 4, o: 0.55 },
  { x: 1110, y: 290, r: 4, o: 0.6 },
  { x: 472, y: 440, r: 3, o: 0.45 },
  { x: 1055, y: 465, r: 4, o: 0.55 },
  { x: 1142, y: 530, r: 5, o: 0.7 },
  { x: 620, y: 565, r: 4, o: 0.55 },
  { x: 890, y: 550, r: 3, o: 0.45 },
];

let cachedTreeDataUri: string | null | undefined;

function getTreeBackdropDataUri(): string | null {
  if (cachedTreeDataUri !== undefined) return cachedTreeDataUri;
  try {
    const filePath = path.join(process.cwd(), "public", "images", "og-tree-bg.jpg");
    const buf = fs.readFileSync(filePath);
    cachedTreeDataUri = `data:image/jpeg;base64,${buf.toString("base64")}`;
  } catch {
    cachedTreeDataUri = null;
  }
  return cachedTreeDataUri;
}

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
  const treeBgUri = getTreeBackdropDataUri();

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
          "radial-gradient(circle at 26% 50%, rgba(20, 42, 86, 0.9) 0%, rgba(8, 17, 38, 0.98) 54%, #050b18 100%)",
        color: "#f8fafc",
        fontFamily: "sans-serif",
        alignItems: "center",
        justifyContent: "space-between",
      }}
    >
      {/* Left: Painterly Christmas Tree artwork blended seamlessly into the starry night sky */}
      <div
        style={{
          display: "flex",
          position: "relative",
          width: 470,
          height: 630,
          overflow: "hidden",
        }}
      >
        {treeBgUri ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={treeBgUri}
            alt=""
            width={450}
            height={630}
            style={{
              width: 450,
              height: 630,
              objectFit: "cover",
            }}
          />
        ) : null}
        {/* Soft horizontal fade so the tree blends cleanly into the right panel */}
        <div
          style={{
            position: "absolute",
            top: 0,
            right: 0,
            bottom: 0,
            width: 130,
            backgroundImage:
              "linear-gradient(90deg, rgba(7,16,36,0) 0%, rgba(7,16,36,0.88) 76%, #071024 100%)",
            display: "flex",
          }}
        />
      </div>

      {/* Subtle outer gold frame */}
      <div
        style={{
          position: "absolute",
          top: 20,
          left: 20,
          right: 20,
          bottom: 20,
          borderRadius: 28,
          border: "1.5px solid rgba(253, 230, 138, 0.24)",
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

      {/* Right: Clean Headline, Subtitle & Prominent Button-Style Card CTA */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-start",
          justifyContent: "center",
          width: 690,
          padding: "48px 64px 48px 24px",
          position: "relative",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            padding: "8px 20px",
            borderRadius: 9999,
            border: "1.5px solid rgba(253, 230, 138, 0.5)",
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

        {/* Glowing orange-red-to-crimson Pill Button matching the status design */}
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
            color: "rgba(203, 213, 225, 0.78)",
            display: "flex",
          }}
        >
          Tap card to open • Secret Santa by S.K.Tech
        </div>
      </div>
    </div>
  );
}
