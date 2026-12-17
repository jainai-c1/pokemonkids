import "dotenv/config";
import { defineConfig } from "drizzle-kit";

// Used when pushing the schema to a hosted database (Neon, Supabase, Render, ...):
//   DATABASE_URL="postgresql://…" npx drizzle-kit push --config=drizzle.config.deploy.ts
export default defineConfig({
  dialect: "postgresql",
  schema: "./src/db/schema.ts",
  dbCredentials: { url: process.env.DATABASE_URL ?? "" },
});
