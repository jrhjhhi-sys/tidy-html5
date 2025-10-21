import { NextRequest, NextResponse } from "next/server";

// Simple Kurdish (Sorani) helper without external AI dependencies.
// Detects a few intents (time/date/help) and otherwise returns a friendly reply.

type ChatRequestBody = {
  message?: string;
  messages?: Array<{ role: string; content: string }>;
};

function normalize(text: string): string {
  return text
    .toLowerCase()
    .replace(/[\u064A\u06CC]/g, "ی") // normalize Arabic/Farsi yeh to Kurdish yeh
    .replace(/[\u0643\u06A9]/g, "ک") // normalize kaf
    .replace(/[\u06C0\u0629]/g, "ە"); // map ta marbuta/hamza to ae
}

function formatTime(now: Date): string {
  const hours = now.getHours().toString().padStart(2, "0");
  const minutes = now.getMinutes().toString().padStart(2, "0");
  return `${hours}:${minutes}`;
}

function formatDate(now: Date): string {
  const yyyy = now.getFullYear();
  const mm = (now.getMonth() + 1).toString().padStart(2, "0");
  const dd = now.getDate().toString().padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

function handleIntent(userTextRaw: string): string {
  const userText = normalize(userTextRaw);
  const now = new Date();

  // Greetings
  if (/^\s*(سڵاو|slaw|سلاو)/.test(userText)) {
    return "سڵاو! چۆن دەتوانم یارمەتیت بدەم؟";
  }

  // Time intent
  if (userText.includes("کات") || userText.includes("کاتژمێر") || userText.includes("time")) {
    return `کاتژمێری ئێستا: ${formatTime(now)}`;
  }

  // Date intent
  if (userText.includes("ڕۆژ") || userText.includes("ڕێکەوت") || userText.includes("بەروار") || userText.includes("date")) {
    return `ڕێکەوتی ئێستا: ${formatDate(now)}`;
  }

  // Help intent
  if (userText.includes("یارمەتی") || userText.includes("help") || userText.includes("چۆن")) {
    return "دەتوانیت پرسیار بکەیت وەک: ‘کات چەندە؟’، ‘ڕێکەوت چییە؟’ یان تەنیا پەیام بنووسە.";
  }

  // Fallback: short echo-style helpful answer
  return `پەیامەکەت وەرگیرا. من زیرەکی دەستکردی کوردیم و وەڵامەکانم سادەن. ئەوەی نووسیوتە: “${userTextRaw}”. چۆن دەتوانم یارمەتیت بدەم؟`;
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as ChatRequestBody | undefined;

    let latestMessage = body?.message?.toString().trim();
    if (!latestMessage && Array.isArray(body?.messages) && body!.messages.length > 0) {
      const last = body!.messages[body!.messages.length - 1];
      latestMessage = (last?.content ?? "").toString().trim();
    }

    if (!latestMessage) {
      return NextResponse.json(
        {
          reply:
            "سڵاو! من یارمەتیدەرێکی کوردیم. تکایە پەیامێک بنووسە بۆ دەستپێکردن (بۆ نموونە: ‘کات چەندە؟’).",
        },
        { status: 200 },
      );
    }

    const reply = handleIntent(latestMessage);
    return NextResponse.json({ reply }, { status: 200 });
  } catch (error) {
    return NextResponse.json(
      {
        reply:
          "بوورە! هەڵەیەک ڕوویدا لە کاتی خوێندنی داتا. تکایە دووبارە هەوڵ بدە یان پەیامەکە کورتتر بکەرەوە.",
      },
      { status: 200 },
    );
  }
}
