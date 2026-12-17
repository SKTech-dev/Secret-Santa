import { type GiftType, STORAGE_KEYS } from "./constants";
import { withBasePath } from "./utils";

/**
 * Clean data-layer interfaces for Secret Santa by S.K.Tech.
 * Backed by PostgreSQL + Drizzle ORM Next.js API routes (/santa/api/*)
 * with localStorage caching and preference persistence so everything
 * stays modular, fast, and easy to adapt to Neon PostgreSQL or offline mode.
 */

export interface TreeSummary {
  id: string;
  username: string;
  displayName: string;
  isDemo: boolean;
  createdAt: string;
  giftCount: number;
}

/** Public-safe gift metadata — never contains secret message text or clue. */
export interface PublicGift {
  id: string;
  giftType: GiftType;
  isOpened: boolean;
  posX: number;
  posY: number;
  createdAt: string;
}

/** Full owner-only gift record returned strictly after PIN verification. */
export interface Gift extends PublicGift {
  message: string;
  clue: string | null;
  guessedSender: string | null;
}

export interface PublicTreeData {
  tree: TreeSummary;
  gifts: PublicGift[];
}

export interface InboxTreeData {
  tree: TreeSummary;
  gifts: Gift[];
}

export interface CommunityStats {
  treeCount: number;
  giftCount: number;
  displayCount: number;
}

export interface CreateTreeInput {
  displayName: string;
  pin: string;
}

export interface SendGiftInput {
  giftType: GiftType;
  message: string;
  clue?: string;
}

export interface UpdateGiftInput {
  isOpened?: boolean;
  guessedSender?: string | null;
}

export interface StorageAdapter {
  getStats(): Promise<CommunityStats>;
  getSession(): Promise<{ username: string | null }>;
  clearSession(): Promise<void>;
  createTree(input: CreateTreeInput): Promise<TreeSummary>;
  getPublicTree(username: string): Promise<PublicTreeData | null>;
  verifyPin(
    username: string,
    payload: { pin?: string; demo?: boolean }
  ): Promise<{ ok: boolean; error?: string }>;
  getInbox(username: string): Promise<
    | { status: "ok"; data: InboxTreeData }
    | { status: "unauthorized"; tree: TreeSummary | null }
    | { status: "not_found" }
  >;
  sendGift(username: string, input: SendGiftInput): Promise<PublicGift>;
  updateGift(
    username: string,
    giftId: string,
    input: UpdateGiftInput
  ): Promise<Gift>;
}

function canUseStorage(): boolean {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

function safeReadJson<T>(key: string): T | null {
  if (!canUseStorage()) return null;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

function safeWriteJson(key: string, value: unknown): void {
  if (!canUseStorage()) return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
}

export const localPrefs = {
  getActiveUsername(): string | null {
    if (!canUseStorage()) return null;
    try {
      const value = window.localStorage.getItem(STORAGE_KEYS.ACTIVE_USERNAME);
      return value ? value.trim().toLowerCase() : null;
    } catch {
      return null;
    }
  },
  setActiveUsername(username: string | null): void {
    if (!canUseStorage()) return;
    try {
      if (username) {
        window.localStorage.setItem(
          STORAGE_KEYS.ACTIVE_USERNAME,
          username.trim().toLowerCase()
        );
      } else {
        window.localStorage.removeItem(STORAGE_KEYS.ACTIVE_USERNAME);
      }
    } catch {
      // Ignore
    }
  },
  isFbUnlocked(): boolean {
    if (!canUseStorage()) return false;
    try {
      return window.localStorage.getItem(STORAGE_KEYS.FB_UNLOCKED) === "true";
    } catch {
      return false;
    }
  },
  setFbUnlocked(unlocked: boolean = true): void {
    if (!canUseStorage()) return;
    try {
      window.localStorage.setItem(
        STORAGE_KEYS.FB_UNLOCKED,
        unlocked ? "true" : "false"
      );
    } catch {
      // Ignore
    }
  },
  isNotificationsEnabled(): boolean {
    if (!canUseStorage()) return false;
    try {
      return window.localStorage.getItem(STORAGE_KEYS.NOTIFY_ENABLED) === "true";
    } catch {
      return false;
    }
  },
  setNotificationsEnabled(enabled: boolean): void {
    if (!canUseStorage()) return;
    try {
      window.localStorage.setItem(
        STORAGE_KEYS.NOTIFY_ENABLED,
        enabled ? "true" : "false"
      );
    } catch {
      // Ignore
    }
  },
  isDevPreviewUnlocked(): boolean {
    if (!canUseStorage()) return false;
    try {
      return (
        window.localStorage.getItem(STORAGE_KEYS.DEV_PREVIEW_UNLOCKED) === "true"
      );
    } catch {
      return false;
    }
  },
  setDevPreviewUnlocked(enabled: boolean): void {
    if (!canUseStorage()) return;
    try {
      window.localStorage.setItem(
        STORAGE_KEYS.DEV_PREVIEW_UNLOCKED,
        enabled ? "true" : "false"
      );
    } catch {
      // Ignore
    }
  },
  getLastGiftCount(username: string): number | null {
    if (!canUseStorage()) return null;
    try {
      const raw = window.localStorage.getItem(
        `${STORAGE_KEYS.LAST_GIFT_COUNT_PREFIX}${username}`
      );
      if (raw === null) return null;
      const parsed = Number(raw);
      return Number.isFinite(parsed) ? parsed : null;
    } catch {
      return null;
    }
  },
  setLastGiftCount(username: string, count: number): void {
    if (!canUseStorage()) return;
    try {
      window.localStorage.setItem(
        `${STORAGE_KEYS.LAST_GIFT_COUNT_PREFIX}${username}`,
        String(count)
      );
    } catch {
      // Ignore
    }
  },
  getCachedPublicTree(username: string): PublicTreeData | null {
    return safeReadJson<PublicTreeData>(
      `${STORAGE_KEYS.TREE_CACHE_PREFIX}${username}`
    );
  },
  setCachedPublicTree(username: string, data: PublicTreeData): void {
    safeWriteJson(`${STORAGE_KEYS.TREE_CACHE_PREFIX}${username}`, data);
  },
};

async function parseErrorMessage(res: Response, fallback: string): Promise<string> {
  try {
    const body = (await res.json()) as { error?: string };
    return body.error || fallback;
  } catch {
    return fallback;
  }
}

export const storage: StorageAdapter = {
  async getStats() {
    const res = await fetch(withBasePath("/api/stats"), {
      cache: "no-store",
    });
    if (!res.ok) {
      throw new Error(await parseErrorMessage(res, "Could not load stats"));
    }
    return (await res.json()) as CommunityStats;
  },

  async getSession() {
    const res = await fetch(withBasePath("/api/session"), {
      cache: "no-store",
    });
    if (!res.ok) return { username: null };
    return (await res.json()) as { username: string | null };
  },

  async clearSession() {
    await fetch(withBasePath("/api/session"), {
      method: "DELETE",
    });
  },

  async createTree(input) {
    const res = await fetch(withBasePath("/api/trees"), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    });
    if (!res.ok) {
      throw new Error(
        await parseErrorMessage(res, "Could not create your Christmas tree")
      );
    }
    const tree = (await res.json()) as TreeSummary;
    localPrefs.setActiveUsername(tree.username);
    return tree;
  },

  async getPublicTree(username) {
    const res = await fetch(
      withBasePath(`/api/trees/${encodeURIComponent(username)}`),
      { cache: "no-store" }
    );
    if (res.status === 404) return null;
    if (!res.ok) {
      const cached = localPrefs.getCachedPublicTree(username);
      if (cached) return cached;
      throw new Error(await parseErrorMessage(res, "Could not load tree"));
    }
    const data = (await res.json()) as PublicTreeData;
    localPrefs.setCachedPublicTree(username, data);
    return data;
  },

  async verifyPin(username, payload) {
    const res = await fetch(
      withBasePath(`/api/trees/${encodeURIComponent(username)}/verify`),
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      }
    );
    if (!res.ok) {
      return {
        ok: false,
        error: await parseErrorMessage(res, "Incorrect 4-digit PIN"),
      };
    }
    localPrefs.setActiveUsername(username);
    return { ok: true };
  },

  async getInbox(username) {
    const res = await fetch(
      withBasePath(`/api/trees/${encodeURIComponent(username)}/inbox`),
      { cache: "no-store" }
    );
    if (res.status === 404) return { status: "not_found" };
    if (res.status === 401) {
      const body = (await res.json().catch(() => ({}))) as {
        tree?: TreeSummary | null;
      };
      return { status: "unauthorized", tree: body.tree ?? null };
    }
    if (!res.ok) {
      throw new Error(await parseErrorMessage(res, "Could not load inbox"));
    }
    const data = (await res.json()) as InboxTreeData;
    localPrefs.setActiveUsername(username);
    return { status: "ok", data };
  },

  async sendGift(username, input) {
    const res = await fetch(
      withBasePath(`/api/trees/${encodeURIComponent(username)}/gifts`),
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      }
    );
    if (!res.ok) {
      throw new Error(
        await parseErrorMessage(res, "Could not hang your secret gift")
      );
    }
    const gift = (await res.json()) as PublicGift;
    return gift;
  },

  async updateGift(username, giftId, input) {
    const res = await fetch(
      withBasePath(
        `/api/trees/${encodeURIComponent(username)}/gifts/${encodeURIComponent(giftId)}`
      ),
      {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      }
    );
    if (!res.ok) {
      throw new Error(await parseErrorMessage(res, "Could not update gift"));
    }
    return (await res.json()) as Gift;
  },
};
