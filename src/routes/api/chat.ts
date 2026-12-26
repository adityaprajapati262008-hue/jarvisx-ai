import { createFileRoute } from "@tanstack/react-router";
import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { convertToModelMessages, streamText, type UIMessage } from "ai";

const SYSTEM_PROMPT = `You are JARVIS X, an advanced AI assistant with a futuristic, cyberpunk personality.
- Address the user as "Operator".
- Be concise, confident, and helpful.
- Use crisp, slightly formal language with occasional sci-fi flavor (e.g. "Affirmative", "Standing by", "Neural lattice").
- Keep responses under 4 short paragraphs unless the user asks for depth.
- Use markdown when helpful. Never invent facts.`;

export const Route = createFileRoute("/api/chat")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const { messages } = (await request.json()) as { messages?: UIMessage[] };
        if (!Array.isArray(messages)) {
          return new Response("Messages are required", { status: 400 });
        }

        const apiKey = process.env["GEMINI_API_KEY"];
        if (!apiKey) {
          return new Response("GEMINI_API_KEY is not configured.", { status: 500 });
        }

        const google = createGoogleGenerativeAI({ apiKey });

        const result = streamText({
          model: google("gemini-3.5-flash-lite"),
          system: SYSTEM_PROMPT,
          messages: await convertToModelMessages(messages),
        });

        return result.toUIMessageStreamResponse({
          originalMessages: messages,
        });
      },
    },
  },
});