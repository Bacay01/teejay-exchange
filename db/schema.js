import { index, integer, pgTable, text, timestamp, uniqueIndex } from "drizzle-orm/pg-core";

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
