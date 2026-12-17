import { ImageResponse } from "next/og";
import { SecretSantaOgCard } from "@/lib/og-card";

export const runtime = "nodejs";
export const alt = "Secret Santa by S.K.Tech — Create Your Glowing Christmas Tree";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <SecretSantaOgCard
        badgeText="CHRISTMAS 2026"
        headline="Secret Santa"
        subtitle="Create your glowing Christmas tree & collect anonymous gifts from friends!"
        ctaText="Be My Secret Santa"
      />
    ),
    { ...size }
  );
}
