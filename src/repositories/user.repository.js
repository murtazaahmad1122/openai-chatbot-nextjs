import { getDatabase } from "@/lib/mongodb";

async function collection() {
  return (await getDatabase()).collection("users");
}

export async function findUserByEmail(email) {
  return (await collection()).findOne({ email });
}

export async function insertUser(user) {
  const result = await (await collection()).insertOne(user);
  return { ...user, _id: result.insertedId };
}

export async function listUsers() {
  return (await collection()).find({}).project({ passwordHash: 0 }).sort({ createdAt: -1 }).toArray();
}
