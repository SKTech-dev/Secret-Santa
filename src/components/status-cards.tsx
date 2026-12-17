import React from "react";
import {
  GIFT_OPTION_MAP,
  type GiftType,
  PUBLIC_SHARE_DISPLAY,
} from "@/lib/constants";
import type { Gift, PublicGift } from "@/lib/storage";
import { GiftIcon } from "./gift-icon";
import { StaticStatusTreeSvg } from "./christmas-tree";
import { pluralize } from "@/lib/utils";

const CARD_SPARKLES = [
  { x: 54, y: 88, s: 5, o: 0.7 },
  { x: 472, y: 110, s: 6, o: 0.8 },
  { x: 88, y: 240, s: 4, o: 0.5 },
  { x: 454, y: 270, s: 4, o: 0.6 },
  { x: 46, y: 460, s: 5, o: 0.45 },
  { x: 492, y: 500, s: 5, o: 0.55 },
  { x: 76, y: 740, s: 4, o: 0.65 },
  { x: 468, y: 760, s: 6, o: 0.7 },
  { x: 64, y: 162, s: 3.5, o: 0.65 },
  { x: 474, y: 168, s: 3.5, o: 0.65 },
  { x: 120, y: 610, s: 3, o: 0.45 },
  { x: 424, y: 640, s: 3, o: 0.5 },
];

function CardShell({ children }: { children: React.ReactNode }) {
  return (
    <div
      style={{
        position: "relative",
        width: 540,
        height: 960,
        overflow: "hidden",
        backgroundColor: "#0b132b",
        backgroundImage:
          "radial-gradient(circle at 50% 24%, rgba(30, 58, 122, 0.78) 0%, rgba(11, 19, 43, 0.96) 56%, #060a18 100%)",
        color: "#f8fafc",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "48px 36px 42px",
        fontFamily:
          '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
      }}
    >
      {/* Warm radial glow */}
      <div
        style={{
          position: "absolute",
          top: 160,
          left: 70,
          width: 400,
          height: 400,
          borderRadius: 9999,
          background:
            "radial-gradient(circle, rgba(244,196,48,0.22) 0%, rgba(193,18,31,0.12) 45%, rgba(11,19,43,0) 72%)",
          pointerEvents: "none",
        }}
      />

      {/* Delicate festive gold corner border */}
      <div
        style={{
          position: "absolute",
          inset: 18,
          borderRadius: 28,
          border: "1.5px solid rgba(244, 196, 48, 0.28)",
          pointerEvents: "none",
        }}
      />

      {/* Snow & star dots */}
      {CARD_SPARKLES.map((dot, idx) => (
        <div
          key={idx}
          style={{
            position: "absolute",
            left: dot.x,
            top: dot.y,
            width: dot.s,
            height: dot.s,
            borderRadius: 9999,
            backgroundColor: idx % 2 === 0 ? "#fef08a" : "#ffffff",
            opacity: dot.o,
          }}
        />
      ))}

      {children}
    </div>
  );
}

/**
 * 9:16 WhatsApp Status Invite Card (540x960, rendered at 2x => 1080x1920 PNG).
 * Strictly pure inline styles (hex/rgba) for 100% reliable html2canvas export.
 */
export function InviteStatusCard({
  displayName,
  username,
  gifts,
}: {
  displayName: string;
  username: string;
  gifts: PublicGift[];
}) {
  const count = gifts.length;
  const normalizedGifts = gifts.map((g) => ({
    id: g.id,
    giftType: (g.giftType in GIFT_OPTION_MAP ? g.giftType : "gift") as GiftType,
    posX: g.posX,
    posY: g.posY,
  }));

  return (
    <CardShell>
      {/* Top Header */}
      <div style={{ textAlign: "center", position: "relative", zIndex: 2 }}>
        <div
          style={{
            display: "inline-block",
            padding: "5px 22px 13px",
            lineHeight: "18px",
            borderRadius: 9999,
            border: "1px solid rgba(244, 196, 48, 0.52)",
            backgroundColor: "rgba(244, 196, 48, 0.15)",
            color: "#fde68a",
            fontSize: 13,
            fontWeight: 700,
            letterSpacing: "0.16em",
            textTransform: "uppercase",
            marginBottom: 18,
          }}
        >
          CHRISTMAS 2026
        </div>
        <h1
          style={{
            margin: 0,
            fontSize: 42,
            lineHeight: 1.12,
            fontWeight: 800,
            color: "#ffffff",
            fontFamily: 'Georgia, "Times New Roman", serif',
          }}
        >
          {displayName}&rsquo;s Tree
        </h1>
        <p
          style={{
            margin: "12px auto 0",
            maxWidth: 400,
            fontSize: 19,
            lineHeight: 1.38,
            color: "#fde68a",
            fontWeight: 600,
          }}
        >
          Be my Secret Santa! Send me an anonymous gift
        </p>
      </div>

      {/* Center Christmas Tree */}
      <div style={{ position: "relative", zIndex: 2, margin: "8px 0", textAlign: "center" }}>
        <StaticStatusTreeSvg gifts={normalizedGifts} width={312} />
        <div
          style={{
            margin: "12px auto 0",
            display: "inline-block",
            padding: "8px 28px 16px",
            lineHeight: "20px",
            borderRadius: 9999,
            backgroundColor: "rgba(193, 18, 31, 0.92)",
            border: "1.5px solid rgba(253, 230, 138, 0.55)",
            color: "#ffffff",
            fontSize: 16,
            fontWeight: 700,
            textAlign: "center",
          }}
        >
          {count} Secret {pluralize(count, "Gift")} Waiting
        </div>
      </div>

      {/* Bottom CTA Button Graphic & Branding */}
      <div style={{ width: "100%", textAlign: "center", position: "relative", zIndex: 2 }}>
        <div
          style={{
            borderRadius: 24,
            padding: "18px 22px 16px",
            backgroundColor: "rgba(17, 29, 63, 0.88)",
            border: "1.5px solid rgba(244, 196, 48, 0.48)",
            marginBottom: 16,
          }}
        >
          {/* Bold Pill CTA Button Graphic pointing toward WhatsApp Status caption */}
          <div
            style={{
              display: "inline-block",
              padding: "12px 32px 18px",
              lineHeight: "20px",
              borderRadius: 9999,
              background: "linear-gradient(115deg, #c1121f 0%, #e12b38 55%, #d97706 100%)",
              border: "1.5px solid rgba(253, 230, 138, 0.75)",
              boxShadow: "0 10px 24px rgba(193, 18, 31, 0.45)",
              color: "#ffffff",
              fontSize: 18,
              fontWeight: 800,
              letterSpacing: "0.02em",
              marginBottom: 12,
            }}
          >
            Be My Secret Santa &darr;
          </div>
          <div
            style={{
              fontSize: 12,
              fontWeight: 700,
              letterSpacing: "0.1em",
              textTransform: "uppercase",
              color: "#cbd5e1",
              marginBottom: 5,
            }}
          >
            Tap the link in caption or Bio
          </div>
          <div
            style={{
              fontSize: 20,
              fontWeight: 800,
              color: "#f4c430",
              wordBreak: "break-word",
            }}
          >
            {PUBLIC_SHARE_DISPLAY}/{username}
          </div>
          <div
            style={{
              marginTop: 7,
              fontSize: 12,
              color: "#94a3b8",
            }}
          >
            100% Anonymous • Unlocks Dec 24 at 11:59 PM
          </div>
        </div>

        <div
          style={{
            fontSize: 14,
            fontWeight: 700,
            color: "rgba(253, 230, 138, 0.86)",
            letterSpacing: "0.04em",
          }}
        >
          Secret Santa by S.K.Tech
        </div>
      </div>
    </CardShell>
  );
}

/**
 * 9:16 WhatsApp Status Gift Reveal Card (540x960 -> 1080x1920 PNG).
 */
export function RevealStatusCard({
  displayName,
  username,
  gift,
  guessedSender,
}: {
  displayName: string;
  username: string;
  gift: Gift;
  guessedSender: string;
}) {
  const giftType = (gift.giftType in GIFT_OPTION_MAP
    ? gift.giftType
    : "gift") as GiftType;
  const meta = GIFT_OPTION_MAP[giftType];
  const cleanGuess = guessedSender.trim();

  return (
    <CardShell>
      {/* Top label */}
      <div style={{ textAlign: "center", position: "relative", zIndex: 2 }}>
        <div
          style={{
            display: "inline-block",
            padding: "5px 22px 13px",
            lineHeight: "18px",
            borderRadius: 9999,
            border: "1px solid rgba(16, 185, 129, 0.55)",
            backgroundColor: "rgba(16, 185, 129, 0.18)",
            color: "#a7f3d0",
            fontSize: 13,
            fontWeight: 700,
            letterSpacing: "0.16em",
            textTransform: "uppercase",
            marginBottom: 16,
          }}
        >
          UNWRAPPED SECRET GIFT
        </div>
        <h1
          style={{
            margin: 0,
            fontSize: 34,
            lineHeight: 1.18,
            fontWeight: 800,
            color: "#ffffff",
            fontFamily: 'Georgia, "Times New Roman", serif',
          }}
        >
          Someone gifted {displayName}
        </h1>
      </div>

      {/* Message & Clue Glass Card */}
      <div
        style={{
          position: "relative",
          zIndex: 2,
          width: "100%",
          borderRadius: 30,
          backgroundColor: "rgba(19, 32, 70, 0.9)",
          border: "1.5px solid rgba(244, 196, 48, 0.45)",
          padding: "36px 28px 30px",
          textAlign: "center",
          boxShadow: "0 20px 50px rgba(0,0,0,0.45)",
        }}
      >
        <div
          style={{
            width: 88,
            height: 88,
            margin: "0 auto 16px",
            borderRadius: 24,
            backgroundColor: "rgba(244, 196, 48, 0.14)",
            border: "1.5px solid rgba(244, 196, 48, 0.42)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <GiftIcon type={giftType} size={58} />
        </div>

        <div
          style={{
            fontSize: 13,
            fontWeight: 700,
            letterSpacing: "0.12em",
            textTransform: "uppercase",
            color: "#f4c430",
            marginBottom: 16,
          }}
        >
          {meta.label}
        </div>

        <p
          style={{
            margin: 0,
            fontSize: gift.message.length > 160 ? 20 : 24,
            lineHeight: 1.48,
            color: "#f8fafc",
            fontFamily: 'Georgia, "Times New Roman", serif',
            fontStyle: "italic",
            wordBreak: "break-word",
          }}
        >
          &ldquo;{gift.message}&rdquo;
        </p>

        {gift.clue ? (
          <div
            style={{
              marginTop: 24,
              padding: "12px 18px",
              borderRadius: 16,
              backgroundColor: "rgba(11, 19, 43, 0.72)",
              border: "1px solid rgba(255, 255, 255, 0.16)",
            }}
          >
            <div
              style={{
                fontSize: 11,
                fontWeight: 700,
                textTransform: "uppercase",
                letterSpacing: "0.12em",
                color: "#94a3b8",
                marginBottom: 4,
              }}
            >
              Clue Left Behind
            </div>
            <div style={{ fontSize: 16, color: "#fde68a", fontWeight: 600 }}>
              {gift.clue}
            </div>
          </div>
        ) : null}

        {/* Owner's Guessed Sender */}
        <div
          style={{
            marginTop: 22,
            padding: "16px 20px",
            borderRadius: 18,
            background: "linear-gradient(120deg, #c1121f 0%, #9b111e 65%, #b45309 100%)",
            border: "1px solid rgba(253, 230, 138, 0.55)",
          }}
        >
          <div
            style={{
              fontSize: 12,
              fontWeight: 700,
              textTransform: "uppercase",
              letterSpacing: "0.14em",
              color: "#fde68a",
              marginBottom: 4,
            }}
          >
            {cleanGuess ? "My Guess" : "Who Sent This?"}
          </div>
          <div style={{ fontSize: 25, fontWeight: 800, color: "#ffffff" }}>
            {cleanGuess || "Still a mystery..."}
          </div>
        </div>
      </div>

      {/* Footer CTA Button Graphic & Branding */}
      <div style={{ textAlign: "center", position: "relative", zIndex: 2 }}>
        <div
          style={{
            display: "inline-block",
            padding: "9px 26px 15px",
            lineHeight: "18px",
            borderRadius: 9999,
            background: "linear-gradient(115deg, #c1121f 0%, #e12b38 55%, #d97706 100%)",
            border: "1.5px solid rgba(253, 230, 138, 0.72)",
            boxShadow: "0 8px 20px rgba(193, 18, 31, 0.4)",
            color: "#ffffff",
            fontSize: 15,
            fontWeight: 800,
            marginBottom: 10,
          }}
        >
          Create Your Secret Santa Tree &darr;
        </div>
        <div
          style={{
            fontSize: 15,
            fontWeight: 700,
            color: "#f4c430",
            marginBottom: 4,
          }}
        >
          {PUBLIC_SHARE_DISPLAY}/{username}
        </div>
        <div
          style={{
            fontSize: 13,
            fontWeight: 700,
            color: "rgba(253, 230, 138, 0.85)",
            letterSpacing: "0.04em",
          }}
        >
          Secret Santa by S.K.Tech
        </div>
      </div>
    </CardShell>
  );
}
