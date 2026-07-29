import { requireSession } from "@/lib/auth";
import { apiError } from "@/lib/api-response";
import { createUserChat, listUserChats } from "@/services/chat.service";

export async function GET() {
  const session = await requireSession();
  if (!session) return Response.json({ error: "Unauthorized." }, { status: 401 });
  try {
    return Response.json({ chats: await listUserChats(session.userId) });
  } catch (error) {
    return apiError(error);
  }
}

export async function POST() {
  const session = await requireSession();
  if (!session) return Response.json({ error: "Unauthorized." }, { status: 401 });
  try {
    return Response.json({ chat: await createUserChat(session.userId) });
  } catch (error) {
    return apiError(error);
  }
}
