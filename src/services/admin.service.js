import { serializeUser } from "@/models/user.model";
import { countChatsByUser } from "@/repositories/chat.repository";
import { listUsers } from "@/repositories/user.repository";

export async function getAdminUsers() {
  const [users, chatCounts] = await Promise.all([listUsers(), countChatsByUser()]);
  const counts = new Map(chatCounts.map((item) => [item._id, item.count]));
  return users.map((user) => ({
    ...serializeUser(user),
    chatCount: counts.get(user._id.toString()) || 0,
  }));
}
