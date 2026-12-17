import "dotenv/config";
import { ensureDemoSeeded } from "./seed-data";
import { pool } from "./index";

async function main() {
  await ensureDemoSeeded();
  console.log("Seed complete: demo trees (kasun PIN 1234, amaya PIN 2525) ensured.");
}

main()
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await pool.end();
  });
