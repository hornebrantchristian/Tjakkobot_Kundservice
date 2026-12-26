import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Send,
  Sparkles,
  AlertCircle,
  HelpCircle,
  ArrowRight,
  CornerDownRight,
  Check,
  Package,
  RotateCcw,
  User,
  MessageSquare,
  Mail,
  History,
  Plus,
  X,
  Search,
  ChevronDown,
  ChevronRight,
  Phone,
  FileText,
  Clock,
  ShieldCheck,
  CheckCircle2,
  Trash2,
  Maximize2,
  Minimize2,
  ThumbsUp,
  ThumbsDown,
  Globe
} from "lucide-react";
import { ChatMessage, FaqArticle } from "../types";

interface CollapsibleSizingTableProps {
  headers: string[];
  bodyRows: string[][];
  primaryColor: string;
  key?: React.Key;
}

const BILINGUAL_TRANSLATIONS: Record<string, string> = {
  "Söker i Tjåkkos lagersystem via Shopify MCP...": "Searching Tjåkko inventory via Shopify MCP...",
  "Verifierar order och e-post i Shopify Admin API...": "Verifying order & email in Shopify Admin API...",
  "Hämtar returpolicy och öppnar returportal...": "Fetching return policy & opening return portal...",
  "Söker i kunskapsbanken & tjakko.se...": "Searching knowledge base & tjakko.se...",
  "Arbetar på att ta fram svaret...": "Preparing your response...",
  "Söker information på tjakko.se...": "Searching information on tjakko.se...",
};

function BilingualStatusText({ text, defaultEn }: { text: string; defaultEn?: string }) {
  const [lang, setLang] = useState<"sv" | "en">("sv");

  useEffect(() => {
    const timer = setInterval(() => {
      setLang((prev) => (prev === "sv" ? "en" : "sv"));
    }, 2200);
    return () => clearInterval(timer);
  }, [text]);

  const textEn = defaultEn || BILINGUAL_TRANSLATIONS[text] || "Searching information on tjakko.se...";
  const currentText = lang === "sv" ? text : textEn;

  return (
    <div className="inline-flex items-center gap-1.5 font-mono text-xs">
      <AnimatePresence mode="wait">
        <motion.span
          key={lang + "-" + currentText}
          initial={{ opacity: 0, y: 3 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -3 }}
          transition={{ duration: 0.25 }}
          className="inline-flex items-center gap-1.5"
        >
          <span
            className={`text-[9px] font-bold px-1 py-0.2 rounded uppercase tracking-wider ${
              lang === "sv"
                ? "bg-amber-100 text-amber-900 border border-amber-300/60"
                : "bg-blue-100 text-blue-900 border border-blue-300/60"
            }`}
          >
            {lang === "sv" ? "SV" : "EN"}
          </span>
          <span className="italic">{currentText}</span>
        </motion.span>
      </AnimatePresence>
    </div>
  );
}

const CollapsibleSizingTable: React.FC<CollapsibleSizingTableProps> = ({ headers, bodyRows, primaryColor }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  
  const shouldCollapse = bodyRows.length > 5;
  const visibleRows = (shouldCollapse && !isExpanded) ? bodyRows.slice(0, 5) : bodyRows;
  
  return (
    <div className="my-3 overflow-hidden rounded-xl border border-natural-border/30 shadow-3xs bg-white">
      <div className="overflow-x-auto">
        <table className="w-full text-xs text-left border-collapse">
          <thead>
            <tr className="bg-natural-bg/50 border-b border-natural-border/40 font-sans text-[10px] font-bold text-natural-text-secondary uppercase tracking-wider">
              {headers.map((h: string, sIdx: number) => (
                <th key={sIdx} className="px-2.5 py-2 text-center border-r border-natural-border/15 last:border-0">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-natural-border/15">
            {visibleRows.map((row: string[], rIdx: number) => (
              <tr key={rIdx} className="hover:bg-natural-primary/5 transition-colors duration-150 odd:bg-[#fcfcf9]">
                {row.map((cell: string, cIdx: number) => {
                  const cleanCell = cell.replace(/\*\*/g, "");
                  return (
                    <td key={cIdx} className="px-2.5 py-1.5 text-center text-natural-text-dark font-mono text-[11px] font-medium border-r border-natural-border/10 last:border-0">
                      {cleanCell}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      
      {shouldCollapse && (
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="w-full py-2 bg-natural-bg/30 hover:bg-natural-bg/60 border-t border-natural-border/20 text-[10px] font-semibold flex items-center justify-center gap-1.5 transition text-natural-text-secondary hover:text-natural-text-heading cursor-pointer"
        >
          {isExpanded ? (
            <>
              Visa färre rader
              <svg className="w-3 h-3 transform rotate-180 transition-transform duration-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 9l-7 7-7-7" />
              </svg>
            </>
          ) : (
            <>
              Visa alla {bodyRows.length} rader
              <svg className="w-3 h-3 transition-transform duration-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 9l-7 7-7-7" />
              </svg>
            </>
          )}
        </button>
      )}
    </div>
  );
}

interface ChatbotProps {
  onReturnInitiate: (orderNumber: string, email: string) => void;
}

export interface ChatThread {
  id: string;
  title: string;
  createdAt: string;
  messages: ChatMessage[];
  handoverId?: string | null;
}

export default function Chatbot({ onReturnInitiate }: ChatbotProps) {
  // Widget Bottom Tab state ("chat" | "faq" | "support")
  const [activeWidgetTab, setActiveWidgetTab] = useState<"chat" | "faq" | "support">("chat");

  // Multi-thread state stored in localStorage
  const [threads, setThreads] = useState<ChatThread[]>(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("tjakko_chat_threads_v3");
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed) && parsed.length > 0) {
            return parsed.map((t: any) => ({
              ...t,
              messages: (t.messages || []).map((m: any) => ({
                ...m,
                timestamp: m.timestamp ? new Date(m.timestamp) : new Date()
              }))
            }));
          }
        } catch (e) {
          console.error("Failed to parse saved chat threads", e);
        }
      }
    }

    const initialId = `thread_${Date.now()}`;
    return [
      {
        id: initialId,
        title: "Ny konversation",
        createdAt: new Date().toISOString(),
        messages: [
          {
            id: "welcome",
            role: "assistant",
            content: "Hej! Välkommen till Tjåkko Shoes & Adventure. 🌲 Jag är din personliga shoppingassistent. Du kan fråga mig om våra skor, storleksguider, skoskötsel, leveranser, eller få hjälp med returer och byten. Hur kan jag hjälpa dig idag?",
            timestamp: new Date(),
          },
        ],
      },
    ];
  });

  const [activeThreadId, setActiveThreadId] = useState<string>(() => {
    if (typeof window !== "undefined") {
      const savedId = localStorage.getItem("tjakko_active_thread_id");
      if (savedId) return savedId;
    }
    return threads[0]?.id || `thread_${Date.now()}`;
  });

  const [showThreadDrawer, setShowThreadDrawer] = useState(false);
  const [isDoubledSize, setIsDoubledSize] = useState(false);
  const [showQuickQuestions, setShowQuickQuestions] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isDoubledSize) {
        setIsDoubledSize(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isDoubledSize]);

  // Active thread's messages
  const activeThread = threads.find((t) => t.id === activeThreadId) || threads[0];
  const messages = activeThread?.messages || [];

  // Function to update messages for current active thread
  const setMessages = (updater: ChatMessage[] | ((prev: ChatMessage[]) => ChatMessage[])) => {
    setThreads((prevThreads) => {
      return prevThreads.map((t) => {
        if (t.id === (activeThreadId || prevThreads[0].id)) {
          const newMsgs = typeof updater === "function" ? updater(t.messages) : updater;

          // Auto-generate thread title from first user message if still default
          let newTitle = t.title;
          if (t.title === "Ny konversation" || !t.title) {
            const firstUserMsg = newMsgs.find((m) => m.role === "user");
            if (firstUserMsg) {
              newTitle = firstUserMsg.content.slice(0, 26) + (firstUserMsg.content.length > 26 ? "..." : "");
            }
          }

          return {
            ...t,
            title: newTitle,
            messages: newMsgs,
          };
        }
        return t;
      });
    });
  };

  // Sync threads & activeThreadId to localStorage
  useEffect(() => {
    if (typeof window !== "undefined") {
      localStorage.setItem("tjakko_chat_threads_v3", JSON.stringify(threads));
      localStorage.setItem("tjakko_active_thread_id", activeThreadId);
    }
  }, [threads, activeThreadId]);

  const handleStartNewThread = () => {
    const newId = `thread_${Date.now()}`;
    const newThread: ChatThread = {
      id: newId,
      title: "Ny konversation",
      createdAt: new Date().toISOString(),
      messages: [
        {
          id: "welcome",
          role: "assistant",
          content: config?.greetingMessage || "Hej! Välkommen till Tjåkko Shoes & Adventure. 🌲 Jag är din personliga shoppingassistent. Du kan fråga mig om våra skor, storleksguider, skoskötsel, leveranser, eller få hjälp med returer och byten. Hur kan jag hjälpa dig idag?",
          timestamp: new Date(),
        },
      ],
    };
    setThreads((prev) => [newThread, ...prev]);
    setActiveThreadId(newId);
    setActiveHandoverId(null);
    setHandoverStatus(null);
    setShowThreadDrawer(false);
  };

  const handleDeleteThread = (threadIdToDelete: string) => {
    if (threads.length <= 1) {
      // If deleting the last remaining thread, start a fresh one instead
      handleStartNewThread();
      return;
    }

    const updated = threads.filter((t) => t.id !== threadIdToDelete);
    setThreads(updated);
    if (activeThreadId === threadIdToDelete) {
      setActiveThreadId(updated[0].id);
    }
  };

  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [loadingSec, setLoadingSec] = useState(0);
  const [activeTool, setActiveTool] = useState<string | null>(null);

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
  const [config, setConfig] = useState<any>(null);
  const [productsList, setProductsList] = useState<any[]>([]);

  // Escalation & Agent Presence Modal State
  const [showEscalationModal, setShowEscalationModal] = useState(false);
  const [checkingAgent, setCheckingAgent] = useState(false);
  const [agentOnline, setAgentOnline] = useState<boolean | null>(null);
  const [escalationForm, setEscalationForm] = useState({
    name: "",
    email: "",
    phone: "",
    message: "",
  });
  const [escalationSubmitting, setEscalationSubmitting] = useState(false);

  // Direct Support Form State (Tab 3)
  const [directSupportForm, setDirectSupportForm] = useState({
    name: "",
    email: "",
    phone: "",
    orderNumber: "",
    subject: "Supportförfrågan",
    message: "",
  });
  const [directSupportSubmitting, setDirectSupportSubmitting] = useState(false);
  const [directSupportSuccess, setDirectSupportSuccess] = useState<string | null>(null);

  // FAQ Tab State (Tab 2)
  const [faqSearch, setFaqSearch] = useState("");
  const [expandedFaqId, setExpandedFaqId] = useState<string | null>("faq-1");

  // Multilingual Rotating Chat Placeholder State
  const [loopIndex, setLoopIndex] = useState(0);

  const LOOPING_PLACEHOLDERS = [
    "Ställ en fråga om skor, storlekar eller returer (valfritt språk)...",
    "Hur kan vi hjälpa dig med dina fötter och skor idag?",
    "Fråga om passform, leveranstider eller modeller...",
    "Skriv ditt meddelande här..."
  ];

  // Cycle placeholder smoothly
  useEffect(() => {
    const timer = setInterval(() => {
      setLoopIndex((prev) => (prev + 1) % LOOPING_PLACEHOLDERS.length);
    }, 4000);
    return () => clearInterval(timer);
  }, []);

  const getChatPlaceholder = () => {
    return LOOPING_PLACEHOLDERS[loopIndex];
  };

  const [faqArticles, setFaqArticles] = useState<FaqArticle[]>([
    {
      id: "faq-1",
      category: "Storlekar & Passform",
      title: "Hur väljer jag rätt storlek för Tjåkkos kängor och barfotaskor?",
      content: "Vi rekommenderar att du mäter båda fötternas längd i millimeter från häl till tå. För kängor (t.ex. M77 Norsk Feltstøvel och Realfoot Trekker High) är en vägledande rekommendation 10–15 mm extra utrymme för sockor och nedförsbackar. För barfotaskor och sneakers (t.ex. Shapen och Be Lenka) är 5–10 mm standard. Du avgör själv vilken marginal du trivs bäst med!",
      views: 1420
    },
    {
      id: "faq-2",
      category: "Leverans & Frakttider",
      title: "Hur lång är leveranstiden från TJÅKKO?",
      content: "Beställningar skickas normalt inom 1–2 helgfria vardagar från vårt centrallager i Sverige med PostNord (1–3 arbetsdagar leveranstid). Du får ett spårningsnummer via e-post och SMS så fort ditt paket har skickats."
    },
    {
      id: "faq-3",
      category: "Retur & Bytesrätt",
      title: "Hur gör jag en retur eller byter till en annan storlek?",
      content: "Hos Tjåkko har du 30 dagars öppet köp och helt fria storleksbyten. Du startar enkelt ditt byte eller din retur via vår returportal tjakko.returnflows.com. En PostNord QR-kod genereras direkt i din mobil – ingen skrivare behövs."
    },
    {
      id: "faq-4",
      category: "Skoskötsel & Material",
      title: "Hur vårdar och impregnerar jag läderkängor och barfotaskor?",
      content: "Borsta bort smuts med ljummet vatten och en mjuk borste. Låt skorna torka i rumstemperatur (aldrig på element). Smörj sedan in lädret med naturligt lädervax eller lädersmorning (t.ex. Lundhags eller Springyard) för att hålla lädret mjukt och vattenavvisande."
    },
    {
      id: "faq-5",
      category: "Betalning & Trygghet",
      title: "Vilka betalningsmetoder och garantier erbjuder ni?",
      content: "Vi erbjuder säkra betalningar via Klarna (Faktura 30 dagar, Delbetalning, Direktbetalning), Swish samt betalkort (Visa, Mastercard). Alla våra produkter omfattas av 2 års reklamationsrätt och tillverkargaranti."
    }
  ]);

  useEffect(() => {
    fetch("/api/faq")
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data) && data.length > 0) {
          setFaqArticles(data);
        }
      })
      .catch(err => console.warn("Could not load dynamic FAQ articles:", err));
  }, []);

  // Handover state to track human agent takeover
  const [activeHandoverId, setActiveHandoverId] = useState<string | null>(() => {
    if (typeof window !== "undefined") {
      return sessionStorage.getItem("tjakko_chat_handover_id");
    }
    return null;
  });
  const [handoverStatus, setHandoverStatus] = useState<"pending" | "active" | "resolved" | null>(null);

  // Chat Session Feedback & Handover Prompt State
  const [feedbackRating, setFeedbackRating] = useState<"thumbs_up" | "thumbs_down" | null>(null);
  const [messageFeedback, setMessageFeedback] = useState<Record<string, "thumbs_up" | "thumbs_down">>({});
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);
  const [feedbackText, setFeedbackText] = useState("");
  const [feedbackSubmitted, setFeedbackSubmitted] = useState(false);

  const handleMessageFeedback = async (msgId: string, rating: "thumbs_up" | "thumbs_down") => {
    setMessageFeedback((prev) => ({ ...prev, [msgId]: rating }));
    setFeedbackRating(rating);

    try {
      await fetch("/api/chat/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId: activeThreadId,
          messageId: msgId,
          rating,
          comment: "",
        }),
      });
    } catch (err) {
      console.error("Failed to record message feedback:", err);
    }

    if (rating === "thumbs_down") {
      setShowThumbsDownHandoverPrompt(true);
    } else {
      setShowThumbsDownHandoverPrompt(false);
    }
  };

  const [showThumbsDownHandoverPrompt, setShowThumbsDownHandoverPrompt] = useState(false);
  const [showHandoverFormModal, setShowHandoverFormModal] = useState(false);
  const [handoverNameInput, setHandoverNameInput] = useState("");
  const [handoverEmailInput, setHandoverEmailInput] = useState("");
  const [handoverSubmitting, setHandoverSubmitting] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Sync active chat session messages to backend REST & Firestore
  useEffect(() => {
    if (messages && messages.length > 0 && activeThreadId) {
      const activeThread = threads.find((t) => t.id === activeThreadId);
      const title = activeThread?.title || "Chattsession";

      const payload = {
        id: activeThreadId,
        title,
        messages: messages.map((m) => ({
          id: m.id,
          role: m.role,
          content: m.content,
          timestamp: typeof m.timestamp === "string" ? m.timestamp : m.timestamp.toISOString(),
        })),
        feedback: feedbackRating ? { rating: feedbackRating, comment: feedbackText } : undefined,
        handover: activeHandoverId ? { status: handoverStatus || "requested" } : undefined,
      };

      fetch("/api/chat/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      }).catch((err) => console.error("Failed to sync chat session to backend:", err));
    }
  }, [messages, activeThreadId, feedbackRating, activeHandoverId, handoverStatus]);

  const handleFeedbackClick = async (rating: "thumbs_up" | "thumbs_down") => {
    setFeedbackRating(rating);
    try {
      await fetch("/api/chat/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId: activeThreadId,
          rating,
          comment: feedbackText || "",
        }),
      });
    } catch (err) {
      console.error("Failed to record chat feedback:", err);
    }

    if (rating === "thumbs_down") {
      setShowThumbsDownHandoverPrompt(true);
    } else {
      setShowThumbsDownHandoverPrompt(false);
    }
  };

  const handleSendFeedbackComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!feedbackText.trim()) return;

    try {
      await fetch("/api/chat/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId: activeThreadId,
          rating: feedbackRating || "thumbs_up",
          comment: feedbackText,
        }),
      });
      setFeedbackSubmitted(true);
      setTimeout(() => {
        setShowFeedbackModal(false);
        setFeedbackSubmitted(false);
        setFeedbackText("");
      }, 1600);
    } catch (err) {
      console.error("Failed to submit feedback comment:", err);
    }
  };

  const handleHandoverFromThumbsDown = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!handoverNameInput.trim() || !handoverEmailInput.trim()) return;

    setHandoverSubmitting(true);
    try {
      const formattedHistory = messages.map((m) => ({
        role: m.role,
        content: m.content,
        timestamp: typeof m.timestamp === "string" ? m.timestamp : m.timestamp.toISOString(),
      }));

      const res = await fetch("/api/chat/handover-request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId: activeThreadId,
          customerName: handoverNameInput,
          customerEmail: handoverEmailInput,
          reason: "Kunden gav tumme ner på AI-svaret och begärde mänsklig rådgivare.",
          messages: formattedHistory,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setActiveHandoverId(data.handover.id);
        setHandoverStatus("pending");
        if (typeof window !== "undefined") {
          sessionStorage.setItem("tjakko_chat_handover_id", data.handover.id);
        }

        setShowHandoverFormModal(false);
        setShowThumbsDownHandoverPrompt(false);

        setMessages((prev) => [
          ...prev,
          {
            id: Date.now().toString(),
            role: "assistant",
            content: `🟢 **Överlämnad till mänsklig support!**\n\nTack ${handoverNameInput}! Vi har tagit emot din förfrågan och överlämnat samtalshistoriken till vår kundtjänst. En supportagent återkopplar på **${handoverEmailInput}** eller ansluter här i chatten inom kort.`,
            timestamp: new Date(),
          },
        ]);
      }
    } catch (err) {
      console.error("Failed to request human handover:", err);
    } finally {
      setHandoverSubmitting(false);
    }
  };

  // Check agent status & open escalation modal
  const handleOpenEscalation = async () => {
    setShowEscalationModal(true);
    setCheckingAgent(true);
    try {
      const res = await fetch("/api/support/agent-status");
      const data = await res.json();
      setAgentOnline(data.online);
    } catch (err) {
      setAgentOnline(false);
    } finally {
      setCheckingAgent(false);
    }
  };

  const handleEscalationSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!escalationForm.name.trim() || !escalationForm.email.trim()) return;

    setEscalationSubmitting(true);
    try {
      if (agentOnline) {
        // Connect live to support agent handover queue
        const formattedHistory = messages.map((m) => ({
          role: m.role,
          content: m.content,
        }));

        const res = await fetch("/api/support/handovers", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            customerName: escalationForm.name,
            customerEmail: escalationForm.email,
            customerPhone: escalationForm.phone,
            summary: escalationForm.message || "Kunden begärde manuellt att få prata med en supportagent i direktchatten.",
            reason: "Manuell direktchattbegäran",
            messages: formattedHistory,
          }),
        });

        if (res.ok) {
          const data = await res.json();
          setActiveHandoverId(data.handover.id);
          if (typeof window !== "undefined") {
            sessionStorage.setItem("tjakko_chat_handover_id", data.handover.id);
          }
          setHandoverStatus("pending");
          setShowEscalationModal(false);

          setMessages((prev) => [
            ...prev,
            {
              id: Date.now().toString(),
              role: "assistant",
              content: `🟢 **Kopplad till direktchatt!**\n\nTack ${escalationForm.name}! Din förfrågan och samtalshistorik har skickats till vår inloggade supportagent. En mänsklig agent ansluter i chatten strax!`,
              timestamp: new Date(),
            },
          ]);
        }
      } else {
        // Send email to hej@tjakko.se
        const res = await fetch("/api/support/contact-email", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: escalationForm.name,
            email: escalationForm.email,
            phone: escalationForm.phone,
            message: escalationForm.message || "Förfrågan om support när direktchatten var obemannad.",
          }),
        });

        if (res.ok) {
          setShowEscalationModal(false);
          setMessages((prev) => [
            ...prev,
            {
              id: Date.now().toString(),
              role: "assistant",
              content: `📧 **Supportärende skapat till hej@tjakko.se**\n\nTack ${escalationForm.name}! Eftersom vår direktchatt är obemannad för tillfället har vi skickat ditt ärende direkt till supportteamet.\n\n**E-post:** ${escalationForm.email}\n${escalationForm.phone ? `**Telefon:** ${escalationForm.phone}\n` : ""}Vi återkopplar så snabbt som möjligt!`,
              timestamp: new Date(),
            },
          ]);
        }
      }
    } catch (err) {
      console.error("Failed to submit escalation:", err);
    } finally {
      setEscalationSubmitting(false);
    }
  };

  const handleDirectSupportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!directSupportForm.name.trim() || !directSupportForm.email.trim() || !directSupportForm.message.trim()) return;

    setDirectSupportSubmitting(true);
    try {
      const res = await fetch("/api/support/contact-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(directSupportForm),
      });

      const data = await res.json();
      if (res.ok) {
        setDirectSupportSuccess(data.message || "Tack! Din supportförfrågan har skickats till hej@tjakko.se.");
        setDirectSupportForm({
          name: "",
          email: "",
          phone: "",
          orderNumber: "",
          subject: "Supportförfrågan",
          message: "",
        });
      }
    } catch (err) {
      console.error("Failed to send direct support email:", err);
    } finally {
      setDirectSupportSubmitting(false);
    }
  };

  // Poll for agent messages when a handover session is active
  useEffect(() => {
    if (!activeHandoverId) return;

    const pollHandover = async () => {
      try {
        const res = await fetch(`/api/support/handovers/${activeHandoverId}`, {
          headers: { Accept: "application/json" },
        });

        const contentType = res.headers.get("content-type");
        if (res.ok && contentType && contentType.includes("application/json")) {
          const handover = await res.json();
          setHandoverStatus(handover.status);

          // Sync agent messages from handover into local messages list
          if (Array.isArray(handover.messages)) {
            const agentMsgs = handover.messages.filter((m: any) => m.sender === "agent");
            if (agentMsgs.length > 0) {
              setMessages((prev) => {
                const existingIds = new Set(prev.map((m) => m.id));
                const newAgentMsgs: ChatMessage[] = [];

                agentMsgs.forEach((am: any) => {
                  if (!existingIds.has(am.id)) {
                    newAgentMsgs.push({
                      id: am.id,
                      role: "assistant",
                      content: `👨‍💼 **${am.senderName || "Supportagent"}**: ${am.content}`,
                      timestamp: new Date(am.timestamp),
                    });
                  }
                });

                if (newAgentMsgs.length > 0) {
                  return [...prev, ...newAgentMsgs];
                }
                return prev;
              });
            }
          }
        } else if (res.status === 404) {
          // Handover session was removed on server
          setActiveHandoverId(null);
          setHandoverStatus(null);
        }
      } catch (err) {
        console.error("Error polling handover session:", err);
      }
    };

    pollHandover();
    const interval = setInterval(pollHandover, 3000);
    return () => clearInterval(interval);
  }, [activeHandoverId]);

  const requestManualHandover = async () => {
    setLoading(true);
    try {
      const formattedHistory = messages.map((m) => ({
        role: m.role,
        content: m.content,
      }));

      const res = await fetch("/api/support/handovers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: "Kund (Direktchatt)",
          summary: "Kunden begärde manuellt att få prata med en supportagent i direktchatten.",
          reason: "Manuell klick på 'Prata med människa'",
          messages: formattedHistory,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setActiveHandoverId(data.handover.id);
        if (typeof window !== "undefined") {
          sessionStorage.setItem("tjakko_chat_handover_id", data.handover.id);
        }
        setHandoverStatus("pending");

        setMessages((prev) => [
          ...prev,
          {
            id: Date.now().toString(),
            role: "assistant",
            content: "🟢 **Överförd till mänsklig direktchatt!** Samtalshistoriken och din förfrågan har skickats direkt till vår interna kundsupport. En mänsklig agent kommer att ansluta i chatten inom kort.",
            timestamp: new Date(),
          },
        ]);
      }
    } catch (err) {
      console.error("Failed to request manual handover:", err);
    } finally {
      setLoading(false);
    }
  };

  // Save messages to sessionStorage when they change to persist across tab switches
  useEffect(() => {
    if (typeof window !== "undefined") {
      sessionStorage.setItem("tjakko_chat_messages", JSON.stringify(messages));
      
      // Mark chat as active if there are user messages or conversation actually progressed
      const hasUserMessage = messages.some(m => m.role === "user");
      if (messages.length > 1 || hasUserMessage) {
        sessionStorage.setItem("tjakko_chat_active", "true");
      }
    }
  }, [messages]);

  // Fetch products for USP lookup
  useEffect(() => {
    fetch("/api/products")
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) {
          setProductsList(data);
        }
      })
      .catch((err) => console.error("Could not fetch products list in chatbot", err));
  }, []);

  // Fetch customizable widget settings from Shopify Config endpoint
  useEffect(() => {
    fetch("/api/shopify-config")
      .then((res) => res.json())
      .then((data) => {
        if (data) {
          setConfig(data);
          if (data.greetingMessage) {
            // Only overwrite if there is no active chat history saved
            const hasActiveChat = sessionStorage.getItem("tjakko_chat_active") === "true";
            if (!hasActiveChat) {
              setMessages([
                {
                  id: "welcome",
                  role: "assistant",
                  content: data.greetingMessage,
                  timestamp: new Date(),
                }
              ]);
            }
          }
        }
      })
      .catch((err) => console.error("Could not fetch shopify config in chatbot component", err));
  }, []);

  // Auto scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading, activeTool]);

  const getProductInfoFromUrlOrText = (urlOrText: string) => {
    let handle = "";
    if (urlOrText.includes("/products/")) {
      const parts = urlOrText.split("/products/");
      if (parts.length > 1) {
        handle = parts[1].split(/[?#\)]/)[0].trim();
      }
    }
    
    const cleanStr = urlOrText.replace(/[!\[\]*]/g, "").toLowerCase().trim();
    
    // Find in productsList
    const foundProduct = productsList.find(p => {
      const pHandle = (p.handle || "").toLowerCase();
      const pName = p.name.toLowerCase();
      
      if (handle && pHandle === handle) return true;
      if (pName.includes(cleanStr) || cleanStr.includes(pName)) return true;
      if (pHandle.includes(cleanStr) || cleanStr.includes(pHandle)) return true;
      return false;
    });
    
    if (foundProduct) {
      let usp = "Premium äventyrssko anpassad för tuff terräng och skandinaviskt friluftsliv.";
      if (foundProduct.description) {
        const desc = foundProduct.description;
        const sentenceEnd = desc.indexOf('.');
        if (sentenceEnd !== -1) {
          usp = desc.substring(0, sentenceEnd + 1).trim();
        } else {
          usp = desc;
        }
      }
      return {
        name: foundProduct.name,
        image: foundProduct.image,
        usp: usp,
        directUrl: `https://tjakko.se/products/${foundProduct.handle || handle}`,
        price: foundProduct.price,
        compareAtPrice: foundProduct.compareAtPrice
      };
    }
    
    // Fallback if not found in productsList
    let name = handle ? handle.replace(/[-_]/g, " ") : cleanStr.replace(/[-_]/g, " ");
    name = name.split(" ").map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");
    if (!name || name.length < 3) name = "Tjåkko Premium";
    
    let image = "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&q=80&w=400";
    let usp = "Premium äventyrssko anpassad för tuff terräng och skandinaviskt friluftsliv.";
    
    const lowerName = name.toLowerCase();
    if (lowerName.includes("m77")) {
      name = "Tjåkko M77 Känga";
      image = "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&q=80&w=400";
      usp = "Handgjord känga av militärklass, byggd för extrem livslängd och krävande svenskt uteliv.";
    } else if (lowerName.includes("realfoot") || lowerName.includes("trekker")) {
      name = "Realfoot Trekker High";
      usp = "Marknadens bredaste tåbox för maximal tåfrihet, utvecklad av fysioterapeuter.";
    } else if (lowerName.includes("shapen") || lowerName.includes("vibin")) {
      name = "Shapen Vibin'";
      usp = "Lättviktig barfotasko med bred tåbox, anatomisk passform och fantastisk markkänsla.";
    }
    
    return {
      name: name,
      image: image,
      usp: usp,
      directUrl: urlOrText.includes("http") ? urlOrText : `https://tjakko.se/products/${handle || "m77-kanga"}`,
      price: null,
      compareAtPrice: null
    };
  };

  const parseAndRenderMessage = (content: string) => {
    // 1. Repair any broken/multiline markdown links or images in the entire content
    let cleanContent = content;
    cleanContent = cleanContent.replace(/(!?\[)([\s\S]*?)(\]\([\s\S]*?\))/g, (match, prefix, inner, suffix) => {
      return prefix + inner.replace(/\n/g, " ").trim() + suffix.replace(/\n/g, "").trim();
    });

    const lines = cleanContent.split('\n');
    const blocks: any[] = [];
    
    let textSegments: string[] = [];
    
    const flushTextSegment = () => {
      if (textSegments.length > 0) {
        const textBlock = textSegments.join('\n').trim();
        if (textBlock) {
          blocks.push({ type: 'text', content: textBlock });
        }
        textSegments = [];
      }
    };
    
    let currentTable: string[] = [];
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const trimmed = line.trim();
      
      if (trimmed.startsWith('|')) {
        flushTextSegment();
        currentTable.push(line);
      } else {
        if (currentTable.length > 0) {
          blocks.push({ type: 'table', rawLines: currentTable });
          currentTable = [];
        }
        textSegments.push(line);
      }
    }
    
    flushTextSegment();
    if (currentTable.length > 0) {
      blocks.push({ type: 'table', rawLines: currentTable });
    }
    
    return blocks;
  };

  const InlineText = ({ text }: { text: string }) => {
    const regex = /(\*\*.*?\*\*|\*.*\*|!?\[.*?\]\(.*?\))/g;
    const parts = text.split(regex);
    
    return (
      <>
        {parts.map((part, idx) => {
          if (part.startsWith('**') && part.endsWith('**')) {
            return <strong key={idx} className="font-bold text-natural-text-heading">{part.slice(2, -2)}</strong>;
          }
          if (part.startsWith('*') && part.endsWith('*')) {
            return <em key={idx} className="italic text-natural-text-muted">{part.slice(1, -1)}</em>;
          }
          if (part.startsWith('[') && part.endsWith(')')) {
            const match = part.match(/\[(.*?)\]\((.*?)\)/);
            if (match) {
              const linkText = match[1];
              const linkUrl = match[2].trim();
              const isNewTab = config?.linkTarget !== "parent_window";
              return (
                <a
                  key={idx}
                  href={linkUrl}
                  target={isNewTab ? "_blank" : "_top"}
                  rel={isNewTab ? "noopener noreferrer" : undefined}
                  className="font-semibold underline hover:opacity-80 cursor-pointer inline"
                  style={{ color: config?.primaryColor || "#4d5139" }}
                >
                  {linkText}
                </a>
              );
            }
          }
          if (part.startsWith('![') && part.endsWith(')')) {
            const match = part.match(/!\[(.*?)\]\((.*?)\)/);
            if (match) {
              const altText = match[1];
              const imageUrl = match[2].trim();
              
              if (imageUrl.includes('/products/') || imageUrl.includes('tjakko.se') || !imageUrl.match(/\.(jpeg|jpg|gif|png|webp|svg)/i)) {
                const isNewTab = config?.linkTarget !== "parent_window";
                return (
                  <a
                    key={idx}
                    href={imageUrl}
                    target={isNewTab ? "_blank" : "_top"}
                    rel={isNewTab ? "noopener noreferrer" : undefined}
                    className="font-semibold underline hover:opacity-80 cursor-pointer inline"
                    style={{ color: config?.primaryColor || "#4d5139" }}
                  >
                    {altText.replace(/->/g, "").trim() || "Visa produkt"}
                  </a>
                );
              }
              
              return (
                <img
                  key={idx}
                  src={imageUrl}
                  alt={altText}
                  className="inline-block max-h-12 max-w-[100px] align-middle mx-1 rounded border border-natural-border/20 shadow-4xs"
                  referrerPolicy="no-referrer"
                />
              );
            }
          }
          return part;
        })}
      </>
    );
  };

  const FormattedText = ({ content }: { content: string }) => {
    const lines = content.split('\n');
    const items: React.ReactNode[] = [];

    lines.forEach((line, idx) => {
      const trimmed = line.trim();

      // Handle empty lines
      if (!trimmed) {
        items.push(<div key={idx} className="h-2" />);
        return;
      }

      // Handle headings
      if (trimmed.startsWith('### ')) {
        items.push(
          <h4 key={idx} className="font-sans font-bold text-base text-natural-text-heading mt-4 mb-2 tracking-tight">
            <InlineText text={trimmed.substring(4)} />
          </h4>
        );
        return;
      }
      if (trimmed.startsWith('## ')) {
        items.push(
          <h3 key={idx} className="font-sans font-bold text-lg text-natural-text-heading mt-5 mb-2.5 tracking-tight">
            <InlineText text={trimmed.substring(3)} />
          </h3>
        );
        return;
      }
      if (trimmed.startsWith('# ')) {
        items.push(
          <h2 key={idx} className="font-sans font-extrabold text-xl text-natural-text-heading mt-6 mb-3 tracking-tight">
            <InlineText text={trimmed.substring(2)} />
          </h2>
        );
        return;
      }

      // Handle list items
      if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
        const bulletText = trimmed.substring(2);
        items.push(
          <div key={idx} className="flex items-start gap-2 pl-1.5 py-0.5 my-0.5">
            <span className="text-natural-text-muted select-none mt-1.5 h-1.5 w-1.5 rounded-full bg-natural-text-muted/60 shrink-0" />
            <span className="flex-1 leading-relaxed text-sm text-natural-text-dark/90">
              <InlineText text={bulletText} />
            </span>
          </div>
        );
        return;
      }

      // Standard paragraph
      items.push(
        <p key={idx} className="leading-relaxed text-sm text-natural-text-dark/95">
          <InlineText text={line} />
        </p>
      );
    });

    return <div className="space-y-1">{items}</div>;
  };

  const findProductUrls = (text: string): string[] => {
    const urls: string[] = [];
    const regex = /(?:https?:\/\/[^\/\s]+)?\/products\/([a-zA-Z0-9\-_]+)/g;
    let match;
    while ((match = regex.exec(text)) !== null) {
      const handle = match[1];
      const normalizedUrl = `https://tjakko.se/products/${handle}`;
      if (!urls.includes(normalizedUrl)) {
        urls.push(normalizedUrl);
      }
    }

    // Scan for mentions of actual catalog products
    const lowerText = text.toLowerCase();
    productsList.forEach((p) => {
      const pName = (p.name || "").toLowerCase();
      const pHandle = (p.handle || "").toLowerCase();

      // Skip generic words to prevent false-positives
      const isDistinctive = pName.length >= 3 && !["grå", "blå", "gul", "röd", "lila", "rosa", "svart", "brun", "vit", "all", "sula", "wide"].includes(pName);

      if (isDistinctive) {
        // Strip brand prefix if any for cleaner matching
        const pNameClean = pName.replace("tjåkko ", "").trim();
        const pNameShorter = pNameClean.split(" ")[0] || ""; // e.g. "Sophelia" or "M77"

        const isMatch = 
          lowerText.includes(pName) || 
          lowerText.includes(pHandle) || 
          (pNameClean.length >= 3 && lowerText.includes(pNameClean)) ||
          (pNameShorter.length >= 3 && lowerText.includes(pNameShorter));

        if (isMatch) {
          const handle = p.handle || pNameClean.replace(/\s+/g, "-").toLowerCase();
          const normalizedUrl = `https://tjakko.se/products/${handle}`;
          if (!urls.includes(normalizedUrl)) {
            urls.push(normalizedUrl);
          }
        }
      }
    });

    return urls;
  };

  const renderMessage = (msgContent: string, role: string) => {
    if (role === "user") {
      return <div className="whitespace-pre-wrap leading-relaxed">{msgContent}</div>;
    }

    const linkTarget = config?.linkTarget || "new_tab";
    const blocks = parseAndRenderMessage(msgContent);
    const renderedProductUrls = new Set<string>();
    
    return (
      <div className="space-y-2.5 leading-relaxed text-sm">
        {blocks.map((block, idx) => {
          if (block.type === 'text') {
            const productUrls = findProductUrls(block.content);
            const cardsToRender: any[] = [];
            
            productUrls.forEach((url) => {
              const info = getProductInfoFromUrlOrText(url);
              if (!renderedProductUrls.has(info.directUrl)) {
                renderedProductUrls.add(info.directUrl);
                cardsToRender.push(info);
              }
            });

            return (
              <div key={idx} className="space-y-2.5">
                <FormattedText content={block.content} />
                
                {cardsToRender.length > 0 && (
                  <div className="my-3 space-y-1.5 w-full overflow-hidden">
                    {cardsToRender.length > 1 && (
                      <div className="flex items-center justify-between px-1 text-[11px] text-natural-text-muted font-sans">
                        <span className="font-semibold text-natural-primary flex items-center gap-1.5">
                          <Sparkles className="h-3.5 w-3.5" />
                          <span>Förslagna produkter ({cardsToRender.length} st)</span>
                        </span>
                        <motion.div
                          animate={{ x: [0, 4, 0] }}
                          transition={{ repeat: Infinity, duration: 1.6, ease: "easeInOut" }}
                          className="flex items-center gap-1 text-[10px] font-bold text-natural-primary bg-natural-primary/10 px-2 py-0.5 rounded-full border border-natural-primary/20"
                        >
                          <span>Svep för fler</span>
                          <ChevronRight className="h-3 w-3" />
                        </motion.div>
                      </div>
                    )}

                    <div className="flex gap-2.5 overflow-x-auto pb-2.5 pt-1 px-0.5 snap-x snap-mandatory scrollbar-thin scrollbar-thumb-stone-300 scrollbar-track-transparent">
                      {cardsToRender.map((info, cardIdx) => {
                        const isNewTab = linkTarget === "new_tab";
                        const targetAttr = isNewTab ? "_blank" : "_top";
                        const relAttr = isNewTab ? "noopener noreferrer" : undefined;

                        return (
                          <motion.div
                            key={cardIdx}
                            initial={{ opacity: 0, x: 15 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: cardIdx * 0.08, duration: 0.25 }}
                            className="w-56 sm:w-60 shrink-0 snap-start bg-[#FAF9F5] rounded-2xl border border-natural-border/60 shadow-3xs hover:shadow-xs transition duration-200 p-3 flex flex-col justify-between"
                          >
                            <div>
                              <div className="h-28 w-full rounded-xl overflow-hidden bg-white border border-natural-border/40 flex items-center justify-center mb-2 shadow-inner relative group">
                                <img
                                  src={info.image}
                                  alt={info.name}
                                  className="h-full w-full object-cover group-hover:scale-105 transition duration-300"
                                  referrerPolicy="no-referrer"
                                />
                                {info.compareAtPrice && info.compareAtPrice > info.price && (
                                  <span className="absolute top-1.5 right-1.5 bg-red-600 text-white text-[9px] font-bold px-1.5 py-0.5 rounded-full shadow-2xs uppercase tracking-wider">
                                    Rea
                                  </span>
                                )}
                              </div>

                              <h4
                                className="font-sans font-bold text-xs text-natural-text-heading leading-snug truncate"
                                title={info.name}
                              >
                                {info.name}
                              </h4>

                              {info.price && (
                                <div className="flex items-baseline gap-1.5 mt-0.5">
                                  <span className="text-xs font-bold text-natural-text-heading">
                                    {info.price} kr
                                  </span>
                                  {info.compareAtPrice && info.compareAtPrice > info.price && (
                                    <span className="text-[10px] text-red-500 line-through font-medium">
                                      {info.compareAtPrice} kr
                                    </span>
                                  )}
                                </div>
                              )}

                              <p className="text-[10px] text-natural-text-muted font-sans mt-1 leading-relaxed italic line-clamp-2 min-h-[28px]">
                                {info.usp}
                              </p>
                            </div>

                            <a
                              href={info.directUrl}
                              target={targetAttr}
                              rel={relAttr}
                              className="mt-2.5 w-full inline-flex items-center justify-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold text-white transition hover:opacity-90 shadow-3xs cursor-pointer"
                              style={{ backgroundColor: config?.primaryColor || "#4d5139" }}
                            >
                              <span>Visa på tjakko.se</span>
                              <ArrowRight className="h-3 w-3" />
                            </a>
                          </motion.div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            );
          }
          if (block.type === 'table') {
            const parsedRows = block.rawLines
              .map((l: string) => l.split('|').map(cell => cell.trim()).filter((cell, idx, arr) => idx > 0 && idx < arr.length - 1))
              .filter((row: string[]) => row.length > 0 && !row.every(cell => /^:?-+:?$/.test(cell)));
            
            if (parsedRows.length === 0) return null;
            
            const headers = parsedRows[0];
            const bodyRows = parsedRows.slice(1);
            
            return (
              <CollapsibleSizingTable
                key={idx}
                headers={headers}
                bodyRows={bodyRows}
                primaryColor={config?.primaryColor || "#4d5139"}
              />
            );
          }
          return null;
        })}
      </div>
    );
  };

  const quickQuestions = [
    { text: "Hur gör jag ett byte eller retur?", label: "Retur & Byte" },
    { text: "Vad har ni för leveranstider?", label: "Leverans" },
    { text: "Hur hittar jag rätt storlek?", label: "Storleksguide" },
    { text: "Hur vårdar jag mina läderskor bäst?", label: "Skoskötsel" },
  ];

  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim()) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: "user",
      content: textToSend,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setLoading(true);
    setActiveTool(null);

    // If an active handover session exists and isn't resolved, route message directly to agent
    if (activeHandoverId && handoverStatus !== "resolved") {
      try {
        const res = await fetch(`/api/support/handovers/${activeHandoverId}/messages`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            sender: "user",
            content: textToSend,
          }),
        });
        if (res.ok) {
          const data = await res.json();
          if (data.handover) setHandoverStatus(data.handover.status);
        }
      } catch (err) {
        console.error("Failed to send message to active handover:", err);
      } finally {
        setLoading(false);
      }
      return;
    }

    try {
      // Build full conversation history for the server endpoint
      const formattedHistory = [...messages, userMessage].map((m) => ({
        role: m.role,
        content: m.content,
      }));

      // Simulate step-by-step tool activation to make the Shopify MCP integration visual to the user!
      if (textToSend.toLowerCase().includes("lager") || textToSend.toLowerCase().includes("finns")) {
        setActiveTool("Söker i Tjåkkos lagersystem via Shopify MCP...");
        await new Promise((r) => setTimeout(r, 900));
      } else if (textToSend.toLowerCase().includes("order") || textToSend.toLowerCase().includes("tjk-")) {
        setActiveTool("Verifierar order och e-post i Shopify Admin API...");
        await new Promise((r) => setTimeout(r, 900));
      } else if (textToSend.toLowerCase().includes("retur") || textToSend.toLowerCase().includes("byt")) {
        setActiveTool("Hämtar returpolicy och öppnar returportal...");
        await new Promise((r) => setTimeout(r, 900));
      }

      // 4-second latency handler requirement: Show background status summary if response takes > 4 seconds
      const latencyTimer = setTimeout(() => {
        setActiveTool("⚙️ Bakgrundsanalys: Söker i Tjåkkos produktdatabas & storleksmatris samt verifierar lager och kvalitetsgranskar rekommendationen...");
      }, 4000);

      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: formattedHistory,
          handoverId: activeHandoverId || undefined
        }),
      });

      clearTimeout(latencyTimer);
      const data = await response.json();
      setActiveTool(null);

      if (data.error) {
        setMessages((prev) => [
          ...prev,
          {
            id: Date.now().toString(),
            role: "assistant",
            content: `⚠️ ${data.error}`,
            timestamp: new Date(),
          },
        ]);
      } else {
        // Build chatbot answer
        const aiMessage: ChatMessage = {
          id: Date.now().toString(),
          role: "assistant",
          content: data.content,
          timestamp: new Date(),
        };

        // If a function call happened, let's decorate the message to show tool telemetry!
        if (data.functionCalls && data.functionCalls.length > 0) {
          aiMessage.isToolCall = true;
          aiMessage.toolDetails = data.functionCalls
            .map((call: any) => {
              if (call.name === "get_product_stock") return `Shopify: Kontrollerade lagerstatus för "${call.args.product_name}"`;
              if (call.name === "get_order_details") return `Shopify: Verifierade order "${call.args.order_number}"`;
              if (call.name === "create_return_request") return `Shopify: Skapade returbegäran för order "${call.args.order_number}"`;
              if (call.name === "get_return_request_status") return `Shopify: Hämtade returstatus`;
              if (call.name === "request_human_handover") return `Överförde samtalet till den interna supportagentens direktchatt.`;
              return `Shopify MCP: Anropade verktyg "${call.name}"`;
            })
            .join("\n");
        }

        setMessages((prev) => [...prev, aiMessage]);

        // If AI invoked request_human_handover, store handover ID
        if (data.handover) {
          setActiveHandoverId(data.handover.id);
          if (typeof window !== "undefined") {
            sessionStorage.setItem("tjakko_chat_handover_id", data.handover.id);
          }
          setHandoverStatus(data.handover.status);
        }

        // If the assistant successfully guided a return, let's check if we can trigger the portal redirect
        if ((textToSend.includes("#5101") || textToSend.includes("5101")) && (textToSend.toLowerCase().includes("retur") || textToSend.toLowerCase().includes("byt"))) {
          // Auto-pre-populate if requested
          onReturnInitiate("#5101", "christian.hornebrant@gmail.com");
        }
      }
    } catch (err: any) {
      console.error(err);
      setActiveTool(null);
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now().toString(),
          role: "assistant",
          content: "Oj! Jag hade svårt att ansluta till servern just nu. Kontrollera din anslutning eller försök igen om en stund.",
          timestamp: new Date(),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const mainChatContent = (
    <div className={
      isDoubledSize
        ? "w-full max-w-5xl h-[92vh] sm:h-[88vh] bg-natural-bg rounded-3xl border-2 border-natural-border shadow-2xl flex flex-col overflow-hidden relative font-sans transition-all duration-300"
        : "flex flex-col h-full bg-natural-bg rounded-2xl border border-natural-border shadow-md overflow-hidden relative font-sans transition-all duration-300"
    }>
      {/* Header */}
      <div 
        className="p-3.5 text-white flex items-center justify-between shadow-sm shrink-0"
        style={{ backgroundColor: config?.primaryColor || "#4d5139" }}
      >
        <div className="flex items-center gap-2.5">
          <div className="h-9 w-9 rounded-full flex items-center justify-center text-white shadow-inner border border-white/10" style={{ backgroundColor: "rgba(255,255,255,0.15)" }}>
            <Sparkles className="h-5 w-5 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <h3 className="font-sans font-semibold text-white tracking-tight leading-tight text-sm sm:text-base">{config?.widgetTitle || "Tjåkko Support"}</h3>
              <span className="text-[9px] uppercase tracking-wider bg-white/20 text-white font-bold px-1.5 py-0.5 rounded border border-white/20">Beta</span>
            </div>
            <p className="text-[11px] text-stone-200 font-mono flex items-center gap-1.5 mt-0.5">
              <span className={`h-1.5 w-1.5 rounded-full ${activeHandoverId ? "bg-amber-400" : "bg-green-400"} animate-ping`}></span>
              {activeHandoverId ? "Direktchatt med Mänsklig Agent" : "AI Assistent (Under utveckling)"}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          {/* Double Size / Expand Toggle Button */}
          <button
            onClick={() => setIsDoubledSize(!isDoubledSize)}
            className="px-2.5 py-1.5 rounded-lg bg-white/20 hover:bg-white/30 text-white text-xs font-semibold transition flex items-center gap-1 border border-white/30 cursor-pointer shadow-3xs"
            title={isDoubledSize ? "Återställ storlek (Esc)" : "Dubbla storleken på chatten"}
          >
            {isDoubledSize ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
            <span className="hidden sm:inline text-[11px]">
              {isDoubledSize ? "Normal storlek" : "Dubbel storlek"}
            </span>
          </button>

          {/* Thread Switcher Drawer Toggle */}
          <button
            onClick={() => setShowThreadDrawer(!showThreadDrawer)}
            className="p-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-white text-xs font-medium transition flex items-center gap-1 border border-white/20 cursor-pointer"
            title="Visa sparade chattrådar"
          >
            <History className="h-3.5 w-3.5" />
            <span className="hidden sm:inline text-[11px] font-mono">({threads.length})</span>
          </button>

          {/* New Thread / Restart Button */}
          <button
            onClick={handleStartNewThread}
            className="p-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-white text-xs font-medium transition flex items-center gap-1 border border-white/20 cursor-pointer"
            title="Starta ny chatt (skapa ny tråd)"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span className="hidden sm:inline text-[11px]">Ny chatt</span>
          </button>

          {/* Human Escalation Button - only when live support is enabled */}
          {!activeHandoverId && config?.allowLiveSupport !== false && (
            <button
              onClick={handleOpenEscalation}
              disabled={loading}
              className="px-2.5 py-1.5 rounded-lg bg-emerald-700/80 hover:bg-emerald-700 text-white text-[11px] font-semibold transition flex items-center gap-1 border border-emerald-400/40 cursor-pointer shadow-3xs"
              title="Koppla över till personlig kundtjänstagent"
            >
              <User className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Prata med person</span>
            </button>
          )}
        </div>
      </div>

      {/* BETA / DEVELOPMENT DISCLOSURE BANNER */}
      <div className="bg-amber-50 border-b border-amber-200/80 px-3.5 py-1.5 text-[11px] text-amber-950 flex items-center justify-between shrink-0 font-sans">
        <div className="flex items-center gap-1.5 min-w-0">
          <span className="px-1.5 py-0.2 rounded bg-amber-200/80 text-amber-950 font-bold text-[9px] uppercase tracking-wider shrink-0">
            Utvecklingsfas
          </span>
          <span className="truncate text-amber-900 font-medium">
            AI-chatten är under utveckling – svar kan ibland ta lite tid eller innehålla mindre avvikelser.
          </span>
        </div>
        <a 
          href="mailto:info@tjakko.se" 
          className="text-[10.5px] text-amber-800 hover:text-amber-950 font-semibold underline shrink-0 ml-2 hidden sm:inline"
          title="Kontakta oss via e-post"
        >
          info@tjakko.se
        </a>
      </div>

      {/* THREAD DRAWER MODAL */}
      <AnimatePresence>
        {showThreadDrawer && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="absolute top-14 left-0 right-0 z-30 bg-white border-b border-natural-border shadow-xl p-4 max-h-[75%] overflow-y-auto"
          >
            <div className="flex items-center justify-between pb-3 border-b border-natural-border/50 mb-3">
              <div className="flex items-center gap-2">
                <History className="h-4 w-4 text-natural-primary" />
                <h4 className="font-bold text-sm text-natural-text-heading">Mina Chattrådar</h4>
              </div>
              <button
                onClick={() => setShowThreadDrawer(false)}
                className="p-1 hover:bg-natural-bg rounded-lg text-natural-text-muted cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-2 mb-3">
              {threads.map((t) => {
                const isActive = t.id === activeThreadId;
                const msgCount = t.messages.length;
                const dateStr = new Date(t.createdAt).toLocaleDateString("sv-SE", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });

                return (
                  <div
                    key={t.id}
                    className={`p-2.5 rounded-xl border transition flex items-center justify-between ${
                      isActive
                        ? "bg-natural-primary/10 border-natural-primary font-semibold"
                        : "bg-natural-bg/50 border-natural-border/60 hover:bg-natural-bg"
                    }`}
                  >
                    <button
                      onClick={() => {
                        setActiveThreadId(t.id);
                        setShowThreadDrawer(false);
                      }}
                      className="flex-1 text-left min-w-0 pr-2 cursor-pointer"
                    >
                      <div className="text-xs text-natural-text-heading truncate font-sans">{t.title || "Chattråd"}</div>
                      <div className="text-[10px] text-natural-text-muted font-mono mt-0.5 flex items-center gap-2">
                        <span>{dateStr}</span>
                        <span>•</span>
                        <span>{msgCount} meddelande{msgCount !== 1 ? "n" : ""}</span>
                      </div>
                    </button>

                    <button
                      onClick={() => handleDeleteThread(t.id)}
                      className="p-1.5 text-stone-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition cursor-pointer"
                      title="Ta bort tråd"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>

            <button
              onClick={handleStartNewThread}
              className="w-full py-2 bg-natural-primary text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition hover:opacity-90 shadow-3xs cursor-pointer"
              style={{ backgroundColor: config?.primaryColor || "#4d5139" }}
            >
              <Plus className="h-4 w-4" />
              Starta Ny Chattråd
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* HUMAN ESCALATION & AGENT PRESENCE MODAL */}
      <AnimatePresence>
        {showEscalationModal && (
          <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-2xl border border-natural-border shadow-2xl max-w-md w-full p-5 overflow-hidden relative"
            >
              <div className="flex items-center justify-between pb-3 border-b border-natural-border/60 mb-4">
                <div className="flex items-center gap-2">
                  <User className="h-5 w-5 text-natural-primary" />
                  <h3 className="font-bold text-base text-natural-text-heading">Prata med Tjåkko Kundsupport</h3>
                </div>
                <button
                  onClick={() => setShowEscalationModal(false)}
                  className="p-1 hover:bg-natural-bg rounded-lg text-natural-text-muted cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Agent Presence Status Badge */}
              <div className={`p-3 rounded-xl border mb-4 text-xs font-medium ${
                checkingAgent
                  ? "bg-stone-50 border-stone-200 text-stone-700"
                  : agentOnline
                  ? "bg-emerald-50 border-emerald-200 text-emerald-900"
                  : "bg-amber-50 border-amber-200 text-amber-900"
              }`}>
                {checkingAgent ? (
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 animate-spin text-stone-500" />
                    <span>Kontrollerar om Tjåkko supportpersonal är online...</span>
                  </div>
                ) : agentOnline ? (
                  <div className="flex items-start gap-2">
                    <div className="h-2.5 w-2.5 rounded-full bg-emerald-500 animate-ping mt-1 shrink-0"></div>
                    <div>
                      <span className="font-bold text-emerald-950 block">🟢 Tjåkko Supportagent är ONLINE i direktchatten!</span>
                      <p className="text-[11px] text-emerald-800 mt-0.5">Fyll i dina kontaktuppgifter nedan så kopplar vi ihop dig direkt med vår supportpersonal hos Tjåkko.</p>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-start gap-2">
                    <AlertCircle className="h-4 w-4 text-amber-600 mt-0.5 shrink-0" />
                    <div>
                      <span className="font-bold text-amber-950 block">🔴 Direktchatten är obemannad just nu</span>
                      <p className="text-[11px] text-amber-800 mt-0.5">Fyll i dina uppgifter nedan så skapar vi ett supportärende som skickas direkt till <strong>hej@tjakko.se</strong>. Vårt team återkopplar så snabbt som möjligt!</p>
                    </div>
                  </div>
                )}
              </div>

              {/* Form */}
              <form onSubmit={handleEscalationSubmit} className="space-y-3">
                <div>
                  <label className="block text-xs font-bold text-natural-text-heading mb-1">Ditt Namn *</label>
                  <input
                    type="text"
                    required
                    value={escalationForm.name}
                    onChange={(e) => setEscalationForm({ ...escalationForm, name: e.target.value })}
                    placeholder="t.ex. Anna Svensson"
                    className="w-full text-xs p-2.5 rounded-xl border border-natural-border bg-natural-bg focus:border-natural-primary outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-natural-text-heading mb-1">Din E-post *</label>
                  <input
                    type="email"
                    required
                    value={escalationForm.email}
                    onChange={(e) => setEscalationForm({ ...escalationForm, email: e.target.value })}
                    placeholder="t.ex. anna@example.se"
                    className="w-full text-xs p-2.5 rounded-xl border border-natural-border bg-natural-bg focus:border-natural-primary outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-natural-text-heading mb-1">Telefonnummer <span className="font-normal text-natural-text-muted">(valfritt)</span></label>
                  <input
                    type="tel"
                    value={escalationForm.phone}
                    onChange={(e) => setEscalationForm({ ...escalationForm, phone: e.target.value })}
                    placeholder="t.ex. 070-123 45 67"
                    className="w-full text-xs p-2.5 rounded-xl border border-natural-border bg-natural-bg focus:border-natural-primary outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-natural-text-heading mb-1">Vad kan vi hjälpa dig med? <span className="font-normal text-natural-text-muted">(valfritt)</span></label>
                  <textarea
                    rows={3}
                    value={escalationForm.message}
                    onChange={(e) => setEscalationForm({ ...escalationForm, message: e.target.value })}
                    placeholder="Kort beskrivning av ditt ärende..."
                    className="w-full text-xs p-2.5 rounded-xl border border-natural-border bg-natural-bg focus:border-natural-primary outline-none"
                  />
                </div>

                <div className="pt-2 flex gap-2">
                  <button
                    type="button"
                    onClick={() => setShowEscalationModal(false)}
                    className="flex-1 py-2.5 rounded-xl border border-natural-border text-xs font-bold text-natural-text-secondary hover:bg-natural-bg transition cursor-pointer"
                  >
                    Avbryt
                  </button>
                  <button
                    type="submit"
                    disabled={escalationSubmitting || !escalationForm.name.trim() || !escalationForm.email.trim()}
                    className="flex-1 py-2.5 rounded-xl bg-natural-primary text-white text-xs font-bold transition hover:opacity-90 disabled:opacity-50 cursor-pointer shadow-3xs flex items-center justify-center gap-1.5"
                    style={{ backgroundColor: config?.primaryColor || "#4d5139" }}
                  >
                    {escalationSubmitting ? (
                      <span>Skickar...</span>
                    ) : agentOnline ? (
                      <>
                        <MessageSquare className="h-4 w-4" />
                        <span>Starta Direktchatt</span>
                      </>
                    ) : (
                      <>
                        <Mail className="h-4 w-4" />
                        <span>Skicka till hej@tjakko.se</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* TAB 1: CHAT INTERFACE */}
      {activeWidgetTab === "chat" && (
        <div className="flex-1 flex flex-col min-h-0">
          {/* Handover Status Banner */}
          {activeHandoverId && (
            <div className={`px-4 py-2 text-xs flex items-center justify-between font-medium border-b shrink-0 ${
              handoverStatus === "active"
                ? "bg-blue-50 text-blue-900 border-blue-200"
                : handoverStatus === "resolved"
                ? "bg-emerald-50 text-emerald-900 border-emerald-200"
                : "bg-amber-50 text-amber-900 border-amber-200"
            }`}>
              <div className="flex items-center gap-2">
                <span className="relative flex h-2 w-2">
                  <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
                    handoverStatus === "active" ? "bg-blue-400" : handoverStatus === "resolved" ? "bg-emerald-400" : "bg-amber-400"
                  }`}></span>
                  <span className={`relative inline-flex rounded-full h-2 w-2 ${
                    handoverStatus === "active" ? "bg-blue-500" : handoverStatus === "resolved" ? "bg-emerald-500" : "bg-amber-500"
                  }`}></span>
                </span>
                <span className="font-sans font-bold">
                  {handoverStatus === "active"
                    ? "🟢 Mänsklig supportagent är ansluten i chatten."
                    : handoverStatus === "resolved"
                    ? "✅ Direktchatten har markerats som löst."
                    : "⏳ Överförd till mänsklig agent – väntar i kön..."}
                </span>
              </div>
              <span className="text-[10px] font-mono opacity-80 uppercase">
                ID: {activeHandoverId}
              </span>
            </div>
          )}

          {/* Messages */}
          <div className="flex-1 p-4 overflow-y-auto space-y-4">
            <AnimatePresence initial={false}>
              {messages.map((msg) => (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.25 }}
                  className={`flex flex-col ${msg.role === "user" ? "items-end" : "items-start"}`}
                >
                  {/* Message Bubble */}
                  <div
                    className={`max-w-[85%] p-3.5 rounded-2xl shadow-3xs text-sm ${
                      msg.role === "user"
                        ? "text-white rounded-tr-none"
                        : "bg-natural-card text-natural-text-dark border border-natural-border/60 rounded-tl-none"
                    }`}
                    style={msg.role === "user" ? { backgroundColor: config?.primaryColor || "#4d5139" } : undefined}
                  >
                    {renderMessage(msg.content, msg.role)}

                    {/* Tool Log Badge inside AI message */}
                    {msg.isToolCall && msg.toolDetails && (
                      <div className="mt-2 pt-2 border-t border-natural-border/40 text-[10px] font-mono text-natural-primary bg-natural-primary/5 p-1.5 rounded flex items-start gap-1">
                        <CornerDownRight className="h-3.5 w-3.5 shrink-0 mt-0.5 text-natural-primary" />
                        <div>{msg.toolDetails}</div>
                      </div>
                    )}
                  </div>

                  {/* Timestamp & Inline Micro Feedback */}
                  <div className="flex items-center justify-between gap-3 w-full max-w-[85%] mt-1 px-1">
                    <span className="text-[10px] text-natural-text-muted font-mono">
                      {msg.timestamp.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                    </span>

                    {msg.role !== "user" && (
                      <div className="flex items-center gap-1.5 text-[10px] text-natural-text-muted">
                        <span>Hjälpte svaret?</span>
                        <div className="flex items-center gap-0.5">
                          <button
                            type="button"
                            onClick={() => handleMessageFeedback(msg.id, "thumbs_up")}
                            className={`p-1 rounded transition cursor-pointer ${
                              messageFeedback[msg.id] === "thumbs_up"
                                ? "bg-emerald-100 text-emerald-800 font-bold"
                                : "hover:bg-stone-100 text-stone-500 hover:text-stone-800"
                            }`}
                            title="Ja, bra svar"
                          >
                            <ThumbsUp className="h-3 w-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleMessageFeedback(msg.id, "thumbs_down")}
                            className={`p-1 rounded transition cursor-pointer ${
                              messageFeedback[msg.id] === "thumbs_down"
                                ? "bg-rose-100 text-rose-800 font-bold"
                                : "hover:bg-stone-100 text-stone-500 hover:text-stone-800"
                            }`}
                            title="Nej, inte hjälpsamt"
                          >
                            <ThumbsDown className="h-3 w-3" />
                          </button>
                        </div>
                        {messageFeedback[msg.id] && (
                          <span className="text-[10px] font-bold text-emerald-700 animate-fadeIn">Tack!</span>
                        )}
                      </div>
                    )}
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>

            {/* Bouncing Tool Telemetry Indicator */}
            {activeTool && (
              <motion.div
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-center gap-2 text-xs font-mono text-natural-primary bg-natural-primary/5 border border-natural-border p-2.5 rounded-xl max-w-[85%]"
              >
                <div className="flex space-x-1 shrink-0">
                  <span className="h-1.5 w-1.5 bg-natural-primary rounded-full animate-bounce"></span>
                  <span className="h-1.5 w-1.5 bg-natural-primary rounded-full animate-bounce [animation-delay:0.2s]"></span>
                  <span className="h-1.5 w-1.5 bg-natural-primary rounded-full animate-bounce [animation-delay:0.4s]"></span>
                </div>
                <BilingualStatusText text={activeTool} />
              </motion.div>
            )}

            {/* Loading Bubble & 4-second background status update */}
            {loading && (
              <div className="flex flex-col gap-2 max-w-[85%]">
                <motion.div
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex items-center gap-1.5 bg-natural-card border border-natural-border/50 p-3 rounded-2xl rounded-tl-none shadow-3xs w-16"
                >
                  <span className="h-1.5 w-1.5 bg-natural-text-muted rounded-full animate-bounce"></span>
                  <span className="h-1.5 w-1.5 bg-natural-text-muted rounded-full animate-bounce [animation-delay:0.2s]"></span>
                  <span className="h-1.5 w-1.5 bg-natural-text-muted rounded-full animate-bounce [animation-delay:0.4s]"></span>
                </motion.div>

                {!activeTool && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.15 }}
                    className="pl-1"
                  >
                    <BilingualStatusText text="Söker information på tjakko.se..." />
                  </motion.div>
                )}

                {/* 4-second latency background process banner */}
                {loadingSec >= 4 && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="bg-amber-500/10 border border-amber-500/30 rounded-2xl p-3 text-xs text-amber-950 space-y-1.5 shadow-2xs"
                  >
                    <div className="flex items-center justify-between gap-2 border-b border-amber-300/40 pb-1.5">
                      <div className="flex items-center gap-1.5 font-bold font-mono text-[11px] text-amber-900">
                        <Clock className="h-3.5 w-3.5 text-amber-600 animate-spin shrink-0" />
                        <span>FLERSTEGS SÖKNING PÅGÅR ({loadingSec}s)</span>
                      </div>
                      <span className="text-[10px] font-mono font-bold bg-amber-200/80 px-1.5 py-0.5 rounded text-amber-950">
                        Bakgrundsagent
                      </span>
                    </div>
                    <p className="text-[11px] text-amber-900 leading-relaxed font-medium">
                      {loadingSec < 7
                        ? "⚙️ Söker i läst- och storleksdatabasen för exakta innermått (längd & bredd)..."
                        : loadingSec < 10
                        ? "🔍 Analyserar fotmått, dämpningskrav och passform för olika modeller..."
                        : "✍️ Sammanställer rekommendationer, marginaler och skovårdsråd..."}
                    </p>
                  </motion.div>
                )}
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* HANDOVER PROMPT BANNER WHEN THUMBS DOWN IS CLICKED */}
          <AnimatePresence>
            {showThumbsDownHandoverPrompt && !activeHandoverId && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="bg-amber-50 border-t border-amber-200 p-3 shrink-0"
              >
                <div className="flex items-start gap-2.5">
                  <AlertCircle className="h-4.5 w-4.5 text-amber-600 mt-0.5 shrink-0" />
                  <div className="flex-1 text-xs">
                    <p className="font-bold text-amber-950">Tack för din återkoppling!</p>
                    <p className="text-amber-800 mt-0.5 leading-relaxed">
                      Vi beklagar att svaret inte hjälpte dig hela vägen. Vill du att vi kopplar in en mänsklig supportagent som hjälper dig direkt?
                    </p>
                    <div className="mt-2.5 flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => setShowHandoverFormModal(true)}
                        className="px-3 py-1.5 bg-amber-700 hover:bg-amber-800 text-white font-bold rounded-lg text-xs flex items-center gap-1.5 shadow-2xs cursor-pointer"
                      >
                        <User className="h-3.5 w-3.5" />
                        <span>Ja, koppla in mänsklig support</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowThumbsDownHandoverPrompt(false)}
                        className="px-2.5 py-1.5 bg-white text-stone-700 border border-stone-300 font-medium rounded-lg text-xs hover:bg-stone-100 cursor-pointer"
                      >
                        Nej tack
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Preset Quick Actions - Collapsible */}
          <div className="bg-natural-aside border-t border-natural-border/60 shrink-0">
            <button
              type="button"
              onClick={() => setShowQuickQuestions(!showQuickQuestions)}
              className="w-full px-3.5 py-1.5 text-[10px] font-mono text-natural-text-muted hover:text-natural-text-heading flex items-center justify-between transition cursor-pointer"
            >
              <span className="flex items-center gap-1 font-bold uppercase tracking-wider">
                <HelpCircle className="h-3 w-3 text-natural-primary" />
                Snabbval & Vanliga frågor
              </span>
              <span className="text-[10px] font-sans font-semibold text-natural-primary bg-natural-primary/10 px-2 py-0.5 rounded-full border border-natural-primary/20 hover:bg-natural-primary/20 transition">
                {showQuickQuestions ? "Dölj ▲" : "Visa snabbval (4 st) ▼"}
              </span>
            </button>

            <AnimatePresence>
              {showQuickQuestions && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="overflow-hidden px-3.5 pb-2.5 pt-0"
                >
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {quickQuestions.map((qq, i) => (
                      <button
                        key={i}
                        onClick={() => {
                          handleSendMessage(qq.text);
                          setShowQuickQuestions(false);
                        }}
                        className="text-xs bg-white hover:bg-natural-primary/10 hover:text-natural-primary hover:border-natural-primary/30 transition text-natural-text-secondary px-2.5 py-1 rounded-full border border-natural-border/60 shadow-3xs font-sans font-medium shrink-0 flex items-center gap-1 cursor-pointer"
                      >
                        <span className="text-[9px] uppercase font-mono px-1 bg-natural-card rounded text-natural-text-muted">{qq.label}</span>
                        {qq.text}
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Input Form */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage(input);
            }}
            className="p-3 bg-white border-t border-natural-border flex flex-col gap-2 shrink-0"
          >
            {/* Language info helper */}
            <div className="flex items-center justify-between text-[10.5px] text-natural-text-muted px-1">
              <span className="flex items-center gap-1.5 font-sans font-medium text-natural-text-secondary">
                <Globe className="h-3.5 w-3.5 text-natural-primary shrink-0" />
                <span>Skriv på <strong>valfritt språk</strong> – assistenten anpassar sig automatiskt</span>
              </span>
              <span className="text-[9.5px] bg-natural-primary/10 text-natural-primary px-2 py-0.5 rounded-full font-semibold">
                Flerspråkig
              </span>
            </div>

            <div className="flex gap-2 items-center">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={getChatPlaceholder()}
                className="flex-1 text-sm text-natural-text-dark placeholder-natural-text-muted bg-natural-bg border border-natural-border focus:border-natural-primary focus:ring-1 focus:ring-natural-primary rounded-xl px-3 py-2.5 outline-none transition"
                disabled={loading}
              />
              <button
                type="submit"
                disabled={!input.trim() || loading}
                className="p-2.5 rounded-xl transition disabled:opacity-50 text-white flex items-center justify-center shadow cursor-pointer"
                style={{ backgroundColor: config?.primaryColor || "#4d5139" }}
              >
                <Send className="h-4.5 w-4.5" />
              </button>
            </div>
          </form>
        </div>
      )}

      {/* TAB 2: FAQ KNOWLEDGE BASE */}
      {activeWidgetTab === "faq" && (
        <div className="flex-1 flex flex-col p-4 overflow-y-auto min-h-0 bg-natural-bg/40">
          <div className="mb-4">
            <h3 className="font-bold text-base text-natural-text-heading flex items-center gap-2">
              <HelpCircle className="h-5 w-5 text-natural-primary" />
              Tjåkko Knowledge Base & FAQ
            </h3>
            <p className="text-xs text-natural-text-muted mt-0.5">
              Hitta snabba svar på de vanligaste frågorna gällande Tjåkkos kängor och barfotaskor, leveranser, returer, storleksval och skötselråd.
            </p>
          </div>

          {/* Search bar */}
          <div className="relative mb-4">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-natural-text-muted" />
            <input
              type="text"
              value={faqSearch}
              onChange={(e) => setFaqSearch(e.target.value)}
              placeholder="Sök bland FAQ-artiklar..."
              className="w-full text-xs pl-9 pr-3 py-2.5 rounded-xl border border-natural-border bg-white focus:border-natural-primary outline-none shadow-3xs"
            />
          </div>

          {/* Accordion List */}
          <div className="space-y-2.5 flex-1">
            {faqArticles
              .filter((art) =>
                !faqSearch.trim() ||
                art.title.toLowerCase().includes(faqSearch.toLowerCase()) ||
                art.content.toLowerCase().includes(faqSearch.toLowerCase()) ||
                art.category.toLowerCase().includes(faqSearch.toLowerCase())
              )
              .map((art) => {
                const isExpanded = expandedFaqId === art.id;

                return (
                  <div key={art.id} className="bg-white rounded-xl border border-natural-border/70 overflow-hidden shadow-3xs transition">
                    <button
                      onClick={() => setExpandedFaqId(isExpanded ? null : art.id)}
                      className="w-full p-3.5 text-left flex items-center justify-between gap-2 hover:bg-natural-bg/40 transition cursor-pointer"
                    >
                      <div className="min-w-0 flex-1">
                        <span className="text-[9px] uppercase font-mono px-2 py-0.5 rounded bg-natural-primary/10 text-natural-primary font-bold inline-block mb-1">
                          {art.category}
                        </span>
                        <h4 className="font-bold text-xs sm:text-sm text-natural-text-heading leading-snug">{art.title}</h4>
                      </div>
                      <ChevronDown className={`h-4 w-4 text-natural-text-muted shrink-0 transition-transform ${isExpanded ? "rotate-180" : ""}`} />
                    </button>

                    {isExpanded && (
                      <div className="p-3.5 pt-0 text-xs text-natural-text-dark/90 leading-relaxed border-t border-natural-border/30 bg-natural-bg/20 space-y-3">
                        <p className="mt-2">{art.content}</p>
                        <button
                          onClick={() => {
                            setActiveWidgetTab("chat");
                            handleSendMessage(`Jag vill veta mer om: "${art.title}"`);
                          }}
                          className="px-3 py-1.5 rounded-lg text-white font-semibold text-[11px] flex items-center gap-1.5 transition hover:opacity-90 shadow-3xs cursor-pointer"
                          style={{ backgroundColor: config?.primaryColor || "#4d5139" }}
                        >
                          <MessageSquare className="h-3.5 w-3.5" />
                          Fråga AI-chatten om detta
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
          </div>
        </div>
      )}

      {/* TAB 3: SUPPORT CONTACT FORM */}
      {activeWidgetTab === "support" && (
        <div className="flex-1 flex flex-col p-4 overflow-y-auto min-h-0 bg-natural-bg/40">
          <div className="mb-4">
            <h3 className="font-bold text-base text-natural-text-heading flex items-center gap-2">
              <Mail className="h-5 w-5 text-natural-primary" />
              Kontakta Tjåkko Support
            </h3>
            <p className="text-xs text-natural-text-muted mt-0.5">
              Skicka ett meddelande direkt till vår support. Meddelandet skickas till <strong>hej@tjakko.se</strong> och vi svarar normalt inom 24 timmar.
            </p>
          </div>

          {directSupportSuccess ? (
            <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-5 text-center space-y-3 my-auto">
              <div className="h-12 w-12 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
                <CheckCircle2 className="h-6 w-6" />
              </div>
              <h4 className="font-bold text-emerald-950 text-base">Supportförfrågan Mottagen!</h4>
              <p className="text-xs text-emerald-800 leading-relaxed">{directSupportSuccess}</p>
              <button
                onClick={() => setDirectSupportSuccess(null)}
                className="mt-2 px-4 py-2 bg-emerald-700 text-white rounded-xl text-xs font-bold transition hover:bg-emerald-800 cursor-pointer"
              >
                Skicka ett till meddelande
              </button>
            </div>
          ) : (
            <form onSubmit={handleDirectSupportSubmit} className="space-y-3 flex-1">
              <div>
                <label className="block text-xs font-bold text-natural-text-heading mb-1">Ditt Namn *</label>
                <input
                  type="text"
                  required
                  value={directSupportForm.name}
                  onChange={(e) => setDirectSupportForm({ ...directSupportForm, name: e.target.value })}
                  placeholder="t.ex. Johan Berggren"
                  className="w-full text-xs p-2.5 rounded-xl border border-natural-border bg-white focus:border-natural-primary outline-none shadow-3xs"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-natural-text-heading mb-1">E-postadress *</label>
                <input
                  type="email"
                  required
                  value={directSupportForm.email}
                  onChange={(e) => setDirectSupportForm({ ...directSupportForm, email: e.target.value })}
                  placeholder="t.ex. johan@example.se"
                  className="w-full text-xs p-2.5 rounded-xl border border-natural-border bg-white focus:border-natural-primary outline-none shadow-3xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-bold text-natural-text-heading mb-1">Telefon <span className="font-normal text-natural-text-muted">(valfritt)</span></label>
                  <input
                    type="tel"
                    value={directSupportForm.phone}
                    onChange={(e) => setDirectSupportForm({ ...directSupportForm, phone: e.target.value })}
                    placeholder="070-000 00 00"
                    className="w-full text-xs p-2.5 rounded-xl border border-natural-border bg-white focus:border-natural-primary outline-none shadow-3xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-natural-text-heading mb-1">Ordernr <span className="font-normal text-natural-text-muted">(valfritt)</span></label>
                  <input
                    type="text"
                    value={directSupportForm.orderNumber}
                    onChange={(e) => setDirectSupportForm({ ...directSupportForm, orderNumber: e.target.value })}
                    placeholder="t.ex. #5101"
                    className="w-full text-xs p-2.5 rounded-xl border border-natural-border bg-white focus:border-natural-primary outline-none shadow-3xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-natural-text-heading mb-1">Ditt Meddelande *</label>
                <textarea
                  rows={4}
                  required
                  value={directSupportForm.message}
                  onChange={(e) => setDirectSupportForm({ ...directSupportForm, message: e.target.value })}
                  placeholder="Beskriv vad du behöver hjälp med..."
                  className="w-full text-xs p-2.5 rounded-xl border border-natural-border bg-white focus:border-natural-primary outline-none shadow-3xs"
                />
              </div>

              <button
                type="submit"
                disabled={directSupportSubmitting || !directSupportForm.name.trim() || !directSupportForm.email.trim() || !directSupportForm.message.trim()}
                className="w-full py-3 rounded-xl bg-natural-primary text-white font-bold text-xs transition hover:opacity-90 disabled:opacity-50 cursor-pointer shadow-3xs flex items-center justify-center gap-2"
                style={{ backgroundColor: config?.primaryColor || "#4d5139" }}
              >
                <Mail className="h-4 w-4" />
                {directSupportSubmitting ? "Skickar till hej@tjakko.se..." : "Skicka till hej@tjakko.se"}
              </button>
            </form>
          )}
        </div>
      )}

      {/* WRITTEN FEEDBACK MODAL */}
      <AnimatePresence>
        {showFeedbackModal && (
          <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 font-sans">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-2xl border border-natural-border shadow-2xl max-w-md w-full p-5 overflow-hidden relative"
            >
              <div className="flex items-center justify-between pb-3 border-b border-natural-border/60 mb-3">
                <div className="flex items-center gap-2">
                  <MessageSquare className="h-5 w-5 text-natural-primary" />
                  <h3 className="font-bold text-base text-natural-text-heading">Lämna feedback på chatten</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setShowFeedbackModal(false)}
                  className="p-1 hover:bg-natural-bg rounded-lg text-natural-text-muted cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {feedbackSubmitted ? (
                <div className="py-6 text-center space-y-2">
                  <div className="h-10 w-10 bg-emerald-100 text-emerald-700 rounded-full flex items-center justify-center mx-auto">
                    <CheckCircle2 className="h-6 w-6" />
                  </div>
                  <p className="font-bold text-sm text-natural-text-heading">Tack för din feedback!</p>
                  <p className="text-xs text-natural-text-muted leading-relaxed">
                    Din återkoppling hjälper oss att ständigt förbättra vår support-AI och bygga bättre FAQ-underlag.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleSendFeedbackComment} className="space-y-3">
                  <div>
                    <label className="block text-xs font-bold text-natural-text-heading mb-1.5">Betyg</label>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setFeedbackRating("thumbs_up")}
                        className={`flex-1 py-2 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer ${
                          feedbackRating === "thumbs_up"
                            ? "bg-emerald-600 text-white border-emerald-700"
                            : "bg-natural-bg text-natural-text-dark border-natural-border hover:bg-stone-100"
                        }`}
                      >
                        <ThumbsUp className="h-4 w-4" />
                        <span>Tumme upp</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setFeedbackRating("thumbs_down")}
                        className={`flex-1 py-2 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer ${
                          feedbackRating === "thumbs_down"
                            ? "bg-rose-600 text-white border-rose-700"
                            : "bg-natural-bg text-natural-text-dark border-natural-border hover:bg-stone-100"
                        }`}
                      >
                        <ThumbsDown className="h-4 w-4" />
                        <span>Tumme ner</span>
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-natural-text-heading mb-1">
                      Din kommentar eller förslag till förbättring
                    </label>
                    <textarea
                      rows={4}
                      value={feedbackText}
                      onChange={(e) => setFeedbackText(e.target.value)}
                      placeholder="Vad kan vi förbättra i svaret eller funktionen? Saknades någon information?"
                      className="w-full text-xs p-3 rounded-xl border border-natural-border bg-natural-bg focus:border-natural-primary outline-none"
                    />
                  </div>

                  <div className="pt-2 flex gap-2">
                    <button
                      type="button"
                      onClick={() => setShowFeedbackModal(false)}
                      className="flex-1 py-2.5 rounded-xl border border-natural-border text-xs font-bold text-natural-text-secondary hover:bg-natural-bg cursor-pointer"
                    >
                      Avbryt
                    </button>
                    <button
                      type="submit"
                      disabled={!feedbackText.trim()}
                      className="flex-1 py-2.5 rounded-xl bg-natural-primary text-white text-xs font-bold transition hover:opacity-90 disabled:opacity-50 cursor-pointer shadow-3xs"
                      style={{ backgroundColor: config?.primaryColor || "#4d5139" }}
                    >
                      Skicka feedback
                    </button>
                  </div>
                </form>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* HUMAN HANDOVER FORM MODAL (FROM THUMBS DOWN) */}
      <AnimatePresence>
        {showHandoverFormModal && (
          <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 font-sans">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-2xl border border-natural-border shadow-2xl max-w-md w-full p-5 overflow-hidden relative"
            >
              <div className="flex items-center justify-between pb-3 border-b border-natural-border/60 mb-3">
                <div className="flex items-center gap-2">
                  <User className="h-5 w-5 text-natural-primary" />
                  <h3 className="font-bold text-base text-natural-text-heading">Överlämning till Mänsklig Support</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setShowHandoverFormModal(false)}
                  className="p-1 hover:bg-natural-bg rounded-lg text-natural-text-muted cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <p className="text-xs text-natural-text-muted mb-3 leading-relaxed">
                Ange ditt namn och e-postadress nedan. Vi skickar över din samtalshistorik så att en supportagent kan hjälpa dig personligen.
              </p>

              <form onSubmit={handleHandoverFromThumbsDown} className="space-y-3">
                <div>
                  <label className="block text-xs font-bold text-natural-text-heading mb-1">Ditt Namn *</label>
                  <input
                    type="text"
                    required
                    value={handoverNameInput}
                    onChange={(e) => setHandoverNameInput(e.target.value)}
                    placeholder="t.ex. Sven Svensson"
                    className="w-full text-xs p-2.5 rounded-xl border border-natural-border bg-natural-bg focus:border-natural-primary outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-natural-text-heading mb-1">Din E-postadress *</label>
                  <input
                    type="email"
                    required
                    value={handoverEmailInput}
                    onChange={(e) => setHandoverEmailInput(e.target.value)}
                    placeholder="t.ex. sven@example.se"
                    className="w-full text-xs p-2.5 rounded-xl border border-natural-border bg-natural-bg focus:border-natural-primary outline-none"
                  />
                </div>

                <div className="pt-2 flex gap-2">
                  <button
                    type="button"
                    onClick={() => setShowHandoverFormModal(false)}
                    className="flex-1 py-2.5 rounded-xl border border-natural-border text-xs font-bold text-natural-text-secondary hover:bg-natural-bg cursor-pointer"
                  >
                    Avbryt
                  </button>
                  <button
                    type="submit"
                    disabled={handoverSubmitting || !handoverNameInput.trim() || !handoverEmailInput.trim()}
                    className="flex-1 py-2.5 rounded-xl bg-natural-primary text-white text-xs font-bold transition hover:opacity-90 disabled:opacity-50 cursor-pointer shadow-3xs flex items-center justify-center gap-1.5"
                    style={{ backgroundColor: config?.primaryColor || "#4d5139" }}
                  >
                    {handoverSubmitting ? (
                      <span>Kopplar över...</span>
                    ) : (
                      <>
                        <User className="h-4 w-4" />
                        <span>Koppla till människa</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* BOTTOM NAVIGATION TAB BAR */}
      <div className="bg-white border-t border-natural-border flex items-center justify-around py-1.5 shrink-0 shadow-xs z-20">
        <button
          onClick={() => setActiveWidgetTab("chat")}
          className={`flex flex-col items-center gap-0.5 transition cursor-pointer px-4 py-1 rounded-xl ${
            activeWidgetTab === "chat"
              ? "text-natural-primary font-bold"
              : "text-natural-text-muted hover:text-natural-text-dark"
          }`}
        >
          <div className={`p-1.5 rounded-full transition ${activeWidgetTab === "chat" ? "bg-natural-primary/10 text-natural-primary" : ""}`}>
            <MessageSquare className="h-4.5 w-4.5" />
          </div>
          <span className="text-[10px] tracking-tight">Chatt</span>
        </button>

        <button
          onClick={() => setActiveWidgetTab("faq")}
          className={`flex flex-col items-center gap-0.5 transition cursor-pointer px-4 py-1 rounded-xl ${
            activeWidgetTab === "faq"
              ? "text-natural-primary font-bold"
              : "text-natural-text-muted hover:text-natural-text-dark"
          }`}
        >
          <div className={`p-1.5 rounded-full transition ${activeWidgetTab === "faq" ? "bg-natural-primary/10 text-natural-primary" : ""}`}>
            <HelpCircle className="h-4.5 w-4.5" />
          </div>
          <span className="text-[10px] tracking-tight">FAQ</span>
        </button>

        <button
          onClick={() => setActiveWidgetTab("support")}
          className={`flex flex-col items-center gap-0.5 transition cursor-pointer px-4 py-1 rounded-xl ${
            activeWidgetTab === "support"
              ? "text-natural-primary font-bold"
              : "text-natural-text-muted hover:text-natural-text-dark"
          }`}
        >
          <div className={`p-1.5 rounded-full transition ${activeWidgetTab === "support" ? "bg-natural-primary/10 text-natural-primary" : ""}`}>
            <Mail className="h-4.5 w-4.5" />
          </div>
          <span className="text-[10px] tracking-tight">Support</span>
        </button>
      </div>
    </div>
  );

  if (isDoubledSize) {
    return (
      <div 
        onClick={(e) => {
          if (e.target === e.currentTarget) setIsDoubledSize(false);
        }}
        className="fixed inset-0 z-50 bg-stone-900/70 backdrop-blur-xs p-3 sm:p-6 lg:p-8 flex items-center justify-center animate-in fade-in duration-200 font-sans"
      >
        {mainChatContent}
      </div>
    );
  }

  return mainChatContent;
}
