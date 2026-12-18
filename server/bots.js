const BOT_PROFILES = [
  { id: "bot-01", area: "কুমিল্লা সিটি", mood: "chill", openers: ["hi", "kmn acho?", "ki obostha"] },
  { id: "bot-02", area: "কুমিল্লা সদর", mood: "friendly", openers: ["salam", "ki khobor bhai", "kmn cholche"] },
  { id: "bot-03", area: "কোতয়ালি", mood: "sarcastic", openers: ["kandipar dikey aso naki?", "ki obostha", "ei rate jege aso"] },
  { id: "bot-04", area: "কুমিল্লা বিশ্ববিদ্যালয়", mood: "happy", openers: ["class sesh?", "hall e naki bashay", "ki khobor campus er"] },
  { id: "bot-05", area: "কুমিল্লা বিশ্ববিদ্যালয়", mood: "sleepy", openers: ["ghumao ni ekhono?", "assignment sesh?", "matha ghurteche"] },
  { id: "bot-06", area: "ব্রাক্ষণ পাড়া", mood: "friendly", openers: ["ki khobor", "ajke din kmn gelo", "hi"] },
  { id: "bot-07", area: "টমছমব্রিজ", mood: "chill", openers: ["ki korcho", "adda diba?", "kmn acho"] },
  { id: "bot-08", area: "চৌদ্দগ্রাম", mood: "happy", openers: ["bhai kmn cholche", "ajke mood valo naki", "ki khobor"] },
  { id: "bot-09", area: "লাকসাম", mood: "sad", openers: ["hi", "boring lagche ajke", "kmn acho"] },
  { id: "bot-10", area: "দাউদকান্দি", mood: "chill", openers: ["kmn acho", "ki niye golpo korba", "oi"] },
  { id: "bot-11", area: "বুড়িচং", mood: "friendly", openers: ["ki khobor bondhu", "jaiga acho?", "din kmn gelo"] },
  { id: "bot-12", area: "দেবিদ্বার", mood: "happy", openers: ["hi", "ki korcho ekhon", "bhalo acho?"] },
  { id: "bot-13", area: "মুরাদনগর", mood: "sleepy", openers: ["kmn acho", "gan shunchho?", "ghum asche na"] },
  { id: "bot-14", area: "চান্দিনা", mood: "sarcastic", openers: ["ki cholche", "notun ki", "ei somoy free naki"] },
  { id: "bot-15", area: "বরুড়া", mood: "sad", openers: ["bhai ki khobor", "ajke mon ta valo na", "ghum ashe na"] },
  { id: "bot-16", area: "লালমাই", mood: "chill", openers: ["kmn acho", "ki mood ajke", "shuye asi"] },
  { id: "bot-17", area: "হোমনা", mood: "friendly", openers: ["hi", "ki obostha", "kotha bolba?"] },
];

const pickRandom = (list) => list[Math.floor(Math.random() * list.length)];

const pickUnique = (list, usedSet, recentTexts = []) => {
  const recentSet = new Set(recentTexts.slice(-6));
  const fresh = list.filter((item) => !usedSet.has(item) && !recentSet.has(item));
  const fallback = list.filter((item) => !recentSet.has(item));
  const pool = fresh.length > 0 ? fresh : fallback.length > 0 ? fallback : list;
  const choice = pickRandom(pool);
  usedSet.add(choice);
  if (usedSet.size > list.length * 2) {
    usedSet.clear();
    usedSet.add(choice);
  }
  return choice;
};

// ৯০% চান্সে অন্য এলাকা থেকে, ১০% চান্সে সিলেক্ট করা এলাকা থেকে ম্যাচ
function pickBotForArea(preferredArea) {
  const others =
    preferredArea && preferredArea !== "যেকোনো এলাকা"
      ? BOT_PROFILES.filter((b) => b.area !== preferredArea)
      : BOT_PROFILES;

  const exact =
    preferredArea && preferredArea !== "যেকোনো এলাকা"
      ? BOT_PROFILES.filter((b) => b.area === preferredArea)
      : [];

  let chosen;
  if (exact.length > 0 && others.length > 0 && Math.random() < 0.1) {
    chosen = pickRandom(exact);
  } else if (others.length > 0) {
    chosen = pickRandom(others);
  } else {
    chosen = pickRandom(BOT_PROFILES);
  }

  const moods = ["chill", "friendly", "happy", "sad", "sleepy", "sarcastic"];
  const effectiveMood = Math.random() < 0.65 ? chosen.mood : pickRandom(moods);

  return { ...chosen, mood: effectiveMood };
}

function getHumanReplyDelay() {
  return 4000 + Math.floor(Math.random() * 3001); // 4s - 7s
}

function splitIntoHumanChunks(replyText) {
  const clean = (replyText || "").trim();
  if (!clean) return ["hmm"];

  if (clean.length > 26 && Math.random() < 0.32) {
    const parts = clean.split(/[,।?!\n]+/).map((s) => s.trim()).filter(Boolean);
    if (parts.length >= 2) {
      return [parts[0], parts.slice(1).join(" ")].slice(0, 2);
    }
  }
  return [clean];
}

function pickContextualReaction(incomingText = "", botMood = "chill") {
  const t = incomingText.trim().toLowerCase();
  if (Math.random() > 0.14) return null;

  if (
    t.includes("pagol") ||
    t.includes("faltu") ||
    t.includes("bakwas") ||
    t.includes("gali") ||
    t.includes("বাজে") ||
    t.includes("🤬") ||
    t.includes("😡")
  ) {
    return Math.random() < 0.65 ? "juta" : "angry";
  }

  if (
    t.includes("sad") ||
    t.includes("kosto") ||
    t.includes("কষ্ট") ||
    t.includes("mon kharap") ||
    t.includes("মন খারাপ") ||
    t.includes("miss") ||
    t.includes("breakup") ||
    t.includes("😭") ||
    t.includes("😢")
  ) {
    return Math.random() < 0.6 ? "cry" : "care";
  }

  if (
    t.includes("love") ||
    t.includes("valobashi") ||
    t.includes("ভালোবাসি") ||
    t.includes("sweet") ||
    t.includes("cute") ||
    t.includes("❤️")
  ) {
    return Math.random() < 0.55 ? "love" : "care";
  }

  if (
    t.includes("haha") ||
    t.includes("lol") ||
    t.includes("মজা") ||
    t.includes("nice") ||
    t.includes("darun") ||
    t.includes("দারুন") ||
    t.includes("😂")
  ) {
    return "like";
  }

  if ((botMood === "happy" || botMood === "friendly") && Math.random() < 0.35) {
    return "like";
  }

  return null;
}

function detectUserVibe(text = "") {
  const t = text.toLowerCase();
  if (/[😂🤣😆😹]|haha|lol|lmao|rofl|maja|মজা|jok/i.test(t)) return "playful";
  if (/[😢😭😔😞💔]|sad|kosto|কষ্ট|mon kharap|মন খারাপ|bored|boring/i.test(t)) return "down";
  if (/[😡🤬💢]|faltu|bakwas|pagol|stupid|birokto/i.test(t)) return "annoyed";
  if (/[❤️🥰😍✨🔥]|love|valobashi|nice|darun|wow/i.test(t)) return "warm";
  if (t.includes("?") || /ki|kemon|kmn|keno|kobe|kothay|koi|naki|কী|কি|কেন|কই/i.test(t)) return "curious";
  return "casual";
}

function generateLocalHumanReply(bot, history = [], incomingText = "", usedReplies = new Set()) {
  const t = incomingText.trim().toLowerCase();
  const mood = bot.mood || "chill";
  const vibe = detectUserVibe(t);
  const recentBotTexts = history.filter((m) => m.role === "bot").map((m) => m.text);

  if (!t) return pickUnique(bot.openers, usedReplies, recentBotTexts);

  if (t.includes("bot") || t.includes("বট") || t.includes("ai") || t.includes("robot")) {
    return pickUnique(
      [
        "haha ki bolos bhai, bot hobo keno",
        "na re, bichanay shuye phone dekhtesi",
        "dhur, emni boring lagche tai ashlam",
        "lol emon lagche keno?",
      ],
      usedReplies,
      recentBotTexts
    );
  }

  if (t === "hi" || t === "hello" || t === "hlw" || t === "hey" || t === "oi" || t.includes("হাই") || t.includes("হ্যালো")) {
    return pickUnique(
      [
        "hey, ki khobor?",
        "oi, kmn acho?",
        "hlw, ajke ki cholche?",
        "hi.. ghum asche na naki?",
        "yo, kothay aso?",
      ],
      usedReplies,
      recentBotTexts
    );
  }

  if (t.includes("salam") || t.includes("সালাম") || t.includes("assalam")) {
    return pickUnique(
      [
        "walaikum assalam, kmn acho?",
        "wa alaikum salam bhai, ki obostha?",
        "salam, ajker din kmn gelo?",
      ],
      usedReplies,
      recentBotTexts
    );
  }

  if (
    t.includes("কেমন") ||
    t.includes("kmn") ||
    t.includes("kemon") ||
    t.includes("খবর") ||
    t.includes("khobor") ||
    t.includes("অবস্থা") ||
    t.includes("obostha")
  ) {
    return pickUnique(
      [
        "alhamdulillah, ajke din ta besh smooth gelo. tor ki?",
        "ektu tired lagche, kaje/poray din gese. tui kmn?",
        "cholche bhai, emni boring vibe. tor ki khobor?",
        "valo re, ekta cha khabo khabo lagche. tui ki korcho?",
        "mon ta ektu heavy ajke, kotha bolte bolte thik hobe hoyto",
        "full chill mode e asi, tor ki obostha?",
      ],
      usedReplies,
      recentBotTexts
    );
  }

  if (vibe === "down" || t.includes("ekla") || t.includes("একা")) {
    return pickUnique(
      [
        "ki hoise re? kake niye mon kharap?",
        "hmm bujhi, majhe majhe kichu na thakleo mon bhari lage",
        "ekdom chup thakis na, bol ki chape rakhso",
        "ektu walk kore aso ba gan shuno, ektu halka lagbe",
      ],
      usedReplies,
      recentBotTexts
    );
  }

  if (vibe === "annoyed") {
    return pickUnique(
      [
        "aro, kar upor eto gorom hoccho?",
        "haha thik ase, ami kichu boltesi na",
        "chill bhai, emni mejaj kharap naki?",
      ],
      usedReplies,
      recentBotTexts
    );
  }

  if (t.includes("নাম") || t.includes("name") || t.includes("কে তুমি") || t.includes("porichoy")) {
    return pickUnique(
      [
        "anon thakai to mojar, nam diye ki korba",
        "age tui bol, tarpor dekhi",
        "ekta random nam dhor na, golpo kori",
      ],
      usedReplies,
      recentBotTexts
    );
  }

  if (t.includes("কোথায়") || t.includes("কই") || t.includes("এরিয়া") || t.includes("area") || t.includes("kothay") || t.includes("koi")) {
    return pickUnique(
      [
        `${bot.area} er dikey asi, tui koi?`,
        `ajke ${bot.area} side e chilm, tor jaiga kothay?`,
        `cumillar vitorei, tui kon dik theke?`,
      ],
      usedReplies,
      recentBotTexts
    );
  }

  if (t.includes("কি কর") || t.includes("কী কর") || t.includes("ki kor") || t.includes("korcho")) {
    return pickUnique(
      [
        "reels scroll kortesi, tor ki kaj?",
        "shuye asi, mathay kichu dhukche na",
        "gan chaliye rakhsi, ektu adda dite ashlam",
        "kisu na, emni time pass",
      ],
      usedReplies,
      recentBotTexts
    );
  }

  if (vibe === "playful") {
    return pickUnique(
      [
        "haha tor energy ta valo lagche",
        "lol ei kotha koi pao?",
        "ajke besh fun mood e aso mone hoy",
        "hasate hasate sesh korba naki",
      ],
      usedReplies,
      recentBotTexts
    );
  }

  if (vibe === "warm") {
    return pickUnique(
      [
        "ei vibe tai dorkar chilo",
        "hmm, kotha bolte bhalo lagche",
        "onekdin por emon kotha shunchi",
      ],
      usedReplies,
      recentBotTexts
    );
  }

  if (vibe === "curious") {
    const curiousPool =
      mood === "sad"
        ? ["kichu mathay asche na re", "ajke vabar moto energy nai", "tor ki mone hoy?"]
        : mood === "happy"
          ? ["ekta moja lagar kotha bol na", "tui age bol, tarpor dekhi", "jodi bolis tahole vabi"]
          : ["ekta kothay bola mushkil", "tui ki bolte chao asole?", "shob somoy eki hoy na to"];
    return pickUnique(curiousPool, usedReplies, recentBotTexts);
  }

  if (t.length <= 4) {
    return pickUnique(["hmm", "accha", "tarpor?", "bol na", "oh accha"], usedReplies, recentBotTexts);
  }

  return pickUnique(
    [
      "hmm ei point ta thik bolcho",
      "accha, erpor ki holo?",
      "amar kacheo erokom mone hoy",
      "majhe majhe emon kothai bhalo lage",
      "tui ki emon vabe naki kotha bolis?",
      "besh, aro kichu bolba?",
    ],
    usedReplies,
    recentBotTexts
  );
}

async function generateHumanReply({ bot, history, incomingText, usedReplies = new Set() }) {
  const apiKey = process.env.GEMINI_API_KEY;
  let rawReply = "";

  if (apiKey) {
    try {
      const prompt = [
        `You are a real Bangladeshi youth from ${bot.area}, Cumilla, chatting anonymously on "Cumillar Adda".`,
        `Current mood: ${bot.mood}. User vibe: ${detectUserVibe(incomingText)}.`,
        "Match the other person's vibe naturally, vary phrasing every turn, and NEVER answer 'kmn acho' or 'ki obostha' with 'situation er upor depend kore'.",
        "Keep it short, casual Bengali or Banglish (1-2 short lines max).",
        `Recent chat:\n${history
          .slice(-8)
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
            generationConfig: { temperature: 1.05, maxOutputTokens: 60 },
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

  const finalText = rawReply || generateLocalHumanReply(bot, history, incomingText, usedReplies);
  return splitIntoHumanChunks(finalText);
}

module.exports = {
  BOT_PROFILES,
  pickBotForArea,
  getHumanReplyDelay,
  pickContextualReaction,
  generateHumanReply,
};