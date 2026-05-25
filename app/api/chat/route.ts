import { NextRequest, NextResponse } from "next/server";
import { MemoryClient, type Memory, type Message as Mem0Message } from "mem0ai";
import OpenAI from "openai";
import type { ChatCompletionMessageParam } from "openai/resources/chat/completions";

type ChatMessage = {
  role: "user" | "assistant";
  content: string;
};

const DEFAULT_MODEL = "gpt-4o-mini";

function isChatMessage(value: unknown): value is ChatMessage {
  if (!value || typeof value !== "object") {
    return false;
  }

  const message = value as Partial<ChatMessage>;
  return (
    (message.role === "user" || message.role === "assistant") &&
    typeof message.content === "string"
  );
}

function formatMemories(memories: Memory[]) {
  const memoryText = memories
    .map((memory) => memory.memory ?? memory.data?.memory)
    .filter(Boolean)
    .map((memory) => `- ${memory}`)
    .join("\n");

  if (!memoryText) {
    return "";
  }

  return `Relevant context about this user from previous interactions:\n${memoryText}`;
}

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);

  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  const { messages, userId } = body as {
    messages?: unknown;
    userId?: unknown;
  };

  if (typeof userId !== "string" || !userId.trim()) {
    return NextResponse.json({ error: "userId is required" }, { status: 400 });
  }

  const memoryUserId = userId.trim();

  if (!Array.isArray(messages) || !messages.every(isChatMessage)) {
    return NextResponse.json(
      { error: "messages must be an array of user and assistant messages" },
      { status: 400 },
    );
  }

  const openaiApiKey = process.env.OPENAI_API_KEY;
  const openaiModel = process.env.OPENAI_MODEL ?? DEFAULT_MODEL;
  const mem0ApiKey = process.env.MEM0_API_KEY;

  if (!openaiApiKey || !mem0ApiKey) {
    return NextResponse.json(
      {
        error: "OPENAI_API_KEY and MEM0_API_KEY must be configured",
      },
      { status: 500 },
    );
  }

  const openai = new OpenAI({ apiKey: openaiApiKey });
  const mem0 = new MemoryClient({ apiKey: mem0ApiKey });

  const lastUserMessage =
    [...messages].reverse().find((message) => message.role === "user")
      ?.content ?? "";

  if (!lastUserMessage) {
    return NextResponse.json(
      { error: "At least one user message is required" },
      { status: 400 },
    );
  }

  let memoryContext = "";

  try {
    const memories = await mem0.search(lastUserMessage, {
      user_id: memoryUserId,
      limit: 5,
    });

    memoryContext = formatMemories(memories);
  } catch (error) {
    console.error("Memory retrieval failed, continuing stateless:", error);
  }

  const systemPrompt = [
    "You are a helpful customer support agent. Be concise, friendly, and solution-oriented.",
    "When a user mentions an ongoing issue, acknowledge what you already know about it.",
    memoryContext,
  ]
    .filter(Boolean)
    .join("\n\n");

  try {
    const openAiMessages: ChatCompletionMessageParam[] = [
      { role: "system", content: systemPrompt },
      ...messages,
    ];

    const response = await openai.chat.completions.create({
      model: openaiModel,
      messages: openAiMessages,
    });

    const assistantMessage =
      response.choices[0]?.message.content ?? "I couldn't process that.";

    try {
      const interactionToStore: Mem0Message[] = [
        ...messages,
        { role: "assistant", content: assistantMessage },
      ];

      await mem0.add(interactionToStore, { user_id: memoryUserId });
    } catch (error) {
      console.error("Memory storage failed:", error);
    }

    return NextResponse.json({ message: assistantMessage });
  } catch (error) {
    console.error("OpenAI response failed:", error);
    return NextResponse.json(
      { error: "The support agent could not respond right now." },
      { status: 500 },
    );
  }
}
