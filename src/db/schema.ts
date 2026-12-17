import { pgTable, serial, text, integer, boolean, timestamp } from "drizzle-orm/pg-core";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  avatarDexId: integer("avatar_dex_id").notNull().default(25),
  favoriteType: text("favorite_type").notNull().default("Electric"),
  coins: integer("coins").notNull().default(350),
  xp: integer("xp").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const cards = pgTable("cards", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  dexId: integer("dex_id"),
  type: text("type").notNull().default("Normal"),
  rarity: text("rarity").notNull().default("Common"),
  hp: integer("hp").notNull().default(80),
  attack: integer("attack").notNull().default(55),
  defense: integer("defense").notNull().default(50),
  speed: integer("speed").notNull().default(55),
  level: integer("level").notNull().default(5),
  moveOne: text("move_one").notNull().default("Quick Tackle"),
  moveTwo: text("move_two").notNull().default("Super Spin"),
  description: text("description").notNull().default("A cheerful friend who loves adventures."),
  isCustom: boolean("is_custom").notNull().default(false),
  favorite: boolean("favorite").notNull().default(false),
  bodyShape: text("body_shape").notNull().default("round"),
  bodyColor: text("body_color").notNull().default("#FFCB05"),
  accentColor: text("accent_color").notNull().default("#EE1515"),
  eyes: text("eyes").notNull().default("sparkle"),
  accessory: text("accessory").notNull().default("none"),
  personality: text("personality").notNull().default("Brave"),
  // Create Lab studio fields
  secondaryType: text("secondary_type").notNull().default("None"),
  ability: text("ability").notNull().default(""),
  pattern: text("pattern").notNull().default("none"),
  habitat: text("habitat").notNull().default("Sunny Meadow"),
  cardFinish: text("card_finish").notNull().default("classic"),
  cryStyle: text("cry_style").notNull().default("chirpy"),
  evolvesFrom: text("evolves_from").notNull().default(""),
  evolvesTo: text("evolves_to").notNull().default(""),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const labDrafts = pgTable("lab_drafts", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  title: text("title").notNull().default("Untitled idea"),
  data: text("data").notNull().default("{}"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const teams = pgTable("teams", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  motto: text("motto").notNull().default("We can do it together!"),
  color: text("color").notNull().default("#2A75BB"),
  cardIds: text("card_ids").notNull().default("[]"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const battles = pgTable("battles", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  myCardName: text("my_card_name").notNull(),
  myDexId: integer("my_dex_id"),
  myType: text("my_type").notNull(),
  opponentName: text("opponent_name").notNull(),
  opponentDexId: integer("opponent_dex_id"),
  opponentType: text("opponent_type").notNull(),
  result: text("result").notNull(),
  xpEarned: integer("xp_earned").notNull().default(0),
  coinsEarned: integer("coins_earned").notNull().default(0),
  turns: integer("turns").notNull().default(1),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});
