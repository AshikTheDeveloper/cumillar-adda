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
    <div className="min-h-screen bg-gradient-to-br from-teal-50 via-white to-sky-50 flex flex-col items-center justify-center p-3 sm:p-6 font-sans text-slate-800">
      <div className="w-full max-w-md bg-white/90 backdrop-blur-md rounded-3xl shadow-xl shadow-teal-900/5 border border-teal-100/80 overflow-hidden flex flex-col h-[88vh] sm:h-[680px]">
        <header className="px-5 py-4 bg-white border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-teal-500 to-emerald-400 flex items-center justify-center text-white shadow-md shadow-teal-500/20">
              <MessageCircle className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-base font-bold text-slate-800 leading-tight">
                Cumillar Adda
              </h1>
              <p className="text-xs text-slate-500 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block animate-pulse" />
                Anonymous • কুমিল্লা
                {typeof onlineCount === "number" && (
                  <span className="text-emerald-700 font-medium">
                    • {onlineCount} জন active
                  </span>
                )}
              </p>
            </div>
          </div>

          {status === "chatting" && (
            <span className="text-[11px] font-medium px-2.5 py-1 rounded-full bg-teal-50 text-teal-700 border border-teal-100 flex items-center gap-1">
              <MapPin className="w-3 h-3" />
              {partnerArea}
            </span>
          )}
        </header>

        {status === "idle" && (
          <div className="flex-1 flex flex-col justify-between p-6 overflow-y-auto">
            <div className="text-center mt-4">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sky-50 text-sky-700 text-xs font-medium mb-4 border border-sky-100">
                <Sparkles className="w-3.5 h-3.5" />
                শুধু কুমিল্লার মানুষজনের জন্য
              </div>
              <h2 className="text-2xl font-bold text-slate-800 leading-snug">
                পরিচয় গোপন রেখে <br />
                <span className="text-teal-600">স্বাগতম Cumillar Adda-তে</span>
              </h2>
              <p className="text-sm text-slate-500 mt-3 leading-relaxed">
                কোনো লগইন বা অ্যাকাউন্ট ছাড়াই কুমিল্লার অপরিচিত কারো সাথে ওয়ান-টু-ওয়ান চ্যাট করো।
              </p>
            </div>

            <div className="space-y-4 my-6">
              <div className="bg-slate-50/80 p-4 rounded-2xl border border-slate-100">
                <label className="text-xs font-semibold text-slate-600 flex items-center gap-1.5 mb-2">
                  <MapPin className="w-4 h-4 text-teal-600" />
                  তোমার এলাকা সিলেক্ট করো
                </label>
                <select
                  value={area}
                  onChange={(e) => setArea(e.target.value)}
                  className="w-full bg-white border border-slate-200 text-slate-700 text-sm rounded-xl px-3.5 py-3 focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-500 transition"
                >
                  {CUMILLA_AREAS.map((a) => (
                    <option key={a} value={a}>
                      {a}
                    </option>
                  ))}
                </select>
              </div>

              <button
                onClick={startChat}
                className="w-full py-3.5 bg-gradient-to-r from-teal-600 to-emerald-500 hover:from-teal-700 hover:to-emerald-600 text-white font-semibold rounded-2xl shadow-lg shadow-teal-600/20 transition transform active:scale-[0.98] cursor-pointer flex items-center justify-center gap-2"
              >
                <Users className="w-5 h-5" />
                চ্যাট শুরু করো
              </button>
            </div>

            <div className="flex items-start gap-2.5 bg-emerald-50/60 p-3.5 rounded-2xl border border-emerald-100 text-xs text-slate-600">
              <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <p>
                শালীনতা বজায় রাখুন এবং কারো সাথে ব্যক্তিগত তথ্য (নাম, ফোন নম্বর, ঠিকানা) শেয়ার করবেন না।
              </p>
            </div>
          </div>
        )}

        {status === "waiting" && (
          <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
            <div className="relative mb-6">
              <div className="w-20 h-20 rounded-full bg-teal-100 animate-ping absolute inset-0 opacity-60" />
              <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-teal-500 to-emerald-400 flex items-center justify-center text-white relative shadow-lg">
                <Users className="w-8 h-8" />
              </div>
            </div>
            <h3 className="text-lg font-bold text-slate-800">
              কুমিল্লার কাউকে খোঁজা হচ্ছে...
            </h3>
            <p className="text-sm text-slate-500 mt-1.5 max-w-[240px]">
              অন্য কেউ চ্যাটে এলেই সাথে সাথে তোমাদের কানেক্ট করে দেওয়া হবে।
            </p>
            <button
              onClick={leaveChat}
              className="mt-8 px-6 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-medium transition cursor-pointer"
            >
              বাতিল করো
            </button>
          </div>
        )}

        {(status === "chatting" || status === "left") && (
          <>
            <div className="flex-1 p-4 overflow-y-auto bg-gradient-to-b from-slate-50/60 to-white space-y-3">
              <div className="text-center my-2">
                <span className="text-[11px] bg-teal-50 text-teal-700 px-3 py-1 rounded-full border border-teal-100">
                  তুমি এখন {partnerArea}-এর একজনের সাথে যুক্ত আছো
                </span>
              </div>

              {messages.length === 0 && status === "chatting" && (
                <div className="text-center text-xs text-slate-400 mt-12">
                  প্রথম মেসেজটা পাঠিয়ে চ্যাট শুরু করো!
                </div>
              )}

              {messages.map((m, i) => (
                <div
                  key={i}
                  className={`flex ${
                    m.sender === "me" ? "justify-end" : "justify-start"
                  }`}
                >
                  <div
                    className={`max-w-[78%] px-4 py-2.5 rounded-2xl text-sm shadow-sm ${
                      m.sender === "me"
                        ? "bg-teal-600 text-white rounded-br-sm"
                        : "bg-white text-slate-800 border border-slate-100 rounded-bl-sm"
                    }`}
                  >
                    <p className="leading-relaxed break-words">{m.text}</p>
                  </div>
                </div>
              ))}

              {status === "left" && (
                <div className="flex flex-col items-center justify-center py-6 space-y-3">
                  <span className="text-xs bg-rose-50 text-rose-600 px-3.5 py-1.5 rounded-full border border-rose-100 font-medium">
                    অপর পাশের ব্যক্তি চ্যাট ছেড়ে চলে গেছে।
                  </span>
                  <button
                    onClick={startChat}
                    className="px-5 py-2 bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold rounded-xl shadow-sm transition cursor-pointer flex items-center gap-1.5"
                  >
                    <SkipForward className="w-3.5 h-3.5" />
                    নতুন কারো সাথে চ্যাট করো
                  </button>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            <div className="p-3 bg-white border-t border-slate-100 space-y-2">
              <form onSubmit={sendMessage} className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={startChat}
                  title="নতুন পার্টনার"
                  className="p-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition cursor-pointer shrink-0"
                >
                  <SkipForward className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={leaveChat}
                  title="চ্যাট বন্ধ করো"
                  className="p-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 transition cursor-pointer shrink-0"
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
                  className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-500 disabled:opacity-60 transition"
                />

                <button
                  type="submit"
                  disabled={status === "left" || !input.trim()}
                  className="p-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 disabled:bg-slate-300 text-white transition cursor-pointer shrink-0 shadow-sm"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </div>
          </>
        )}
      </div>

      <p className="text-[11px] text-slate-400 mt-3 text-center">
        Cumillar Adda • Made for Cumilla
      </p>
    </div>
  );
}