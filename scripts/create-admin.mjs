import nextEnv from "@next/env";
import bcrypt from "bcryptjs";
import { MongoClient } from "mongodb";

const { loadEnvConfig } = nextEnv;
loadEnvConfig(process.cwd());

const { MONGODB_URI, MONGODB_DB = "openai_chat", ADMIN_EMAIL, ADMIN_PASSWORD } =
  process.env;
const ADMIN_NAME = process.env.ADMIN_NAME || "Administrator";

if (!MONGODB_URI || !ADMIN_EMAIL || !ADMIN_PASSWORD) {
  throw new Error(
    "Set MONGODB_URI, ADMIN_EMAIL, and ADMIN_PASSWORD in .env.local first.",
  );
}

if (ADMIN_PASSWORD.length < 12) {
  throw new Error("ADMIN_PASSWORD must be at least 12 characters.");
}

const client = new MongoClient(MONGODB_URI);

try {
  const database = client.db(MONGODB_DB);
  const email = ADMIN_EMAIL.trim().toLowerCase();
  await database.collection("users").updateOne(
    { email },
    {
      $set: {
        name: ADMIN_NAME.trim(),
        email,
        passwordHash: await bcrypt.hash(ADMIN_PASSWORD, 12),
        role: "admin",
        updatedAt: new Date(),
      },
      $setOnInsert: { createdAt: new Date() },
    },
    { upsert: true },
  );
  console.log(`Admin account ready for ${email}.`);
} finally {
  await client.close();
}
