const BOT_PROFILES = [
  { id: "bot-01", area: "কুমিল্লা সিটি", openers: ["hi", "kmn acho?", "oi"] },
  { id: "bot-02", area: "কুমিল্লা সদর", openers: ["salam", "ki khobor bhai"] },
  { id: "bot-03", area: "কোতয়ালি", openers: ["kandipar dikey aso naki?", "ki obostha"] },
  { id: "bot-04", area: "কুমিল্লা বিশ্ববিদ্যালয়", openers: ["class sesh?", "hall e naki bashay"] },
  { id: "bot-05", area: "কুমিল্লা বিশ্ববিদ্যালয়", openers: ["ghumao ni ekhono?", "assignment ki obostha"] },
  { id: "bot-06", area: "ব্রাক্ষণ পাড়া", openers: ["ki khobor", "ajke din kmn gelo"] },
  { id: "bot-07", area: "টমছমব্রিজ", openers: ["ki korcho", "adda diba?"] },
  { id: "bot-08", area: "চৌদ্দগ্রাম", openers: ["bhai kmn cholche", "ki obostha"] },
  { id: "bot-09", area: "লাকসাম", openers: ["hi", "boring lagche naki"] },
  { id: "bot-10", area: "দাউদকান্দি", openers: ["kmn acho", "ki niye golpo korba"] },
  { id: "bot-11", area: "বুড়িচং", openers: ["ki khobor bondhu", "jaiga acho?"] },
  { id: "bot-12", area: "দেবিদ্বার", openers: ["hi", "ki korcho ekhon"] },
  { id: "bot-13", area: "মুরাদনগর", openers: ["kmn acho", "gan shunchho?"] },
  { id: "bot-14", area: "চান্দিনা", openers: ["ki cholche", "notun ki"] },
  { id: "bot-15", area: "বরুড়া", openers: ["bhai ki khobor", "ghum ashe na"] },
  { id: "bot-16", area: "লালমাই", openers: ["kmn acho", "ki mood ajke"] },
  { id: "bot-17", area: "হোমনা", openers: ["hi", "ki obostha"] },
];

const pickRandom = (list) => list[Math.floor(Math.random() * list.length)];

function pickBotForArea(preferredArea) {
  if (preferredArea && preferredArea !== "যেকোনো এলাকা") {
    const exact = BOT_PROFILES.filter((b) => b.area === preferredArea);
    if (exact.length > 0) return pickRandom(exact);
  }
  return pickRandom(BOT_PROFILES);
}

// মানুষের মতো অনিয়মিত রিপ্লাই টাইমিং (ms)
function getHumanReplyDelay(incomingText = "") {
  const r = Math.random();
  const baseExtra = Math.min(8000, incomingText.length * 90);

  if (r < 0.35) {
    // স্বাভাবিক: 5s - 18s
    return 5000 + Math.floor(Math.random() * 13000) + Math.floor(baseExtra * 0.4);
  }
  if (r < 0.72) {
    // একটু দেরি (ফোন দেখছে/টাইপ করছে): 18s - 55s
    return 18000 + Math.floor(Math.random() * 37000) + Math.floor(baseExtra * 0.6);
  }
  if (r < 0.92) {
    // বিজি/স্ক্রল করছে: 60s - 145s
    return 60000 + Math.floor(Math.random() * 85000);
  }
  // মাঝেমধ্যে AFK / অনেকক্ষণ পর দেখা: 2.5m - 5m
  return 150000 + Math.floor(Math.random() * 150000);
}

function splitIntoHumanChunks(replyText) {
  const clean = (replyText || "").trim();
  if (!clean) return ["hmm"];

  // মাঝেমধ্যে ১ লাইনের বদলে ২টা ছোট মেসেজে ভাগ করে
  if (clean.length > 28 && Math.random() < 0.32) {
    const parts = clean.split(/[,।?!]+/).map((s) => s.trim()).filter(Boolean);
    if (parts.length >= 2) {
      return [parts[0], parts.slice(1).join(" ")].slice(0, 2);
    }
  }
  return [clean];
}

function pickContextualReaction(incomingText = "") {
  const t = incomingText.toLowerCase();

  // প্রতি মেসেজে রিঅ্যাকশন নয়; খুব কম ও কনটেক্সট অনুযায়ী
  if (Math.random() > 0.08) return null;

  if (t.includes("pagol") || t.includes("faltu") || t.includes("bakwas") || t.includes("🤬")) {
    return Math.random() < 0.6 ? "juta" : "angry";
  }
  if (t.includes("kosto") || t.includes("sad") || t.includes("kann") || t.includes("miss") || t.includes("😢")) {
    return "cry";
  }
  if (t.includes("love") || t.includes("valobashi") || t.includes("❤️")) {
    return Math.random() < 0.5 ? "love" : "care";
  }
  return pickRandom(["like", "care", "love"]);
}

function generateLocalHumanReply(bot, history = [], incomingText = "") {
  const text = incomingText.trim().toLowerCase();
  const lastBotMsg = [...history].reverse().find((m) => m.role === "bot")?.text || "";

  if (!text) return pickRandom(bot.openers);

  if (text.includes("bot") || text.includes("বট") || text.includes("ai")) {
    return pickRandom([
      "haha bhai ki bolos",
      "bichanay shuye asi, bot koi paba",
      "lol na re",
    ]);
  }

  if (text.includes("নাম") || text.includes("name") || text.includes("কে তুমি")) {
    return pickRandom([
      "nam lagbe na",
      "anon thakai valo",
      "age tui bol",
    ]);
  }

  if (text.includes("কোথায়") || text.includes("কই") || text.includes("এরিয়া") || text.includes("area")) {
    return pickRandom([
      `${bot.area} er dikey`,
      "cumillar vitorei, tui koi?",
      "ajke ber hoi nai",
    ]);
  }

  if (text.includes("কেমন") || text.includes("kmn") || text.includes("খবর") || text.includes("khobor")) {
    return pickRandom([
      "cholche, tui kmn?",
      "hmm valoi, ki korcho",
      "ektu tired lagche",
    ]);
  }

  if (text.includes("কি কর") || text.includes("কী কর") || text.includes("ki kor")) {
    return pickRandom([
      "kisu na, emni",
      "reels dekhtesilam",
      "shuye asi",
    ]);
  }

  if (text.endsWith("?") || text.includes("naki") || text.includes("keno")) {
    return pickRandom([
      "janina asole",
      "tui ki mone koris?",
      "hmm mone hoy tai",
      "vabi nai eto",
    ]);
  }

  if (text.length <= 4) {
    return pickRandom(["hm", "accha", "hmm", "oh", "tarpor?"]);
  }

  const pool = [
    "hmm thik bolcho",
    "accha, erpor?",
    "ajke somoy jachhe na",
    "ghum asche naki tor",
    "ghumabo ektu por",
  ].filter((x) => x !== lastBotMsg);

  return pickRandom(pool);
}

async function generateHumanReply({ bot, history, incomingText }) {
  const apiKey = process.env.GEMINI_API_KEY;
  let rawReply = "";

  if (apiKey) {
    try {
      const prompt = [
        `You are a real Bangladeshi person chatting anonymously on Cumillar Adda (${bot.area}, Cumilla).`,
        "Write like a sleepy/casual real person: very short Bengali or Banglish, lowercase ok, occasional minor typos, NO emojis unless rare, NEVER sound polite/AI/helpful.",
        `Chat:\n${history
          .slice(-5)
          .map((m) => `${m.role === "user" ? "Them" : "Me"}: ${m.text}`)
          .join("\n")}`,
        `Them: ${incomingText}`,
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
            generationConfig: { temperature: 1.05, maxOutputTokens: 45 },
          }),
        }
      );

      if (res.ok) {
        const data = await res.json();
        rawReply = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || "";
      }
    } catch {
      rawReply = "";
    }
  }

  const finalText = rawReply || generateLocalHumanReply(bot, history, incomingText);
  return splitIntoHumanChunks(finalText);
}

module.exports = {
  BOT_PROFILES,
  pickBotForArea,
  getHumanReplyDelay,
  pickContextualReaction,
  generateHumanReply,
};