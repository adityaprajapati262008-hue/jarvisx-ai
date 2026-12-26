import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { Loader2 } from "lucide-react";
import { createThread, getThreads } from "@/lib/chat-threads";

export const Route = createFileRoute("/chat/")({
  head: () => ({
    meta: [
      { title: "JARVIS X — Neural Chat" },
      {
        name: "description",
        content:
          "Talk to JARVIS X: a streaming neural chat console with voice input, speech playback and saved session archives.",
      },
      { property: "og:title", content: "JARVIS X — Neural Chat" },
      {
        property: "og:description",
        content:
          "Talk to JARVIS X: a streaming neural chat console with voice input, speech playback and saved session archives.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ChatIndex,
});

function ChatIndex() {
  const navigate = useNavigate();

  useEffect(() => {
    const threads = getThreads();
    const target = threads[0] ?? createThread();
    navigate({ to: "/chat/$threadId", params: { threadId: target.id }, replace: true });
  }, [navigate]);

  return (
    <div className="grid place-items-center py-24 text-muted-foreground">
      <Loader2 className="h-6 w-6 animate-spin neon-text" />
      <div className="mt-3 text-[10px] uppercase tracking-[0.3em]">
        Establishing neural link…
      </div>
    </div>
  );
}
