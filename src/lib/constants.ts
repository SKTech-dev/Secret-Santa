export const BASE_PATH = "/santa";
export const PUBLIC_SHARE_BASE = "https://sktech.lk/santa";
export const PUBLIC_SHARE_DISPLAY = "sktech.lk/santa";

export const SKTECH_FACEBOOK_URL = "https://www.facebook.com/sktech.lk";
export const SKTECH_WEBSITE_URL = "https://sktech.lk";

// Target reveal moment: December 24, 2026 at 11:59 PM (Asia/Colombo / UTC+5:30)
export const REVEAL_TARGET_ISO = "2026-12-24T23:59:00+05:30";
export const REVEAL_TARGET_MS = new Date(REVEAL_TARGET_ISO).getTime();

// Pre-seeded demo tree credentials
export const DEMO_USERNAME = "kasun";
export const DEMO_PIN = "1234";

// Organic baseline added to live DB count for landing page social proof
export const BASE_COMMUNITY_COUNT = 1240;

// localStorage keys
export const STORAGE_KEYS = {
  ACTIVE_USERNAME: "sktech_active_username",
  FB_UNLOCKED: "sktech_fb_unlocked",
  NOTIFY_ENABLED: "sktech_notify_enabled",
  DEV_PREVIEW_UNLOCKED: "sktech_dev_preview_unlocked",
  TREE_CACHE_PREFIX: "sktech_tree_cache_",
  INBOX_CACHE_PREFIX: "sktech_inbox_cache_",
  LAST_GIFT_COUNT_PREFIX: "sktech_last_gift_count_",
  INSTALL_DISMISSED: "sktech_install_dismissed",
} as const;

export const GIFT_TYPES = [
  "gift",
  "star",
  "cake",
  "coffee",
  "candy",
  "bell",
] as const;

export type GiftType = (typeof GIFT_TYPES)[number];

export interface GiftOptionMeta {
  type: GiftType;
  label: string;
  emoji: string;
  accent: string;
  glow: string;
  shortNote: string;
}

export const GIFT_OPTIONS: GiftOptionMeta[] = [
  {
    type: "gift",
    label: "Gift Box",
    emoji: "🎁",
    accent: "#e63946",
    glow: "rgba(230, 57, 70, 0.45)",
    shortNote: "Classic surprise",
  },
  {
    type: "star",
    label: "Golden Star",
    emoji: "⭐",
    accent: "#f4c430",
    glow: "rgba(244, 196, 48, 0.5)",
    shortNote: "Warm wish",
  },
  {
    type: "cake",
    label: "Christmas Cake",
    emoji: "🎂",
    accent: "#f59e0b",
    glow: "rgba(245, 158, 11, 0.45)",
    shortNote: "Sweet cheer",
  },
  {
    type: "coffee",
    label: "Hot Coffee",
    emoji: "☕",
    accent: "#d97706",
    glow: "rgba(217, 119, 6, 0.45)",
    shortNote: "Cozy vibes",
  },
  {
    type: "candy",
    label: "Candy Cane",
    emoji: "🍬",
    accent: "#fb7185",
    glow: "rgba(251, 113, 133, 0.45)",
    shortNote: "Festive treat",
  },
  {
    type: "bell",
    label: "Jingle Bell",
    emoji: "🔔",
    accent: "#fbbf24",
    glow: "rgba(251, 191, 36, 0.5)",
    shortNote: "Holiday joy",
  },
];

export const GIFT_OPTION_MAP: Record<GiftType, GiftOptionMeta> =
  GIFT_OPTIONS.reduce(
    (acc, item) => {
      acc[item.type] = item;
      return acc;
    },
    {} as Record<GiftType, GiftOptionMeta>
  );

// Curated percentage positions (x%, y%) sitting naturally on the 4-tier Christmas tree boughs
export const ORNAMENT_SLOTS: Array<{ x: number; y: number }> = [
  { x: 43, y: 31 },
  { x: 58, y: 34 },
  { x: 35, y: 45 },
  { x: 50, y: 47 },
  { x: 65, y: 44 },
  { x: 28, y: 58 },
  { x: 44, y: 59 },
  { x: 60, y: 58 },
  { x: 73, y: 59 },
  { x: 24, y: 71 },
  { x: 39, y: 72 },
  { x: 54, y: 71 },
  { x: 69, y: 71 },
  { x: 31, y: 80 },
  { x: 47, y: 81 },
  { x: 63, y: 80 },
  { x: 77, y: 79 },
  { x: 20, y: 79 },
];

export function getSlotForIndex(index: number): { x: number; y: number } {
  const base = ORNAMENT_SLOTS[index % ORNAMENT_SLOTS.length];
  if (index < ORNAMENT_SLOTS.length) {
    return base;
  }
  // Gentle deterministic offset if a tree has more than 18 gifts
  const cycle = Math.floor(index / ORNAMENT_SLOTS.length);
  const offsetX = ((index * 7) % 9) - 4;
  const offsetY = ((cycle * 5) % 7) - 3;
  return {
    x: Math.max(18, Math.min(82, base.x + offsetX)),
    y: Math.max(29, Math.min(83, base.y + offsetY)),
  };
}
