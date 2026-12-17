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
    <div className="relative min-h-screen bg-[#060b13] flex flex-col items-center justify-center p-3 sm:p-6 font-sans text-slate-100 overflow-hidden selection:bg-emerald-500/30 selection:text-emerald-200">
      {/* Soothing & Slow Moving Animations */}
      <style>{`
        @keyframes softFloatSlow {
          0%, 100% {
            transform: translate3d(0px, 0px, 0px) scale(1);
          }
          50% {
            transform: translate3d(18px, -22px, 0px) scale(1.06);
          }
        }
        @keyframes softFloatReverse {
          0%, 100% {
            transform: translate3d(0px, 0px, 0px) scale(1);
          }
          50% {
            transform: translate3d(-20px, 18px, 0px) scale(1.05);
          }
        }
        @keyframes calmInnerDrift {
          0% {
            transform: translate3d(-12px, -8px, 0px) scale(1);
          }
          50% {
            transform: translate3d(16px, 14px, 0px) scale(1.08);
          }
          100% {
            transform: translate3d(-12px, -8px, 0px) scale(1);
          }
        }
        @keyframes calmInnerDriftAlt {
          0% {
            transform: translate3d(14px, 10px, 0px) scale(1.04);
          }
          50% {
            transform: translate3d(-16px, -12px, 0px) scale(0.98);
          }
          100% {
            transform: translate3d(14px, 10px, 0px) scale(1.04);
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
        .animate-ambient-1 {
          animation: softFloatSlow 11s ease-in-out infinite;
        }
        .animate-ambient-2 {
          animation: softFloatReverse 13s ease-in-out infinite;
        }
        .animate-inner-calm-1 {
          animation: calmInnerDrift 14s ease-in-out infinite;
          will-change: transform;
        }
        .animate-inner-calm-2 {
          animation: calmInnerDriftAlt 16s ease-in-out infinite;
          will-change: transform;
        }
        .animate-msg-pop {
          animation: msgPopIn 0.26s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }
      `}</style>

      {/* Outer Subtle Background Glows */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="animate-ambient-1 absolute -top-24 -left-20 w-72 h-72 rounded-full bg-emerald-500/10 blur-3xl" />
        <div className="animate-ambient-2 absolute -bottom-24 -right-20 w-80 h-80 rounded-full bg-teal-400/10 blur-3xl" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(16,185,129,0.06),transparent_60%)]" />
      </div>

      {/* Main Chat Container */}
      <div className="relative z-10 w-full max-w-md bg-slate-900/80 backdrop-blur-2xl rounded-3xl shadow-2xl shadow-emerald-950/60 border border-emerald-400/15 overflow-hidden flex flex-col h-[88vh] sm:h-[680px]">
        {/* Header */}
        <header className="relative z-20 px-5 py-4 bg-slate-900/85 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-emerald-600 via-teal-500 to-cyan-400 flex items-center justify-center text-slate-950 shadow-lg shadow-emerald-500/20">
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
                  <span className="text-emerald-300/90 font-medium">
                    • {onlineCount} জন active
                  </span>
                )}
              </p>
            </div>
          </div>

          {status === "chatting" && (
            <span className="text-[11px] font-medium px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-300 border border-emerald-400/20 flex items-center gap-1">
              <MapPin className="w-3 h-3" />
              {partnerArea}
            </span>
          )}
        </header>

        {/* Idle / Lobby Screen */}
        {status === "idle" && (
          <div className="relative flex-1 flex flex-col justify-between p-6 overflow-y-auto animate-msg-pop">
            <div className="pointer-events-none fixed inset-0 overflow-hidden">
              <div className="animate-inner-calm-1 absolute top-10 -left-10 w-52 h-52 rounded-full bg-emerald-500/[0.06] blur-3xl" />
              <div className="animate-inner-calm-2 absolute bottom-10 -right-10 w-56 h-56 rounded-full bg-teal-400/[0.06] blur-3xl" />
            </div>

            <div className="relative z-10 text-center mt-3">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-300 text-xs font-medium mb-4 border border-emerald-400/20">
                <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                শুধু কুমিল্লার মানুষজনের জন্য
              </div>
              <h2 className="text-2xl font-bold text-white leading-snug">
                পরিচয় গোপন রেখে <br />
                <span className="bg-gradient-to-r from-emerald-300 via-teal-200 to-cyan-300 bg-clip-text text-transparent">
                  স্বাগতম Cumillar Adda-তে
                </span>
              </h2>
              <p className="text-sm text-slate-400 mt-3 leading-relaxed">
                কোনো লগইন বা অ্যাকাউন্ট ছাড়াই কুমিল্লার অপরিচিত কারো সাথে ওয়ান-টু-ওয়ান চ্যাট করো।
              </p>
            </div>

            <div className="relative z-10 space-y-4 my-6">
              <div className="bg-slate-950/60 p-4 rounded-2xl border border-white/10">
                <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5 mb-2">
                  <MapPin className="w-4 h-4 text-emerald-400" />
                  তোমার এলাকা সিলেক্ট করো
                </label>
                <select
                  value={area}
                  onChange={(e) => setArea(e.target.value)}
                  className="w-full bg-slate-900 border border-white/10 text-slate-100 text-sm rounded-xl px-3.5 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-500/40 focus:border-emerald-400/50 transition"
                >
                  {CUMILLA_AREAS.map((a) => (
                    <option key={a} value={a} className="bg-slate-900 text-slate-100">
                      {a}
                    </option>
                  ))}
                </select>
              </div>

              <button
                onClick={startChat}
                className="w-full py-3.5 bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 text-slate-950 font-bold rounded-2xl shadow-lg shadow-emerald-500/20 transition-all duration-200 transform hover:-translate-y-0.5 active:scale-[0.98] cursor-pointer flex items-center justify-center gap-2"
              >
                <Users className="w-5 h-5 stroke-[2.2]" />
                চ্যাট শুরু করো
              </button>
            </div>

            <div className="relative z-10 flex items-start gap-2.5 bg-emerald-500/5 p-3.5 rounded-2xl border border-emerald-400/15 text-xs text-slate-400">
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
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
              <div className="animate-inner-calm-1 absolute top-12 left-8 w-48 h-48 rounded-full bg-emerald-500/[0.07] blur-3xl" />
              <div className="animate-inner-calm-2 absolute bottom-12 right-8 w-52 h-52 rounded-full bg-teal-400/[0.07] blur-3xl" />
            </div>

            <div className="relative z-10 mb-6">
              <div className="w-20 h-20 rounded-full bg-emerald-400/20 animate-ping absolute inset-0" />
              <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-emerald-500 to-teal-400 flex items-center justify-center text-slate-950 relative shadow-xl shadow-emerald-500/25">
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

        {/* Chatting / Left Screen with Soothing Moving Dark Environment */}
        {(status === "chatting" || status === "left") && (
          <>
            <div className="relative flex-1 p-4 overflow-y-auto bg-[#070d17] space-y-3">
              {/* Calm Moving Ambient Layers Inside Chatbox */}
              <div className="pointer-events-none sticky top-0 h-0 overflow-visible z-0">
                <div className="animate-inner-calm-1 absolute -top-6 -left-10 w-56 h-56 rounded-full bg-emerald-500/[0.07] blur-3xl" />
                <div className="animate-inner-calm-2 absolute top-28 -right-12 w-60 h-60 rounded-full bg-teal-400/[0.06] blur-3xl" />
              </div>

              <div className="relative z-10 text-center my-2">
                <span className="text-[11px] bg-emerald-500/10 text-emerald-300 px-3 py-1 rounded-full border border-emerald-400/20">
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
                        : "bg-slate-800/85 backdrop-blur-sm text-slate-100 border border-white/10 rounded-bl-sm"
                    }`}
                  >
                    <p className="leading-relaxed break-words">{m.text}</p>
                  </div>
                </div>
              ))}

              {status === "left" && (
                <div className="relative z-10 flex flex-col items-center justify-center py-6 space-y-3 animate-msg-pop">
                  <span className="text-xs bg-rose-500/10 text-rose-300 px-3.5 py-1.5 rounded-full border border-rose-400/20 font-medium">
                    অপর পাশের ব্যক্তি চ্যাট ছেড়ে চলে গেছে।
                  </span>
                  <button
                    onClick={startChat}
                    className="px-5 py-2 bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 text-slate-950 text-xs font-bold rounded-xl shadow-md transition cursor-pointer flex items-center gap-1.5"
                  >
                    <SkipForward className="w-3.5 h-3.5" />
                    নতুন কারো সাথে চ্যাট করো
                  </button>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            <div className="relative z-20 p-3 bg-slate-900/90 border-t border-white/10 space-y-2">
              <form onSubmit={sendMessage} className="flex items-center gap-2">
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

                <input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  disabled={status === "left"}
                  placeholder={
                    status === "left" ? "চ্যাট শেষ হয়েছে" : "মেসেজ লেখো..."
                  }
                  className="flex-1 bg-slate-950/70 border border-white/10 text-slate-100 placeholder:text-slate-500 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/40 focus:border-emerald-400/50 disabled:opacity-60 transition"
                />

                <button
                  type="submit"
                  disabled={status === "left" || !input.trim()}
                  className="p-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 disabled:from-slate-700 disabled:to-slate-700 disabled:text-slate-400 text-slate-950 transition cursor-pointer shrink-0 shadow-md"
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