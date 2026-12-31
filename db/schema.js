import { boolean, index, integer, jsonb, pgTable, text, timestamp, uniqueIndex } from "drizzle-orm/pg-core";

// Admin accounts. Passwords are argon2 hashes; the authenticator secret is encrypted (AES-GCM).
export const admins = pgTable(
  "admins",
  {
    id: text("id").primaryKey(),
    email: text("email").notNull(),
    passwordHash: text("password_hash").notNull(),
    totpSecret: text("totp_secret"), // encrypted, set once the authenticator app is linked
    totpPending: text("totp_pending"), // encrypted, while linking
    totpLastStep: integer("totp_last_step").notNull().default(0), // stops a code being used twice
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [uniqueIndex("admins_email_idx").on(t.email)],
);

// One row per signed-in device. The cookie holds a random token; only its SHA-256 is stored here.
export const adminSessions = pgTable(
  "admin_sessions",
  {
    id: text("id").primaryKey(), // sha256(token)
    adminId: text("admin_id")
      .notNull()
      .references(() => admins.id, { onDelete: "cascade" }),
    device: text("device").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    lastSeenAt: timestamp("last_seen_at", { withTimezone: true }).notNull().defaultNow(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  },
  (t) => [index("admin_sessions_admin_idx").on(t.adminId)],
);

// Counts attempts per key (e.g. a login email or an IP) inside a time window.
export const rateLimits = pgTable("rate_limits", {
  key: text("key").primaryKey(),
  count: integer("count").notNull().default(0),
  resetAt: timestamp("reset_at", { withTimezone: true }).notNull(),
});

// "Forgot password" links. Only the SHA-256 of the emailed token is stored; each works once, for 30 minutes.
export const adminResets = pgTable(
  "admin_resets",
  {
    id: text("id").primaryKey(), // sha256(token)
    adminId: text("admin_id")
      .notNull()
      .references(() => admins.id, { onDelete: "cascade" }),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    usedAt: timestamp("used_at", { withTimezone: true }),
  },
  (t) => [index("admin_resets_admin_idx").on(t.adminId)],
);

// Gift photos. Files live on Cloudinary (or on disk in local dev); this table records every upload,
// so a gift can only use photos the admin really uploaded, and unused uploads can be cleaned up.
export const photos = pgTable(
  "photos",
  {
    id: text("id").primaryKey(),
    storage: text("storage").notNull(), // "cloudinary" | "local"
    key: text("key").notNull(), // Cloudinary public_id, or the local file name
    url: text("url").notNull(),
    width: integer("width").notNull(),
    height: integer("height").notNull(),
    bytes: integer("bytes").notNull(),
    giftId: text("gift_id"), // set once a saved gift uses it
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("photos_gift_idx").on(t.giftId)],
);

// The shop catalogue. Prices are whole naira. store and source_url are admin-only and never sent to customers.
export const gifts = pgTable(
  "gifts",
  {
    id: text("id").primaryKey(),
    name: text("name").notNull(),
    price: integer("price").notNull(),
    salePrice: integer("sale_price"),
    category: text("category").notNull(),
    occasions: jsonb("occasions").$type().notNull().default([]),
    recipients: jsonb("recipients").$type().notNull().default([]),
    section: text("section").notNull(),
    personalized: boolean("personalized").notNull().default(false),
    express: boolean("express").notNull().default(false),
    expressFee: integer("express_fee"),
    sameDay: boolean("same_day").notNull().default(false),
    sameDayFee: integer("same_day_fee"),
    editorsPick: boolean("editors_pick").notNull().default(false),
    description: text("description").notNull().default(""),
    inStock: boolean("in_stock").notNull().default(true),
    visible: boolean("visible").notNull().default(true),
    store: text("store").notNull(),
    sourceUrl: text("source_url").notNull().default(""),
    photos: jsonb("photos").$type().notNull().default([]), // ordered [{ id, url, w, h }]; first is the cover
    sample: boolean("sample").notNull().default(false),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("gifts_visible_idx").on(t.visible, t.inStock)],
);
