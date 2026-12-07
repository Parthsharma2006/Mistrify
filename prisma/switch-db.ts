import fs from "node:fs";
import path from "node:path";

const target = process.argv[2]; // "postgresql" | "sqlite"
const prismaDir = path.join(process.cwd(), "prisma");
const mainSchema = path.join(prismaDir, "schema.prisma");
const pgSchema = path.join(prismaDir, "schema.postgresql.prisma");

if (target === "postgresql") {
  fs.copyFileSync(pgSchema, mainSchema);
  console.log("Switched prisma/schema.prisma to PostgreSQL. Now run: npx prisma generate && npx prisma db push");
} else if (target === "sqlite") {
  const content = fs.readFileSync(pgSchema, "utf8")
    .replace('provider  = "postgresql"', 'provider = "sqlite"')
    .replace('provider = "postgresql"', 'provider = "sqlite"')
    .replace(/\s*directUrl\s*=\s*env\("DIRECT_URL"\)/g, "")
    .replaceAll(" @db.Text", "");
  fs.writeFileSync(mainSchema, content);
  console.log("Switched prisma/schema.prisma to SQLite. Now run: npx prisma generate && npx prisma db push");
} else {
  console.error("Usage: tsx prisma/switch-db.ts <postgresql|sqlite>");
  process.exit(1);
}
