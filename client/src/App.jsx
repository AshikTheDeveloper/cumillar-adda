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

export default function App() {
  const [status, setStatus] = useState("idle");
  const [area, setArea] = useState("যেকোনো এলাকা");
  const [partnerArea, setPartnerArea] = useState("");
  const [roomId, setRoomId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [onlineCount, setOnlineCount] = useState(null);
  const messagesEndRef = useRef(null);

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
      setStatus("chatting");
    });

    socket.on("receive_message", (msg) => {
      setMessages((prev) => [...prev, msg]);
    });

    socket.on("partner_left", () => {
      setStatus("left");
      setRoomId(null);
    });

    return () => {
      socket.off("online_count");
      socket.off("waiting");
      socket.off("partner_found");
      socket.off("receive_message");
      socket.off("partner_left");
    };
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const startChat = () => {
    if (roomId) socket.emit("leave_room", roomId);
    setMessages([]);
    setStatus("waiting");
    socket.emit("find_partner", { area });
  };

  const leaveChat = () => {
    if (roomId) socket.emit("leave_room", roomId);
    setRoomId(null);
    setStatus("idle");
    setMessages([]);
  };

  const sendMessage = (e) => {
    e.preventDefault();
    if (!input.trim() || !roomId) return;

    const msgData = {
      text: input,
      sender: "me",
    };

    socket.emit("send_message", { roomId, message: input });
    setMessages((prev) => [...prev, msgData]);
    setInput("");
  };

  return (
    <div className="relative min-h-screen bg-[#050914] flex flex-col items-center justify-center p-3 sm:p-6 font-sans text-slate-100 overflow-hidden selection:bg-indigo-500/30 selection:text-sky-200">
      {/* Blue, Indigo & Calm Space Animations */}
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
        @keyframes planetFloat {
          0%, 100% {
            transform: translate3d(0px, 0px, 0px) rotate(-4deg);
          }
          50% {
            transform: translate3d(8px, -10px, 0px) rotate(4deg);
          }
        }
        @keyframes satelliteDrift {
          0% {
            transform: translate3d(-14px, 12px, 0px) rotate(-14deg);
          }
          50% {
            transform: translate3d(18px, -14px, 0px) rotate(-6deg);
          }
          100% {
            transform: translate3d(-14px, 12px, 0px) rotate(-14deg);
          }
        }
        @keyframes starTwinkle {
          0%, 100% {
            opacity: 0.25;
            transform: scale(0.9);
          }
          50% {
            opacity: 0.8;
            transform: scale(1.15);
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
        .animate-planet {
          animation: planetFloat 16s ease-in-out infinite;
          will-change: transform;
        }
        .animate-satellite {
          animation: satelliteDrift 22s ease-in-out infinite;
          will-change: transform;
        }
        .animate-star-slow {
          animation: starTwinkle 5.5s ease-in-out infinite;
        }
        .animate-star-slower {
          animation: starTwinkle 8s ease-in-out infinite;
        }
        .animate-msg-pop {
          animation: msgPopIn 0.26s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }
      `}</style>

      {/* Outer Night Sky Glows (Blue + Indigo + Subtle Emerald) */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="animate-ambient-blue absolute -top-24 -left-20 w-80 h-80 rounded-full bg-sky-500/10 blur-3xl" />
        <div className="animate-ambient-indigo absolute -bottom-24 -right-20 w-80 h-80 rounded-full bg-indigo-500/15 blur-3xl" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(99,102,241,0.09),transparent_60%)]" />
      </div>

      {/* Main Chat Container */}
      <div className="relative z-10 w-full max-w-md bg-slate-900/80 backdrop-blur-2xl rounded-3xl shadow-2xl shadow-indigo-950/70 border border-indigo-400/15 overflow-hidden flex flex-col h-[88vh] sm:h-[680px]">
        {/* Header */}
        <header className="relative z-20 px-5 py-4 bg-slate-900/85 border-b border-white/10 flex items-center justify-between">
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
                  <span className="text-sky-300/90 font-medium">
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
              <div className="animate-ambient-blue absolute -top-10 -left-10 w-52 h-52 rounded-full bg-sky-500/[0.08] blur-3xl" />
              <div className="animate-ambient-indigo absolute -bottom-12 -right-10 w-56 h-56 rounded-full bg-indigo-500/[0.1] blur-3xl" />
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

            <div className="relative z-10 flex items-start gap-2.5 bg-indigo-500/[0.07] p-3.5 rounded-2xl border border-indigo-400/15 text-xs text-slate-400">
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
              <div className="animate-ambient-blue absolute top-10 left-8 w-48 h-48 rounded-full bg-sky-500/[0.08] blur-3xl" />
              <div className="animate-ambient-indigo absolute bottom-10 right-8 w-52 h-52 rounded-full bg-indigo-500/[0.1] blur-3xl" />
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

        {/* Chatting / Left Screen with Soothing Blue-Indigo Space Scene */}
        {(status === "chatting" || status === "left") && (
          <>
            <div className="relative flex-1 p-4 overflow-y-auto bg-gradient-to-b from-[#070d1d] via-[#060b19] to-[#080d1e] space-y-3">
              {/* Calm Moving Space Layer (Stars, Planet & Satellite) */}
              <div className="pointer-events-none sticky top-0 h-0 overflow-visible z-0">
                {/* Soft Blue & Indigo Nebula Glows */}
                <div className="animate-ambient-blue absolute -top-6 -left-10 w-56 h-56 rounded-full bg-sky-500/[0.08] blur-3xl" />
                <div className="animate-ambient-indigo absolute top-28 -right-12 w-60 h-60 rounded-full bg-indigo-500/[0.11] blur-3xl" />

                {/* Subtle Twinkling Stars */}
                <span className="animate-star-slow absolute top-7 left-10 w-1 h-1 rounded-full bg-sky-200/70" />
                <span className="animate-star-slower absolute top-16 right-16 w-1.5 h-1.5 rounded-full bg-indigo-200/60" />
                <span className="animate-star-slow absolute top-36 left-1/3 w-1 h-1 rounded-full bg-white/60" />
                <span className="animate-star-slower absolute top-52 right-10 w-1 h-1 rounded-full bg-sky-300/60" />

                {/* Gentle Floating Planet with Orbit Ring */}
                <svg
                  viewBox="0 0 110 90"
                  className="animate-planet absolute top-10 right-3 w-20 h-16 opacity-35"
                  fill="none"
                >
                  <circle
                    cx="55"
                    cy="45"
                    r="18"
                    fill="url(#planetGrad)"
                  />
                  <ellipse
                    cx="55"
                    cy="45"
                    rx="34"
                    ry="9"
                    transform="rotate(-18 55 45)"
                    stroke="rgba(165, 180, 252, 0.45)"
                    strokeWidth="1.2"
                  />
                  <defs>
                    <linearGradient
                      id="planetGrad"
                      x1="37"
                      y1="27"
                      x2="73"
                      y2="63"
                      gradientUnits="userSpaceOnUse"
                    >
                      <stop stopColor="#818CF8" stopOpacity="0.7" />
                      <stop offset="1" stopColor="#38BDF8" stopOpacity="0.45" />
                    </linearGradient>
                  </defs>
                </svg>

                {/* Slow Drifting Satellite */}
                <svg
                  viewBox="0 0 120 70"
                  className="animate-satellite absolute top-40 left-3 w-24 h-14 opacity-35"
                  fill="none"
                >
                  {/* Left Solar Panel */}
                  <rect
                    x="12"
                    y="26"
                    width="24"
                    height="13"
                    rx="2"
                    stroke="rgba(125, 211, 252, 0.55)"
                    strokeWidth="1.2"
                    fill="rgba(56, 189, 248, 0.12)"
                  />
                  <line
                    x1="20"
                    y1="26"
                    x2="20"
                    y2="39"
                    stroke="rgba(125, 211, 252, 0.35)"
                    strokeWidth="1"
                  />
                  <line
                    x1="28"
                    y1="26"
                    x2="28"
                    y2="39"
                    stroke="rgba(125, 211, 252, 0.35)"
                    strokeWidth="1"
                  />

                  {/* Center Satellite Body */}
                  <rect
                    x="44"
                    y="24"
                    width="22"
                    height="17"
                    rx="3"
                    stroke="rgba(199, 210, 254, 0.65)"
                    strokeWidth="1.3"
                    fill="rgba(99, 102, 241, 0.18)"
                  />

                  {/* Right Solar Panel */}
                  <rect
                    x="74"
                    y="26"
                    width="24"
                    height="13"
                    rx="2"
                    stroke="rgba(125, 211, 252, 0.55)"
                    strokeWidth="1.2"
                    fill="rgba(56, 189, 248, 0.12)"
                  />
                  <line
                    x1="82"
                    y1="26"
                    x2="82"
                    y2="39"
                    stroke="rgba(125, 211, 252, 0.35)"
                    strokeWidth="1"
                  />
                  <line
                    x1="90"
                    y1="26"
                    x2="90"
                    y2="39"
                    stroke="rgba(125, 211, 252, 0.35)"
                    strokeWidth="1"
                  />

                  {/* Antenna */}
                  <line
                    x1="55"
                    y1="24"
                    x2="55"
                    y2="13"
                    stroke="rgba(165, 180, 252, 0.6)"
                    strokeWidth="1.2"
                  />
                  <circle
                    cx="55"
                    cy="11"
                    r="2"
                    fill="rgba(125, 211, 252, 0.75)"
                  />
                </svg>
              </div>

              <div className="relative z-10 text-center my-2">
                <span className="text-[11px] bg-indigo-500/15 text-sky-300 px-3 py-1 rounded-full border border-indigo-400/25">
                  তুমি এখন {partnerArea}-এর একজনের সাথে যুক্ত আছো
                </span>
              </div>

              {messages.length === 0 && status === "chatting" && (
                <div className="relative z-10 text-center text-xs text-slate-400/80 mt-12">
                  প্রথম মেসেজটা পাঠিয়ে চ্যাট শুরু করো!
                </div>
              )}

              {messages.map((m, i) => (
                <div
                  key={i}
                  className={`relative z-10 flex animate-msg-pop ${
                    m.sender === "me" ? "justify-end" : "justify-start"
                  }`}
                >
                  <div
                    className={`max-w-[78%] px-4 py-2.5 rounded-2xl text-sm shadow-md ${
                      m.sender === "me"
                        ? "bg-gradient-to-br from-emerald-500 to-teal-500 text-slate-950 font-medium rounded-br-sm shadow-emerald-950/40"
                        : "bg-slate-800/85 backdrop-blur-sm text-slate-100 border border-indigo-300/15 rounded-bl-sm"
                    }`}
                  >
                    <p className="leading-relaxed break-words">{m.text}</p>
                  </div>
                </div>
              ))}

              {status === "left" && (
                <div className="relative z-10 flex flex-col items-center justify-center py-6 space-y-3 animate-msg-pop">
                  <span className="text-xs bg-rose-500/10 text-rose-300 px-3.5