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

const pickUnique = (list, usedSet) => {
  const unused = list.filter((item) => !usedSet.has(item));
  const pool = unused.length > 0 ? unused : list;
  const choice = pickRandom(pool);
  usedSet.add(choice);
  return choice;
};

function pickBotForArea(preferredArea) {
  if (preferredArea && preferredArea !== "যেকোনো এলাকা") {
    const exact = BOT_PROFILES.filter((b) => b.area === preferredArea);
    if (exact.length > 0) return pickRandom(exact);
  }
  return pickRandom(BOT_PROFILES);
}

// মানুষের মতো ধীর ও অনিয়মিত রিপ্লাই টাইমিং (ms)
function getHumanReplyDelay(incomingText = "") {
  const r = Math.random();
  const typingTime = Math.min(9000, incomingText.length * 140);

  if (r < 0.28) {
    // একটু তাড়াতাড়ি: 8s - 18s
    return 8000 + Math.floor(Math.random() * 10000) + Math.floor(typingTime * 0.4);
  }
  if (r < 0.68) {
    // স্বাভাবিক মানুষ: 18s - 45s
    return 18000 + Math.floor(Math.random() * 27000) + Math.floor(typingTime * 0.7);
  }
  if (r < 0.90) {
    // ব্যস্ত/অন্য ট্যাবে আছে: 45s - 95s
    return 45000 + Math.floor(Math.random() * 50000);
  }
  // মাঝেমধ্যে একটু বেশি দেরি: 95s - 160s
  return 95000 + Math.floor(Math.random() * 65000);
}

function splitIntoHumanChunks(replyText) {
  const clean = (replyText || "").trim();
  if (!clean) return ["hmm"];

  if (clean.length > 26 && Math.random() < 0.35) {
    const parts = clean.split(/[,।?!\n]+/).map((s) => s.trim()).filter(Boolean);
    if (parts.length >= 2) {
      return [parts[0], parts.slice(1).join(" ")].slice(0, 2);
    }
  }
  return [clean];
}

// উল্টাপাল্টা রিঅ্যাকশন বন্ধ — শুধু কনটেক্সট মিললে ও কম চান্সে রিঅ্যাকশন
function pickContextualReaction(incomingText = "", botMood = "chill") {
  const t = incomingText.trim().toLowerCase();

  // বেশিরভাগ মেসেজে কোনো রিঅ্যাকশনই নয় (~৮৬% সময় চুপ)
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

  // মুড যদি happy/friendly হয় তবে খুব কম চান্সে like/care
  if ((botMood === "happy" || botMood === "friendly") && Math.random() < 0.35) {
    return "like";
  }

  return null;
}

function generateLocalHumanReply(bot, history = [], incomingText = "", usedReplies = new Set()) {
  const t = incomingText.trim().toLowerCase();
  const mood = bot.mood || "chill";

  if (!t) return pickUnique(bot.openers, usedReplies);

  // ১. বট / AI সন্দেহ করলে
  if (t.includes("bot") || t.includes("বট") || t.includes("ai") || t.includes("robot")) {
    return pickUnique(
      [
        "haha ki bolos bhai, bot hobo keno",
        "na re, bichanay shuye phone dekhtesi",
        "bot hoile eto late e reply ditam naki lol",
        "dhur, emni boring lagche tai ashlam",
      ],
      usedReplies
    );
  }

  // ২. সালাম / হাই / হ্যালো
  if (t === "hi" || t === "hello" || t === "hlw" || t === "hey" || t === "oi" || t.includes("হাই") || t.includes("হ্যালো")) {
    if (mood === "sad") return pickUnique(["hi, kmn acho?", "hmm hi, ajke mon ta valo na"], usedReplies);
    if (mood === "happy") return pickUnique(["hey! ki khobor?", "hii, kmn cholche din?"], usedReplies);
    if (mood === "sleepy") return pickUnique(["hi.. ghum asche", "hlw, jaiga acho?"], usedReplies);
    return pickUnique(["hi, kmn acho?", "hlw, ki khobor", "oi, ki obostha"], usedReplies);
  }

  if (t.includes("salam") || t.includes("সালাম") || t.includes("assalam")) {
    return pickUnique(["walaikum assalam, kmn acho?", "walaikum salam bhai, ki khobor?"], usedReplies);
  }

  // ৩. কেমন আছো / খবর
  if (t.includes("কেমন") || t.includes("kmn") || t.includes("kemon") || t.includes("খবর") || t.includes("khobor") || t.includes("অবস্থা")) {
    if (mood === "sad") {
      return pickUnique(["cholche konorokom, tui?", "temon valo na re, ektu mon kharap", "thik thak na ajke, tor ki khobor?"], usedReplies);
    }
    if (mood === "happy") {
      return pickUnique(["alhamdulillah bhalo! tor ki obostha?", "besh valo ajke, tui kmn?", "ekdom chill, tor din kmn gelo?"], usedReplies);
    }
    if (mood === "sleepy") {
      return pickUnique(["ektu tired lagche, tui?", "ghum asche but ghum jacche na, tor ki khobor?"], usedReplies);
    }
    return pickUnique(["alhamdulillah valoi, tui kmn?", "cholche bhai, tor ki khobor?", "valo, ki korcho ekhon?"], usedReplies);
  }

  // ৪. দুঃখ / মন খারাপ / কষ্ট
  if (t.includes("sad") || t.includes("kosto") || t.includes("কষ্ট") || t.includes("mon kharap") || t.includes("মন খারাপ") || t.includes("ekla") || t.includes("একা")) {
    return pickUnique(
      [
        "ki hoise bhai? bolte chao?",
        "hmm bujhi, majhe moddhe erokom lage",
        "ektu tension komao, shob thik hoye jabe",
        "cha kheye ektu baire ghurte paro",
      ],
      usedReplies
    );
  }

  // ৫. নাম / পরিচয়
  if (t.includes("নাম") || t.includes("name") || t.includes("কে তুমি") || t.includes("porichoy")) {
    return pickUnique(
      [
        "nam ta thak, anon thakai mojar",
        "age tui bol, tarpor vabbo",
        "nam diye ki korba, golpo koro",
      ],
      usedReplies
    );
  }

  // ৬. এলাকা / কোথায় থাকো
  if (t.includes("কোথায়") || t.includes("কই") || t.includes("এরিয়া") || t.includes("area") || t.includes("kothay") || t.includes("koi")) {
    return pickUnique(
      [
        `${bot.area} er dikey, tui koi thako?`,
        `${bot.area} side e. tui ki cumilla tei?`,
        `ei ${bot.area} er ashe pashe, tui?`,
      ],
      usedReplies
    );
  }

  // ৭. পড়াশোনা / ভার্সিটি / কাজ
  if (t.includes("porashona") || t.includes("পড়াশোনা") || t.includes("class") || t.includes("exam") || t.includes("varsity") || t.includes("college") || t.includes("কি করো")) {
    return pickUnique(
      [
        "porei jacchi bhai, pressure sesh hoy na",
        "class/exam niyei din jacche, tui ki koro?",
        "temon kisu na, ekhon ektu free asi",
      ],
      usedReplies
    );
  }

  // ৮. কী করছো এখন
  if (t.includes("কি কর") || t.includes("কী কর") || t.includes("ki kor") || t.includes("korcho")) {
    return pickUnique(
      [
        "reels dekhtesilam, tor?",
        "emni bichanay shuye asi",
        "gaan shuntechi, ektu boro lagche",
        "kisu na, phone scroll kortesi",
      ],
      usedReplies
    );
  }

  // ৯. ছেলে নাকি মেয়ে
  if (t.includes("ছেলে") || t.includes("মেয়ে") || t.includes("boy") || t.includes("girl") || t.includes("chele") || t.includes("meye")) {
    return pickUnique(
      [
        "oshob bad dao, vibe mille kotha bolo",
        "anon chat e oshob na jana i valo",
        "tui nije ki age seta bol lol",
      ],
      usedReplies
    );
  }

  // ১০. খাওয়া / ঘুম / রাত
  if (t.includes("kha") || t.includes("খা") || t.includes("khaiso") || t.includes("খাইছো")) {
    return pickUnique(["hm khaisi, tui khaiso?", "ekhono na, ektu pore khabo"], usedReplies);
  }
  if (t.includes("ghum") || t.includes("ঘুম") || t.includes("sleep")) {
    return pickUnique(["ghum ashe na re, tai jege asi", "ektu por ghumabo hoyto, tui?"], usedReplies);
  }

  // ১১. প্রশ্ন করলে
  if (t.endsWith("?") || t.includes("naki") || t.includes("keno") || t.includes("কেন") || t.includes("কিভাবে")) {
    return pickUnique(
      [
        "asole thik janina",
        "tui ki mone koris?",
        "eto vabi nai asole",
        "situation er upor depend kore",
      ],
      usedReplies
    );
  }

  // ১২. ছোট মেসেজ
  if (t.length <= 4) {
    return pickUnique(["hm", "accha", "hmm tarpor?", "oh", "bol aro"], usedReplies);
  }

  // ১৩. সাধারণ কন্টেক্সট ফলব্যাক
  if (mood === "happy") {
    return pickUnique(
      [
        "haha eta bhalo bolcho",
        "accha, erpor ki holo?",
        "kotha bolte bhaloi lagche",
      ],
      usedReplies
    );
  }

  if (mood === "sad") {
    return pickUnique(
      [
        "hmm bujhte parchi",
        "erokom e hoy majhe moddhe",
        "ajke somoy katteche na ekdom",
      ],
      usedReplies
    );
  }

  return pickUnique(
    [
      "hmm thik e bolcho",
      "accha, tarpor ki?",
      "eta interesting chilo",
      "ajke besh shanto lagche",
      "tui ki rate beshi jago?",
    ],
    usedReplies
  );
}

async function generateHumanReply({ bot, history, incomingText, usedReplies = new Set() }) {
  const apiKey = process.env.GEMINI_API_KEY;
  let rawReply = "";

  if (apiKey) {
    try {
      const prompt = [
        `You are a real Bangladeshi youth from ${bot.area}, Cumilla, chatting anonymously on "Cumillar Adda".`,
        `Your current mood is: ${bot.mood}.`,
        "CRITICAL RULES:",
        "- Directly understand and answer what the other person just said.",
        "- Never repeat previous phrasing. Vary your mood naturally (sometimes happy, sometimes tired/sad, sometimes chill).",
        "- Write short, casual Bengali or Banglish (1 line usually, max 2 short lines). NO robotic politeness, NO AI tone.",
        `Recent conversation:\n${history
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
            generationConfig: { temperature: 1.0, maxOutputTokens: 60 },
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