import OpenAI from "openai";

let client;

function getClient() {
  if (!process.env.OPENAI_API_KEY) {
    throw Object.assign(new Error("OPENAI_API_KEY is not configured."), { status: 500 });
  }
  client ??= new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  return client;
}

export function streamAssistant(messages) {
  return getClient().responses.create({
    model: "gpt-5.6-sol",
    instructions:
      "You are a helpful, friendly assistant. Answer clearly and directly. If you are unsure, say so.",
    input: messages,
    stream: true,
  });
}
