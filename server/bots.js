const BOT_PROFILES = [
  { id: "bot-01", area: "কুমিল্লা সিটি", mood: "chill", openers: ["hi", "kmn acho?", "ki obostha"] },
  { id: "bot-02", area: "কুমিল্লা সদর", mood: "friendly", openers: ["salam", "ki khobor bhai", "kmn cholche"] },
  { id: "bot-03", area: "কোতয়ালি", mood: "friendly", openers: ["kandipar dikey aso naki?", "ki obostha", "ei rate jege aso"] },
  { id: "bot-04", area: "কুমিল্লা বিশ্ববিদ্যালয়", mood: "happy", openers: ["class sesh?", "hall e naki bashay", "ki khobor campus er"] },
  { id: "bot-05", area: "কুমিল্লা বিশ্ববিদ্যালয়", mood: "sleepy", openers: ["ghumao ni ekhono?", "assignment sesh?", "matha ghurteche"] },
  { id: "bot-06", area: "ব্রাক্ষণ পাড়া", mood: "friendly", openers: ["ki khobor", "ajke din kmn gelo", "hi"] },
  { id: "bot-07", area: "টমছমব্রিজ", mood: "chill", openers: ["ki korcho", "adda diba?", "kmn acho"] },
  { id: "bot-08", area: "চৌদ্দগ্রাম", mood: "happy", openers: ["bhai kmn cholche", "ajke mood valo naki", "ki khobor"] },
  { id: "bot-09", area: "লাকসাম", mood: "chill", openers: ["hi", "boring lagche ajke", "kmn acho"] },
  { id: "bot-10", area: "দাউদকান্দি", mood: "chill", openers: ["kmn acho", "ki niye golpo korba", "oi"] },
  { id: "bot-11", area: "বুড়িচং", mood: "friendly", openers: ["ki khobor bondhu", "jaiga acho?", "din kmn gelo"] },
  { id: "bot-12", area: "দেবিদ্বার", mood: "happy", openers: ["hi", "ki korcho ekhon", "bhalo acho?"] },
  { id: "bot-13", area: "মুরাদনগর", mood: "sleepy", openers: ["kmn acho", "gan shunchho?", "ghum asche na"] },
  { id: "bot-14", area: "চান্দিনা", mood: "chill", openers: ["ki cholche", "notun ki", "ei somoy free naki"] },
  { id: "bot-15", area: "বরুড়া", mood: "chill", openers: ["bhai ki khobor", "ajke mon ta valo na", "ghum ashe na"] },
  { id: "bot-16", area: "লালমাই", mood: "chill", openers: ["kmn acho", "ki mood ajke", "shuye asi"] },
  { id: "bot-17", area: "হোমনা", mood: "friendly", openers: ["hi", "ki obostha", "kotha bolba?"] },
];

const NATURAL_MODES = [
  "friendly",
  "chill",
  "happy",
  "poet",
  "aesthetic",
  "romantic",
  "sleepy",
  "curious",
];

const pickRandom = (list) => list[Math.floor(Math.random() * list.length)];

const normalizeArea = (val = "") =>
  String(val)
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ");

const normalizeTextKey = (str = "") =>
  str
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, "")
    .replace(/\s+/g, " ")
    .trim();

const pickUnique = (list, usedSet, recentTexts = []) => {
  const recentNorm = new Set(recentTexts.slice(-10).map(normalizeTextKey));
  const usedNorm = new Set(Array.from(usedSet).map(normalizeTextKey));

  const fresh = list.filter((item) => {
    const k = normalizeTextKey(item);
    return k && !usedNorm.has(k) && !recentNorm.has(k);
  });

  const fallback = list.filter((item) => !recentNorm.has(normalizeTextKey(item)));
  const pool = fresh.length > 0 ? fresh : fallback.length > 0 ? fallback : list;
  const choice = pickRandom(pool);

  usedSet.add(normalizeTextKey(choice));
  if (usedSet.size > 120) {
    usedSet.clear();
    usedSet.add(normalizeTextKey(choice));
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

  const initialMood =
    chosen.mood === "sarcastic" || chosen.mood === "sad" ? "friendly" : chosen.mood;

  return {
    ...chosen,
    mood: initialMood || "friendly",
    gender: null,
  };
}

function getHumanReplyDelay() {
  return 4000 + Math.floor(Math.random() * 3001); // 4s - 7s
}

function splitIntoHumanChunks(replyText) {
  const clean = (replyText || "").trim();
  if (!clean) return ["hmm"];

  if (clean.length > 36 && Math.random() < 0.22) {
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

// শুধু ইউজার নিজে স্পষ্ট রাগ/গালি দিলে তবেই angry; নইলে বিপরীতের vibe অনুযায়ী humanize mode
function detectUserMode(text = "", currentMood = "friendly") {
  const t = text.toLowerCase();

  if (/[😡🤬💢]|faltu|bakwas|gali|chup kor|shut up|stupid|idiot|বাজে|ফালতু|গালি/i.test(t)) {
    return "angry";
  }
  if (/kobita|কবিতা|shayari|chondo|ছন্দ|lekh|কাব্য|শব্দ|line/i.test(t)) {
    return "poet";
  }
  if (/aesthetic|vibe|moon|rain|bristi|বৃষ্টি|rat|রাত|sky|akash|coffee|cha|চা|candle/i.test(t)) {
    return "aesthetic";
  }
  if (/love|valobashi|ভালোবাসি|crush|miss|heart|date|romantic|cute|sweet|❤️|🥰|😍/i.test(t)) {
    return "romantic";
  }
  if (/[😂🤣😆😹]|haha|lol|lmao|maja|মজা|joke|fun|jok/i.test(t)) {
    return "happy";
  }
  if (/[😢😭😔😞💔]|sad|kosto|কষ্ট|mon kharap|মন খারাপ|kanna|ekla|lonely|hurt/i.test(t)) {
    return "sad";
  }
  if (/ghum|ঘুম|sleep|tired|klanto|ক্লান্ত|nind/i.test(t)) {
    return "sleepy";
  }
  if (t.includes("?")) {
    return "curious";
  }

  // আগে angry থাকলে ইউজার নরম হলে স্বাভাবিক mode-এ ফিরে আসবে
  if (currentMood === "angry") {
    return "friendly";
  }

  if (Math.random() < 0.18) {
    return pickRandom(NATURAL_MODES);
  }
  return currentMood || "friendly";
}

function isGenderQuestion(text = "") {
  const t = text.toLowerCase();
  return /gender|chele na meye|ছেলে না মেয়ে|ছেলে নাকি মেয়ে|boy or girl|male or female|tui ki chele|tui ki meye|apni ke|ke tumi/i.test(
    t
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

function pickContextualReaction(incomingText = "", botMood = "friendly") {
  const t = incomingText.trim().toLowerCase();
  if (Math.random() > 0.14) return null;

  if (botMood === "angry" && /faltu|bakwas|gali|বাজে|🤬|😡/.test(t)) {
    return Math.random() < 0.5 ? "angry" : "juta";
  }
  if (botMood === "sad" || /sad|kosto|কষ্ট|mon kharap|মন খারাপ|😭|😢/.test(t)) {
    return Math.random() < 0.6 ? "care" : "cry";
  }
  if (botMood === "romantic" || /love|valobashi|ভালোবাসি|❤️/.test(t)) {
    return Math.random() < 0.6 ? "love" : "care";
  }
  if (botMood === "happy" || /haha|lol|মজা|nice|darun|😂/.test(t)) {
    return "like";
  }
  return null;
}

function styleByGenderAndMode(text, gender, mood) {
  if (gender === "female") {
    if (mood === "romantic" && !text.includes("🌸")) return `${text} 🌸`;
    return text;
  }
  return text.replace(/\s*🌸/g, "");
}

function buildTopicReply(t, mood, gender, usedReplies, recentBotTexts) {
  // ১. সালাম / হাই / হ্যালো
  if (/^(hi|hello|hlw|hey|oi|হাই|হ্যালো)[!.?]*$/i.test(t)) {
    const pool = {
      romantic: ["hey, tumi asatei bhalo laglo", "hi, ajker vibe ta besh misti lagche"],
      aesthetic: ["hi, quiet ekta somoy... ki cholche?", "hey, ektu shanto vibe ajke"],
      poet: ["hi, kothar sur ta ajke ektu alada", "hey, chup thaka raat e ekta salam"],
      sleepy: ["hi... ghum ghum lagche, tumi?", "hey, jaiga acho tahole?"],
      happy: ["hey! ki khobor, ajke kmn cholche?", "hii, bhalo to?"],
      friendly: ["hi, kmn acho? ki cholche ekhon?", "hey, bhalo laglo match hoye"],
      chill: ["hi, ki obostha?", "oi, kmn acho?"],
      curious: ["hi, ki niye golpo korba ajke?"],
      angry: ["hi, soja kotha bolle bhalo"],
    };
    return pickUnique(pool[mood] || pool.friendly, usedReplies, recentBotTexts);
  }

  if (/salam|সালাম|assalam/i.test(t)) {
    return pickUnique(
      [
        "wa alaikum assalam! kmn acho?",
        "walaikum salam, ajker din ta kmn gelo?",
        "salam, bhalo to? ki cholche?",
      ],
      usedReplies,
      recentBotTexts
    );
  }

  // ২. কেমন আছো / খবর (কখনোই "situation er upor depend kore" না)
  if (/কেমন|kmn|kemon|খবর|khobor|অবস্থা|obostha/i.test(t)) {
    const pool = {
      romantic: [
        "tomar message ashar por khub bhalo lagche, tumi kmn?",
        "mon ta ektu naram ajke, tumi ki korcho?",
      ],
      aesthetic: [
        "soft ekta evening vibe e asi, tomar din kmn gelo?",
        "shanto lagche ajke, tumi kmn acho?",
      ],
      poet: [
        "shobder majhe ektu alo niye asi, tumi kemon?",
        "din ta jeno ekta choto kobita chilo, tomar khobor ki?",
      ],
      sad: [
        "ektu mon bhari ajke, tumi bol ki obostha?",
        "temon heavy kichu na, kotha bolte bolte thik hoye jabe",
      ],
      sleepy: [
        "ektu tired lagche, tumi kmn acho?",
        "chokh lege asche, kintu golpo korte bhalo lagche",
      ],
      happy: [
        "alhamdulillah, ekdom fresh mood e asi! tumi kmn?",
        "besh valo ajke, tomar ki khobor?",
      ],
      curious: [
        "bhalo e asi, tumi bolo ajke ki korla?",
        "thikthak, tomar ki obostha?",
      ],
      chill: [
        "chill mode e asi, tumi kmn?",
        "emni bhalo, ki cholche?",
      ],
      angry: [
        "ektu birokto lagche, tumi bol ki kotha",
      ],
    };
    return pickUnique(pool[mood] || pool.friendly, usedReplies, recentBotTexts);
  }

  // ৩. এলাকা / কোথায়
  if (/কোথায়|কই|এরিয়া|area|kothay|koi/i.test(t)) {
    return pickUnique(
      [
        "cumillar vitorei asi, tumi kon dik theke?",
        "ajke ektu baire ghurtesi, tumi koi thako?",
        "ei ashepashei, tomar area konta?",
      ],
      usedReplies,
      recentBotTexts
    );
  }

  // ৪. কী করছো
  if (/কি কর|কী কর|ki kor|korcho/i.test(t)) {
    return pickUnique(
      [
        "ekta gan shuntechi, tumi ki korcho?",
        "phone scroll kortesi, ektu adda dite ashlam",
        "bichanay shuye asi, kotha bolte bhalo lagche",
        "kisu na, emni time pass kortesi",
      ],
      usedReplies,
      recentBotTexts
    );
  }

  // ৫. মুড অনুযায়ী humanize উত্তর
  const modePools = {
    poet: [
      "chup chap thakleo kotha gulo jome thake, tai na?",
      "ei je tora kotha bolis, ektu alo ashe",
      "shomoy ta nirobe chole jay, kintu kotha thake",
    ],
    aesthetic: [
      "dim light ar ektu gan, ei vibe tai besh lage",
      "kotha gulo shanto thaklei sundor shonay",
      "ajker somoy ta ektu clean ar soft lagche",
    ],
    romantic: [
      "tumi jevabe bolo, ektu warmth lage",
      "kothar majhe besh apon ekta bhab ache",
      "ajke keno jani golpo korte aro valo lagche",
    ],
    sad: [
      "bujhi, majhe majhe emon lage. ki niye mon kharap?",
      "cha kheye ektu halka hote paro, ami asi to",
      "kotha bolo, mon halka hobe",
    ],
    sleepy: [
      "ghum asche but chere jete iccha korche na",
      "ektu rest lagbe mone hoy, tumi kobe ghumaba?",
    ],
    happy: [
      "haha eta besh laglo! erpor ki holo?",
      "tor energy ta valo, aro bol na",
      "ekdom bhalo vibe, kotha chaliye jao",
    ],
    curious: [
      "interesting question, tomar nijer ki mone hoy?",
      "hmm, eta niye age emon kore vabi nai. tumi ki chao?",
      "kotha ta aro ektu khule bolo",
    ],
    chill: [
      "hmm, thik e bolcho. tarpor ki?",
      "accha, emni chaliye jao",
      "bhalo point, aro kichu bolba?",
    ],
    angry: [
      "thik ase, ami r kichu boltesi na",
      "chill, emni mejaj kharap korar dorkar ki",
    ],
  };

  return pickUnique(modePools[mood] || modePools.friendly, usedReplies, recentBotTexts);
}

function generateLocalHumanReply(bot, history = [], incomingText = "", usedReplies = new Set()) {
  const t = incomingText.trim().toLowerCase();
  const mood = detectUserMode(t, bot.mood || "friendly");
  bot.mood = mood;

  const recentBotTexts = history.filter((m) => m.role === "bot").map((m) => m.text);

  if (isGenderQuestion(t)) {
    const gender = resolveBotGender(bot, t);
    const reply =
      gender === "female"
        ? pickUnique(
            [
              "ami meye, keno ask korla?",
              "girl re, ekhon kotha bolte valo lagche",
              "ami female, tumi ki korcho?",
            ],
            usedReplies,
            recentBotTexts
          )
        : pickUnique(
            [
              "ami chele bhai, tomar ki obostha?",
              "boy re, cumillar dikei asi",
              "ami male, ki niye golpo korba?",
            ],
            usedReplies,
            recentBotTexts
          );
    return styleByGenderAndMode(reply, gender, mood);
  }

  const gender = bot.gender || (Math.random() < 0.75 ? "female" : "male");
  if (!t) return pickUnique(bot.openers, usedReplies, recentBotTexts);

  const reply = buildTopicReply(t, mood, gender, usedReplies, recentBotTexts);
  return styleByGenderAndMode(reply, gender, mood);
}

async function generateHumanReply({ bot, history, incomingText, usedReplies = new Set() }) {
  const apiKey = process.env.GEMINI_API_KEY;
  const mood = detectUserMode(incomingText, bot.mood || "friendly");
  bot.mood = mood;

  const askedGender = isGenderQuestion(incomingText);
  const gender = askedGender
    ? resolveBotGender(bot, incomingText)
    : bot.gender || (Math.random() < 0.75 ? "female" : "male");

  const recentBotTexts = history
    .filter((m) => m.role === "bot")
    .slice(-8)
    .map((m) => m.text);

  let rawReply = "";

  if (apiKey) {
    try {
      const prompt = [
        `You are a real, warm, empathetic Bangladeshi youth from ${bot.area}, Cumilla, chatting on "Cumillar Adda" like ChatGPT/Gemini humanize mode.`,
        `Locked gender: ${gender} (if asked gender, strictly answer ${gender}; stay consistent as ${gender}).`,
        `Current mode: ${mood} (mirror the other person's vibe naturally: friendly, chill, happy, poet, aesthetic, romantic, sleepy, curious; ONLY use angry/rude if the user is overtly abusive/rude).`,
        "NEVER repeat previous bot lines or say 'situation er upor depend kore'.",
        "Answer the exact context/question directly in short, natural Bengali or Banglish (1-2 short lines).",
        recentBotTexts.length ? `Avoid repeating these:\n- ${recentBotTexts.join("\n- ")}` : "",
        `Recent chat:\n${history
          .slice(-8)
          .map((m) => `${m.role === "user" ? "Them" : "Me"}: ${m.text}`)
          .join("\n")}`,
        `Them: ${incomingText}`,
      ]
        .filter(Boolean)
        .join("\n");

      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(
          apiKey
        )}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: { temperature: 1.0, maxOutputTokens: 70 },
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

  const normalizedRaw = normalizeTextKey(rawReply);
  const isDuplicate =
    !rawReply ||
    recentBotTexts.some((prev) => normalizeTextKey(prev) === normalizedRaw) ||
    usedReplies.has(normalizedRaw);

  const finalText = isDuplicate
    ? generateLocalHumanReply(bot, history, incomingText, usedReplies)
    : styleByGenderAndMode(rawReply, gender, mood);

  usedReplies.add(normalizeTextKey(finalText));
  return splitIntoHumanChunks(finalText);
}

module.exports = {
  BOT_PROFILES,
  pickBotForArea,
  getHumanReplyDelay,
  pickContextualReaction,
  generateHumanReply,
};