import { requireSession } from "@/lib/auth";
import { apiError } from "@/lib/api-response";
import {
  prepareUserMessage,
  saveAssistantMessage,
} from "@/services/chat.service";
import { streamAssistant } from "@/services/openai.service";

export const runtime = "nodejs";

const MAX_MESSAGES = 20;

export async function POST(request) {
  const session = await requireSession();
  if (!session) return Response.json({ error: "Unauthorized." }, { status: 401 });

  try {
    const { chatId, message } = await request.json();
    if (typeof message !== "string" || !message.trim() || message.length > 4000) {
      return Response.json({ error: "Please send a valid message." }, { status: 400 });
    }

    const prepared = await prepareUserMessage(
      chatId,
      session.userId,
      message.trim(),
    );
    const input = [...prepared.chat.messages, prepared.message]
      .slice(-MAX_MESSAGES)
      .map(({ role, content }) => ({ role, content }));
    const stream = await streamAssistant(input);
    const encoder = new TextEncoder();
    let assistantText = "";

    const body = new ReadableStream({
      async start(controller) {
        try {
          for await (const event of stream) {
            if (event.type === "response.output_text.delta") {
              assistantText += event.delta;
              controller.enqueue(encoder.encode(event.delta));
            }
          }
          if (assistantText) {
            await saveAssistantMessage(chatId, session.userId, assistantText);
          }
          controller.close();
        } catch (error) {
          console.error("OpenAI stream error:", error);
          controller.error(error);
        }
      },
    });

    return new Response(body, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-cache, no-transform",
      },
    });
  } catch (error) {
    return apiError(error, "Something went wrong while contacting OpenAI.");
  }
}
