import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  createRootRouteWithContext,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import type { ReactNode } from "react";

import appCss from "../styles.css?url";
import { Particles } from "@/components/hud/Particles";
import { Nav } from "@/components/hud/Nav";
import { useSettings } from "@/lib/settings";

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "JARVIS X — Neural Interface" },
      { name: "description", content: "Futuristic AI assistant control deck." },
      { name: "theme-color", content: "#00f0ff" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Orbitron:wght@400;500;700;900&family=JetBrains+Mono:wght@400;500&display=swap",
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className="dark">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const settings = useSettings();
  return (
    <QueryClientProvider client={queryClient}>
      {settings.particles && <Particles count={36} />}
      <div className="relative z-10 min-h-screen p-4 md:p-6">
        <header className="mb-2 flex items-center justify-between text-[10px] font-mono tracking-[0.3em] uppercase text-neon/70">
          <span>JARVIS-X</span>
          <span className="hidden md:inline">CONNECTION ▰▰▰▰▰ ONLINE</span>
          <span>USER://OPERATOR</span>
        </header>
        <Nav />
        <main className="mx-auto max-w-7xl">
          <Outlet />
        </main>
      </div>
    </QueryClientProvider>
  );
}
