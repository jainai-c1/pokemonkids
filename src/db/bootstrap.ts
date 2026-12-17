import { sql } from "drizzle-orm";
import { db } from "@/db";

// Creates every table on first use so a brand-new database (Neon, Supabase, Render…)
// works straight after deploy with no migration command to run. Safe to run repeatedly.
const STATEMENTS = [
  `CREATE TABLE IF NOT EXISTS users (
    id serial PRIMARY KEY,
    name text NOT NULL,
    email text NOT NULL UNIQUE,
    password_hash text NOT NULL,
    avatar_dex_id integer NOT NULL DEFAULT 25,
    favorite_type text NOT NULL DEFAULT 'Electric',
    coins integer NOT NULL DEFAULT 350,
    xp integer NOT NULL DEFAULT 0,
    created_at timestamp NOT NULL DEFAULT now()
  )`,
  `CREATE TABLE IF NOT EXISTS cards (
    id serial PRIMARY KEY,
    user_id integer NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name text NOT NULL,
    dex_id integer,
    type text NOT NULL DEFAULT 'Normal',
    rarity text NOT NULL DEFAULT 'Common',
    hp integer NOT NULL DEFAULT 80,
    attack integer NOT NULL DEFAULT 55,
    defense integer NOT NULL DEFAULT 50,
    speed integer NOT NULL DEFAULT 55,
    level integer NOT NULL DEFAULT 5,
    move_one text NOT NULL DEFAULT 'Quick Tackle',
    move_two text NOT NULL DEFAULT 'Super Spin',
    description text NOT NULL DEFAULT 'A cheerful friend who loves adventures.',
    is_custom boolean NOT NULL DEFAULT false,
    favorite boolean NOT NULL DEFAULT false,
    body_shape text NOT NULL DEFAULT 'round',
    body_color text NOT NULL DEFAULT '#FFCB05',
    accent_color text NOT NULL DEFAULT '#EE1515',
    eyes text NOT NULL DEFAULT 'sparkle',
    accessory text NOT NULL DEFAULT 'none',
    personality text NOT NULL DEFAULT 'Brave',
    created_at timestamp NOT NULL DEFAULT now()
  )`,
  // Create Lab studio columns (also added to databases created before they existed)
  `ALTER TABLE cards ADD COLUMN IF NOT EXISTS secondary_type text NOT NULL DEFAULT 'None'`,
  `ALTER TABLE cards ADD COLUMN IF NOT EXISTS ability text NOT NULL DEFAULT ''`,
  `ALTER TABLE cards ADD COLUMN IF NOT EXISTS pattern text NOT NULL DEFAULT 'none'`,
  `ALTER TABLE cards ADD COLUMN IF NOT EXISTS habitat text NOT NULL DEFAULT 'Sunny Meadow'`,
  `ALTER TABLE cards ADD COLUMN IF NOT EXISTS card_finish text NOT NULL DEFAULT 'classic'`,
  `ALTER TABLE cards ADD COLUMN IF NOT EXISTS cry_style text NOT NULL DEFAULT 'chirpy'`,
  `ALTER TABLE cards ADD COLUMN IF NOT EXISTS evolves_from text NOT NULL DEFAULT ''`,
  `ALTER TABLE cards ADD COLUMN IF NOT EXISTS evolves_to text NOT NULL DEFAULT ''`,
  `CREATE TABLE IF NOT EXISTS lab_drafts (
    id serial PRIMARY KEY,
    user_id integer NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title text NOT NULL DEFAULT 'Untitled idea',
    data text NOT NULL DEFAULT '{}',
    created_at timestamp NOT NULL DEFAULT now(),
    updated_at timestamp NOT NULL DEFAULT now()
  )`,
  `CREATE TABLE IF NOT EXISTS teams (
    id serial PRIMARY KEY,
    user_id integer NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name text NOT NULL,
    motto text NOT NULL DEFAULT 'We can do it together!',
    color text NOT NULL DEFAULT '#2A75BB',
    card_ids text NOT NULL DEFAULT '[]',
    created_at timestamp NOT NULL DEFAULT now()
  )`,
  `CREATE TABLE IF NOT EXISTS battles (
    id serial PRIMARY KEY,
    user_id integer NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    my_card_name text NOT NULL,
    my_dex_id integer,
    my_type text NOT NULL,
    opponent_name text NOT NULL,
    opponent_dex_id integer,
    opponent_type text NOT NULL,
    result text NOT NULL,
    xp_earned integer NOT NULL DEFAULT 0,
    coins_earned integer NOT NULL DEFAULT 0,
    turns integer NOT NULL DEFAULT 1,
    created_at timestamp NOT NULL DEFAULT now()
  )`,
];

let ready: Promise<void> | null = null;

export function bootstrapDb(): Promise<void> {
  if (!ready) {
    ready = (async () => {
      for (const statement of STATEMENTS) {
        try {
          await db.execute(sql.raw(statement));
        } catch (error) {
          // A failed statement should never take the whole app down.
          console.error("[db bootstrap]", error);
        }
      }
    })();
  }
  return ready;
}
