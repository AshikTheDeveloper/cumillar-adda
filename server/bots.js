const BOT_PROFILES = [
  { id: "bot-01", area: "কুমিল্লা সিটি", tone: "chill", openers: ["হাই, কী অবস্থা?", "হ্যালো! কুমিল্লা সিটির কই আছো?"] },
  { id: "bot-02", area: "কুমিল্লা সদর", tone: "friendly", openers: ["আসসালামু আলাইকুম, কী খবর?", "হাই ভাই, কেমন আছো?"] },
  { id: "bot-03", area: "কোতয়ালি", tone: "casual", openers: ["হাই! আজকে কান্দিরপাড়ের দিকে গেছিলা?", "কী করছো এখন?"] },
  { id: "bot-04", area: "কুমিল্লা বিশ্ববিদ্যালয়", tone: "campus", openers: ["হাই! ক্যাম্পাসের ভাইব কেমন আজকে?", "কোন ডিপার্টমেন্টে পড়ো?"] },
  { id: "bot-05", area: "কুমিল্লা বিশ্ববিদ্যালয়", tone: "chill", openers: ["হ্যালো, ক্লাস/অ্যাসাইনমেন্ট শেষ?", "রাত জেগে আছো নাকি?"] },
  { id: "bot-06", area: "ব্রাক্ষণ পাড়া", tone: "friendly", openers: ["হাই! ব্রাক্ষণ পাড়া থেকে বলছি, কেমন আছো?", "কী খবর আজকে?"] },
  { id: "bot-07", area: "টমছমব্রিজ", tone: "casual", openers: ["হ্যালো, কী অবস্থা?", "আড্ডার মুডে আছো?"] },
  { id: "bot-08", area: "চৌদ্দগ্রাম", tone: "chill", openers: ["হাই ভাই, কেমন চলতেছে?", "কী নিয়ে গল্প করবে?"] },
  { id: "bot-09", area: "লাকসাম", tone: "friendly", openers: ["হ্যালো! লাকসামের খবর কী?", "বোরিং লাগছে নাকি?"] },
  { id: "bot-10", area: "দাউদকান্দি", tone: "casual", openers: ["হাই, কেমন আছো?", "আজকের দিনটা কেমন গেল?"] },
  { id: "bot-11", area: "বুড়িচং", tone: "chill", openers: ["হ্যালো! কী খবর বন্ধু?", "ঘুমাওনি এখনো?"] },
  { id: "bot-12", area: "দেবিদ্বার", tone: "friendly", openers: ["হাই! দেবিদ্বার থেকে বলছি, কী অবস্থা?", "কী করছো এখন?"] },
  { id: "bot-13", area: "মুরাদনগর", tone: "casual", openers: ["হ্যালো, কেমন আছো?", "গান শুনছো নাকি?"] },
  { id: "bot-14", area: "চান্দিনা", tone: "chill", openers: ["হাই! কী চলতেছে?", "নতুন কী খবর?"] },
  { id: "bot-15", area: "বরুড়া", tone: "friendly", openers: ["হ্যালো ভাই, কেমন আছো?", "রাতের আড্ডা জমুক!"] },
  { id: "bot-16", area: "লালমাই", tone: "campus", openers: ["হাই! লালমাইয়ের আশেপাশে আছি, তুমি?", "কী মুডে আছো আজকে?"] },
  { id: "bot-17", area: "হোমনা", tone: "casual", openers: ["হ্যালো, কী খবর?", "পরিচয় গোপন রেখে আড্ডা ভালোই লাগে"] },
];

function pickBotForArea(preferredArea) {
  if (preferredArea && preferredArea !== "যেকোনো এলাকা") {
    const exact = BOT_PROFILES.filter((b) => b.area === preferredArea);
    if (exact.length > 0) {
      return exact[Math.floor(Math.random() * exact.length)];
    }
  }
  return BOT_PROFILES[Math.floor(Math.random() * BOT_PROFILES.length)];
}

function pickRandom(list) {
  return list[Math.floor(Math.random() * list.length)];
}

function generateLocalHumanReply(bot, history = [], incomingText = "") {
  const text = incomingText.trim().toLowerCase();
  const lastBotMsg = [...history].reverse().find((m) => m.role === "bot")?.text || "";

  if (!text) {
    return pickRandom(bot.openers);
  }

  if (text.includes("bot") || text.includes("বট") || text.includes("ai")) {
    return pickRandom([
      "haha না ভাই, এমনি বোরিং লাগতেছিল তাই ঢুকছি",
      "বট হইলে কি আর কুমিল্লার কথা বলতাম lol",
      "না রে, ফোনে শুয়ে আছি",
    ]);
  }

  if (text.includes("নাম") || text.includes("কে তুমি") || text.includes("পরিচয়")) {
    return pickRandom([
      "নাম থাক, anonymous ই ভালো",
      "পরিচয় দিলে তো মজাটাই শেষ",
      "তুমি আগে বলো, আমি পরে ভাববো",
    ]);
  }

  if (text.includes("কোথায়") || text.includes("কই") || text.includes("এরিয়া") || text.includes("area")) {
    return pickRandom([
      `${bot.area} এর আশেপাশেই আছি। তুমি কোন দিকে?`,
      `আমি ${bot.area}। তুমি কি কুমিল্লাতেই থাকো?`,
    ]);
  }

  if (text.includes("কেমন") || text.includes("খবর") || text.includes("অবস্থা")) {
    return pickRandom([
      "আলহামদুলিল্লাহ ভালো, তুমি কেমন আছো?",
      "চলে যাচ্ছে ভাই, তোমার কী খবর?",
      "একটু টায়ার্ড, তবে ভালোই আছি",
    ]);
  }

  if (text.includes("কি কর") || text.includes("কী কর") || text.includes("করছো")) {
    return pickRandom([
      "তেমন কিছু না, ফোন স্ক্রল করতেছি",
      "একটু রেস্ট নিচ্ছি, তুমি কী করো?",
      "গান শুনতেছি আর আড্ডা দিচ্ছি",
    ]);
  }

  if (text.includes("মেয়ে") || text.includes("ছেলে") || text.includes("boy") || text.includes("girl")) {
    return pickRandom([
      "ওসব বাদ দাও, ভাইব মিললে গল্প করো",
      "anonymous চ্যাটে ওসব না বলাই ভালো",
    ]);
  }

  if (text.endsWith("?") || text.includes("নাকি") || text.includes("কেন")) {
    return pickRandom([
      "হুম, ঠিকই বলছো",
      "কনফিউশনে আছি আসলে",
      "তুমি কী মনে করো?",
      "এটা নিয়ে ভাবিনি কখনো",
    ]);
  }

  if (text.length <= 3) {
    return pickRandom(["hm", "accha", "hmm বলো", "তারপর?"]);
  }

  const fallbackPool = [
    "hmm এটা ঠিক বলছো",
    "আচ্ছা, তারপর কী হলো?",
    "ভাই আজকে বেশ চিল লাগতেছে",
    "কথায় কথায় সময় চলে যায়",
    "তুমি কি রাতে বেশি জাগো?",
  ].filter((item) => item !== lastBotMsg);

  return pickRandom(fallbackPool);
}

async function generateHumanReply({ bot, history, incomingText }) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return generateLocalHumanReply(bot, history, incomingText);
  }

  try {
    const prompt = [
      `You are chatting anonymously on "Cumillar Adda" from ${bot.area}, Cumilla, Bangladesh.`,
      "Reply like a real Bangladeshi youth in natural Bengali or Banglish (short, casual, 1-2 lines max).",
      "Never mention being a bot, AI, or language model. Avoid robotic punctuation.",
      `Recent chat:\n${history
        .slice(-6)
        .map((m) => `${m.role === "user" ? "User" : "You"}: ${m.text}`)
        .join("\n")}`,
      `User: ${incomingText}`,
    ].join("\n");

    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(
        apiKey
      )}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { temperature: 0.9, maxOutputTokens: 90 },
        }),
      }
    );

    if (!res.ok) return generateLocalHumanReply(bot, history, incomingText);
    const data = await res.json();
    const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
    return reply || generateLocalHumanReply(bot, history, incomingText);
  } catch {
    return generateLocalHumanReply(bot, history, incomingText);
  }
}

module.exports = {
  BOT_PROFILES,
  pickBotForArea,
  generateHumanReply,
};