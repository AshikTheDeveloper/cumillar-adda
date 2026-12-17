import { useEffect, useState, useRef } from "react";
import { io } from "socket.io-client";
import {
  Send,
  SkipForward,
  Square,
  MapPin,
  ShieldCheck,
  MessageCircle,
  Users,
  Sparkles,
  Reply,
  X,
  SmilePlus,
  ImagePlus,
} from "lucide-react";

const SOCKET_URL =
  import.meta.env.VITE_SOCKET_URL || "http://localhost:5000";
const socket = io(SOCKET_URL);

const CUMILLA_AREAS = [
  "যেকোনো এলাকা",
  "কান্দিরপাড় / কোতোয়ালি",
  "টমছমব্রিজ",
  "চৌদ্দগ্রাম",
  "লাকসাম",
  "দাউদকান্দি",
  "বুড়িচং",
  "দেবিদ্বার",
  "মুরাদনগর",
  "চান্দিনা",
  "বরুড়া",
  "নাঙ্গলকোট",
  "মনোহরগঞ্জ",
  "মেঘনা",
  "তিতাস",
  "হোমনা",
  "বাঙ্গরা বাজার",
  "লালমাই",
];

const REACTIONS = [
  { key: "angry", emoji: "😡", label: "Angry" },
  { key: "cry", emoji: "😢", label: "Cry" },
  { key: "love", emoji: "❤️", label: "Love" },
  { key: "care", emoji: "🥰", label: "Care" },
  { key: "like", emoji: "👍", label: "Like" },
  { key: "juta", emoji: "👞", label: "Juta" },
];

const createMsgId = () =>
  `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

// Compress gallery image to keep temporary socket transfer fast & lightweight
const compressImageToDataUrl = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("File read failed"));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Image load failed"));
      img.onload = () => {
        const maxSide = 960;
        let { width, height } = img;
        if (width > maxSide || height > maxSide) {
          if (width > height) {
            height = Math.round((height * maxSide) / width);
            width = maxSide;
          } else {
            width = Math.round((width * maxSide) / height);
            height = maxSide;
          }
        }

        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, width, height);

        let quality = 0.78;
        let dataUrl = canvas.toDataURL("image/jpeg", quality);
        while (dataUrl.length > 1_100_000 && quality > 0.35) {
          quality -= 0.1;
          dataUrl = canvas.toDataURL("image/jpeg", quality);
        }
        resolve(dataUrl);
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });

export default function App() {
  const [status, setStatus] = useState("idle");
  const [area, setArea] = useState("যেকোনো এলাকা");
  const [partnerArea, setPartnerArea] = useState("");
  const [roomId, setRoomId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [onlineCount, setOnlineCount] = useState(null);
  const [replyTo, setReplyTo] = useState(null);
  const [openPickerId, setOpenPickerId] = useState(null);
  const [scrollOffset, setScrollOffset] = useState(0);
  const [pendingImage, setPendingImage] = useState(null);
  const [imageError, setImageError] = useState("");

  const messagesEndRef = useRef(null);
  const chatScrollRef = useRef(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    socket.on("online_count", (count) => {
      setOnlineCount(count);
    });

    socket.on("waiting", () => {
      setStatus("waiting");
    });

    socket.on("partner_found", ({ roomId, partnerArea }) => {
      setRoomId(roomId);
      setPartnerArea(partnerArea);
      setMessages([]);
      setReplyTo(null);
      setOpenPickerId(null);
      setPendingImage(null);
      setImageError("");
      setScrollOffset(0);
      setStatus("chatting");
    });

    socket.on("receive_message", (msg) => {
      const normalized = {
        id: msg.id || createMsgId(),
        text: msg.text || "",
        image: msg.image || null,
        sender: msg.sender || "stranger",
        replyTo: msg.replyTo || null,
        reactions: msg.reactions || {},
      };
      setMessages((prev) => [...prev, normalized]);
    });

    socket.on("receive_reaction", ({ messageId, reactionKey, fromSender }) => {
      if (!messageId || !reactionKey) return;
      const actor = fromSender || "stranger";
      setMessages((prev) =>
        prev.map((m) => {
          if (m.id !== messageId) return m;
          const current = m.reactions || {};
          const users = new Set(current[reactionKey] || []);
          if (users.has(actor)) {
            users.delete(actor);
          } else {
            users.add(actor);
          }
          const updated = { ...current };
          if (users.size === 0) {
            delete updated[reactionKey];
          } else {
            updated[reactionKey] = Array.from(users);
          }
          return { ...m, reactions: updated };
        })
      );
    });

    socket.on("partner_left", () => {
      setStatus("left");
      setRoomId(null);
      setOpenPickerId(null);
      setPendingImage(null);
    });

    return () => {
      socket.off("online_count");
      socket.off("waiting");
      socket.off("partner_found");
      socket.off("receive_message");
      socket.off("receive_reaction");
      socket.off("partner_left");
    };
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleChatScroll = (e) => {
    setScrollOffset(e.currentTarget.scrollTop);
  };

  const resetChatState = () => {
    setMessages([]);
    setReplyTo(null);
    setOpenPickerId(null);
    setPendingImage(null);
    setImageError("");
    setScrollOffset(0);
  };

  const startChat = () => {
    if (roomId) socket.emit("leave_room", roomId);
    resetChatState();
    setStatus("waiting");
    socket.emit("find_partner", { area });
  };

  const leaveChat = () => {
    if (roomId) socket.emit("leave_room", roomId);
    setRoomId(null);
    setStatus("idle");
    resetChatState();
  };

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setImageError("");
    if (!file.type.startsWith("image/")) {
      setImageError("শুধু ছবি ফাইল সিলেক্ট করো।");
      return;
    }

    try {
      const compressedDataUrl = await compressImageToDataUrl(file);
      if (compressedDataUrl.length > 1_350_000) {
        setImageError("ছবিটি একটু বড়, অন্য কোনো ছবি চেষ্টা করো।");
        return;
      }
      setPendingImage(compressedDataUrl);
    } catch {
      setImageError("ছবিটি প্রসেস করা যায়নি।");
    }
  };

  const sendMessage = (e) => {
    e.preventDefault();
    if ((!input.trim() && !pendingImage) || !roomId) return;

    const id = createMsgId();
    const replyPayload = replyTo
      ? {
          id: replyTo.id,
          text: replyTo.text || (replyTo.image ? "📷 টেম্পোরারি ছবি" : ""),
          sender: replyTo.sender,
        }
      : null;

    const msgData = {
      id,
      text: input.trim(),
      image: pendingImage || null,
      sender: "me",
      replyTo: replyPayload,
      reactions: {},
    };

    socket.emit("send_message", {
      roomId,
      id,
      message: msgData.text,
      image: msgData.image,
      replyTo: replyPayload,
    });

    setMessages((prev) => [...prev, msgData]);
    setInput("");
    setPendingImage(null);
    setImageError("");
    setReplyTo(null);
    setOpenPickerId(null);
  };

  const toggleReaction = (messageId, reactionKey) => {
    setMessages((prev) =>
      prev.map((m) => {
        if (m.id !== messageId) return m;
        const current = m.reactions || {};
        const users = new Set(current[reactionKey] || []);
        if (users.has("me")) {
          users.delete("me");
        } else {
          users.add("me");
        }
        const updated = { ...current };
        if (users.size === 0) {
          delete updated[reactionKey];
        } else {
          updated[reactionKey] = Array.from(users);
        }
        return { ...m, reactions: updated };
      })
    );

    if (roomId) {
      socket.emit("send_reaction", {
        roomId,
        messageId,
        reactionKey,
      });
    }
    setOpenPickerId(null);
  };

  return (
    <div className="relative min-h-screen bg-[#050915] flex flex-col items-center justify-center p-3 sm:p-6 font-sans text-slate-100 overflow-hidden selection:bg-indigo-500/30 selection:text-sky-200">
      <style>{`
        @keyframes softFloatSlow {
          0%, 100% {
            transform: translate3d(0px, 0px, 0px) scale(1);
          }
          50% {
            transform: translate3d(18px, -20px, 0px) scale(1.06);
          }
        }
        @keyframes softFloatReverse {
          0%, 100% {
            transform: translate3d(0px, 0px, 0px) scale(1);
          }
          50% {
            transform: translate3d(-18px, 16px, 0px) scale(1.05);
          }
        }
        @keyframes moonFloat {
          0%, 100% {
            transform: translate3d(0px, 0px, 0px) rotate(-6deg);
          }
          50% {
            transform: translate3d(-8px, 10px, 0px) rotate(4deg);
          }
        }
        @keyframes planetFloat {
          0%, 100% {
            transform: translate3d(0px, 0px, 0px) rotate(-5deg);
          }
          50% {
            transform: translate3d(-10px, 12px, 0px) rotate(5deg);
          }
        }
        @keyframes satelliteDrift {
          0% {
            transform: translate3d(-12px, 10px, 0px) rotate(-14deg);
          }
          50% {
            transform: translate3d(18px, -14px, 0px) rotate(-4deg);
          }
          100% {
            transform: translate3d(-12px, 10px, 0px) rotate(-14deg);
          }
        }
        @keyframes shootingStarGlide {
          0%, 72% {
            opacity: 0;
            transform: translate3d(0px, 0px, 0px) scale(0.8);
          }
          80% {
            opacity: 0.75;
          }
          95% {
            opacity: 0;
            transform: translate3d(95px, 55px, 0px) scale(1.05);
          }
          100% {
            opacity: 0;
            transform: translate3d(95px, 55px, 0px) scale(1.05);
          }
        }
        @keyframes starTwinkle {
          0%, 100% {
            opacity: 0.35;
            transform: scale(0.9);
          }
          50% {
            opacity: 0.95;
            transform: scale(1.25);
          }
        }
        @keyframes msgPopIn {
          0% {
            opacity: 0;
            transform: translateY(8px) scale(0.98);
          }
          100% {
            opacity: 1;
            transform: translateY(0px) scale(1);
          }
        }
        .animate-ambient-blue {
          animation: softFloatSlow 12s ease-in-out infinite;
        }
        .animate-ambient-indigo {
          animation: softFloatReverse 14s ease-in-out infinite;
        }
        .animate-moon {
          animation: moonFloat 15s ease-in-out infinite;
          will-change: transform;
        }
        .animate-planet {
          animation: planetFloat 14s ease-in-out infinite;
          will-change: transform;
        }
        .animate-satellite {
          animation: satelliteDrift 18s ease-in-out infinite;
          will-change: transform;
        }
        .animate-shooting-star {
          animation: shootingStarGlide 12s ease-out infinite;
          will-change: transform, opacity;
        }
        .animate-star-slow {
          animation: starTwinkle 4.5s ease-in-out infinite;
        }
        .animate-star-slower {
          animation: starTwinkle 7s ease-in-out infinite;
        }
        .animate-msg-pop {
          animation: msgPopIn 0.26s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }
      `}</style>

      {/* Outer Night Sky Glows */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="animate-ambient-blue absolute -top-24 -left-20 w-80 h-80 rounded-full bg-sky-500/15 blur-3xl" />
        <div className="animate-ambient-indigo absolute -bottom-24 -right-20 w-80 h-80 rounded-full bg-indigo-500/20 blur-3xl" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(99,102,241,0.12),transparent_60%)]" />
      </div>

      {/* Main Chat Container */}
      <div className="relative z-10 w-full max-w-md bg-slate-900/80 backdrop-blur-2xl rounded-3xl shadow-2xl shadow-indigo-950/70 border border-indigo-400/20 overflow-hidden flex flex-col h-[88vh] sm:h-[680px]">
        {/* Header */}
        <header className="relative z-20 px-5 py-4 bg-slate-900/90 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-indigo-600 via-sky-500 to-emerald-400 flex items-center justify-center text-slate-950 shadow-lg shadow-indigo-500/20">
              <MessageCircle className="w-5 h-5 stroke-[2.2]" />
            </div>
            <div>
              <h1 className="text-base font-bold text-white tracking-tight leading-tight">
                Cumillar Adda
              </h1>
              <p className="text-xs text-slate-400 flex items-center gap-1.5 mt-0.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block animate-pulse shadow-[0_0_8px_rgba(52,211,153,0.8)]" />
                <span>Anonymous • কুমিল্লা</span>
                {typeof onlineCount === "number" && (
                  <span className="text-sky-300 font-medium">
                    • {onlineCount} জন active
                  </span>
                )}
              </p>
            </div>
          </div>

          {status === "chatting" && (
            <span className="text-[11px] font-medium px-2.5 py-1 rounded-full bg-indigo-500/15 text-sky-300 border border-indigo-400/25 flex items-center gap-1">
              <MapPin className="w-3 h-3" />
              {partnerArea}
            </span>
          )}
        </header>

        {/* Idle / Lobby Screen */}
        {status === "idle" && (
          <div className="relative flex-1 flex flex-col justify-between p-6 overflow-y-auto animate-msg-pop">
            <div className="pointer-events-none absolute inset-0 overflow-hidden">
              <div className="animate-ambient-blue absolute -top-10 -left-10 w-52 h-52 rounded-full bg-sky-500/10 blur-3xl" />
              <div className="animate-ambient-indigo absolute -bottom-12 -right-10 w-56 h-56 rounded-full bg-indigo-500/15 blur-3xl" />
            </div>

            <div className="relative z-10 text-center mt-3">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/15 text-sky-300 text-xs font-medium mb-4 border border-indigo-400/25">
                <Sparkles className="w-3.5 h-3.5 text-sky-300" />
                শুধু কুমিল্লার মানুষজনের জন্য
              </div>
              <h2 className="text-2xl font-bold text-white leading-snug">
                পরিচয় গোপন রেখে <br />
                <span className="bg-gradient-to-r from-sky-300 via-indigo-200 to-emerald-300 bg-clip-text text-transparent">
                  স্বাগতম Cumillar Adda-তে
                </span>
              </h2>
              <p className="text-sm text-slate-400 mt-3 leading-relaxed">
                কোনো লগইন বা অ্যাকাউন্ট ছাড়াই কুমিল্লার অপরিচিত কারো সাথে ওয়ান-টু-ওয়ান চ্যাট করো।
              </p>
            </div>

            <div className="relative z-10 space-y-4 my-6">
              <div className="bg-slate-950/65 p-4 rounded-2xl border border-indigo-400/15">
                <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5 mb-2">
                  <MapPin className="w-4 h-4 text-sky-400" />
                  তোমার এলাকা সিলেক্ট করো
                </label>
                <select
                  value={area}
                  onChange={(e) => setArea(e.target.value)}
                  className="w-full bg-slate-900 border border-white/10 text-slate-100 text-sm rounded-xl px-3.5 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-sky-400/50 transition"
                >
                  {CUMILLA_AREAS.map((a) => (
                    <option
                      key={a}
                      value={a}
                      className="bg-slate-900 text-slate-100"
                    >
                      {a}
                    </option>
                  ))}
                </select>
              </div>

              <button
                onClick={startChat}
                className="w-full py-3.5 bg-gradient-to-r from-indigo-500 via-sky-500 to-emerald-400 hover:from-indigo-400 hover:via-sky-400 hover:to-emerald-300 text-slate-950 font-bold rounded-2xl shadow-lg shadow-indigo-500/25 transition-all duration-200 transform hover:-translate-y-0.5 active:scale-[0.98] cursor-pointer flex items-center justify-center gap-2"
              >
                <Users className="w-5 h-5 stroke-[2.2]" />
                চ্যাট শুরু করো
              </button>
            </div>

            <div className="relative z-10 flex items-start gap-2.5 bg-indigo-500/[0.08] p-3.5 rounded-2xl border border-indigo-400/15 text-xs text-slate-400">
              <ShieldCheck className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
              <p className="leading-relaxed">
                শালীনতা বজায় রাখুন এবং কারো সাথে ব্যক্তিগত তথ্য (নাম, ফোন নম্বর, ঠিকানা) শেয়ার করবেন না।
              </p>
            </div>
          </div>
        )}

        {/* Waiting Screen */}
        {status === "waiting" && (
          <div className="relative flex-1 flex flex-col items-center justify-center p-6 text-center animate-msg-pop overflow-hidden">
            <div className="pointer-events-none absolute inset-0 overflow-hidden">
              <div className="animate-ambient-blue absolute top-10 left-8 w-48 h-48 rounded-full bg-sky-500/10 blur-3xl" />
              <div className="animate-ambient-indigo absolute bottom-10 right-8 w-52 h-52 rounded-full bg-indigo-500/15 blur-3xl" />
            </div>

            <div className="relative z-10 mb-6">
              <div className="w-20 h-20 rounded-full bg-sky-400/20 animate-ping absolute inset-0" />
              <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-indigo-500 via-sky-500 to-emerald-400 flex items-center justify-center text-slate-950 relative shadow-xl shadow-indigo-500/25">
                <Users className="w-8 h-8 stroke-[2.2]" />
              </div>
            </div>
            <h3 className="relative z-10 text-lg font-bold text-white">
              কুমিল্লার কাউকে খোঁজা হচ্ছে...
            </h3>
            <p className="relative z-10 text-sm text-slate-400 mt-1.5 max-w-[240px] leading-relaxed">
              অন্য কেউ চ্যাটে এলেই সাথে সাথে তোমাদের কানেক্ট করে দেওয়া হবে।
            </p>
            <button
              onClick={leaveChat}
              className="relative z-10 mt-8 px-6 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 text-sm font-medium transition cursor-pointer"
            >
              বাতিল করো
            </button>
          </div>
        )}

        {/* Chatting / Left Screen */}
        {(status === "chatting" || status === "left") && (
          <>
            <div
              ref={chatScrollRef}
              onScroll={handleChatScroll}
              onClick={() => setOpenPickerId(null)}
              className="relative flex-1 p-4 overflow-y-auto bg-gradient-to-b from-[#081129] via-[#060c1d] to-[#081024] space-y-4"
            >
              {/* Scroll-Responsive Space Layer */}
              <div
                className="pointer-events-none sticky top-0 h-0 overflow-visible z-0 transition-transform duration-150 ease-out"
                style={{
                  transform: `translate3d(0px, ${Math.min(
                    scrollOffset * 0.45,
                    220
                  )}px, 0px)`,
                }}
              >
                <div className="animate-ambient-blue absolute -top-4 left-2 w-56 h-56 rounded-full bg-sky-500/15 blur-3xl" />
                <div className="animate-ambient-indigo absolute top-28 right-2 w-60 h-60 rounded-full bg-indigo-500/20 blur-3xl" />

                <svg
                  viewBox="0 0 360 420"
                  className="absolute top-0 left-0 w-full h-[380px] opacity-30"
                  fill="none"
                >
                  <polyline
                    points="38,76 92,52 142,88 184,62"
                    stroke="rgba(165, 180, 252, 0.35)"
                    strokeWidth="0.9"
                    strokeDasharray="2 3"
                  />
                  <polyline
                    points="75,250 138,225 186,270"
                    stroke="rgba(125, 211, 252, 0.3)"
                    strokeWidth="0.9"
                    strokeDasharray="2 3"
                  />
                </svg>

                <div className="animate-shooting-star absolute top-12 left-12">
                  <div className="w-14 h-[1.5px] bg-gradient-to-r from-transparent via-sky-200 to-white rotate-[30deg] rounded-full shadow-[0_0_8px_rgba(186,230,253,0.9)]" />
                </div>

                <span className="animate-star-slow absolute top-14 left-9 w-1.5 h-1.5 rounded-full bg-sky-200/85 shadow-[0_0_6px_rgba(186,230,253,0.85)]" />
                <span className="animate-star-slower absolute top-20 left-36 w-1 h-1 rounded-full bg-indigo-200/85" />
                <span className="animate-star-slow absolute top-40 left-24 w-1.5 h-1.5 rounded-full bg-white/80" />
                <span className="animate-star-slower absolute top-64 left-12 w-1.5 h-1.5 rounded-full bg-indigo-300/80" />
                <span className="animate-star-slow absolute top-72 right-1/3 w-1 h-1 rounded-full bg-sky-200/80" />

                <svg
                  viewBox="0 0 80 80"
                  className="animate-moon absolute top-5 right-4 w-12 h-12 opacity-65"
                  fill="none"
                >
                  <path
                    d="M52 16C37.64 16 26 27.64 26 42C26 56.36 37.64 68 52 68C57.62 68 62.82 66.22 67.06 63.18C56.86 61.78 49 53.04 49 42.5C49 31.96 56.86 23.22 67.06 21.82C62.82 18.78 57.62 16 52 16Z"
                    fill="url(#crescentGrad)"
                  />
                  <defs>
                    <linearGradient
                      id="crescentGrad"
                      x1="26"
                      y1="16"
                      x2="67"
                      y2="68"
                      gradientUnits="userSpaceOnUse"
                    >
                      <stop stopColor="#E0F2FE" stopOpacity="0.95" />
                      <stop offset="1" stopColor="#818CF8" stopOpacity="0.65" />
                    </linearGradient>
                  </defs>
                </svg>

                <svg
                  viewBox="0 0 120 100"
                  className="animate-planet absolute top-28 right-3 w-20 h-16 opacity-60"
                  fill="none"
                >
                  <circle cx="60" cy="50" r="18" fill="url(#planetGrad)" />
                  <ellipse
                    cx="60"
                    cy="50"
                    rx="36"
                    ry="9.5"
                    transform="rotate(-20 60 50)"
                    stroke="rgba(165, 180, 252, 0.75)"
                    strokeWidth="1.5"
                  />
                  <defs>
                    <linearGradient
                      id="planetGrad"
                      x1="42"
                      y1="32"
                      x2="78"
                      y2="68"
                      gradientUnits="userSpaceOnUse"
                    >
                      <stop stopColor="#818CF8" stopOpacity="0.95" />
                      <stop offset="1" stopColor="#38BDF8" stopOpacity="0.75" />
                    </linearGradient>
                  </defs>
                </svg>

                <svg
                  viewBox="0 0 130 80"
                  className="animate-satellite absolute top-56 left-3 w-28 h-16 opacity-65"
                  fill="none"
                >
                  <rect
                    x="10"
                    y="31"
                    width="26"
                    height="14"
                    rx="2"
                    stroke="rgba(125, 211, 252, 0.85)"
                    strokeWidth="1.4"
                    fill="rgba(56, 189, 248, 0.2)"
                  />
                  <line
                    x1="19"
                    y1="31"
                    x2="19"
                    y2="45"
                    stroke="rgba(125, 211, 252, 0.55)"
                    strokeWidth="1"
                  />
                  <line
                    x1="28"
                    y1="31"
                    x2="28"
                    y2="45"
                    stroke="rgba(125, 211, 252, 0.55)"
                    strokeWidth="1"
                  />
                  <rect
                    x="44"
                    y="28"
                    width="24"
                    height="20"
                    rx="3.5"
                    stroke="rgba(199, 210, 254, 0.9)"
                    strokeWidth="1.5"
                    fill="rgba(99, 102, 241, 0.3)"
                  />
                  <circle
                    cx="56"
                    cy="38"
                    r="4.5"
                    stroke="rgba(125, 211, 252, 0.85)"
                    strokeWidth="1.3"
                  />
                  <rect
                    x="76"
                    y="31"
                    width="26"
                    height="14"
                    rx="2"
                    stroke="rgba(125, 211, 252, 0.85)"
                    strokeWidth="1.4"
                    fill="rgba(56, 189, 248, 0.2)"
                  />
                  <line
                    x1="85"
                    y1="31"
                    x2="85"
                    y2="45"
                    stroke="rgba(125, 211, 252, 0.55)"
                    strokeWidth="1"
                  />
                  <line
                    x1="94"
                    y1="31"
                    x2="94"
                    y2="45"
                    stroke="rgba(125, 211, 252, 0.55)"
                    strokeWidth="1"
                  />
                  <line
                    x1="56"
                    y1="28"
                    x2="56"
                    y2="15"
                    stroke="rgba(165, 180, 252, 0.85)"
                    strokeWidth="1.4"
                  />
                  <circle
                    cx="56"
                    cy="13"
                    r="2.5"
                    fill="rgba(125, 211, 252, 0.95)"
                  />
                </svg>
              </div>

              <div className="relative z-10 text-center my-2 space-y-1">
                <span className="inline-block text-[11px] bg-indigo-500/15 text-sky-300 px-3 py-1 rounded-full border border-indigo-400/25 backdrop-blur-sm">
                  তুমি এখন {partnerArea}-এর একজনের সাথে যুক্ত আছো
                </span>
                <p className="text-[10px] text-slate-400/80">
                  ছবিগুলো শুধু এই সেশনেই থাকবে—চ্যাট ছাড়লে মুছে যাবে
                </p>
              </div>

              {messages.length === 0 && status === "chatting" && (
                <div className="relative z-10 text-center text-xs text-slate-300/80 mt-12">
                  প্রথম মেসেজটা পাঠিয়ে চ্যাট শুরু করো!
                </div>
              )}

              {messages.map((m) => {
                const isMe = m.sender === "me";
                const activeReactions = Object.entries(m.reactions || {}).filter(
                  ([, actors]) => actors && actors.length > 0
                );

                return (
                  <div
                    key={m.id}
                    onClick={(e) => e.stopPropagation()}
                    className={`relative z-10 group flex flex-col animate-msg-pop ${
                      isMe ? "items-end" : "items-start"
                    }`}
                  >
                    {/* Reaction Picker Popover */}
                    {openPickerId === m.id && (
                      <div
                        className={`mb-1.5 flex items-center gap-1 px-2 py-1 rounded-2xl bg-slate-900/95 border border-indigo-400/25 shadow-xl z-30 ${
                          isMe ? "self-end" : "self-start"
                        }`}
                      >
                        {REACTIONS.map((r) => {
                          const reactedByMe = (
                            m.reactions?.[r.key] || []
                          ).includes("me");
                          return (
                            <button
                              key={r.key}
                              type="button"
                              onClick={() => toggleReaction(m.id, r.key)}
                              title={r.label}
                              className={`w-7 h-7 rounded-xl flex items-center justify-center text-base transition transform hover:scale-125 cursor-pointer ${
                                reactedByMe
                                  ? "bg-indigo-500/30 ring-1 ring-sky-300/60"
                                  : "hover:bg-white/10"
                              }`}
                            >
                              {r.emoji}
                            </button>
                          );
                        })}
                      </div>
                    )}

                    <div
                      className={`flex items-center gap-1.5 max-w-[85%] ${
                        isMe ? "flex-row-reverse" : "flex-row"
                      }`}
                    >
                      {/* Message Bubble */}
                      <div
                        className={`px-3.5 py-2.5 rounded-2xl text-sm shadow-md ${
                          isMe
                            ? "bg-gradient-to-br from-emerald-500 to-teal-500 text-slate-950 font-medium rounded-br-sm shadow-emerald-950/40"
                            : "bg-slate-800/85 backdrop-blur-md text-slate-100 border border-indigo-300/20 rounded-bl-sm shadow-indigo-950/30"
                        }`}
                      >
                        {m.replyTo && (
                          <div
                            className={`mb-1.5 px-2.5 py-1.5 rounded-xl text-xs border-l-2 ${
                              isMe
                                ? "bg-slate-950/20 border-slate-950/60 text-slate-950"
                                : "bg-slate-950/55 border-sky-400 text-slate-300"
                            }`}
                          >
                            <p className="text-[10px] font-semibold opacity-80">
                              {m.replyTo.sender === "me"
                                ? "নিজের মেসেজ"
                                : partnerArea || "অপর প্রান্ত"}
                            </p>
                            <p className="truncate max-w-[190px]">
                              {m.replyTo.text}
                            </p>
                          </div>
                        )}

                        {m.image && (
                          <div className="mb-1.5 overflow-hidden rounded-xl border border-black/15 bg-slate-950/40">
                            <img
                              src={m.image}
                              alt="Temporary chat attachment"
                              className="max-h-60 w-full object-contain rounded-xl select-none"
                            />
                          </div>
                        )}

                        {m.text && (
                          <p className="leading-relaxed break-words">{m.text}</p>
                        )}
                      </div>

                      {/* Quick Action Buttons (Reply & Reaction) */}
                      <div className="flex items-center gap-1 opacity-80 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity shrink-0">
                        <button
                          type="button"
                          onClick={() => setReplyTo(m)}
                          title="রিপ্লাই দাও"
                          className="p-1.5 rounded-lg bg-slate-900/80 hover:bg-indigo-500/25 border border-white/10 text-slate-300 hover:text-sky-300 transition cursor-pointer"
                        >
                          <Reply className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setOpenPickerId((prev) =>
                              prev === m.id ? null : m.id
                            )
                          }
                          title="রিঅ্যাকশন দাও"
                          className="p-1.5 rounded-lg bg-slate-900/80 hover:bg-indigo-500/25 border border-white/10 text-slate-300 hover:text-sky-300 transition cursor-pointer"
                        >
                          <SmilePlus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Displayed Reactions */}
                    {activeReactions.length > 0 && (
                      <div
                        className={`mt-1 flex flex-wrap items-center gap-1 ${
                          isMe ? "justify-end pr-1" : "justify-start pl-1"
                        }`}
                      >
                        {activeReactions.map(([key, actors]) => {
                          const meta = REACTIONS.find((r) => r.key === key);
                          if (!meta) return null;
                          const reactedByMe = actors.includes("me");
                          return (
                            <button
                              key={key}
                              type="button"
                              onClick={() => toggleReaction(m.id, key)}
                              title={meta.label}
                              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs border transition cursor-pointer ${
                                reactedByMe
                                  ? "bg-indigo-500/25 border-sky-400/50 text-sky-200"
                                  : "bg-slate-900/85 border-white/10 text-slate-200 hover:bg-slate-800"
                              }`}
                            >
                              <span>{meta.emoji}</span>
                              {actors.length > 1 && (
                                <span className="text-[10px] font-semibold">
                                  {actors.length}
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}

              {status === "left" && (
                <div className="relative z-10 flex flex-col items-center justify-center py-6 space-y-3 animate-msg-pop">
                  <span className="text-xs bg-rose-500/10 text-rose-300 px-3.5 py-1.5 rounded-full border border-rose-400/20 font-medium">
                    অপর পাশের ব্যক্তি চ্যাট ছেড়ে চলে গেছে।
                  </span>
                  <button
                    onClick={startChat}
                    className="px-5 py-2 bg-gradient-to-r from-indigo-500 via-sky-500 to-emerald-400 hover:from-indigo-400 hover:via-sky-400 hover:to-emerald-300 text-slate-950 text-xs font-bold rounded-xl shadow-md transition cursor-pointer flex items-center gap-1.5"
                  >
                    <SkipForward className="w-3.5 h-3.5" />
                    নতুন কারো সাথে চ্যাট করো
                  </button>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Reply Preview + Temporary Image Preview + Input Footer */}
            <div className="relative z-20 p-3 bg-slate-900/90 border-t border-white/10 space-y-2">
              {imageError && (
                <p className="text-[11px] text-rose-300 px-1">{imageError}</p>
              )}

              {pendingImage && status === "chatting" && (
                <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-sky-500/10 border border-sky-400/25">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <img
                      src={pendingImage}
                      alt="Selected preview"
                      className="w-11 h-11 rounded-lg object-cover border border-white/15 shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-sky-300 truncate">
                        টেম্পোরারি ছবি সিলেক্ট করা হয়েছে
                      </p>
                      <p className="text-[10px] text-slate-400 truncate">
                        চ্যাট ছাড়লে বা রিলোড করলে মুছে যাবে
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setPendingImage(null)}
                    className="p-1 rounded-lg hover:bg-white/10 text-slate-400 hover:text-white transition cursor-pointer shrink-0"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              {replyTo && status === "chatting" && (
                <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-indigo-500/10 border border-indigo-400/25 text-xs">
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold text-sky-300">
                      রিপ্লাই দিচ্ছ:{" "}
                      {replyTo.sender === "me"
                        ? "নিজের মেসেজে"
                        : partnerArea || "অপর প্রান্তের মেসেজে"}
                    </p>
                    <p className="text-slate-300 truncate">{replyTo.text}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setReplyTo(null)}
                    className="p-1 rounded-lg hover:bg-white/10 text-slate-400 hover:text-white transition cursor-pointer shrink-0"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              <form onSubmit={sendMessage} className="flex items-center gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />

                <button
                  type="button"
                  onClick={startChat}
                  title="নতুন পার্টনার"
                  className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 transition cursor-pointer shrink-0"
                >
                  <SkipForward className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={leaveChat}
                  title="চ্যাট বন্ধ করো"
                  className="p-2.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-400/20 text-rose-300 transition cursor-pointer shrink-0"
                >
                  <Square className="w-4 h-4 fill-current" />
                </button>
                <button
                  type="button"
                  disabled={status === "left"}
                  onClick={() => fileInputRef.current?.click()}
                  title="গ্যালারি থেকে টেম্পোরারি ছবি পাঠাও"
                  className="p-2.5 rounded-xl bg-indigo-500/15 hover:bg-indigo-500/25 disabled:opacity-40 border border-indigo-400/25 text-sky-300 transition cursor-pointer shrink-0"
                >
                  <ImagePlus className="w-4 h-4" />
                </button>

                <input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  disabled={status === "left"}
                  placeholder={
                    status === "left"
                      ? "চ্যাট শেষ হয়েছে"
                      : pendingImage
                      ? "ক্যাপশন লেখো (ঐচ্ছিক)..."
                      : replyTo
                      ? "রিপ্লাই লেখো..."
                      : "মেসেজ লেখো..."
                  }
                  className="flex-1 min-w-0 bg-slate-950/70 border border-indigo-400/15 text-slate-100 placeholder:text-slate-500 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-sky-400/50 disabled:opacity-60 transition"
                />

                <button
                  type="submit"
                  disabled={status === "left" || (!input.trim() && !pendingImage)}
                  className="p-2.5 rounded-xl bg-gradient-to-r from-indigo-500 via-sky-500 to-emerald-400 hover:from-indigo-400 hover:via-sky-400 hover:to-emerald-300 disabled:from-slate-700 disabled:to-slate-700 disabled:text-slate-400 text-slate-950 transition cursor-pointer shrink-0 shadow-md"
                >
                  <Send className="w-4 h-4 stroke-[2.2]" />
                </button>
              </form>
            </div>
          </>
        )}
      </div>

      <p className="relative z-10 text-[11px] text-slate-500 mt-3 text-center">
        Cumillar Adda • Made for Cumilla
      </p>
    </div>
  );
}