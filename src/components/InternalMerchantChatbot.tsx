import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Bot, X, Send, Sparkles, RefreshCw, Database, HelpCircle, Cpu, ShieldCheck } from "lucide-react";

interface Message {
  role: "user" | "assistant";
  content: string;
}

type AgentType = "auto" | "product_expert" | "inventory_ops" | "marketing" | "admin_strategy";

const PRESET_QUESTIONS = [
  {
    label: "👟 Jämför M77 vs Shapen varianter",
    text: "Jämför produktvarianter för M77 Norsk Feltstøvel och Shapen Vibin' gällande lästbredd, fotvolym, sula och vattentäthet i en Markdown-tabell.",
  },
  {
    label: "📈 Meta Ads för Be Lenka Rebound",
    text: "Generera 3 säljande Meta Ads annonskoncept och vinklar för Be Lenka Rebound baserat på dess unika barfotaegenskaper och komfort.",
  },
  {
    label: "📦 GTIN & Lager per variant",
    text: "Visa lageravvikelse och tillgängliga storlekar per lagerplats (TJÅKKO vs Fjärrlager) för alla skomodeller i butiken.",
  },
  {
    label: "💼 Loopia & Shopify status",
    text: "Hur är status för Loopia IMAP/SMTP e-postkoppling och Shopify Admin integrationen just nu?",
  },
];

export default function InternalMerchantChatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedAgent, setSelectedAgent] = useState<AgentType>("auto");
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content:
        "[🎯 ROUTER -> 💼 ADMIN & BUSINESS STRATEGIST]\nVälkommen till tjakkobot.ai.studio!\n\nJag är din centrala Multi-Agent Router och Shopify Domänspecialist. Jag dirigerar automatiskt dina frågor till rätt expertis:\n\n• 🛠️ Product Variant & Material Expert: Mått, lästvolym, sulor & variantmatriser.\n• 📦 E-commerce & Inventory Operations: Lager, GTIN, frakt & orderstatus.\n• 📈 Marketing & Growth Specialist: Meta/Google Ads, SEO-copy & kampanjer.\n• 💼 Admin & Business Strategist: Täckningsbidrag, systemstatus & Loopia-mail.\n\nVad vill du att vi ska analysera eller optimera idag?",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [loadingSec, setLoadingSec] = useState(0);

  useEffect(() => {
    let timer: any;
    if (loading) {
      setLoadingSec(0);
      timer = setInterval(() => {
        setLoadingSec((prev) => prev + 1);
      }, 1000);
    } else {
      setLoadingSec(0);
    }
    return () => clearInterval(timer);
  }, [loading]);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto scroll to bottom
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, loading]);

  const handleSend = async (textToSend: string) => {
    if (!textToSend.trim() || loading) return;

    const userMsg: Message = { role: "user", content: textToSend };
    const updatedMessages = [...messages, userMsg];
    
    setMessages(updatedMessages);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/internal-chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          messages: updatedMessages,
          preferredAgent: selectedAgent !== "auto" ? selectedAgent : undefined,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setMessages((prev) => [...prev, { role: "assistant", content: data.content }]);
      } else {
        const errorData = await res.json();
        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            content: `[🎯 ROUTER -> 💼 ADMIN & BUSINESS STRATEGIST]\nOj, det gick inte att ansluta till multi-agent-systemet. Fel: ${
              errorData.error || "Okänt serverfel"
            }.`,
          },
        ]);
      }
    } catch (err: any) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: `[🎯 ROUTER -> 💼 ADMIN & BUSINESS STRATEGIST]\nEtt nätverksfel uppstod vid kommunikation med assistenten: ${err.message}.`,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const renderAgentBadge = (text: string) => {
    const routerMatch = text.match(/^\[🎯 ROUTER -> (.*?)\]/);
    if (!routerMatch) return null;

    const agentName = routerMatch[1].trim();
    let colorClasses = "bg-stone-100 text-stone-800 border-stone-200";
    if (agentName.includes("PRODUCT")) colorClasses = "bg-amber-100 text-amber-900 border-amber-300";
    if (agentName.includes("INVENTORY") || agentName.includes("E-COMMERCE")) colorClasses = "bg-blue-100 text-blue-900 border-blue-300";
    if (agentName.includes("MARKETING")) colorClasses = "bg-emerald-100 text-emerald-900 border-emerald-300";
    if (agentName.includes("ADMIN") || agentName.includes("BUSINESS")) colorClasses = "bg-purple-100 text-purple-900 border-purple-300";

    return (
      <div className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md border text-[10px] font-mono font-bold mb-2 ${colorClasses}`}>
        <Cpu className="h-3 w-3" />
        <span>{agentName}</span>
      </div>
    );
  };

  const getCleanText = (text: string) => {
    return text.replace(/^\[🎯 ROUTER -> .*?\]\n?/, "");
  };

  return (
    <div id="internal-merchant-chatbot-container" className="fixed bottom-6 right-6 z-50 font-sans">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.88, y: 30 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.88, y: 30 }}
            transition={{ type: "spring", damping: 25, stiffness: 350 }}
            className="absolute bottom-20 right-0 w-[450px] max-w-[calc(100vw-2rem)] h-[620px] bg-white rounded-3xl border border-natural-border shadow-2xl flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="p-4 bg-natural-primary text-white flex items-center justify-between shadow-sm">
              <div className="flex items-center gap-2.5">
                <div className="h-10 w-10 rounded-xl bg-white/10 flex items-center justify-center border border-white/20 shadow-3xs">
                  <Bot className="h-5 w-5 text-emerald-300" />
                </div>
                <div>
                  <h3 className="font-sans font-bold text-sm tracking-tight flex items-center gap-1.5">
                    tjakkobot.ai.studio
                    <span className="inline-block h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                  </h3>
                  <p className="text-[10px] text-white/75 font-mono">Multi-Agent Router & Specialist System</p>
                </div>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="h-8 w-8 rounded-full hover:bg-white/10 transition flex items-center justify-center text-white/80 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Sub-Agent Selector Pill Bar */}
            <div className="bg-stone-900 px-3 py-2 flex items-center gap-1 overflow-x-auto text-[10px] font-mono scrollbar-none border-b border-stone-800">
              <span className="text-stone-400 font-bold shrink-0 mr-1 flex items-center gap-1">
                <Cpu className="h-3 w-3 text-emerald-400" /> Agent:
              </span>
              <button
                onClick={() => setSelectedAgent("auto")}
                className={`px-2 py-1 rounded-lg transition whitespace-nowrap cursor-pointer flex items-center gap-1 ${
                  selectedAgent === "auto"
                    ? "bg-emerald-500 text-stone-950 font-bold shadow-3xs"
                    : "bg-stone-800 text-stone-300 hover:bg-stone-700"
                }`}
              >
                🔄 Auto Router
              </button>
              <button
                onClick={() => setSelectedAgent("product_expert")}
                className={`px-2 py-1 rounded-lg transition whitespace-nowrap cursor-pointer flex items-center gap-1 ${
                  selectedAgent === "product_expert"
                    ? "bg-amber-400 text-stone-950 font-bold shadow-3xs"
                    : "bg-stone-800 text-stone-300 hover:bg-stone-700"
                }`}
              >
                🛠️ Produktexpert
              </button>
              <button
                onClick={() => setSelectedAgent("inventory_ops")}
                className={`px-2 py-1 rounded-lg transition whitespace-nowrap cursor-pointer flex items-center gap-1 ${
                  selectedAgent === "inventory_ops"
                    ? "bg-blue-400 text-stone-950 font-bold shadow-3xs"
                    : "bg-stone-800 text-stone-300 hover:bg-stone-700"
                }`}
              >
                📦 Lager & Logistik
              </button>
              <button
                onClick={() => setSelectedAgent("marketing")}
                className={`px-2 py-1 rounded-lg transition whitespace-nowrap cursor-pointer flex items-center gap-1 ${
                  selectedAgent === "marketing"
                    ? "bg-purple-400 text-stone-950 font-bold shadow-3xs"
                    : "bg-stone-800 text-stone-300 hover:bg-stone-700"
                }`}
              >
                📈 Ads & Marknad
              </button>
              <button
                onClick={() => setSelectedAgent("admin_strategy")}
                className={`px-2 py-1 rounded-lg transition whitespace-nowrap cursor-pointer flex items-center gap-1 ${
                  selectedAgent === "admin_strategy"
                    ? "bg-stone-200 text-stone-950 font-bold shadow-3xs"
                    : "bg-stone-800 text-stone-300 hover:bg-stone-700"
                }`}
              >
                💼 Strategi
              </button>
            </div>

            {/* Quick Overview Badges */}
            <div className="bg-stone-50 border-b border-stone-200/60 p-2 flex items-center justify-around text-[10px] font-mono text-natural-text-muted">
              <span className="flex items-center gap-1">
                <Database className="h-3 w-3 text-natural-primary" /> Shopify: Variant-Synk
              </span>
              <span className="text-stone-300">|</span>
              <span className="flex items-center gap-1">
                <Sparkles className="h-3 w-3 text-amber-500" /> Gemini v3.6 Router
              </span>
              <span className="text-stone-300">|</span>
              <span className="flex items-center gap-1">
                <ShieldCheck className="h-3 w-3 text-emerald-600" /> Grounded
              </span>
            </div>

            {/* Message List */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-stone-50/50">
              {messages.map((msg, index) => (
                <div
                  key={index}
                  className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[90%] rounded-2xl p-3.5 text-xs leading-relaxed font-sans shadow-3xs ${
                      msg.role === "user"
                        ? "bg-stone-800 text-white rounded-br-none font-medium"
                        : "bg-white text-natural-text-dark border border-natural-border/70 rounded-bl-none whitespace-pre-wrap"
                    }`}
                  >
                    {msg.role === "assistant" && renderAgentBadge(msg.content)}
                    <div>{msg.role === "assistant" ? getCleanText(msg.content) : msg.content}</div>
                  </div>
                </div>
              ))}

              {loading && (
                <div className="flex flex-col items-start gap-2 max-w-md">
                  <div className="bg-white text-natural-text-secondary border border-natural-border/60 rounded-2xl rounded-bl-none p-3.5 text-xs shadow-3xs flex items-center gap-2">
                    <RefreshCw className="h-3.5 w-3.5 animate-spin text-natural-primary shrink-0" />
                    <span className="font-mono text-[11px]">Router analyserar avsikt & dirigerar till sub-agent...</span>
                  </div>

                  {loadingSec >= 4 && (
                    <div className="bg-amber-500/10 border border-amber-500/30 rounded-2xl p-3 text-xs text-amber-950 space-y-1.5 shadow-2xs font-sans">
                      <div className="flex items-center justify-between gap-2 border-b border-amber-300/40 pb-1">
                        <span className="font-bold font-mono text-[11px] text-amber-900 flex items-center gap-1.5">
                          <RefreshCw className="h-3 w-3 text-amber-600 animate-spin" />
                          BAKGRUNDSPROCESS ({loadingSec}s)
                        </span>
                        <span className="text-[10px] font-mono font-bold bg-amber-200/80 px-1.5 py-0.5 rounded">
                          Multi-Agent Loop
                        </span>
                      </div>
                      <p className="text-[11px] text-amber-950 leading-relaxed">
                        {loadingSec < 7
                          ? "⚙️ Söker i läst- och storleksdatabasen för exakta innermått (längd & bredd)..."
                          : loadingSec < 10
                          ? "🔍 Analyserar fotmått, dämpningskrav och passform för olika modeller..."
                          : "✍️ Sammanställer rekommendationer, marginaler och skovårdsråd..."}
                      </p>
                    </div>
                  )}
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Suggestions list */}
            {messages.length <= 2 && (
              <div className="px-4 py-2 bg-stone-50 border-t border-stone-200/60 space-y-1.5">
                <p className="text-[10px] font-bold text-natural-text-muted uppercase tracking-wider flex items-center gap-1">
                  <HelpCircle className="h-3 w-3 text-natural-primary" /> Föreslagna agentuppgifter:
                </p>
                <div className="grid grid-cols-2 gap-1.5">
                  {PRESET_QUESTIONS.map((q, i) => (
                    <button
                      key={i}
                      onClick={() => handleSend(q.text)}
                      className="text-[10px] bg-white hover:bg-stone-100 border border-natural-border/80 text-natural-text-secondary rounded-lg p-2 transition text-left cursor-pointer font-sans leading-tight shadow-3xs"
                    >
                      {q.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Input Form */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend(input);
              }}
              className="p-3 bg-white border-t border-natural-border flex gap-2 items-center"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Fråga produktexperten, logistik, ads eller ekonomi..."
                className="flex-1 text-xs text-natural-text-dark border border-natural-border bg-natural-bg rounded-xl px-3 py-2.5 outline-none font-sans focus:border-natural-primary"
                disabled={loading}
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                className="bg-natural-primary hover:bg-[#3d412d] transition text-white p-2.5 rounded-xl shadow cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed shrink-0"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Trigger Button */}
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setIsOpen(!isOpen)}
        className={`h-14 w-14 rounded-full flex items-center justify-center shadow-xl cursor-pointer border transition-colors ${
          isOpen
            ? "bg-stone-800 text-white border-stone-700"
            : "bg-natural-primary text-white border-natural-primary hover:bg-[#3d412d]"
        }`}
      >
        <AnimatePresence mode="wait">
          {isOpen ? (
            <motion.div
              key="close"
              initial={{ rotate: -90, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              exit={{ rotate: 90, opacity: 0 }}
              transition={{ duration: 0.15 }}
            >
              <X className="h-6 w-6" />
            </motion.div>
          ) : (
            <motion.div
              key="chat"
              initial={{ rotate: 90, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              exit={{ rotate: -90, opacity: 0 }}
              transition={{ duration: 0.15 }}
              className="relative"
            >
              <Bot className="h-6 w-6" />
              <span className="absolute -top-1 -right-1 flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
              </span>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.button>
    </div>
  );
}
