"use client";

import { useEffect, useRef, useState } from "react";

type Role = "user" | "assistant";

type ChatMessage = {
  role: Role;
  content: string;
};

export default function KurdishAssistantPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "assistant",
      content:
        "سڵاو! من زیرەکی دەستکردی کوردیم. پرسیارەکانت بنووسە تا یارمەتیت بدەم.",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    listRef.current?.lastElementChild?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);

  async function sendMessage(e: React.FormEvent) {
    e.preventDefault();
    const text = input.trim();
    if (!text || loading) return;

    const next = [...messages, { role: "user", content: text } as ChatMessage];
    setMessages(next);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: next }),
      });
      const data = await res.json();
      const reply = data?.reply || "ببورە، کێشەیەک ڕوویدا.";
      setMessages((prev) => [...prev, { role: "assistant", content: reply }]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: "ببورە، هەڵەیەک ڕوویدا." },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-[800px] mx-auto w-full py-10 px-4 grid gap-6">
      <header className="grid gap-2 text-center">
        <h1 className="text-2xl font-bold">زیرەکی دەستکردی کوردی</h1>
        <p className="text-sm opacity-80">
          گەپ لەگەڵ یارمەتیدەری کوردی بکە. ژێدەرکردن لە چات و پرسیارەکانت.
        </p>
      </header>

      <div
        ref={listRef}
        className="border rounded-lg p-4 grid gap-3 max-h-[60vh] overflow-y-auto bg-background/40"
      >
        {messages.map((m, i) => (
          <div
            key={i}
            className={
              m.role === "user"
                ? "text-right"
                : "text-left"
            }
          >
            <div
              className={
                "inline-block px-3 py-2 rounded-lg max-w-[90%] whitespace-pre-wrap " +
                (m.role === "user"
                  ? "bg-foreground text-background"
                  : "bg-black/[.05] dark:bg-white/[.06]")
              }
            >
              {m.content}
            </div>
          </div>
        ))}
        {loading && (
          <div className="text-left opacity-70">نووسین…</div>
        )}
      </div>

      <form onSubmit={sendMessage} className="flex gap-2">
        <input
          className="flex-1 border rounded-md px-3 py-2 bg-transparent focus:outline-none focus:ring-2 focus:ring-foreground/40"
          placeholder="پەیامەکەت لێرە بنووسە…"
          dir="rtl"
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />
        <button
          className="min-w-24 h-10 px-4 rounded-md bg-foreground text-background disabled:opacity-50"
          disabled={loading || !input.trim()}
          type="submit"
        >
          ناردن
        </button>
      </form>

      <p className="text-xs opacity-70 text-center">
        ئەگەر توشە هەڵە بوو، دڵنیابە لە ئینتەرنێت یان داڕستکردنی کێلی ئایپی.
      </p>
    </div>
  );
}
