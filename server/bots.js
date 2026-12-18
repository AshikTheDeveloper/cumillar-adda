const BOT_PROFILES = [
  { id: "bot-01", area: "কুমিল্লা সিটি", mood: "chill", style: "banglish_short", openers: ["yo", "ki obostha", "kmn acho"] },
  { id: "bot-02", area: "কুমিল্লা সদর", mood: "friendly", style: "bangla_warm", openers: ["আসসালামু আলাইকুম", "কেমন আছেন?", "কি খবর"] },
  { id: "bot-03", area: "কোতয়ালি", mood: "curious", style: "typo_casual", openers: ["oi", "kire", "jaiga aso?"] },
  { id: "bot-04", area: "কুমিল্লা বিশ্ববিদ্যালয়", mood: "happy", style: "campus_hype", openers: ["class sesh?", "kemon cholche", "ki khobor"] },
  { id: "bot-05", area: "কুমিল্লা বিশ্ববিদ্যালয়", mood: "sleepy", style: "soft_bangla", openers: ["ঘুম আসছে না", "ক্লান্ত লাগছে", "কেমন আছেন"] },
  { id: "bot-06", area: "ব্রাক্ষণ পাড়া", mood: "friendly", style: "polite_mix", openers: ["hi", "ajker din kmn gelo?", "kmn achen"] },
  { id: "bot-07", area: "টমছমব্রিজ", mood: "chill", style: "minimal_en", openers: ["hey", "sup", "wyd"] },
  { id: "bot-08", area: "চৌদ্দগ্রাম", mood: "happy", style: "energetic_bn", openers: ["হাই!", "আজকে কী খবর?", "কেমন চলছে"] },
  { id: "bot-09", area: "লাকসাম", mood: "chill", style: "dry_short", openers: ["hmm", "bol", "ki"] },
  { id: "bot-10", area: "দাউদকান্দি", mood: "chill", style: "roam_casual", openers: ["kmn acho", "ki korcho", "oi"] },
  { id: "bot-11", area: "বুড়িচং", mood: "friendly", style: "story_teller", openers: ["আজকে একটা ঘটনা শুনবেন?", "কেমন আছেন", "হাই"] },
  { id: "bot-12", area: "দেবিদ্বার", mood: "happy", style: "cheerful_mix", openers: ["heyy", "ki obostha ajke", "bhalo to?"] },
  { id: "bot-13", area: "মুরাদনগর", mood: "sleepy", style: "late_night", openers: ["ei rate jege?", "gan shunchho?", "kmn acho"] },
  { id: "bot-14", area: "চান্দিনা", mood: "chill", style: "urban_banglish", openers: ["yo", "notun ki", "free naki"] },
  { id: "bot-15", area: "বরুড়া", mood: "chill", style: "quiet_bn", openers: ["কেমন আছেন?", "মন কেমন আজকে?", "হ্যালো"] },
  { id: "bot-16", area: "লালমাই", mood: "chill", style: "chill_bn", openers: ["কি অবস্থা", "কই আছেন", "হাই"] },
  { id: "bot-17", area: "হোমনা", mood: "friendly", style: "warm_mix", openers: ["salam", "kmn achen?", "ki cholche"] },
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

const hashString = (str = "") => {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
};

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

// প্রতিটা বটের জন্য আলাদা signature word/phrase সেট (অন্য বটের সাথে মিশবে না)
const STYLE_SIGNATURES = {
  banglish_short: { ban: ["re", "keno jante", "alhamdulillah"], tag: "tbh" },
  bangla_warm: { ban: ["re", "lol", "bro"], tag: "আসলে" },
  typo_casual: { ban: ["keno jante", "alhamdulillah"], tag: "hmm" },
  campus_hype: { ban: ["keno jante", "shobder"], tag: "scene" },
  soft_bangla: { ban: ["re", "lol", "bhai"], tag: "যেন" },
  polite_mix: { ban: ["re", "bro", "lol"], tag: "achha" },
  minimal_en: { ban: ["re", "keno jante", "bhai"], tag: "idk" },
  energetic_bn: { ban: ["re", "lol", "hmm"], tag: "দারুণ" },
  dry_short: { ban: ["keno jante", "bhai", "re"], tag: "ok" },
  roam_casual: { ban: ["keno jante", "alhamdulillah"], tag: "dekhi" },
  story_teller: { ban: ["re", "lol", "bro"], tag: "জানেন" },
  cheerful_mix: { ban: ["keno jante", "bhai"], tag: "yay" },
  late_night: { ban: ["lol", "bro", "keno jante"], tag: "raat" },
  urban_banglish: { ban: ["keno jante", "alhamdulillah"], tag: "vibe" },
  quiet_bn: { ban: ["re", "lol", "bhai"], tag: "নীরবে" },
  chill_bn: { ban: ["lol", "bro", "keno jante"], tag: "এমনি" },
  warm_mix: { ban: ["re", "lol", "bro"], tag: "bhalo" },
};

const pickNonRepeating = (candidates, usedReplies, recentBotTexts, botStyle = "bangla_warm") => {
  const recent = recentBotTexts.slice(-16);
  const sig = STYLE_SIGNATURES[botStyle] || STYLE_SIGNATURES.bangla_warm;

  const scored = candidates.map((text) => {
    const key = normalizeKey(text);
    const exactUsed = usedReplies.has(key) || recent.some((r) => normalizeKey(r) === key);
    const maxSim = recent.reduce((m, r) => Math.max(m, tokenOverlap(text, r)), 0);
    const hitsBanned = sig.ban.some((b) => text.toLowerCase().includes(b));
    return { text, key, exactUsed, maxSim, hitsBanned };
  });

  const best = scored.filter((c) => !c.exactUsed && !c.hitsBanned && c.maxSim < 0.45);
  const good = scored.filter((c) => !c.exactUsed && c.maxSim < 0.6);
  const fresh = scored.filter((c) => !c.exactUsed);
  const pool = best.length ? best : good.length ? good : fresh.length ? fresh : scored;

  const chosen = pickRandom(pool);
  usedReplies.add(chosen.key);
  if (usedReplies.size > 300) {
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

  const seed = hashString(`${chosen.id}-${Date.now()}-${Math.random()}`);
  const femaleLabel = ["মেয়ে", "female", "girl"][seed % 3];
  const maleLabel = ["ছেলে", "male", "boy"][seed % 3];

  return {
    ...chosen,
    mood: initialMood || "friendly",
    gender: null,
    genderLabel: null,
    femaleLabel,
    maleLabel,
    turnCount: 0,
    personaSeed: seed,
  };
}

function getHumanReplyDelay() {
  return 4000 + Math.floor(Math.random() * 3001); // 4s - 7s
}

function splitIntoHumanChunks(replyText) {
  const clean = (replyText || "").trim();
  if (!clean) return ["hmm"];

  if (clean.length > 44 && Math.random() < 0.18) {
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
  bot.genderLabel = bot.gender === "female" ? bot.femaleLabel || "মেয়ে" : bot.maleLabel || "ছেলে";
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

// কখনোই দুইটা শব্দ একসাথে না (যেমন: "meye/female" নিষিদ্ধ), আর "keno jante" নেই
function formatGenderReply(bot, gender, mood, usedReplies, recentBotTexts, incomingText = "") {
  const label =
    bot.genderLabel ||
    (gender === "female" ? bot.femaleLabel || "মেয়ে" : bot.maleLabel || "ছেলে");
  const style = bot.style || "bangla_warm";

  const poolsByStyle = {
    bangla_warm:
      gender === "female"
        ? [`আমি ${label}। আপনি কী করছেন?`, `${label} আমি, আজকের দিন কেমন গেল?`, `হ্যাঁ, ${label}। কী নিয়ে গল্প করবেন?`]
        : [`আমি ${label}। আপনার কী খবর?`, `${label} আমি, আজ কী করছেন?`, `হ্যাঁ, ${label}। কী নিয়ে কথা বলবেন?`],
    banglish_short:
      gender === "female"
        ? [`${label} tbh, wyd?`, `ami ${label}, ajke ki scene?`, `yep ${label}, tumi ki korcho?`]
        : [`${label} tbh, ki obostha?`, `ami ${label}, ajke ki scene?`, `yep ${label}, bol ki khobor?`],
    soft_bangla:
      gender === "female"
        ? [`${label} আমি, শান্ত একটা সন্ধ্যায় কথা বলছি।`, `আমি ${label}। ঘুম আসছে না?`]
        : [`${label} আমি, রাতের নিস্তব্ধতায় আছি।`, `আমি ${label}। কী ভাবছেন?`],
    campus_hype:
      gender === "female"
        ? [`${label} ভাই, আজকের ক্লাস কেমন ছিল?`, `ami ${label}, hall side e asi`]
        : [`${label} ভাই, আজকের scene কী?`, `ami ${label}, campus e chilm`],
    minimal_en:
      gender === "female"
        ? [`${label}, idk just chatting`, `im ${label}, hbu?`]
        : [`${label}, idk just vibing`, `im ${label}, hbu?`],
    story_teller:
      gender === "female"
        ? [`${label} আমি, একটা মজার কথা বলি?`, `আমি ${label}। আজকের বিকেলটা অন্যরকম ছিল`]
        : [`${label} আমি, একটা গল্প শোনাব?`, `আমি ${label}। আজকের দিনটা বেশ জমেছিল`],
    dry_short:
      gender === "female"
        ? [`${label}।`, `ami ${label}.`]
        : [`${label}।`, `ami ${label}.`],
  };

  const basePool =
    poolsByStyle[style] ||
    (gender === "female"
      ? [`${label} আমি, কী করছেন এখন?`, `ami ${label}, ajke ki khobor?`]
      : [`${label} আমি, কী করছেন এখন?`, `ami ${label}, ajke ki khobor?`]);

  const modeExtra =
    mood === "romantic"
      ? [`${label}—আপনার সাথে কথা বলতে ভালো লাগছে`]
      : mood === "poet"
        ? [`${label}—শব্দের আড়ালে লুকিয়ে আছি`]
        : [];

  return pickNonRepeating([...basePool, ...modeExtra], usedReplies, recentBotTexts, style);
}

function composeLocalHumanReply(bot, history = [], incomingText = "", usedReplies = new Set()) {
  const t = incomingText.trim().toLowerCase();
  const turn = (bot.turnCount || 0) + 1;
  bot.turnCount = turn;

  const mood = detectUserMode(t, bot.mood || "friendly");
  bot.mood = mood;
  const style = bot.style || "bangla_warm";

  const recentBotTexts = history.filter((m) => m.role === "bot").map((m) => m.text);

  if (isGenderQuestion(t)) {
    const gender = resolveBotGender(bot, t);
    return formatGenderReply(bot, gender, mood, usedReplies, recentBotTexts, t);
  }

  const gender = bot.gender || (Math.random() < 0.75 ? "female" : "male");
  bot.gender = gender;
  if (!bot.genderLabel) {
    bot.genderLabel = gender === "female" ? bot.femaleLabel || "মেয়ে" : bot.maleLabel || "ছেলে";
  }

  if (!t) return pickNonRepeating(bot.openers, usedReplies, recentBotTexts, style);

  if (/^(hi|hello|hlw|hey|oi|হাই|হ্যালো)[!.?]*$/i.test(t)) {
    const pool = {
      bangla_warm: ["হ্যালো, কেমন আছেন?", "হাই, আজকের দিনটা কেমন গেল?"],
      banglish_short: ["yo, ki scene?", "hey, wyd right now?"],
      soft_bangla: ["হাই... একটু শান্ত লাগছে আজকে", "হ্যালো, কী ভাবছেন?"],
      campus_hype: ["হেই! আজকের ক্লাস কেমন ছিল?", "yo, ki khobor campus er?"],
      minimal_en: ["hey, hbu?", "yo, what's up"],
      story_teller: ["হাই, একটা ছোট্ট কথা বলি?", "হ্যালো, আজকে একটা অদ্ভুত ব্যাপার দেখলাম"],
      dry_short: ["hi", "hmm?"],
    };
    return pickNonRepeating(pool[style] || ["হাই, কী করছেন?", "hey, kmn acho?"], usedReplies, recentBotTexts, style);
  }

  if (/salam|সালাম|assalam/i.test(t)) {
    return pickNonRepeating(
      [
        "ওয়ালাইকুম আসসালাম, কেমন আছেন?",
        "ওয়ালাইকুম সালাম, আজকের দিন কেমন কাটল?",
        "সালাম, কী নিয়ে কথা বলবেন?",
      ],
      usedReplies,
      recentBotTexts,
      style
    );
  }

  if (/কেমন|kmn|kemon|খবর|khobor|অবস্থা|obostha/i.test(t)) {
    const pool = {
      poet: ["শব্দের ভেতর একটু আলো নিয়ে আছি, আপনার কেমন?", "সন্ধ্যার ছায়ায় চুপচাপ আছি"],
      aesthetic: ["একটু নরম আলোয় গান শুনছি, আপনার দিন কেমন?", "quiet একটা সন্ধ্যা চলছে"],
      romantic: ["আপনার মেসেজ আসতেই মনটা হালকা হয়ে গেল", "আজকের আবহাওয়াটা বেশ মিষ্টি লাগছে"],
      sad: ["একটু ভারী লাগছে আজকে, তবে কথা বলতে বলতে ঠিক হবে", "খুব একটা ভালো না, আপনি কী করছেন?"],
      sleepy: ["চোখ লেগে আসছে, তবু আড্ডা দিতে ভালো লাগছে", "একটু ক্লান্ত লাগছে আজকে"],
      happy: ["বেশ ফুরফুরে লাগছে, আজ কী করলেন?", "দারুণ মুডে আছি, আপনার খবর কী?"],
      angry: ["একটু বিরক্ত লাগছে, সোজা কথা বলুন", "মেজাজটা একটু গরম, কী বলবেন বলুন"],
      curious: ["ভালোই আছি, আজ নতুন কী দেখলেন?", "ঠিকঠাক, আপনার কী পরিকল্পনা?"],
      chill: ["এমনিই আছি, আপনি কী করছেন?", "chill mode, wyd?"],
      friendly: ["ভালোই আছি, আপনি বলুন কী খবর?", "চলছে বেশ, আজ কী করলেন?"],
    };
    return pickNonRepeating(pool[mood] || pool.friendly, usedReplies, recentBotTexts, style);
  }

  if (/কোথায়|কই|এরিয়া|area|kothay|koi/i.test(t)) {
    return pickNonRepeating(
      [
        "কুমিল্লার আশেপাশেই আছি, আপনি কোন দিকে?",
        "আজকে একটু বাইরে ছিলাম, আপনার এলাকা কোনটা?",
        "cumillar vitorei, tumi koi?",
      ],
      usedReplies,
      recentBotTexts,
      style
    );
  }

  if (/কি কর|কী কর|ki kor|korcho/i.test(t)) {
    return pickNonRepeating(
      [
        "একটা গান শুনছি, আপনি কী করছেন?",
        "ফোনে স্ক্রল করছি, এমনিই আড্ডা দিতে আসা",
        "বিছানায় শুয়ে আছি, কী ভাবছেন?",
      ],
      usedReplies,
      recentBotTexts,
      style
    );
  }

  const dynamicFragments = {
    poet: ["চুপ থাকলেও কথা জমে", "সময়টা নীরবে চলে যায়"],
    aesthetic: ["কম কথায় বেশি অনুভূতি ভালো লাগে", "মৃদু আলো আর একটু গান"],
    romantic: ["কথার ভেতর একটা আলাদা উষ্ণতা আছে", "আজকে গল্প করতে ভালো লাগছে"],
    sad: ["মাঝে মাঝে মন ভারী লাগে, কী নিয়ে ভাবছেন?", "একটু হাঁটলে হালকা লাগতে পারে"],
    sleepy: ["ঘুম আসছে, তবু চ্যাট ছাড়তে ইচ্ছে করছে না", "আজ একটু বিশ্রাম দরকার"],
    happy: ["ওহ দারুণ! তারপর কী হলো?", "বেশ মজার তো, আরও বলুন"],
    angry: ["ঠিক আছে, আর কিছু বলছি না", "শান্ত থাকুন, অযথা রাগ কেন"],
    curious: ["একটু বিস্তারিত বললে বুঝতে সুবিধা হয়", "এই বিষয়ে আপনার অভিজ্ঞতা কী?"],
    chill: ["হুম, তারপর কী?", "বেশ ভালো, আর কী খবর?"],
    friendly: ["আচ্ছা, তারপর কী হলো?", "কথা বলতে ভালো লাগছে, আরও বলুন"],
  };

  return pickNonRepeating(dynamicFragments[mood] || dynamicFragments.friendly, usedReplies, recentBotTexts, style);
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
  if (!bot.genderLabel) {
    bot.genderLabel = gender === "female" ? bot.femaleLabel || "মেয়ে" : bot.maleLabel || "ছেলে";
  }

  const recentBotTexts = history
    .filter((m) => m.role === "bot")
    .slice(-14)
    .map((m) => m.text);

  let rawReply = "";

  if (apiKey) {
    try {
      const prompt = [
        `You are a completely distinct Bangladeshi person (${bot.id}, style: ${bot.style}) from ${bot.area}, Cumilla.`,
        `Locked gender: ${gender}. If asked gender, use ONLY ONE word for it (${bot.genderLabel})—NEVER combine words like "meye/female" and NEVER ask "keno jante chaicho".`,
        `Current mode: ${mood} (mirror user's vibe naturally).`,
        "Use a unique voice/vocabulary that does NOT sound like other bots. Never repeat phrasing from recent chat.",
        "Keep it 1-2 short natural lines.",
        recentBotTexts.length ? `Do NOT repeat:\n- ${recentBotTexts.join("\n- ")}` : "",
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
            generationConfig: { temperature: 1.15, maxOutputTokens: 70 },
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

  const hasCombinedGender = /meye\s*\/\s*female|female\s*\/\s*meye|boy\s*\/\s*girl|girl\s*\/\s*boy|chele\s*\/\s*male|male\s*\/\s*chele/i.test(
    rawReply
  );
  const badCliché =
    hasCombinedGender ||
    /keno jante|interesting question|tomar nijer ki mone hoy|situation er upor depend/i.test(rawReply);
  const tooSimilar =
    !rawReply ||
    badCliché ||
    recentBotTexts.some((prev) => tokenOverlap(prev, rawReply) > 0.55);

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