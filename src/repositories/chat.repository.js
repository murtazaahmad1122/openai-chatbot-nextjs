import { ObjectId } from "mongodb";
import { getDatabase } from "@/lib/mongodb";

async function collection() {
  return (await getDatabase()).collection("chats");
}

export function toChatId(id) {
  return ObjectId.isValid(id) ? new ObjectId(id) : null;
}

export async function insertChat(chat) {
  const result = await (await collection()).insertOne(chat);
  return { ...chat, _id: result.insertedId };
}

export async function listChatsByUser(userId) {
  return (await collection()).find({ userId }).project({ messages: 0 })
    .sort({ updatedAt: -1 }).limit(100).toArray();
}

export async function findOwnedChat(id, userId) {
  const _id = toChatId(id);
  return _id ? (await collection()).findOne({ _id, userId }) : null;
}

export async function deleteOwnedChat(id, userId) {
  const _id = toChatId(id);
  return _id ? (await collection()).deleteOne({ _id, userId }) : { deletedCount: 0 };
}

export async function appendMessage(id, userId, message, title) {
  const _id = toChatId(id);
  if (!_id) return null;
  return (await collection()).updateOne(
    { _id, userId },
    {
      $set: { ...(title ? { title } : {}), updatedAt: new Date() },
      $push: { messages: message },
    },
  );
}

export async function countChatsByUser() {
  return (await collection()).aggregate([
    { $group: { _id: "$userId", count: { $sum: 1 } } },
  ]).toArray();
}
