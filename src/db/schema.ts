import {
  boolean,
  index,
  pgTable,
  real,
  text,
  timestamp,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";

export const trees = pgTable(
  "trees",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    username: varchar("username", { length: 48 }).notNull().unique(),
    displayName: varchar("display_name", { length: 60 }).notNull(),
    pinHash: varchar("pin_hash", { length: 255 }).notNull(),
    isDemo: boolean("is_demo").default(false).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [index("trees_username_idx").on(table.username)]
);

export const gifts = pgTable(
  "gifts",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    treeId: uuid("tree_id")
      .notNull()
      .references(() => trees.id, { onDelete: "cascade" }),
    giftType: varchar("gift_type", { length: 20 }).notNull(),
    message: text("message").notNull(),
    clue: varchar("clue", { length: 160 }),
    guessedSender: varchar("guessed_sender", { length: 80 }),
    isOpened: boolean("is_opened").default(false).notNull(),
    posX: real("pos_x").notNull(),
    posY: real("pos_y").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("gifts_tree_id_idx").on(table.treeId),
    index("gifts_tree_created_idx").on(table.treeId, table.createdAt),
  ]
);

export type TreeRow = typeof trees.$inferSelect;
export type NewTreeRow = typeof trees.$inferInsert;
export type GiftRow = typeof gifts.$inferSelect;
export type NewGiftRow = typeof gifts.$inferInsert;
