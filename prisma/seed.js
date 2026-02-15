// Simple seed script using better-sqlite3 directly
const { execSync } = require("child_process");
const path = require("path");

async function main() {
  const bcrypt = require("bcryptjs");
  const Database = require("better-sqlite3");

  const dbPath = path.join(__dirname, "..", "dev.db");
  const db = new Database(dbPath);

  const passwordHash = await bcrypt.hash("admin", 10);
  const id = require("crypto").randomUUID();

  const existing = db.prepare("SELECT id FROM User WHERE username = ?").get("admin");
  if (existing) {
    console.log("Admin user already exists");
  } else {
    db.prepare(
      "INSERT INTO User (id, username, password, name, role, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, datetime('now'), datetime('now'))"
    ).run(id, "admin", passwordHash, "Admin", "admin");
    console.log("Seeded admin user: admin / admin");
  }

  db.close();
}

main().catch(console.error);
