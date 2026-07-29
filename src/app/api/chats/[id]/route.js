import { requireSession } from "@/lib/auth";
import { apiError } from "@/lib/api-response";
import { getUserChat, removeUserChat } from "@/services/chat.service";

export async function GET(_request, { params }) {
  const session = await requireSession();
  if (!session) return Response.json({ error: "Unauthorized." }, { status: 401 });
  try {
    const { id } = await params;
    return Response.json({ chat: await getUserChat(id, session.userId) });
  } catch (error) {
    return apiError(error);
  }
}

export async function DELETE(_request, { params }) {
  const session = await requireSession();
  if (!session) return Response.json({ error: "Unauthorized." }, { status: 401 });
  try {
    const { id } = await params;
    await removeUserChat(id, session.userId);
    return Response.json({ success: true });
  } catch (error) {
    return apiError(error);
  }
}
