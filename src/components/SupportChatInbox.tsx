import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  MessageSquare,
  User,
  Bot,
  Send,
  CheckCircle2,
  Clock,
  AlertTriangle,
  RefreshCw,
  Sparkles,
  Search,
  Filter,
  Check,
  Zap,
  ArrowRight,
  Trash2,
  Download,
  Info,
  ChevronRight,
  Tag,
  Calendar,
  CheckCheck
} from "lucide-react";
import { ChatHandover, ChatHandoverMessage } from "../types";

export default function SupportChatInbox() {
  const [handovers, setHandovers] = useState<ChatHandover[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [filterStatus, setFilterStatus] = useState<"all" | "pending" | "active" | "resolved">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<"updated" | "waiting" | "oldest">("updated");
  const [agentInput, setAgentInput] = useState("");
  const [loading, setLoading] = useState(true);
  const [sendingMsg, setSendingMsg] = useState(false);
  const [resummarizing, setResummarizing] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [assignedAgentName, setAssignedAgentName] = useState("Christian (Support)");
  const [showInfoSidebar, setShowInfoSidebar] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const fetchHandovers = async () => {
    try {
      const res = await fetch("/api/support/handovers", {
        headers: { Accept: "application/json" },
      });
      const contentType = res.headers.get("content-type");
      if (res.ok && contentType && contentType.includes("application/json")) {
        const data = await res.json();
        setHandovers(data);
        if (!selectedId && data.length > 0) {
          setSelectedId(data[0].id);
        }
      }
    } catch (err) {
      console.error("Failed to fetch handovers:", err);
    } finally {
      setLoading(false);
    }
  };

  const sendAgentHeartbeat = async () => {
    try {
      await fetch("/api/support/agent-heartbeat", { method: "POST" });
    } catch (err) {
      console.error("Failed to send agent heartbeat:", err);
    }
  };

  useEffect(() => {
    fetchHandovers();
    sendAgentHeartbeat();
    const interval = setInterval(fetchHandovers, 4000);
    const heartbeatInterval = setInterval(sendAgentHeartbeat, 15000);
    return () => {
      clearInterval(interval);
      clearInterval(heartbeatInterval);
    };
  }, []);

  const selectedHandover = handovers.find((h) => h.id === selectedId) || null;

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [selectedHandover?.messages]);

  const handleSendMessage = async (textToSend?: string) => {
    const msgText = textToSend || agentInput;
    if (!msgText.trim() || !selectedHandover) return;

    setSendingMsg(true);
    try {
      const res = await fetch(`/api/support/handovers/${selectedHandover.id}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sender: "agent",
          senderName: assignedAgentName,
          content: msgText,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setHandovers((prev) =>
          prev.map((h) => (h.id === data.handover.id ? data.handover : h))
        );
        if (!textToSend) setAgentInput("");
      }
    } catch (err) {
      console.error("Failed to send message:", err);
    } finally {
      setSendingMsg(false);
    }
  };

  const handleUpdateStatus = async (status: "pending" | "active" | "resolved") => {
    if (!selectedHandover) return;

    try {
      const res = await fetch(`/api/support/handovers/${selectedHandover.id}/status`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status,
          assignedAgent: status === "active" ? assignedAgentName : selectedHandover.assignedAgent,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setHandovers((prev) =>
          prev.map((h) => (h.id === data.handover.id ? data.handover : h))
        );
      }
    } catch (err) {
      console.error("Failed to update status:", err);
    }
  };

  const handleResummarize = async () => {
    if (!selectedHandover) return;
    setResummarizing(true);
    try {
      const res = await fetch(`/api/support/handovers/${selectedHandover.id}/resummarize`, {
        method: "POST",
      });
      if (res.ok) {
        const data = await res.json();
        setHandovers((prev) =>
          prev.map((h) => (h.id === data.handover.id ? data.handover : h))
        );
      }
    } catch (err) {
      console.error("Failed to resummarize:", err);
    } finally {
      setResummarizing(false);
    }
  };

  const handleDeleteHandover = async (idToDelete: string) => {
    if (!window.confirm(`Är du säker på att du vill radera chatt ${idToDelete}?`)) return;

    try {
      const res = await fetch(`/api/support/handovers/${idToDelete}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setHandovers((prev) => prev.filter((h) => h.id !== idToDelete));
        if (selectedId === idToDelete) {
          const remaining = handovers.filter((h) => h.id !== idToDelete);
          setSelectedId(remaining.length > 0 ? remaining[0].id : null);
        }
      }
    } catch (err) {
      console.error("Failed to delete handover:", err);
    }
  };

  const handleDownloadTranscript = () => {
    if (!selectedHandover) return;
    const lines = [
      `TJÅKKO SKOBUTIK - KUNDSUPPORTCHATT TRANSKRIPT`,
      `=============================================`,
      `Chatt ID: ${selectedHandover.id}`,
      `Kund: ${selectedHandover.customerName} (${selectedHandover.customerEmail || 'Ingen e-post'})`,
      `Status: ${selectedHandover.status.toUpperCase()}`,
      `Skapad: ${new Date(selectedHandover.createdAt).toLocaleString("sv-SE")}`,
      `AI-Sammanfattning: ${selectedHandover.summary}`,
      `---------------------------------------------`,
      ``,
      ...selectedHandover.messages.map(
        (m) => `[${new Date(m.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}] ${m.senderName || m.sender}: ${m.content}`
      ),
    ];

    const element = document.createElement("a");
    const file = new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" });
    element.href = URL.createObjectURL(file);
    element.download = `tjakko-chatt-${selectedHandover.id}.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  // Helper to extract key topics for tags in list view
  const extractTopicTags = (handover: ChatHandover) => {
    const text = (handover.summary + " " + handover.messages.map(m => m.content).join(" ")).toLowerCase();
    const tags: string[] = [];

    if (text.includes("m77") || text.includes("feltstøvel")) tags.push("M77 Känga");
    if (text.includes("realfoot") || text.includes("shapen") || text.includes("barfota")) tags.push("Barfotaskor");
    if (text.includes("leverans") || text.includes("fjärrlager") || text.includes("lager")) tags.push("Leveranstid");
    if (text.includes("storlek") || text.includes("mått") || text.includes("cm")) tags.push("Storlek");
    if (text.includes("retur") || text.includes("byte") || text.includes("tjk-")) tags.push("Retur/Byte");
    if (text.includes("känga") || text.includes("lundhags")) tags.push("Fjällkängor");

    return tags.slice(0, 3);
  };

  // Filter & Sort
  const filteredHandovers = handovers.filter((h) => {
    const matchesFilter =
      filterStatus === "all" ? true : h.status === filterStatus;
    const matchesQuery =
      h.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (h.customerEmail && h.customerEmail.toLowerCase().includes(searchQuery.toLowerCase())) ||
      h.summary.toLowerCase().includes(searchQuery.toLowerCase()) ||
      h.id.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesQuery;
  }).sort((a, b) => {
    if (sortBy === "updated") {
      return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
    }
    if (sortBy === "waiting") {
      // Pending first, then oldest created
      if (a.status === "pending" && b.status !== "pending") return -1;
      if (a.status !== "pending" && b.status === "pending") return 1;
      return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
    }
    if (sortBy === "oldest") {
      return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
    }
    return 0;
  });

  const pendingCount = handovers.filter((h) => h.status === "pending").length;
  const activeCount = handovers.filter((h) => h.status === "active").length;
  const resolvedCount = handovers.filter((h) => h.status === "resolved").length;

  const quickSnippets = [
    "👋 Hej! Jag har läst igenom ert samtal med AI-assistenten och hjälper dig gärna vidare.",
    "📦 Jag har kontrollerat lagersaldot i storlek 43 och reserverat kängorna åt dig.",
    "⏱️ Leveranstiden från vårt TJÅKKO-lager är 1-2 arbetsdagar, medan Fjärrlager tar 5-7 arbetsdagar.",
    "✅ Jag har nu uppdaterat din förfrågan och bekräftat ordern.",
    "👍 Finns det några fler frågor om passform, storlekstabell eller leverans jag kan svara på?",
  ];

  return (
    <div className="bg-white rounded-3xl border border-natural-border shadow-xs overflow-hidden flex flex-col md:flex-row min-h-[720px]">
      {/* Left Panel: Chat Sessions Manager & List */}
      <div className="w-full md:w-80 lg:w-96 border-b md:border-b-0 md:border-r border-natural-border flex flex-col bg-natural-aside/20 shrink-0">
        {/* Header & Controls */}
        <div className="p-4 border-b border-natural-border space-y-3 bg-white">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <MessageSquare className="h-5 w-5 text-natural-primary" />
              <h3 className="font-display font-extrabold text-sm text-natural-text-heading">
                Direktchattar & Historik
              </h3>
            </div>
            <button
              onClick={fetchHandovers}
              className="p-1.5 rounded-lg text-natural-text-secondary hover:text-natural-primary hover:bg-natural-aside transition"
              title="Uppdatera chattlista"
            >
              <RefreshCw className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Search Box */}
          <div className="relative">
            <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-natural-text-secondary" />
            <input
              type="text"
              placeholder="Sök namn, känga, M77, ordernr..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 rounded-xl border border-natural-border bg-natural-aside/40 text-xs focus:bg-white focus:outline-none focus:ring-1 focus:ring-natural-primary"
            />
          </div>

          {/* Filter Status Tabs */}
          <div className="grid grid-cols-4 gap-1 p-1 bg-natural-aside/60 rounded-xl text-[11px] font-bold">
            <button
              onClick={() => setFilterStatus("all")}
              className={`py-1 rounded-lg transition cursor-pointer text-center ${
                filterStatus === "all"
                  ? "bg-white text-natural-primary shadow-2xs"
                  : "text-natural-text-secondary hover:text-natural-text-heading"
              }`}
            >
              Alla ({handovers.length})
            </button>
            <button
              onClick={() => setFilterStatus("pending")}
              className={`py-1 rounded-lg transition cursor-pointer text-center flex items-center justify-center gap-1 ${
                filterStatus === "pending"
                  ? "bg-amber-600 text-white shadow-2xs"
                  : "text-amber-800 hover:bg-amber-100/50"
              }`}
            >
              <span>Väntar</span>
              <span className="px-1 py-0.2 rounded-full bg-amber-200 text-amber-900 text-[9px]">
                {pendingCount}
              </span>
            </button>
            <button
              onClick={() => setFilterStatus("active")}
              className={`py-1 rounded-lg transition cursor-pointer text-center flex items-center justify-center gap-1 ${
                filterStatus === "active"
                  ? "bg-blue-600 text-white shadow-2xs"
                  : "text-blue-800 hover:bg-blue-100/50"
              }`}
            >
              <span>Aktiva</span>
              <span className="px-1 py-0.2 rounded-full bg-blue-200 text-blue-900 text-[9px]">
                {activeCount}
              </span>
            </button>
            <button
              onClick={() => setFilterStatus("resolved")}
              className={`py-1 rounded-lg transition cursor-pointer text-center flex items-center justify-center gap-1 ${
                filterStatus === "resolved"
                  ? "bg-emerald-700 text-white shadow-2xs"
                  : "text-emerald-800 hover:bg-emerald-100/50"
              }`}
            >
              <span>Lösta</span>
              <span className="px-1 py-0.2 rounded-full bg-emerald-200 text-emerald-900 text-[9px]">
                {resolvedCount}
              </span>
            </button>
          </div>

          {/* Sort Selector */}
          <div className="flex items-center justify-between text-[11px] text-natural-text-secondary pt-1 font-mono">
            <span>Sortering:</span>
            <select
              value={sortBy}
              onChange={(e: any) => setSortBy(e.target.value)}
              className="bg-transparent border-none text-natural-primary font-bold focus:outline-none cursor-pointer text-[11px]"
            >
              <option value="updated">Senaste aktivitet</option>
              <option value="waiting">Längst väntetid först</option>
              <option value="oldest">Äldsta först</option>
            </select>
          </div>
        </div>

        {/* Sessions Scrollable List */}
        <div className="flex-1 overflow-y-auto divide-y divide-natural-border/50 max-h-[580px]">
          {filteredHandovers.length === 0 ? (
            <div className="p-8 text-center text-xs text-natural-text-secondary space-y-2">
              <MessageSquare className="h-8 w-8 text-natural-border mx-auto" />
              <p>Inga chattar matchar ditt filter eller sökning.</p>
            </div>
          ) : (
            filteredHandovers.map((h) => {
              const isSelected = h.id === selectedId;
              const isPending = h.status === "pending";
              const isActive = h.status === "active";
              const isResolved = h.status === "resolved";
              const tags = extractTopicTags(h);

              return (
                <div
                  key={h.id}
                  onClick={() => setSelectedId(h.id)}
                  className={`p-3.5 transition cursor-pointer flex flex-col space-y-2 relative group ${
                    isSelected
                      ? "bg-natural-primary/10 border-l-4 border-natural-primary"
                      : "hover:bg-white"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className={`h-8 w-8 rounded-full flex items-center justify-center font-bold text-xs uppercase ${
                        isPending ? "bg-amber-100 text-amber-900 border border-amber-300" :
                        isActive ? "bg-blue-100 text-blue-900 border border-blue-300" :
                        "bg-emerald-100 text-emerald-900 border border-emerald-300"
                      }`}>
                        {h.customerName.charAt(0) || "K"}
                      </div>
                      <div>
                        <h4 className="font-bold text-xs text-natural-text-heading truncate max-w-[130px]">
                          {h.customerName}
                        </h4>
                        <p className="text-[10px] text-natural-text-secondary truncate max-w-[130px] font-mono">
                          {h.customerEmail || h.id}
                        </p>
                      </div>
                    </div>

                    <div className="text-right flex flex-col items-end gap-1">
                      <span className="text-[10px] text-natural-text-secondary font-mono">
                        {new Date(h.lastMessageAt || h.createdAt).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                      {isPending && (
                        <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-amber-100 text-amber-800 border border-amber-300 animate-pulse">
                          Väntar
                        </span>
                      )}
                      {isActive && (
                        <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-blue-100 text-blue-800 border border-blue-300">
                          Aktiv
                        </span>
                      )}
                      {isResolved && (
                        <span className="px-1.5 py-0.5 rounded text-[9px] font-medium bg-emerald-100 text-emerald-800 border border-emerald-200">
                          Löst
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Topic Tag Badges */}
                  {tags.length > 0 && (
                    <div className="flex items-center gap-1 flex-wrap">
                      {tags.map((t, idx) => (
                        <span
                          key={idx}
                          className="px-1.5 py-0.2 rounded bg-natural-primary/10 text-natural-primary text-[9px] font-bold font-mono"
                        >
                          #{t}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Summary Preview Snippet */}
                  <p className="text-[11px] text-natural-text-secondary line-clamp-2 leading-tight bg-white/70 p-1.5 rounded-lg border border-natural-border/40 font-sans">
                    <span className="font-semibold text-natural-primary">AI: </span>
                    {h.summary}
                  </p>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Right Main Active Chat View */}
      {selectedHandover ? (
        <div className="flex-1 flex flex-col bg-white overflow-hidden">
          {/* Top Bar Navigation & Actions */}
          <div className="p-4 border-b border-natural-border flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-natural-aside/20">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-natural-primary text-white flex items-center justify-center font-bold text-sm shadow-2xs">
                {selectedHandover.customerName.charAt(0) || "K"}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-extrabold text-sm text-natural-text-heading">
                    {selectedHandover.customerName}
                  </h3>
                  {selectedHandover.status === "pending" && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-300 animate-pulse">
                      Väntar i kön
                    </span>
                  )}
                  {selectedHandover.status === "active" && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-800 border border-blue-300">
                      Aktiv chatt ({selectedHandover.assignedAgent || 'Agent'})
                    </span>
                  )}
                  {selectedHandover.status === "resolved" && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">
                      Avslutad / Löst
                    </span>
                  )}
                </div>
                <p className="text-xs text-natural-text-secondary flex items-center gap-2 mt-0.5 font-mono">
                  <span>{selectedHandover.customerEmail || "E-post saknas"}</span>
                  <span>•</span>
                  <span>ID: {selectedHandover.id}</span>
                </p>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center gap-2 flex-wrap">
              {selectedHandover.status !== "active" && (
                <button
                  onClick={() => handleUpdateStatus("active")}
                  className="px-3 py-1.5 rounded-xl bg-natural-primary text-white text-xs font-bold shadow-2xs hover:opacity-90 transition flex items-center gap-1.5 cursor-pointer"
                >
                  <MessageSquare className="h-3.5 w-3.5" />
                  <span>Ta över chatt</span>
                </button>
              )}

              {selectedHandover.status !== "resolved" ? (
                <button
                  onClick={() => handleUpdateStatus("resolved")}
                  className="px-3 py-1.5 rounded-xl bg-emerald-700 text-white text-xs font-bold shadow-2xs hover:bg-emerald-800 transition flex items-center gap-1.5 cursor-pointer"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>Markera som löst</span>
                </button>
              ) : (
                <button
                  onClick={() => handleUpdateStatus("active")}
                  className="px-3 py-1.5 rounded-xl bg-stone-200 text-stone-800 text-xs font-semibold hover:bg-stone-300 transition flex items-center gap-1.5 cursor-pointer"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  <span>Återöppna</span>
                </button>
              )}

              <button
                onClick={handleDownloadTranscript}
                className="p-1.5 rounded-xl border border-natural-border bg-white hover:bg-natural-aside text-natural-text-secondary transition"
                title="Ladda ner samtalshistorik som textfil"
              >
                <Download className="h-4 w-4" />
              </button>

              <button
                onClick={() => handleDeleteHandover(selectedHandover.id)}
                className="p-1.5 rounded-xl border border-red-200 bg-red-50 hover:bg-red-100 text-red-700 transition"
                title="Radera chatt från historiken"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* AI Smart Summary Card Banner (Powered by Gemini) */}
          <div className="p-4 bg-gradient-to-r from-amber-50 to-orange-50/60 border-b border-amber-200/80 flex flex-col space-y-2">
            <div className="flex items-center justify-between text-xs font-extrabold text-amber-950">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-amber-600" />
                <span>AI-Sammanfattning & Ämnesanalys (Gemini)</span>
              </div>
              <button
                onClick={handleResummarize}
                disabled={resummarizing}
                className="px-2.5 py-1 rounded-lg bg-amber-200/80 hover:bg-amber-300 text-amber-950 text-[11px] font-bold transition flex items-center gap-1 border border-amber-300 cursor-pointer disabled:opacity-50"
                title="Generera en ny uppdaterad AI-sammanfattning baserad på alla senaste meddelanden"
              >
                <RefreshCw className={`h-3 w-3 ${resummarizing ? "animate-spin" : ""}`} />
                <span>{resummarizing ? "Analyserar..." : "Uppdatera AI-analys"}</span>
              </button>
            </div>

            <p className="text-xs text-amber-950 leading-relaxed font-sans font-medium bg-white/70 p-2.5 rounded-xl border border-amber-200/60 shadow-2xs">
              {selectedHandover.summary}
            </p>

            {selectedHandover.reason && (
              <div className="flex items-center justify-between text-[11px] text-amber-900 font-mono">
                <span><strong>Eskaleringsorsak:</strong> {selectedHandover.reason}</span>
                <span className="text-[10px] text-amber-700">Skapad: {new Date(selectedHandover.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
              </div>
            )}
          </div>

          {/* Chat Messages Log */}
          <div className="flex-1 p-4 overflow-y-auto space-y-4 bg-slate-50/50 max-h-[400px]">
            {selectedHandover.messages.map((m) => {
              const isUser = m.sender === "user";
              const isAssistant = m.sender === "assistant";
              const isAgent = m.sender === "agent";

              return (
                <div
                  key={m.id}
                  className={`flex items-start gap-2.5 ${
                    isAgent ? "flex-row-reverse" : "flex-row"
                  }`}
                >
                  {/* Avatar */}
                  <div
                    className={`h-7 w-7 rounded-full flex items-center justify-center shrink-0 text-xs font-bold shadow-2xs ${
                      isAgent
                        ? "bg-natural-primary text-white"
                        : isAssistant
                        ? "bg-purple-600 text-white"
                        : "bg-stone-300 text-stone-800"
                    }`}
                  >
                    {isAgent ? (
                      <User className="h-3.5 w-3.5" />
                    ) : isAssistant ? (
                      <Bot className="h-3.5 w-3.5" />
                    ) : (
                      <User className="h-3.5 w-3.5" />
                    )}
                  </div>

                  {/* Message Bubble */}
                  <div
                    className={`max-w-[80%] rounded-2xl p-3 shadow-2xs text-xs space-y-1 ${
                      isAgent
                        ? "bg-natural-primary text-white rounded-tr-none"
                        : isAssistant
                        ? "bg-purple-50 text-purple-950 border border-purple-200/80 rounded-tl-none"
                        : "bg-white text-stone-900 border border-stone-200/80 rounded-tl-none"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3 text-[10px] font-semibold opacity-80">
                      <span>{m.senderName || (isAgent ? "Supportagent" : isAssistant ? "AI Kundsupport" : selectedHandover.customerName)}</span>
                      <span className="font-mono text-[9px]">
                        {new Date(m.timestamp).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>

                    <p className="whitespace-pre-wrap leading-relaxed font-sans">
                      {m.content}
                    </p>
                  </div>
                </div>
              );
            })}
            <div ref={messagesEndRef} />
          </div>

          {/* Agent Reply Bar & Quick Snippets */}
          <div className="p-3 border-t border-natural-border bg-white space-y-2">
            {/* Quick Answer Snippets */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-[11px] no-scrollbar">
              <span className="text-[10px] font-bold text-natural-text-secondary uppercase tracking-wider shrink-0 mr-1 font-mono">
                Snabbmallar:
              </span>
              {quickSnippets.map((snip, i) => (
                <button
                  key={i}
                  onClick={() => handleSendMessage(snip)}
                  className="px-2.5 py-1 rounded-full bg-natural-aside hover:bg-natural-primary hover:text-white border border-natural-border text-natural-text-secondary text-[11px] whitespace-nowrap transition cursor-pointer"
                >
                  {snip.length > 35 ? snip.slice(0, 35) + "..." : snip}
                </button>
              ))}
            </div>

            {/* Input Form */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendMessage();
              }}
              className="flex items-center gap-2"
            >
              <input
                type="text"
                placeholder="Skriv ditt svar till kunden i direktchatten..."
                value={agentInput}
                onChange={(e) => setAgentInput(e.target.value)}
                className="flex-1 px-4 py-2.5 rounded-2xl border border-natural-border bg-natural-aside/30 text-xs focus:bg-white focus:outline-none focus:ring-1 focus:ring-natural-primary font-sans"
              />
              <button
                type="submit"
                disabled={!agentInput.trim() || sendingMsg}
                className="px-4 py-2.5 rounded-2xl bg-natural-primary text-white text-xs font-bold hover:opacity-90 disabled:opacity-50 transition flex items-center gap-1.5 shadow-2xs cursor-pointer"
              >
                <span>Skicka</span>
                <Send className="h-3.5 w-3.5" />
              </button>
            </form>
          </div>
        </div>
      ) : (
        <div className="flex-1 p-12 flex flex-col items-center justify-center text-center space-y-3 text-natural-text-secondary">
          <MessageSquare className="h-10 w-10 text-natural-border" />
          <p className="text-xs">Välj en chatt i historiklistan till vänster för att granska eller svara.</p>
        </div>
      )}
    </div>
  );
}
