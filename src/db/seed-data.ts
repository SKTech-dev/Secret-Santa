import { eq } from "drizzle-orm";
import { db, ensureDbSchema } from "./index";
import { gifts, trees } from "./schema";
import {
  DEMO_PIN,
  DEMO_USERNAME,
  type GiftType,
  getSlotForIndex,
} from "../lib/constants";
import { hashPin } from "../lib/security";

interface SeedGift {
  giftType: GiftType;
  message: string;
  clue: string;
  hoursAgo: number;
}

const KASUN_GIFTS: SeedGift[] = [
  {
    giftType: "gift",
    message:
      "Wishing you the brightest Christmas, machan! Thanks for always carrying our late-night project sprints with zero complaints. Have an unforgettable 2027!",
    clue: "From someone in your final-year batch",
    hoursAgo: 42,
  },
  {
    giftType: "coffee",
    message:
      "May your December be filled with endless iced coffee, great music, and zero production bugs. You genuinely deserve a massive break this season!",
    clue: "I still owe you tea at the canteen",
    hoursAgo: 31,
  },
  {
    giftType: "star",
    message:
      "Secretly admiring how calm and kind you stay even when everything around us gets chaotic. Merry Christmas Kasun — never stop shining!",
    clue: "We sit two rows apart in lectures",
    hoursAgo: 22,
  },
  {
    giftType: "cake",
    message:
      "Please save me a thick slice of proper Sri Lankan Christmas rich cake! So grateful to have a friend like you in my corner this year.",
    clue: "I always steal your Spotify playlists",
    hoursAgo: 15,
  },
  {
    giftType: "bell",
    message:
      "Hoping 2027 brings that dream startup launch and another unforgettable road trip down south! Wishing you and your family so much warmth and joy.",
    clue: "From the Galle trip WhatsApp group",
    hoursAgo: 8,
  },
  {
    giftType: "candy",
    message:
      "Tiny reminder that your terrible dad jokes actually make everyone's Mondays ten times better. Merry Christmas, legend!",
    clue: "Someone who borrows your charger daily",
    hoursAgo: 3,
  },
];

const AMAYA_GIFTS: SeedGift[] = [
  {
    giftType: "star",
    message:
      "Your energy lights up every single room you walk into, Amaya! Wishing you a magical Christmas filled with laughter and fairy lights.",
    clue: "Your favourite coffee-run partner",
    hoursAgo: 19,
  },
  {
    giftType: "coffee",
    message:
      "Thanks for always listening without judging. Here's to more golden-hour walks and long catch-ups in the new year!",
    clue: "From the Sunday design club",
    hoursAgo: 6,
  },
  {
    giftType: "cake",
    message:
      "Merry Christmas! Still thinking about those brownies you baked last month. Hope Santa brings you everything on your wishlist!",
    clue: "Someone who lives down your lane",
    hoursAgo: 2,
  },
];

let seedPromise: Promise<void> | null = null;

async function runSeed(): Promise<void> {
  await ensureDbSchema();
  const existingDemo = await db
    .select({ id: trees.id })
    .from(trees)
    .where(eq(trees.username, DEMO_USERNAME))
    .limit(1);

  if (existingDemo.length > 0) {
    return;
  }

  const now = Date.now();

  const [kasunTree] = await db
    .insert(trees)
    .values({
      username: DEMO_USERNAME,
      displayName: "Kasun",
      pinHash: hashPin(DEMO_PIN),
      isDemo: true,
    })
    .onConflictDoNothing({ target: trees.username })
    .returning({ id: trees.id });

  if (kasunTree) {
    await db.insert(gifts).values(
      KASUN_GIFTS.map((item, idx) => {
        const slot = getSlotForIndex(idx);
        return {
          treeId: kasunTree.id,
          giftType: item.giftType,
          message: item.message,
          clue: item.clue,
          isOpened: false,
          posX: slot.x,
          posY: slot.y,
          createdAt: new Date(now - item.hoursAgo * 3600 * 1000),
        };
      })
    );
  }

  const [amayaTree] = await db
    .insert(trees)
    .values({
      username: "amaya",
      displayName: "Amaya",
      pinHash: hashPin("2525"),
      isDemo: true,
    })
    .onConflictDoNothing({ target: trees.username })
    .returning({ id: trees.id });

  if (amayaTree) {
    await db.insert(gifts).values(
      AMAYA_GIFTS.map((item, idx) => {
        const slot = getSlotForIndex(idx);
        return {
          treeId: amayaTree.id,
          giftType: item.giftType,
          message: item.message,
          clue: item.clue,
          isOpened: false,
          posX: slot.x,
          posY: slot.y,
          createdAt: new Date(now - item.hoursAgo * 3600 * 1000),
        };
      })
    );
  }
}

export async function ensureDemoSeeded(): Promise<void> {
  if (!seedPromise) {
    seedPromise = runSeed().catch((err) => {
      seedPromise = null;
      throw err;
    });
  }
  await seedPromise;
}
