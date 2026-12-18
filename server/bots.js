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

const normalizeKey = (str = "") =>
  String(str)
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, "")
    .replace(/\s+/g, " ")
    .trim();

const tokenOverlap = (a = "", b = "") => {
  const sa = new Set(normalizeKey(a).split(" ").filter(Boolean));
  const sb = new Set(normalizeKey(b).split(" ").filter(Boolean));
  if (!sa.size || !sb.size) return 0;
  let inter = 0;
  for (const w of sa) if (sb.has(w)) inter++;
  return inter / Math.max(sa.size, sb.size);
};

const pickNonRepeating = (candidates, usedReplies, recentBotTexts) => {
  const recent = recentBotTexts.slice(-14);
  const scored = candidates.map((text) => {
    const key = normalizeKey(text);
    const exactUsed = usedReplies.has(key) || recent.some((r) => normalizeKey(r) === key);
    const maxSim = recent.reduce((m, r) => Math.max(m, tokenOverlap(text, r)), 0);
    return { text, key, exactUsed, maxSim };
  });

  const strictFresh = scored.filter((c) => !c.exactUsed && c.maxSim < 0.52);
  const softFresh = scored.filter((c) => !c.exactUsed);
  const pool = strictFresh.length ? strictFresh : softFresh.length ? softFresh : scored;

  const chosen = pickRandom(pool);
  usedReplies.add(chosen.key);
  if (usedReplies.size > 240) {
    usedReplies.clear();
    usedReplies.add(chosen.key);
  }
  return chosen.text;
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
    turnCount: 0,
  };
}

function getHumanReplyDelay() {
  return 4000 + Math.floor(Math.random() * 3001); // 4s - 7s
}

function splitIntoHumanChunks(replyText) {
  const clean = (replyText || "").trim();
  if (!clean) return ["hmm"];

  if (clean.length > 42 && Math.random() < 0.2) {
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

function isGenderQuestion(text = "") {
  const t = text.toLowerCase();
  return /gender|gndr|jender|jndar|male\s*(naki|or|r|vs|\/)\s*female|female\s*(naki|or|r|vs|\/)\s*male|boy\s*(naki|or|r|vs|\/)\s*girl|girl\s*(naki|or|r|vs|\/)\s*boy|meye\s*(naki|or|r|vs|\/)\s*chele|chele\s*(naki|or|r|vs|\/)\s*meye|t(ui|umi|mi)\s*(ki\s*)?(chele|meye|boy|girl|male|female)|t(ui|umi|mi)\s*(female|male|girl|boy)|tom(ar|r)\s*(gender|gndr|jender)|apni\s*ke|ke\s*tumi/i.test(
    t
  );
}

function detectUserMode(text = "", currentMood = "friendly") {
  const t = text.toLowerCase();

  if (/[😡🤬💢]|faltu|bakwas|gali|chup kor|shut up|stupid|idiot|বাজে|ফালতু|গালি/i.test(t)) {
    return "angry";
  }
  if (/kobita|কবিতা|shayari|chondo|ছন্দ|lekh|কাব্য|শব্দ|poem/i.test(t)) {
    return "poet";
  }
  if (/aesthetic|vibe|moon|rain|bristi|বৃষ্টি|rat|রাত|sky|akash|coffee|cha|চা/i.test(t)) {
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
  if (isGenderQuestion(t) || t.includes("?")) {
    return "curious";
  }
  if (currentMood === "angry") return "friendly";
  if (Math.random() < 0.22) return pickRandom(NATURAL_MODES);
  return currentMood || "friendly";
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

function formatGenderReply(gender, mood, usedReplies, recentBotTexts, incomingText = "") {
  const t = String(incomingText).toLowerCase();
  const asksFemaleDirectly = /female|meye|girl/i.test(t) && !/male|chele|boy/i.test(t);
  const asksMaleDirectly = /male|chele|boy/i.test(t) && !/female|meye|girl/i.test(t);

  if (gender === "female") {
    if (asksFemaleDirectly) {
      return pickNonRepeating(
        [
          "ha, ami female/meye. tumi ki korcho?",
          "hmm girl re, keno bolto?",
          "yes, meye ami. ajker vibe kmn?",
        ],
        usedReplies,
        recentBotTexts
      );
    }
    const femaleLines = {
      romantic: [
        "ami female/meye... tumi ki vabsila?",
        "meye re, keno ask korla? tumi ki korcho?",
        "ami girl, tomader kotha shunte bhalo lagche",
      ],
      aesthetic: [
        "female ami, soft vibe e asi... tomar ki obostha?",
        "meye, quiet ekta adda dite ashlam",
      ],
      poet: [
        "meye ami, shobder arale ektu golpo korte asha",
        "female re, chup chap rat e kotha boltesi",
      ],
      angry: [
        "meye ami, bar bar eki kotha jiggesh koro keno?",
        "female bolsi to, ar ki chao?",
      ],
      happy: [
        "haha ami meye! tumi ki vabsila?",
        "girl re bhai, ajke mood ekdom fresh",
      ],
      friendly: [
        "ami female/meye, keno ask korla? tumi ki korcho?",
        "meye ami, cumillar dikei asi. tumi kmn?",
      ],
      chill: [
        "ami meye, emni adda dite ashlam",
        "girl re, ki niye kotha bolba?",
      ],
      sleepy: [
        "meye ami... ghum ghum lagche, tumi?",
      ],
      curious: [
        "ami meye/female, tumi ki korcho ekhon?",
        "girl re, keno jante chaicho?",
      ],
    };
    return pickNonRepeating(femaleLines[mood] || femaleLines.friendly, usedReplies, recentBotTexts);
  }

  if (asksMaleDirectly) {
    return pickNonRepeating(
      [
        "ha, ami male/chele bhai. ki obostha?",
        "boy re, cumillar dikei asi",
        "yes, chele ami. bol ki khobor?",
      ],
      usedReplies,
      recentBotTexts
    );
  }

  const maleLines = {
    romantic: [
      "ami male/chele bhai, tumi ki vabsila?",
      "boy re, kotha bolte bolte time chole jay",
    ],
    aesthetic: [
      "chele ami, shanto vibe e asi. tumi koi?",
      "male re, gan shunte shunte adda dichi",
    ],
    poet: [
      "chele ami, emni kichu line likhte bhalo lage",
      "boy re, rat er kotha gulo ektu alada",
    ],
    angry: [
      "chele ami bhai, soja kotha bol",
      "male bolsi to, ekhon ki bolba?",
    ],
    happy: [
      "haha chele ami! tumi ki vabsila?",
      "boy re bhai, ki obostha?",
    ],
    friendly: [
      "ami male/chele bhai, tumi kmn acho?",
      "boy re, cumillar dikei asi. ki cholche?",
    ],
    chill: [
      "ami chele, emni time pass kortesi",
      "male re, bol ki khobor?",
    ],
    sleepy: [
      "chele ami, ektu tired lagche",
    ],
    curious: [
      "ami male/chele, tumi ki korcho?",
      "boy re, keno ask korla?",
    ],
  };
  return pickNonRepeating(maleLines[mood] || maleLines.friendly, usedReplies, recentBotTexts);
}

function composeLocalHumanReply(bot, history = [], incomingText = "", usedReplies = new Set()) {
  const t = incomingText.trim().toLowerCase();
  const turn = (bot.turnCount || 0) + 1;
  bot.turnCount = turn;

  const mood = detectUserMode(t, bot.mood || "friendly");
  bot.mood = mood;

  const recentBotTexts = history.filter((m) => m.role === "bot").map((m) => m.text);

  if (isGenderQuestion(t)) {
    const gender = resolveBotGender(bot, t);
    return formatGenderReply(gender, mood, usedReplies, recentBotTexts, t);
  }

  const gender = bot.gender || (Math.random() < 0.75 ? "female" : "male");
  bot.gender = gender;

  if (!t) return pickNonRepeating(bot.openers, usedReplies, recentBotTexts);

  if (/^(hi|hello|hlw|hey|oi|হাই|হ্যালো)[!.?]*$/i.test(t)) {
    const pool = [
      `hey, ki cholche? ${gender === "female" ? "ami meye" : "ami chele"} side e emni adda dichi`,
      "oi, ajker din ta kmn gelo tomar?",
      "hlw, kothay aso ekhon? boring lagche naki?",
      "hi, ekta gan mathay ghurchhe... tumi ki korcho?",
    ];
    return pickNonRepeating(pool, usedReplies, recentBotTexts);
  }

  if (/salam|সালাম|assalam/i.test(t)) {
    return pickNonRepeating(
      [
        "wa alaikum assalam, ajker din ta kmn katlo?",
        "walaikum salam! kotha bolte bhalo lagche, ki obostha?",
        "salam, bhalo to? ki niye golpo korba?",
      ],
      usedReplies,
      recentBotTexts
    );
  }

  if (/কেমন|kmn|kemon|খবর|khobor|অবস্থা|obostha/i.test(t)) {
    const pool = {
      poet: [
        "shobder majhe ektu alo niye asi, tomar din kmn chilo?",
        "bikel-rat er shanto ekta chondo, tumi kmn?",
      ],
      aesthetic: [
        "soft ekta vibe e asi, ektu cha khabo khabo lagche. tumi?",
        "quiet time cholche, tomar ki khobor?",
      ],
      romantic: [
        "tomar message e mood ta ektu naram hoye gelo, tumi kmn?",
        "bhalo lagche ajke, tumi ki korcho?",
      ],
      sad: [
        "ektu bhari lagche ajke, kintu kotha bolte bolte thik hoye jabe",
        "temon kichu na, tumi bol ki obostha?",
      ],
      sleepy: [
        "chokh lege asche, tobe adda dite bhalo lagche. tumi?",
        "ektu tired, tumi kmn acho?",
      ],
      happy: [
        "alhamdulillah, ekdom fresh! ajke ki korla?",
        "besh valo ajke, tomar ki obostha?",
      ],
      angry: [
        "ektu birokto lagche, tumi bol ki kotha",
        "mejaj ta ektu gorom, soja kotha bolo",
      ],
      curious: [
        "bhalo e asi, tumi bolo ajke notun ki?",
        "thikthak, tomar ki khobor?",
      ],
      chill: [
        "chill mode, tumi kmn acho?",
        "emni bhalo, ki cholche?",
      ],
      friendly: [
        "alhamdulillah valoi, tumi bol ki obostha?",
        "cholche bhai, ajker din kmn gelo?",
      ],
    };
    return pickNonRepeating(pool[mood] || pool.friendly, usedReplies, recentBotTexts);
  }

  if (/কোথায়|কই|এরিয়া|area|kothay|koi/i.test(t)) {
    return pickNonRepeating(
      [
        "cumillar vitorei asi, tumi kon area theke?",
        "ajke ektu baire chilam, tumi koi thako?",
        "ei ashepashei, tomar jaiga konta?",
      ],
      usedReplies,
      recentBotTexts
    );
  }

  if (/কি কর|কী কর|ki kor|korcho/i.test(t)) {
    return pickNonRepeating(
      [
        "ekta gan shuntechi, tumi ki korcho?",
        "phone scroll kortesi, ektu adda dite ashlam",
        "bichanay shuye asi, kotha bolte bhalo lagche",
      ],
      usedReplies,
      recentBotTexts
    );
  }

  const dynamicFragments = {
    poet: [
      `#${turn} line er moto lagche—chup thakleo kotha jome`,
      "shomoy ta nirobe chole jay, kintu kotha thake",
    ],
    aesthetic: [
      "dim light ar ektu gan, ei vibe tai besh lage",
      "kotha gulo minimal thaklei sundor shonay",
    ],
    romantic: [
      "tumi jevabe bolo, ektu warmth lage",
      "ajke keno jani golpo korte aro valo lagche",
    ],
    sad: [
      "bujhi, majhe majhe emon lage. ki niye mon kharap?",
      "kotha bolo, mon halka hobe",
    ],
    sleepy: [
      "ghum asche but chere jete iccha korche na",
      "ektu rest lagbe mone hoy, tumi kobe ghumaba?",
    ],
    happy: [
      "haha eta besh laglo! erpor ki holo?",
      "tor energy ta valo, aro bol na",
    ],
    angry: [
      "thik ase, ami r kichu boltesi na",
      "chill, emni mejaj kharap korar dorkar ki",
    ],
    curious: [
      "jodi ektu detail e bolo, tahole aro moja hobe",
      "ei bishoye tomar nijer experience ki?",
    ],
    chill: [
      "hmm, thik e bolcho. tarpor ki?",
      "bhalo point, aro kichu bolba?",
    ],
    friendly: [
      "accha, erpor ki holo?",
      "kotha bolte bhalo lagche, aro bol",
    ],
  };

  return pickNonRepeating(dynamicFragments[mood] || dynamicFragments.friendly, usedReplies, recentBotTexts);
}

async function generateHumanReply({ bot, history, incomingText, usedReplies = new Set() }) {
  const apiKey = process.env.GEMINI_API_KEY;
  const mood = detectUserMode(incomingText, bot.mood || "friendly");
  bot.mood = mood;

  const askedGender = isGenderQuestion(incomingText);
  const gender = askedGender
    ? resolveBotGender(bot, incomingText)
    : bot.gender || (Math.random() < 0.75 ? "female" : "male");
  bot.gender = gender;

  const recentBotTexts = history
    .filter((m) => m.role === "bot")
    .slice(-12)
    .map((m) => m.text);

  let rawReply = "";

  if (apiKey) {
    try {
      const prompt = [
        `You are a real, natural Bangladeshi youth from ${bot.area}, Cumilla, chatting on "Cumillar Adda" like ChatGPT/Gemini humanize mode.`,
        `Locked gender: ${gender} (if asked gender, clearly answer ${gender}/${gender === "female" ? "meye" : "chele"} and behave consistently as ${gender}).`,
        `Current mode: ${mood} (mirror user's vibe: friendly, chill, happy, poet, aesthetic, romantic, sleepy, curious; only angry if user is abusive).`,
        "NEVER use robotic clichés like 'interesting question', 'eta niye age emon kore vabi nai', 'tomar nijer ki mone hoy', or 'situation er upor depend kore'.",
        "Answer the exact message directly in short, natural Bengali or Banglish (1-2 short lines).",
        recentBotTexts.length ? `Do NOT repeat or paraphrase:\n- ${recentBotTexts.join("\n- ")}` : "",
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
            generationConfig: { temperature: 1.05, maxOutputTokens: 70 },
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

  const badCliché =
    /interesting question|eta niye age emon kore vabi nai|tomar nijer ki mone hoy|situation er upor depend/i.test(
      rawReply
    );
  const tooSimilar =
    !rawReply ||
    badCliché ||
    recentBotTexts.some((prev) => tokenOverlap(prev, rawReply) > 0.65);

  const finalText = tooSimilar
    ? composeLocalHumanReply(bot, history, incomingText, usedReplies)
    : rawReply;

  usedReplies.add(normalizeKey(finalText));
  return splitIntoHumanChunks(finalText);
}

module.exports = {
  BOT_PROFILES,
  pickBotForArea,
  getHumanReplyDelay,
  pickContextualReaction,
  generateHumanReply,
};