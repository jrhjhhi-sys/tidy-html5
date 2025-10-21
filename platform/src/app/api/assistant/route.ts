import { NextResponse } from "next/server";

export const runtime = "nodejs";

type Role = "system" | "user" | "assistant";
type ChatMessage = {
  role: Role;
  content: string;
};

type OpenAIChatResponse = {
  choices?: Array<{
    message?: { content?: string };
  }>;
};

function normalize(text: string): string {
  return text
    .toLowerCase()
    .replaceAll("ێ", "ی")
    .replaceAll("ە", "ه")
    .replaceAll("ك", "ک")
    .replaceAll("ي", "ی");
}

function generateKurdishReply(userText: string): string {
  const text = normalize(userText || "");

  const greetings = [
    "سڵاو! من زیرەکی دەستکردی کوردیم.",
    "سڵاو هاتووت بەخێربێیت 👋",
  ];

  const capabilities =
    "دەتوانم یارمەتیت بدەم لە: وەڵامدانەوەی پرسیارەکان، ڕوونکردنەوەی بابەتەکان، خولاسەکردن، بەرهەم هێنانی نموونە-کود، و ڕێنماییە فنیەکان—هەموو بە کوردی.";

  if (/(سلاو|سڵاو|slaw)/.test(text)) {
    return `${greetings[0]} ${capabilities}`;
  }

  // Repo-aware quick helps
  if (/tidy|libtidy|html/.test(text)) {
    return (
      "LibTidy یەکێکە لە ئامرازەکان بۆ پاککردنەوە و ڕاستکردنەوەی HTML. دەتوانیت لە ڕێگەی کۆمپیڵکردن یان بەکاربردنی بنەمایی Next.js ڕووکاری بۆی دروست بکەیت. هەر پرسیارێکت هەبێت لەسەر چۆنیەتی بەکارهێنانی Tidy، پەیام بنێرە."
    );
  }

  if (/(چۆن|چون|how).*(دابمەزرێ|داگرتن|ڕێکخستن|run|build)/.test(text)) {
    return (
      "بۆ دەستپێکردن لە پڕۆژەکە: 1) لە بواری platform بەکارهێنانی 'npm install' بکە؛ 2) 'npm run dev'؛ 3) بەڕێوەبردنی پەیجەکانی Next.js لە 'http://localhost:3000'. ئەگەر هەڵە ڕوویدا، وردەکارییەکان بنێرە."
    );
  }

  // Generic helpful echo-style response
  return [
    greetings[1],
    capabilities,
    `تێگەشتنم لە داواکارییەکەت: «${userText}». هتد؟ دەتوانم یارمەتیت بدەم بە دانانی هێڵە ھەلبژاردن و وەڵامی ورد.`,
  ].join("\n\n");
}

async function callOpenAI(messages: ChatMessage[]): Promise<string | null> {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return null;

  try {
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages,
        temperature: 0.2,
      }),
    });

    if (!response.ok) {
      return null;
    }
    const data = (await response.json()) as OpenAIChatResponse;
    const reply = data?.choices?.[0]?.message?.content;
    return typeof reply === "string" ? reply : null;
  } catch {
    return null;
  }
}

export async function POST(req: Request) {
  try {
    const { messages } = (await req.json()) as {
      messages?: ChatMessage[];
    };

    const sanitized: ChatMessage[] = Array.isArray(messages)
      ? messages
          .filter((m) => m && typeof m.content === "string")
          .slice(-16)
      : [];

    const lastUser = sanitized
      .slice()
      .reverse()
      .find((m) => m.role === "user");

    const systemHeader: ChatMessage = {
      role: "system",
      content:
        "تۆ یارمەتیدەرێکی زیرەکی کوردییت. هەمیشە وەڵامەکان بە کوردی (کوردیی ناوەندی) بنووسە و زانیاری ورد بدە.",
    };

    // Try provider first if configured
    const providerReply = await callOpenAI([systemHeader, ...sanitized]);
    if (providerReply) {
      return NextResponse.json({ reply: providerReply });
    }

    // Fallback local reply
    const reply = generateKurdishReply(lastUser?.content ?? "");
    return NextResponse.json({ reply });
  } catch {
    return NextResponse.json(
      { error: "Invalid request body." },
      { status: 400 },
    );
  }
}
