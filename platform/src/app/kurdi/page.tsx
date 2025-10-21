"use client";

import { useState } from "react";

export default function KurdishChatPage() {
  const [messages, setMessages] = useState<{ role: "user" | "assistant"; content: string }[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  async function sendMessage(e: React.FormEvent) {
    e.preventDefault();
    const text = input.trim();
    if (!text || loading) return;

    setMessages((prev) => [...prev, { role: "user", content: text }]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text }),
      });
      const data = await res.json();
      const reply = (data?.reply as string) ?? "بوورە، وەڵام نەهات.";
      setMessages((prev) => [...prev, { role: "assistant", content: reply }]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: "هەڵە ڕوویدا. تکایە دووبارە هەوڵبدە." },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen mx-auto max-w-2xl p-6 sm:p-8">
      <h1 className="text-2xl sm:text-3xl font-bold mb-4">زیرەکی دەستکردی کوردی</h1>
      <p className="text-sm text-black/70 dark:text-white/70 mb-6">
        ئەم نموونەیە بەبێ هەر هاوکاریەکی دەرەکی کاردەکات. تەنیا پرسیار بنووسە.
      </p>

      <div className="space-y-3 border rounded-lg p-4 bg-black/[.02] dark:bg-white/[.03]">
        {messages.length === 0 && (
          <div className="text-sm text-black/60 dark:text-white/60">
            سڵاو! پرسیارێک بنووسە و ناردن بکە.
          </div>
        )}
        {messages.map((m, idx) => (
          <div
            key={idx}
            className={
              m.role === "user"
                ? "text-right"
                : "text-left"
            }
          >
            <div
              className={
                "inline-block px-3 py-2 rounded-md " +
                (m.role === "user"
                  ? "bg-foreground text-background"
                  : "bg-white/60 dark:bg-black/40")
              }
            >
              {m.content}
            </div>
          </div>
        ))}
      </div>

      <form onSubmit={sendMessage} className="mt-4 flex gap-2">
        <input
          type="text"
          className="flex-1 border rounded-md px-3 py-2 bg-transparent"
          placeholder="لێرە بنووسە..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          disabled={loading}
        />
        <button
          type="submit"
          className="px-4 py-2 rounded-md border font-medium disabled:opacity-60"
          disabled={loading}
        >
          {loading ? "ناردن..." : "ناردن"}
        </button>
      </form>
    </div>
  );
}
