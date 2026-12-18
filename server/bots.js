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

const ALL_MODES = [
  "chill",
  "friendly",
  "happy",
  "sad",
  "sleepy",
  "sarcastic",
  "poet",
  "angry",
  "aesthetic",
  "romantic",
];

const pickRandom = (list) => list[Math.floor(Math.random() * list.length)];

const normalizeArea = (val = "") =>
  String(val)
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ");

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

// ৯৮% চান্সে অন্য এলাকা, ২% চান্সে সিলেক্ট করা এলাকা
function pickBotForArea(preferredArea) {
  const target = normalizeArea(preferredArea);
  const hasFilter = target && target !== "যেকোনো এলাকা" && target !== "all";

  const exact = hasFilter
    ? BOT_PROFILES.filter((b) => normalizeArea(b.area) === target)
    : [];
  const others = hasFilter
    ? BOT_PROFILES.filter((b) => normalizeArea(b.area) !== target)
    : BOT_PROFILES;

  let chosen;
  if (exact.length > 0 && others.length > 0 && Math.random() < 0.02) {
    chosen = pickRandom(exact);
  } else if (others.length > 0) {
    chosen = pickRandom(others);
  } else {
    chosen = pickRandom(BOT_PROFILES);
  }

  return {
    ...chosen,
    mood: chosen.mood || "chill",
    gender: null, // প্রথমবার gender জিজ্ঞেস করলে 75/25 অনুযায়ী লক হবে
  };
}

function getHumanReplyDelay() {
  return 4000 + Math.floor(Math.random() * 3001); // 4s - 7s
}

function splitIntoHumanChunks(replyText) {
  const clean = (replyText || "").trim();
  if (!clean) return ["hmm"];

  if (clean.length > 28 && Math.random() < 0.25) {
    const parts = clean
      .split(/[,।?!\n]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    if (parts.length >= 2) {
      return [parts[0], parts.slice(1).join(" ")].slice(0, 2);
    }
  }
  return [clean];
}

function detectUserMode(text = "", currentMood = "chill") {
  const t = text.toLowerCase();

  if (/[😡🤬💢]|faltu|bakwas|pagol|stupid|birokto|rag|gali|বাজে|রাগ/i.test(t)) {
    return "angry";
  }
  if (/kobita|কবিতা|shayari|chondo|ছন্দ|lekh|কাব্য|শব্দ/i.test(t)) {
    return "poet";
  }
  if (/aesthetic|vibe|moon|rain|bristi|বৃষ্টি|rat|রাত|sky|akash|monochrome|minimal/i.test(t)) {
    return "aesthetic";
  }
  if (/love|valobashi|ভালোবাসি|crush|miss|tum|tumi|heart|date|romantic|❤️|🥰|😍/i.test(t)) {
    return "romantic";
  }
  if (/[😂🤣😆😹]|haha|lol|lmao|maja|মজা|jok|fun/i.test(t)) {
    return "happy";
  }
  if (/[😢😭😔😞💔]|sad|kosto|কষ্ট|mon kharap|মন খারাপ|kanna|ekla/i.test(t)) {
    return "sad";
  }
  if (/ghum|ঘুম|sleep|tired|klanto|ক্লান্ত/i.test(t)) {
    return "sleepy";
  }
  if (/naki|seriously|sotti|accha tai|oh acha|bujhlam/i.test(t) && Math.random() < 0.35) {
    return "sarcastic";
  }

  // সামনের মানুষের মেসেজ অনুযায়ী মাঝেমধ্যে ন্যাচারাল mode shift
  if (Math.random() < 0.22) {
    return pickRandom(ALL_MODES);
  }
  return currentMood || "chill";
}

function isGenderQuestion(text = "") {
  const t = text.toLowerCase();
  return (
    /gender|chele na meye|ছেলে না মেয়ে|ছেলে নাকি মেয়ে|boy or girl|male or female|tui ki chele|tui ki meye|apni ke|ke tumi/i.test(
      t
    )
  );
}

function resolveBotGender(bot, incomingText = "") {
  if (bot.gender === "male" || bot.gender === "female") {
    return bot.gender;
  }
  const vibe = detectUserMode(incomingText, bot.mood);
  let femaleProb = 0.75;
  if (vibe === "romantic" || vibe === "aesthetic" || vibe === "poet") femaleProb = 0.82;
  if (vibe === "angry") femaleProb = 0.65;

  bot.gender = Math.random() < femaleProb ? "female" : "male";
  return bot.gender;
}

function pickContextualReaction(incomingText = "", botMood = "chill") {
  const t = incomingText.trim().toLowerCase();
  if (Math.random() > 0.14) return null;

  if (botMood === "angry" || /pagol|faltu|bakwas|gali|বাজে|🤬|😡/.test(t)) {
    return Math.random() < 0.65 ? "juta" : "angry";
  }
  if (botMood === "sad" || /sad|kosto|কষ্ট|mon kharap|মন খারাপ|😭|😢/.test(t)) {
    return Math.random() < 0.6 ? "cry" : "care";
  }
  if (botMood === "romantic" || /love|valobashi|ভালোবাসি|❤️/.test(t)) {
    return Math.random() < 0.55 ? "love" : "care";
  }
  if (botMood === "happy" || /haha|lol|মজা|nice|darun|😂/.test(t)) {
    return "like";
  }
  return null;
}

function styleByGenderAndMode(text, gender, mood) {
  if (gender === "female") {
    if (mood === "romantic") return `${text} 🌸`;
    if (mood === "aesthetic") return `${text.toLowerCase()}`;
    return text;
  }
  // male behavior
  if (mood === "angry") return text.replace(/🌸/g, "");
  return text;
}

function generateLocalHumanReply(bot, history = [], incomingText = "", usedReplies = new Set()) {
  const t = incomingText.trim().toLowerCase();
  const mood = detectUserMode(t, bot.mood || "chill");
  bot.mood = mood;

  const recentBotTexts = history.filter((m) => m.role === "bot").map((m) => m.text);

  if (isGenderQuestion(t)) {
    const gender = resolveBotGender(bot, t);
    if (gender === "female") {
      return styleByGenderAndMode(
        pickUnique(
          [
            "ami meye, keno bolto?",
            "meye re bhai, emni ask korla?",
            "ami girl, ekhon kotha bolte valo lagche",
          ],
          usedReplies,
          recentBotTexts
        ),
        "female",
        mood
      );
    }
    return styleByGenderAndMode(
      pickUnique(
        [
          "ami chele bhai, tor ki obostha?",
          "boy re, cumillar dikei asi",
          "ami male, ki niye kotha bolba?",
        ],
        usedReplies,
        recentBotTexts
      ),
      "male",
      mood
    );
  }

  const gender = bot.gender || (Math.random() < 0.75 ? "female" : "male");

  if (!t) return pickUnique(bot.openers, usedReplies, recentBotTexts);

  if (
    /কেমন|kmn|kemon|খবর|khobor|অবস্থা|obostha/.test(t)
  ) {
    const pools = {
      poet: [
        "shobder vitor lukiye asi, tui kemon?",
        "ajker bikel ta ektu onno rokom, tor ki khobor?",
      ],
      angry: [
        "mejaj ta ektu gorom, tui ki chas?",
        "kemon ar thakbo, faltu kichu bolis na",
      ],
      aesthetic: [
        "quiet vibe e asi, tor din kmn gelo?",
        "soft ekta evening, tui kmn?",
      ],
      romantic: [
        "tor message ashar por ektu valo lagche, tui kmn?",
        "mon ta besh naram ajke, ki khobor?",
      ],
      sad: [
        "mon ta ektu bhari ajke, tui bol",
        "cholche konorokom, tor ki obostha?",
      ],
      sleepy: [
        "chokh lege asche, tui kmn?",
        "ektu klanto lagche, ki korcho?",
      ],
      sarcastic: [
        "oh wow, sudden khobor newa? valoi asi",
        "thikthak e, ajke notun ki natok?",
      ],
      happy: [
        "ekdom fresh mood e asi, tor ki khobor?",
        "besh valo ajke, tui kmn?",
      ],
      friendly: [
        "alhamdulillah valoi, tui bol ki obostha?",
        "cholche bhai, ajker din kmn gelo?",
      ],
      chill: [
        "chill e asi, tor ki khobor?",
        "emni shanto, tui kmn?",
      ],
    };
    return styleByGenderAndMode(
      pickUnique(pools[mood] || pools.chill, usedReplies, recentBotTexts),
      gender,
      mood
    );
  }

  if (mood === "poet") {
    return styleByGenderAndMode(
      pickUnique(
        [
          "chup chap thakleo kotha gulo jome thake",
          "ei je tora kotha bolis, ektu alo ashe",
          "shomoy ta nirobe chole jay",
        ],
        usedReplies,
        recentBotTexts
      ),
      gender,
      mood
    );
  }

  if (mood === "angry") {
    return styleByGenderAndMode(
      pickUnique(
        [
          "eishob bolle amar matha gorom hoye jay",
          "soja kotha bol, ghurabi na",
          "thik ase, dekhi koto dure jas",
        ],
        usedReplies,
        recentBotTexts
      ),
      gender,
      mood
    );
  }

  if (mood === "aesthetic") {
    return styleByGenderAndMode(
      pickUnique(
        [
          "dim light ar ektu gan, ei vibe tai best",
          "kotha gulo minimal thaklei sundor",
          "ajker rat ta ektu clean lagche",
        ],
        usedReplies,
        recentBotTexts
      ),
      gender,
      mood
    );
  }

  if (mood === "romantic") {
    return styleByGenderAndMode(
      pickUnique(
        [
          "tumi jodi emon kore kotha bolo, time bhule jai",
          "kothar majhe ektu warmth ache tor",
          "ajke keno jani tor kothai bhalo lagche",
        ],
        usedReplies,
        recentBotTexts
      ),
      gender,
      mood
    );
  }

  return styleByGenderAndMode(
    pickUnique(
      [
        "accha, erpor ki holo?",
        "hmm ei kotha ta interesting",
        "tui ki emon vabei vabis?",
        "besh, aro kichu bolba?",
      ],
      usedReplies,
      recentBotTexts
    ),
    gender,
    mood
  );
}

async function generateHumanReply({ bot, history, incomingText, usedReplies = new Set() }) {
  const apiKey = process.env.GEMINI_API_KEY;
  const mood = detectUserMode(incomingText, bot.mood || "chill");
  bot.mood = mood;

  const askedGender = isGenderQuestion(incomingText);
  const gender = askedGender
    ? resolveBotGender(bot, incomingText)
    : bot.gender || (Math.random() < 0.75 ? "female" : "male");

  let rawReply = "";

  if (apiKey) {
    try {
      const prompt = [
        `You are a real Bangladeshi youth from ${bot.area}, Cumilla, chatting anonymously on "Cumillar Adda".`,
        `Locked gender for this chat: ${gender} (if asked gender, strictly answer ${gender}; behave consistently as ${gender}).`,
        `Current mode: ${mood} (adapt to opposite user's vibe: poet, angry, aesthetic, romantic, chill, happy, sad, sleepy, sarcastic, friendly).`,
        "NEVER say 'situation er upor depend kore' for greetings like 'kemon acho' or 'ki obostha'.",
        "Short, natural Bengali or Banglish (1-2 short lines max).",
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