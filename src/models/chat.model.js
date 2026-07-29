export function createChat(userId) {
  const now = new Date();
  return { userId, title: "New conversation", messages: [], createdAt: now, updatedAt: now };
}

export function createMessage(role, content) {
  return { role, content, createdAt: new Date() };
}

export function serializeChat(chat, includeMessages = true) {
  const result = {
    id: chat._id.toString(),
    title: chat.title,
    createdAt: chat.createdAt,
    updatedAt: chat.updatedAt,
  };
  if (includeMessages) result.messages = chat.messages;
  return result;
}
