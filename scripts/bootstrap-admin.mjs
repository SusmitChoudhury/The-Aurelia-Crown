#!/usr/bin/env node
import crypto from "node:crypto";
import path from "node:path";
import fs from "node:fs";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { DatabaseSync } = require("node:sqlite");

function hashPassword(plain) {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(plain, salt, 64).toString("hex");
  return `scrypt$${salt}$${derived}`;
}

const args = process.argv.slice(2);
const emailArg = args.find((a) => a.startsWith("--email="))?.split("=")[1];
const passwordArg = args.find((a) => a.startsWith("--password="))?.split("=")[1];
const nameArg = args.find((a) => a.startsWith("--name="))?.split("=")[1] || "Platform Administrator";

if (!emailArg || !passwordArg) {
  console.error("Usage: node scripts/bootstrap-admin.mjs --email=admin@domain.com --password=StrongPassword! [--name='Name']");
  process.exit(1);
}

const dbPath = path.join(process.cwd(), ".data", "real-estate.db");
if (!fs.existsSync(dbPath)) {
  console.error("Database not initialized yet. Start the app once (npm run dev) or hit GET /api/public/catalog first.");
  process.exit(1);
}

const db = new DatabaseSync(dbPath);
const email = emailArg.trim().toLowerCase();
const existing = db.prepare("SELECT id FROM profiles WHERE lower(email) = ?").get(email);

let userId;
if (existing) {
  userId = existing.id;
  db.prepare("UPDATE auth_credentials SET password_hash = ?, updated_at = datetime('now') WHERE user_id = ?").run(
    hashPassword(passwordArg),
    userId
  );
  db.prepare("UPDATE profiles SET email_verified = 1 WHERE id = ?").run(userId);
} else {
  userId = crypto.randomUUID();
  db.prepare("INSERT INTO profiles (id, full_name, email, email_verified) VALUES (?, ?, ?, 1)").run(
    userId,
    nameArg,
    email
  );
  db.prepare("INSERT INTO auth_credentials (user_id, password_hash) VALUES (?, ?)").run(
    userId,
    hashPassword(passwordArg)
  );
}

db.prepare("INSERT OR IGNORE INTO user_roles (id, user_id, role) VALUES (?, ?, 'admin')").run(
  crypto.randomUUID(),
  userId
);

console.log(`Administrator account ready for ${email} (role=admin).`);
