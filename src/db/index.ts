import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres";
import { drizzle as drizzlePglite } from "drizzle-orm/pglite";
import { PGlite } from "@electric-sql/pglite";
import { Pool } from "pg";
import * as schema from "./schema";

type AppDb = NodePgDatabase<typeof schema>;

const databaseUrl = process.env.DATABASE_URL?.trim();

const globalForDb = globalThis as typeof globalThis & {
  __arenaNextJsPostgresqlPool?: Pool;
  __arenaNextJsPgliteClient?: PGlite;
  __arenaNextJsPgliteSchemaPromise?: Promise<void>;
  __arenaNextJsPgliteWarned?: boolean;
};

const EMBEDDED_SCHEMA_SQL = `
CREATE TABLE IF NOT EXISTS "trees" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "username" varchar(48) NOT NULL UNIQUE,
  "display_name" varchar(60) NOT NULL,
  "pin_hash" varchar(255) NOT NULL,
  "is_demo" boolean DEFAULT false NOT NULL,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL
);
CREATE INDEX IF NOT EXISTS "trees_username_idx" ON "trees" ("username");

CREATE TABLE IF NOT EXISTS "gifts" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "tree_id" uuid NOT NULL REFERENCES "trees"("id") ON DELETE cascade,
  "gift_type" varchar(20) NOT NULL,
  "message" text NOT NULL,
  "clue" varchar(160),
  "guessed_sender" varchar(80),
  "is_opened" boolean DEFAULT false NOT NULL,
  "pos_x" real NOT NULL,
  "pos_y" real NOT NULL,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL
);
CREATE INDEX IF NOT EXISTS "gifts_tree_id_idx" ON "gifts" ("tree_id");
CREATE INDEX IF NOT EXISTS "gifts_tree_created_idx" ON "gifts" ("tree_id", "created_at");
`;

let pool: Pool;
let db: AppDb;

if (databaseUrl) {
  pool =
    globalForDb.__arenaNextJsPostgresqlPool ??
    new Pool({
      connectionString: databaseUrl,
    });

  if (process.env.NODE_ENV !== "production") {
    globalForDb.__arenaNextJsPostgresqlPool = pool;
  }

  db = drizzle(pool, { schema });
} else if (process.env.NODE_ENV === "production") {
  throw new Error("DATABASE_URL is required");
} else {
  if (!globalForDb.__arenaNextJsPgliteWarned) {
    globalForDb.__arenaNextJsPgliteWarned = true;
    console.warn(
      "[db] DATABASE_URL is not set — using an in-memory PGlite database for local UI preview."
    );
  }

  const client = globalForDb.__arenaNextJsPgliteClient ?? new PGlite();
  globalForDb.__arenaNextJsPgliteClient = client;

  pool = {
    end: async () => {
      await client.close();
    },
  } as unknown as Pool;

  db = drizzlePglite(client, { schema }) as unknown as AppDb;
}

export async function ensureDbSchema(): Promise<void> {
  const client = globalForDb.__arenaNextJsPgliteClient;
  if (!client) return;

  if (!globalForDb.__arenaNextJsPgliteSchemaPromise) {
    globalForDb.__arenaNextJsPgliteSchemaPromise = client
      .exec(EMBEDDED_SCHEMA_SQL)
      .then(() => undefined)
      .catch((err) => {
        globalForDb.__arenaNextJsPgliteSchemaPromise = undefined;
        throw err;
      });
  }

  await globalForDb.__arenaNextJsPgliteSchemaPromise;
}

export { db, pool };
