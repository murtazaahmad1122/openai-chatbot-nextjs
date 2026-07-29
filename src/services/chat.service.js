import {
  appendMessage, deleteOwnedChat, findOwnedChat, insertChat, listChatsByUser, toChatId,
} from "@/repositories/chat.repository";
import { createChat, createMessage, serializeChat } from "@/models/chat.model";

export async function listUserChats(userId) {
  return (await listChatsByUser(userId)).map((chat) => serializeChat(chat, false));
}

export async function createUserChat(userId) {
  return serializeChat(await insertChat(createChat(userId)));
}

export async function getUserChat(id, userId) {
  if (!toChatId(id)) throw Object.assign(new Error("Invalid chat."), { status: 400 });
  const chat = await findOwnedChat(id, userId);
  if (!chat) throw Object.assign(new Error("Chat not found."), { status: 404 });
  return serializeChat(chat);
}

export async function removeUserChat(id, userId) {
  if (!toChatId(id)) throw Object.assign(new Error("Invalid chat."), { status: 400 });
  await deleteOwnedChat(id, userId);
}

export async function prepareUserMessage(id, userId, content) {
  const chat = await findOwnedChat(id, userId);
  if (!chat) throw Object.assign(new Error("Chat not found."), { status: 404 });
  const message = createMessage("user", content);
  const title = chat.title === "New conversation" ? content.slice(0, 42) : chat.title;
  await appendMessage(id, userId, message, title);
  return { chat, message, title };
}

export async function saveAssistantMessage(id, userId, content) {
  return appendMessage(id, userId, createMessage("assistant", content));
}
