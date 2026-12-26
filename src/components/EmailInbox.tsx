import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Mail, Search, Filter, RefreshCw, Send, CheckCircle2, AlertTriangle,
  Sparkles, Check, X, ShieldAlert, Clock, ShoppingBag, BookOpen,
  ChevronRight, HelpCircle, FileText, ArrowRight, CornerDownLeft, Play,
  ExternalLink, User, MessageSquare, Flame, Trash2, Heart, Smile, Meh, Frown,
  StickyNote, Plus, UserCheck, Tag, Layers, Flag, UserPlus,
  Maximize2, Minimize2
} from "lucide-react";
import { MailThread, EmailMessage, EmailDraft, Order, FAQEntry, PolicyText, HistoricalReply, InternalNote, EmailThreadStatus } from "../types";
import SupportAnalyticsView from "./SupportAnalyticsView";
import AIGuardrailsView from "./AIGuardrailsView";
import KnowledgeBaseManagerView from "./KnowledgeBaseManagerView";

const CANNED_RESPONSES = [
  {
    id: "return-portal",
    title: "Retur & Byte (Digital Portal & QR-kod)",
    content: "Hej!\n\nTack för att du kontaktar Tjåkko! Du hanterar din retur eller ditt byte snabbt och enkelt via vår digitala portal på https://tjakko.returnflows.com.\n\nLogga in med ditt ordernummer och din e-postadress. När registreringen är klar får du en QR-kod till din e-post – den visar du bara hos ditt PostNord-ombud så skriver de ut fraktsedeln direkt helt kostnadsfritt.\n\nHör gärna av dig om du har några frågor under tiden!\n\nVänliga hälsningar,\nTjåkko Kundservice"
  },
  {
    id: "sizing-sarek",
    title: "Storlek & Passform (Mätning & Rekommendation)",
    content: "Hej!\n\nTack för din förfrågan om våra skor! För att hitta helt rätt storlek rekommenderar vi att du mäter din fot i millimeter (ställ häl mot vägg och mät till längsta tån).\n\nFör våra barfota- och löparskor som Shapen Vibin' rekommenderar vi ca 5–8 mm rörelsemarginal framför tårna. Om din fot mäter t.ex. 268 mm ger storlek 42 (innermått 273 mm) en perfekt och bekväm passform.\n\nHör av dig om du vill att vi dubbelkollar ditt fotmått!\n\nVänliga hälsningar,\nTjåkko Kundservice"
  },
  {
    id: "shipping-update",
    title: "Leveransbesked (Fjärrlager vs Östersund)",
    content: "Hej!\n\nTack för din förfrågan angående din leverans. Artiklar som skickas från vårt huvudlager i Östersund packas normalt inom 24 timmar (1-2 dagars leveranstid). Varor från fjärrlager tar vanligtvis 5-7 arbetsdagar.\n\nDu hittar din spårningslänk från PostNord i ditt bekräftelsemail. Tveka inte att höra av dig om du behöver ytterligare hjälp!\n\nVänliga hälsningar,\nTjåkko Kundservice"
  },
  {
    id: "claim-instruction",
    title: "Reklamationsinstruktion (Bilder & Ersättning)",
    content: "Hej!\n\nVi beklagar verkligen att produkten inte motsvarade dina förväntningar eller att en defekt uppstått. Vi ska självklart se till att lösa detta för dig omgående!\n\nVänligen svara på detta e-postmeddelande med 1-2 bilder på skadan samt ditt ordernummer. Så fort vi granskat bilderna skickar vi en fri returskyddssedel samt förbereder ersättningspar eller återbetalning.\n\nMed vänlig hälsning,\nTjåkko Kundservice"
  }
];

export default function EmailInbox() {
  // Inbox listing & selected states
  const [threads, setThreads] = useState<MailThread[]>([]);
  const [selectedThreadId, setSelectedThreadId] = useState<string | null>(null);
  const [selectedThreadDetail, setSelectedThreadDetail] = useState<{
    thread: MailThread;
    messages: EmailMessage[];
    draft: EmailDraft | null;
    linkedOrder: Order | null;
    relevantFAQs: FAQEntry[];
    relevantPolicies: PolicyText[];
    relevantHistory: HistoricalReply[];
    notes?: InternalNote[];
  } | null>(null);

  // Top Workspace Module Tab
  const [workspaceTab, setWorkspaceTab] = useState<"inbox" | "guardrails" | "analytics" | "knowledge">("inbox");

  // Fullscreen view toggle
  const [isFullScreenTicket, setIsFullScreenTicket] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isFullScreenTicket) {
        setIsFullScreenTicket(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isFullScreenTicket]);

  // Filter & search states
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [urgencyFilter, setUrgencyFilter] = useState<string>("all");
  const [sentimentFilter, setSentimentFilter] = useState<string>("all");
  const [handlingFilter, setHandlingFilter] = useState<"all" | "easy" | "hard">("all");

  // Response mode tab & custom direct response composer
  const [replyTab, setReplyTab] = useState<"ai_draft" | "direct_reply">("ai_draft");
  const [customReplyContent, setCustomReplyContent] = useState("");
  const [targetReplyStatus, setTargetReplyStatus] = useState<EmailThreadStatus>("pending_customer");
  const [replyAuthor, setReplyAuthor] = useState("Christian (Tjåkko Support)");
  const [changingStatus, setChangingStatus] = useState(false);

  // Edit / AI instructions states
  const [draftContent, setDraftContent] = useState("");
  const [regenInstructions, setRegenInstructions] = useState("");

  // Internal Notes states
  const [newNoteContent, setNewNoteContent] = useState("");
  const [noteAuthor, setNoteAuthor] = useState("Christian (Tjåkko Support)");
  const [addingNote, setAddingNote] = useState(false);
  const [deletingNoteId, setDeletingNoteId] = useState<string | null>(null);

  // Loading & status flags
  const [loadingThreads, setLoadingThreads] = useState(false);
  const [loadingDetails, setLoadingDetails] = useState(false);
  const [fetchingEmails, setFetchingEmails] = useState(false);
  const [savingDraft, setSavingDraft] = useState(false);
  const [sendingEmail, setSendingEmail] = useState(false);
  const [regeneratingDraft, setRegeneratingDraft] = useState(false);
  const [simulating, setSimulating] = useState(false);

  // Success / Error toast states
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Connection Info (Loopia IMAP/SMTP)
  const [emailConfig, setEmailConfig] = useState({
    username: "info@tjakko.se",
    lastStatus: "not_configured"
  });

  // Simulator template wizard state
  const [showSimulatorModal, setShowSimulatorModal] = useState(false);
  const [showReconcileModal, setShowReconcileModal] = useState(false);
  const [reconciling, setReconciling] = useState(false);
  const [reconcileResult, setReconcileResult] = useState<any>(null);
  const [simSenderName, setSimSenderName] = useState("Christian Hornebrant");
  const [simSenderEmail, setSimSenderEmail] = useState("christian.hornebrant@gmail.com");
  const [simSubject, setSimSubject] = useState("Fråga om barfotaskor & storlek för Sarek");
  const [simContent, setSimContent] = useState(
    "Hejsan Tjåkko-teamet!\n\nJag funderar på att beställa era Tjåkko Sarek Trail Runners men är lite osäker gällande barfotaskor och storlekar. Jag springer vanligtvis i ganska väldämpade skor med storlek 43 (mäter mina fötter till ungefär 268 mm). Ska jag ta storlek 43 här med eller ska man gå efter något annat mått?\n\nOch hur är det att springa i barfotaskor om man är helt van vid tjocka dämpade sulor? Får man ont i fötterna direkt?\n\nMvh,\nChristian"
  );

  // Hook to fetch threads and configuration on mount
  useEffect(() => {
    fetchThreads();
    fetchEmailConfig();
  }, []);

  // Hook to fetch detailed email thread content when selected thread changes
  useEffect(() => {
    if (selectedThreadId) {
      fetchThreadDetails(selectedThreadId);
    } else {
      setSelectedThreadDetail(null);
      setDraftContent("");
    }
  }, [selectedThreadId]);

  const fetchThreads = async () => {
    setLoadingThreads(true);
    try {
      const res = await fetch("/api/email-threads", {
        headers: { "x-admin-pin": "1928" }
      });
      if (res.ok) {
        const data = await res.json();
        setThreads(data);
        
        // Auto-select first thread if nothing is selected and threads are returned
        if (data.length > 0 && !selectedThreadId) {
          setSelectedThreadId(data[0].id);
        }
      } else {
        showError("Det gick inte att hämta e-posttrådar från servern.");
      }
    } catch (err: any) {
      showError(`Nätverksfel vid hämtning av trådar: ${err.message}`);
    } finally {
      setLoadingThreads(false);
    }
  };

  const fetchEmailConfig = async () => {
    try {
      const res = await fetch("/api/email-config", {
        headers: { "x-admin-pin": "1928" }
      });
      if (res.ok) {
        const data = await res.json();
        setEmailConfig({
          username: data.username || "info@tjakko.se",
          lastStatus: data.lastStatus || "not_configured"
        });
      }
    } catch (err) {
      console.error("Error fetching email configuration:", err);
    }
  };

  const fetchThreadDetails = async (id: string) => {
    setLoadingDetails(true);
    try {
      const res = await fetch(`/api/email-threads/${id}`, {
        headers: { "x-admin-pin": "1928" }
      });
      if (res.ok) {
        const data = await res.json();
        setSelectedThreadDetail(data);
        if (data.draft) {
          setDraftContent(data.draft.content);
        } else {
          setDraftContent("");
        }
      } else {
        showError("Det gick inte att ladda detaljer för det valda mailet.");
      }
    } catch (err: any) {
      showError(`Fel vid laddning av e-postdetaljer: ${err.message}`);
    } finally {
      setLoadingDetails(false);
    }
  };

  const handleFetchEmails = async () => {
    setFetchingEmails(true);
    try {
      const res = await fetch("/api/email-threads/fetch", { method: "POST" });
      const data = await res.json();
      if (res.ok) {
        showSuccess(data.message || "E-post hämtad framgångsrikt!");
        fetchThreads();
      } else {
        showError(data.error || "Det gick inte att hämta e-post från Loopia IMAP.");
      }
    } catch (err: any) {
      showError(`Internt fel vid hämtning av e-post: ${err.message}`);
    } finally {
      setFetchingEmails(false);
    }
  };

  const handleReconcileEmails = async () => {
    setReconciling(true);
    setShowReconcileModal(true);
    setReconcileResult(null);
    try {
      const res = await fetch("/api/email-threads/reconcile", { method: "POST" });
      const data = await res.json();
      if (res.ok) {
        setReconcileResult(data);
        if (data.reconciledCount > 0) {
          showSuccess(data.details || `Robusthetsanalys klar: Återställde ${data.reconciledCount} saknade mail!`);
          fetchThreads();
        }
      } else {
        showError(data.error || "Kunde inte köra robusthetsanalys.");
      }
    } catch (err: any) {
      showError(`Robusthetsfel vid synkronisering: ${err.message}`);
    } finally {
      setReconciling(false);
    }
  };

  const handleSaveDraft = async () => {
    if (!selectedThreadId) return;
    setSavingDraft(true);
    try {
      const res = await fetch(`/api/email-threads/${selectedThreadId}/draft`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: draftContent }),
      });
      if (res.ok) {
        showSuccess("Ändringarna i utkastet har sparats.");
        fetchThreadDetails(selectedThreadId);
        fetchThreads(); // refresh statuses
      } else {
        const data = await res.json();
        showError(data.error || "Det gick inte att spara utkastet.");
      }
    } catch (err: any) {
      showError(`Internt fel vid sparning: ${err.message}`);
    } finally {
      setSavingDraft(false);
    }
  };

  const handleAddNote = async () => {
    if (!selectedThreadId || !newNoteContent.trim()) return;
    setAddingNote(true);
    try {
      const res = await fetch(`/api/email-threads/${selectedThreadId}/notes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          content: newNoteContent,
          author: noteAuthor || "Supportagent"
        })
      });
      if (res.ok) {
        showSuccess("Intern anteckning har sparats i databasen.");
        setNewNoteContent("");
        fetchThreadDetails(selectedThreadId);
      } else {
        const data = await res.json();
        showError(data.error || "Kunde inte spara anteckningen.");
      }
    } catch (err: any) {
      showError(`Fel vid sparande av anteckning: ${err.message}`);
    } finally {
      setAddingNote(false);
    }
  };

  const handleDeleteNote = async (noteId: string) => {
    if (!selectedThreadId) return;
    setDeletingNoteId(noteId);
    try {
      const res = await fetch(`/api/email-threads/${selectedThreadId}/notes/${noteId}`, {
        method: "DELETE"
      });
      if (res.ok) {
        showSuccess("Anteckningen har raderats.");
        fetchThreadDetails(selectedThreadId);
      } else {
        const data = await res.json();
        showError(data.error || "Kunde inte radera anteckningen.");
      }
    } catch (err: any) {
      showError(`Fel vid radering av anteckning: ${err.message}`);
    } finally {
      setDeletingNoteId(null);
    }
  };

  const handleRegenerateDraft = async () => {
    if (!selectedThreadId) return;
    setRegeneratingDraft(true);
    try {
      const res = await fetch(`/api/email-threads/${selectedThreadId}/regenerate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ instructions: regenInstructions }),
      });
      if (res.ok) {
        showSuccess("Svarsförslaget har regenererats av Gemini AI.");
        const data = await res.json();
        setDraftContent(data.draft.content);
        setRegenInstructions("");
        fetchThreadDetails(selectedThreadId);
        fetchThreads();
      } else {
        const data = await res.json();
        showError(data.error || "Kunde inte regenerera utkastet.");
      }
    } catch (err: any) {
      showError(`Internt fel vid AI-generering: ${err.message}`);
    } finally {
      setRegeneratingDraft(false);
    }
  };

  const handleApproveAndSend = async () => {
    if (!selectedThreadId) return;
    setSendingEmail(true);
    try {
      // First, save the current text content to make sure any manual edits are included!
      await fetch(`/api/email-threads/${selectedThreadId}/draft`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: draftContent }),
      });

      const res = await fetch(`/api/email-threads/${selectedThreadId}/approve`, {
        method: "POST",
      });
      if (res.ok) {
        showSuccess("Svaret godkändes och skickades framgångsrikt via Loopia SMTP!");
        fetchThreadDetails(selectedThreadId);
        fetchThreads();
      } else {
        const data = await res.json();
        showError(data.error || "Det gick inte att skicka e-posten.");
      }
    } catch (err: any) {
      showError(`Internt sändningsfel: ${err.message}`);
    } finally {
      setSendingEmail(false);
    }
  };

  const handleRejectDraft = async () => {
    if (!selectedThreadId) return;
    try {
      const res = await fetch(`/api/email-threads/${selectedThreadId}/reject`, {
        method: "POST",
      });
      if (res.ok) {
        showSuccess("Utkastet har avvisats och raderats.");
        fetchThreadDetails(selectedThreadId);
        fetchThreads();
      } else {
        showError("Det gick inte att avvisa utkastet.");
      }
    } catch (err: any) {
      showError(`Fel vid avvisning: ${err.message}`);
    }
  };

  const handleFlagManual = async () => {
    if (!selectedThreadId) return;
    try {
      const res = await fetch(`/api/email-threads/${selectedThreadId}/manual`, {
        method: "POST",
      });
      if (res.ok) {
        showSuccess("Ärendet har markerats för helt manuell hantering.");
        fetchThreadDetails(selectedThreadId);
        fetchThreads();
      } else {
        showError("Kunde inte flagga ärendet.");
      }
    } catch (err: any) {
      showError(`Fel vid flaggning: ${err.message}`);
    }
  };

  const handleUpdateStatus = async (
    newStatus: EmailThreadStatus,
    assignedAgent?: string,
    urgency?: "low" | "medium" | "high" | "urgent"
  ) => {
    if (!selectedThreadId) return;
    setChangingStatus(true);
    try {
      const res = await fetch(`/api/email-threads/${selectedThreadId}/status`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: newStatus,
          assignedAgent,
          urgency,
          operator: noteAuthor || "Supportagent"
        })
      });
      if (res.ok) {
        showSuccess(`Ärendestatus uppdaterad till '${newStatus}'.`);
        fetchThreads();
        fetchThreadDetails(selectedThreadId);
      } else {
        const data = await res.json();
        showError(data.error || "Kunde inte uppdatera status.");
      }
    } catch (err: any) {
      showError(`Fel vid statusändring: ${err.message}`);
    } finally {
      setChangingStatus(false);
    }
  };

  const handleSendCustomReply = async () => {
    if (!selectedThreadId || !customReplyContent.trim()) return;
    setSendingEmail(true);
    try {
      const res = await fetch(`/api/email-threads/${selectedThreadId}/send-reply`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          content: customReplyContent,
          targetStatus: targetReplyStatus,
          author: replyAuthor || "Christian (Tjåkko Support)"
        })
      });
      const data = await res.json();
      if (res.ok) {
        showSuccess(`E-postsvar skickades till kunden (${selectedThreadDetail?.thread.externalSender})! Ärendestatus: '${targetReplyStatus}'.`);
        setCustomReplyContent("");
        fetchThreads();
        fetchThreadDetails(selectedThreadId);
      } else {
        showError(data.error || "Kunde inte skicka e-postsvar.");
      }
    } catch (err: any) {
      showError(`Fel vid sändning av e-post: ${err.message}`);
    } finally {
      setSendingEmail(false);
    }
  };

  const handleSimulateEmail = async () => {
    setSimulating(true);
    try {
      const res = await fetch("/api/email-threads/simulate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subject: simSubject,
          content: simContent,
          senderEmail: simSenderEmail,
          senderName: simSenderName,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        showSuccess("E-post till simulator skickad! Gemini klassificerar och skapar utkast nu.");
        setShowSimulatorModal(false);
        fetchThreads();
        if (data.threadId) {
          setSelectedThreadId(data.threadId);
        }
      } else {
        showError(data.error || "Det gick inte att simulera mailet.");
      }
    } catch (err: any) {
      showError(`Fel vid anrop till simulator: ${err.message}`);
    } finally {
      setSimulating(false);
    }
  };

  const applySimulationTemplate = (type: "sizing" | "shipping" | "claim" | "custom") => {
    if (type === "sizing") {
      setSimSenderName("Christian Hornebrant");
      setSimSenderEmail("christian.hornebrant@gmail.com");
      setSimSubject("Fråga om barfotaskor & storlek för Shapen Vibin'");
      setSimContent("Hejsan Tjåkko-teamet!\n\nJag funderar på att beställa era Shapen Vibin' barfotaskor men är lite osäker gällande storlekar. Jag springer vanligtvis i ganska väldämpade skor med storlek 43 (mäter mina fötter till ungefär 268 mm). Ska jag ta storlek 43 här med eller ska man gå efter något annat mått?\n\nOch hur är det att gå/springa i barfotaskor om man är helt van vid tjocka dämpade sulor? Får man ont i fötterna direkt?\n\nMvh,\nChristian");
    } else if (type === "shipping") {
      setSimSenderName("Anna Larsson");
      setSimSenderEmail("anna.larsson@gmail.com");
      setSimSubject("Leveransfråga order #5102");
      setSimContent("Hej på er,\n\nJag ser i min orderbekräftelse för order #5102 att mina nya kängor är markerade som skickade från 'Fjärrlager'. Jag undrar hur lång tid detta tar i vanliga fall? Vi åker på fjällvandring tidigt måndag morgon och jag behöver verkligen skorna till dess. Tror ni att de hinner fram till postombudet innan helgen?\n\nMvh,\nAnna Larsson");
    } else if (type === "claim") {
      setSimSenderName("Kurt Berg");
      setSimSenderEmail("kurt.berg@outlook.com");
      setSimSubject("REKLAMATION: Sulan har spruckit och lossnat");
      setSimContent("Hej!\n\nKöpte ett par Realfoot Trekker High av er för drygt tre månader sedan. Sulan har nu släppt helt i limningen på ena kanten och skon tar in massor av vatten när det är blött ute. Detta måste väl ändå gå på reklamationsrätten? Hur gör jag för att skicka in dessa och få ett nytt par skickat till mig?\n\nKurt Berg\ntfn: 070-1234567");
    } else {
      setSimSenderName("");
      setSimSenderEmail("");
      setSimSubject("");
      setSimContent("");
    }
  };

  const showSuccess = (msg: string) => {
    setSuccessMsg(msg);
    setErrorMsg(null);
    setTimeout(() => setSuccessMsg(null), 4000);
  };

  const showError = (msg: string) => {
    setErrorMsg(msg);
    setSuccessMsg(null);
    setTimeout(() => setErrorMsg(null), 5000);
  };

  const getSentimentEmoji = (sentiment: string) => {
    const s = sentiment.toLowerCase();
    if (s.includes("lugn") || s.includes("nöjd") || s.includes("glad")) return <Smile className="h-4 w-4 text-emerald-600 inline" />;
    if (s.includes("frustrerad") || s.includes("arg") || s.includes("missnöjd")) return <Frown className="h-4 w-4 text-rose-600 inline" />;
    return <Meh className="h-4 w-4 text-amber-500 inline" />;
  };

  const getStatusBadge = (status: string) => {
    const s = status.toLowerCase();
    if (s === "unread") return <span className="bg-blue-100 text-blue-800 border border-blue-200 text-[10px] font-bold px-2 py-0.5 rounded-full font-mono uppercase">Oläst</span>;
    if (s === "in_progress") return <span className="bg-indigo-100 text-indigo-800 border border-indigo-200 text-[10px] font-bold px-2 py-0.5 rounded-full font-mono uppercase">Pågående</span>;
    if (s === "needs_review") return <span className="bg-amber-100 text-amber-800 border border-amber-200 text-[10px] font-bold px-2 py-0.5 rounded-full font-mono uppercase">Granskas</span>;
    if (s === "pending_customer") return <span className="bg-orange-100 text-orange-800 border border-orange-200 text-[10px] font-bold px-2 py-0.5 rounded-full font-mono uppercase">Väntar på kund</span>;
    if (s === "drafted") return <span className="bg-purple-100 text-purple-800 border border-purple-200 text-[10px] font-bold px-2 py-0.5 rounded-full font-mono uppercase">Utkast</span>;
    if (s === "approved") return <span className="bg-emerald-100 text-emerald-800 border border-emerald-200 text-[10px] font-bold px-2 py-0.5 rounded-full font-mono uppercase">Godkänt</span>;
    if (s === "replied") return <span className="bg-emerald-100 text-emerald-800 border border-emerald-300 text-[10px] font-bold px-2 py-0.5 rounded-full font-mono uppercase">Besvarat</span>;
    if (s === "resolved") return <span className="bg-teal-100 text-teal-800 border border-teal-300 text-[10px] font-bold px-2 py-0.5 rounded-full font-mono uppercase">Löst</span>;
    if (s === "closed") return <span className="bg-stone-200 text-stone-700 border border-stone-300 text-[10px] font-bold px-2 py-0.5 rounded-full font-mono uppercase">Stängt</span>;
    if (s === "manual") return <span className="bg-purple-100 text-purple-800 border border-purple-200 text-[10px] font-bold px-2 py-0.5 rounded-full font-mono uppercase">Manuell</span>;
    return <span className="bg-stone-100 text-stone-800 border border-stone-200 text-[10px] font-bold px-2 py-0.5 rounded-full font-mono uppercase">{status}</span>;
  };

  // Derived filter calculations
  const categoriesInThreads = Array.from(new Set(threads.map(t => t.category).filter(Boolean)));
  
  const easyThreadsCount = threads.filter(t => !t.requiresHumanReview).length;
  const hardThreadsCount = threads.filter(t => t.requiresHumanReview).length;

  const filteredThreads = threads.filter(t => {
    // Search query match
    const searchMatch =
      t.subject.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.externalSender.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (t.shortInternalSummary && t.shortInternalSummary.toLowerCase().includes(searchTerm.toLowerCase()));

    // Status filter match
    const statusMatch = statusFilter === "all" || t.status.toLowerCase() === statusFilter.toLowerCase();

    // Category filter match
    const categoryMatch = categoryFilter === "all" || t.category === categoryFilter;

    // Urgency match
    const urgencyMatch = urgencyFilter === "all" || t.urgency === urgencyFilter;

    // Sentiment match
    const sentimentMatch = sentimentFilter === "all" || t.sentiment.toLowerCase().includes(sentimentFilter.toLowerCase());

    // Handling type filter match (Snabbt svar vs Manuell touch)
    let handlingMatch = true;
    if (handlingFilter === "easy") {
      handlingMatch = !t.requiresHumanReview;
    } else if (handlingFilter === "hard") {
      handlingMatch = t.requiresHumanReview;
    }

    return searchMatch && statusMatch && categoryMatch && urgencyMatch && sentimentMatch && handlingMatch;
  });

  return (
    <div className="space-y-6">
      {/* Header Info Panel */}
      <div className="bg-white rounded-3xl border border-[#e5e5dd] shadow-sm p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-[#4d5139]/10 rounded-2xl">
              <Mail className="h-5 w-5 text-[#4d5139]" />
            </div>
            <h2 className="font-sans font-bold text-xl text-[#2a2c1e] tracking-tight">Helpdesk & Support Workspace</h2>
          </div>
          <p className="text-xs text-stone-500 font-sans max-w-xl leading-relaxed">
            Inspirerad av Freshdesk, Gorgias & Re:amaze. Granska, ändra och godkänn AI-genererade svarsförslag för inkommande kundmail till <span className="font-semibold text-[#4d5139]">{emailConfig.username}</span>.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            onClick={handleReconcileEmails}
            disabled={reconciling}
            className="bg-stone-50 hover:bg-stone-100 disabled:opacity-50 text-stone-700 text-xs font-bold px-3.5 py-2 rounded-xl transition flex items-center gap-2 cursor-pointer border border-[#e5e5dd] shadow-xs"
          >
            <ShieldAlert className={`h-3.5 w-3.5 ${reconciling ? "animate-pulse text-amber-500" : "text-stone-500"}`} />
            {reconciling ? "Analyserar..." : "Robusthet"}
          </button>

          <button
            onClick={() => setShowSimulatorModal(true)}
            className="bg-[#c5c8a9] hover:bg-[#b0b393] text-[#2a2c1e] text-xs font-bold px-3.5 py-2 rounded-xl transition flex items-center gap-2 cursor-pointer border border-[#c5c8a9]/20 shadow-xs"
          >
            <Play className="h-3.5 w-3.5" />
            Simulator
          </button>

          <button
            onClick={handleFetchEmails}
            disabled={fetchingEmails}
            className="bg-[#4d5139] hover:bg-[#3d412d] disabled:opacity-50 text-white text-xs font-bold px-4 py-2 rounded-xl transition flex items-center gap-2 cursor-pointer shadow-xs"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${fetchingEmails ? "animate-spin" : ""}`} />
            {fetchingEmails ? "Hämtar..." : "Hämta (IMAP)"}
          </button>
        </div>
      </div>

      {/* Top Workspace Navigation Tabs (Freshdesk / Gorgias Suite) */}
      <div className="flex flex-wrap items-center gap-2 bg-[#fcfcf9] p-2 border border-[#e5e5dd] rounded-2xl">
        <button
          onClick={() => setWorkspaceTab("inbox")}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold transition flex items-center gap-2 cursor-pointer ${
            workspaceTab === "inbox"
              ? "bg-[#4d5139] text-white shadow-xs"
              : "text-stone-600 hover:text-stone-900 hover:bg-stone-100"
          }`}
        >
          <Mail className="h-4 w-4" />
          <span>📥 Omnikanal Ticket Inbox</span>
          {threads.length > 0 && (
            <span className="bg-white/20 text-white font-mono text-[10px] px-2 py-0.5 rounded-full">
              {threads.length}
            </span>
          )}
        </button>

        <button
          onClick={() => setWorkspaceTab("guardrails")}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold transition flex items-center gap-2 cursor-pointer ${
            workspaceTab === "guardrails"
              ? "bg-[#4d5139] text-white shadow-xs"
              : "text-stone-600 hover:text-stone-900 hover:bg-stone-100"
          }`}
        >
          <ShieldAlert className="h-4 w-4" />
          <span>🤖 AI Guardrails & IF-THEN Regler</span>
        </button>

        <button
          onClick={() => setWorkspaceTab("analytics")}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold transition flex items-center gap-2 cursor-pointer ${
            workspaceTab === "analytics"
              ? "bg-[#4d5139] text-white shadow-xs"
              : "text-stone-600 hover:text-stone-900 hover:bg-stone-100"
          }`}
        >
          <Tag className="h-4 w-4" />
          <span>📊 Support P&L & Deflektions-Analytics</span>
        </button>

        <button
          onClick={() => setWorkspaceTab("knowledge")}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold transition flex items-center gap-2 cursor-pointer ${
            workspaceTab === "knowledge"
              ? "bg-[#4d5139] text-white shadow-xs"
              : "text-stone-600 hover:text-stone-900 hover:bg-stone-100"
          }`}
        >
          <BookOpen className="h-4 w-4" />
          <span>📚 Knowledge Base & Självservice</span>
        </button>
      </div>

      {/* Notifications */}
      <AnimatePresence mode="wait">
        {successMsg && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-2xl font-sans font-medium flex items-center gap-2.5 shadow-sm"
          >
            <CheckCircle2 className="h-4.5 w-4.5 text-emerald-600 shrink-0" />
            <span>{successMsg}</span>
          </motion.div>
        )}

        {errorMsg && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="p-3.5 bg-rose-50 border border-rose-200 text-rose-800 text-xs rounded-2xl font-sans font-medium flex items-center gap-2.5 shadow-sm"
          >
            <AlertTriangle className="h-4.5 w-4.5 text-rose-600 shrink-0" />
            <span>{errorMsg}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Workspace Views Switcher */}
      {workspaceTab === "guardrails" && <AIGuardrailsView />}
      {workspaceTab === "analytics" && <SupportAnalyticsView />}
      {workspaceTab === "knowledge" && <KnowledgeBaseManagerView />}

      {/* Main Omnichannel Mail Layout (When inbox tab active) */}
      {workspaceTab === "inbox" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Filter Sidebar & Thread List (col-span-5) */}
        <div className="lg:col-span-5 space-y-4 flex flex-col h-full">
          {/* Filters & Search Widget */}
          <div className="bg-white rounded-3xl border border-[#e5e5dd] shadow-sm p-4 space-y-4">
            {/* Handling filter tabs */}
            <div className="flex bg-[#fcfcf9] p-1 rounded-xl border border-[#e5e5dd] grid grid-cols-3 gap-1">
              <button
                onClick={() => setHandlingFilter("all")}
                className={`py-2 text-[11px] font-sans font-bold rounded-lg transition cursor-pointer flex flex-col items-center justify-center ${
                  handlingFilter === "all"
                    ? "bg-[#4d5139] text-white shadow-xs"
                    : "text-stone-600 hover:bg-stone-50"
                }`}
              >
                <span>Alla</span>
                <span className={`text-[9px] font-medium opacity-80 ${handlingFilter === "all" ? "text-stone-200" : "text-stone-400"}`}>
                  {threads.length} st
                </span>
              </button>

              <button
                onClick={() => setHandlingFilter("easy")}
                className={`py-2 text-[11px] font-sans font-bold rounded-lg transition cursor-pointer flex flex-col items-center justify-center ${
                  handlingFilter === "easy"
                    ? "bg-emerald-700 text-white shadow-xs"
                    : "text-emerald-700 hover:bg-emerald-50/50"
                }`}
              >
                <span className="flex items-center gap-1">
                  <Sparkles className="h-3 w-3 shrink-0" />
                  Snabbt svar
                </span>
                <span className={`text-[9px] font-medium opacity-80 ${handlingFilter === "easy" ? "text-emerald-100" : "text-stone-400"}`}>
                  {easyThreadsCount} st
                </span>
              </button>

              <button
                onClick={() => setHandlingFilter("hard")}
                className={`py-2 text-[11px] font-sans font-bold rounded-lg transition cursor-pointer flex flex-col items-center justify-center ${
                  handlingFilter === "hard"
                    ? "bg-amber-600 text-white shadow-xs"
                    : "text-amber-700 hover:bg-amber-50/50"
                }`}
              >
                <span className="flex items-center gap-1">
                  <AlertTriangle className="h-3 w-3 shrink-0" />
                  Manuell touch
                </span>
                <span className={`text-[9px] font-medium opacity-80 ${handlingFilter === "hard" ? "text-amber-100" : "text-stone-400"}`}>
                  {hardThreadsCount} st
                </span>
              </button>
            </div>

            <div className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-stone-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Sök ämne, kund eller mailadress..."
                className="w-full pl-9 pr-4 py-2.5 text-xs text-[#2a2c1e] border border-[#e5e5dd] bg-[#fcfcf9] rounded-xl outline-none focus:border-[#4d5139] focus:ring-1 focus:ring-[#4d5139] font-sans placeholder-stone-400"
              />
              {searchTerm && (
                <button
                  onClick={() => setSearchTerm("")}
                  className="absolute right-3 top-3 text-stone-400 hover:text-stone-600 text-xs font-bold"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            {/* Filter Pills Grid */}
            <div className="grid grid-cols-2 gap-2 text-[11px] font-sans">
              <div>
                <label className="block text-[10px] font-bold text-stone-500 uppercase tracking-wider mb-1">Status</label>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="w-full p-1.5 border border-[#e5e5dd] bg-white rounded-lg text-stone-700 outline-none focus:border-[#4d5139]"
                >
                  <option value="all">Alla statusar</option>
                  <option value="unread">Nytt</option>
                  <option value="needs_review">Granskas</option>
                  <option value="drafted">Utkast</option>
                  <option value="approved">Godkänt</option>
                  <option value="replied">Skickat</option>
                  <option value="manual">Manuell</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-stone-500 uppercase tracking-wider mb-1">Ärendetyp</label>
                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="w-full p-1.5 border border-[#e5e5dd] bg-white rounded-lg text-stone-700 outline-none focus:border-[#4d5139]"
                >
                  <option value="all">Alla typer</option>
                  {categoriesInThreads.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                  <option value="storlek och passform">Storlek</option>
                  <option value="retur">Retur / Byte</option>
                  <option value="leverans">Leverans</option>
                  <option value="reklamation">Reklamation</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-stone-500 uppercase tracking-wider mb-1">Prioritet</label>
                <select
                  value={urgencyFilter}
                  onChange={(e) => setUrgencyFilter(e.target.value)}
                  className="w-full p-1.5 border border-[#e5e5dd] bg-white rounded-lg text-stone-700 outline-none focus:border-[#4d5139]"
                >
                  <option value="all">Alla prioriteter</option>
                  <option value="high">Hög / Akut</option>
                  <option value="medium">Medium</option>
                  <option value="low">Låg</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-stone-500 uppercase tracking-wider mb-1">Sentiment</label>
                <select
                  value={sentimentFilter}
                  onChange={(e) => setSentimentFilter(e.target.value)}
                  className="w-full p-1.5 border border-[#e5e5dd] bg-white rounded-lg text-stone-700 outline-none focus:border-[#4d5139]"
                >
                  <option value="all">Alla sinnesstämningar</option>
                  <option value="lugn">Lugn / Nöjd</option>
                  <option value="neutral">Neutral</option>
                  <option value="osäker">Osäker</option>
                  <option value="arg">Arg / Frustrerad</option>
                </select>
              </div>
            </div>
          </div>

          {/* Thread List Pane */}
          <div className="bg-white rounded-3xl border border-[#e5e5dd] shadow-sm p-4 flex-1 flex flex-col overflow-hidden min-h-[480px]">
            <div className="flex justify-between items-center border-b border-[#e5e5dd] pb-3 mb-2 shrink-0">
              <span className="font-sans font-bold text-xs text-[#2a2c1e] uppercase tracking-wider">Mailärenden ({filteredThreads.length})</span>
              {(statusFilter !== "all" || categoryFilter !== "all" || urgencyFilter !== "all" || sentimentFilter !== "all" || handlingFilter !== "all" || searchTerm) && (
                <button
                  onClick={() => {
                    setStatusFilter("all");
                    setCategoryFilter("all");
                    setUrgencyFilter("all");
                    setSentimentFilter("all");
                    setHandlingFilter("all");
                    setSearchTerm("");
                  }}
                  className="text-[10px] font-semibold text-[#4d5139] hover:underline"
                >
                  Rensa filter
                </button>
              )}
            </div>

            <div className="flex-1 overflow-y-auto space-y-2.5 pr-1 max-h-[600px] scrollbar-thin">
              {loadingThreads ? (
                <div className="flex flex-col items-center justify-center py-20 text-stone-400 space-y-2">
                  <RefreshCw className="h-7 w-7 animate-spin text-[#4d5139]" />
                  <span className="text-xs font-sans">Laddar inkommande mail...</span>
                </div>
              ) : filteredThreads.length === 0 ? (
                <div className="text-center py-20 text-stone-400 space-y-2 font-sans text-xs">
                  <Mail className="h-8 w-8 mx-auto text-stone-300" />
                  <p className="font-medium">Hittade inga mailärenden.</p>
                  <p className="text-[10px] text-stone-400">Prova att ändra dina sökfilter eller klicka på Simulator för att skicka in ett testmail!</p>
                </div>
              ) : (
                filteredThreads.map((thread) => {
                  const isSelected = thread.id === selectedThreadId;
                  const sentimentClass = thread.sentiment.toLowerCase();
                  const isUrgent = thread.urgency === "high";

                  return (
                    <motion.div
                      key={thread.id}
                      onClick={() => setSelectedThreadId(thread.id)}
                      whileHover={{ scale: 1.01 }}
                      className={`p-3.5 rounded-2xl border transition cursor-pointer text-xs space-y-2 ${
                        isSelected
                          ? "bg-[#4d5139]/5 border-[#4d5139]"
                          : "bg-white border-[#e5e5dd] hover:bg-stone-50"
                      }`}
                    >
                      <div className="flex justify-between items-start gap-2">
                        <span className="font-sans font-bold text-[#2a2c1e] truncate max-w-[170px]">
                          {thread.customerName || thread.externalSender.split("@")[0]}
                        </span>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedThreadId(thread.id);
                              setIsFullScreenTicket(true);
                            }}
                            className="p-1 text-stone-400 hover:text-[#4d5139] hover:bg-stone-200/60 rounded-md transition cursor-pointer"
                            title="Öppna direkt i fullskärm"
                          >
                            <Maximize2 className="h-3 w-3" />
                          </button>
                          <span className="text-[10px] text-stone-400 font-mono font-medium flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {new Date(thread.lastMessageAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                      </div>

                      <div className="space-y-1">
                        <p className="font-sans font-bold text-[#2a2c1e] leading-tight truncate">
                          {thread.subject}
                        </p>
                        {thread.shortInternalSummary && (
                          <p className="text-[11px] text-stone-500 font-sans line-clamp-1 italic">
                            "{thread.shortInternalSummary}"
                          </p>
                        )}
                      </div>

                      <div className="flex flex-wrap gap-1.5 items-center pt-1">
                        {getStatusBadge(thread.status)}
                        
                        <span className="bg-stone-100 text-stone-600 text-[9px] font-mono font-bold px-1.5 py-0.5 rounded uppercase">
                          {thread.category}
                        </span>

                        <span className="bg-stone-50 text-stone-600 text-[10px] px-1.5 py-0.5 rounded flex items-center gap-1 font-mono">
                          {getSentimentEmoji(thread.sentiment)} {thread.sentiment.split(" ")[0]}
                        </span>

                        {isUrgent && (
                          <span className="bg-rose-100 text-rose-800 text-[9px] font-bold px-1.5 py-0.5 rounded flex items-center gap-0.5 animate-pulse">
                            <Flame className="h-2.5 w-2.5" /> AKUT
                          </span>
                        )}

                        {thread.requiresHumanReview && (
                          <span className="bg-amber-100 text-amber-800 text-[9px] font-bold px-1.5 py-0.5 rounded flex items-center gap-0.5" title={thread.humanReviewReason}>
                            <ShieldAlert className="h-2.5 w-2.5 text-amber-600" /> FLAGGA
                          </span>
                        )}
                      </div>
                    </motion.div>
                  );
                })
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Detailed View & Response Workspace (col-span-7) */}
        <div className="lg:col-span-7">
          {loadingDetails ? (
            <div className="bg-white rounded-3xl border border-[#e5e5dd] shadow-sm p-12 text-center h-[650px] flex flex-col items-center justify-center space-y-3">
              <RefreshCw className="h-8 w-8 animate-spin text-[#4d5139]" />
              <p className="text-stone-500 text-xs font-sans font-medium">Laddar e-postkonversation och underlag...</p>
            </div>
          ) : selectedThreadDetail ? (
            <div className="bg-white rounded-3xl border border-[#e5e5dd] shadow-sm p-5 space-y-6">
              
              {/* Header block with subject, sender info, and ticket status control bar */}
              <div className="border-b border-[#e5e5dd] pb-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-1.5 font-mono text-[10px] text-stone-400">
                    <span>Ärende-ID: <span className="font-semibold text-stone-600">{selectedThreadDetail.thread.id}</span></span>
                    <span>•</span>
                    <span className="uppercase">{selectedThreadDetail.thread.language}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    {getStatusBadge(selectedThreadDetail.thread.status)}
                    {selectedThreadDetail.thread.requiresHumanReview && (
                      <span className="bg-amber-50 border border-amber-200 text-amber-800 text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 font-mono" title={selectedThreadDetail.thread.humanReviewReason}>
                        <ShieldAlert className="h-3 w-3 text-amber-600" /> Manuell Granskning Krävs
                      </span>
                    )}

                    <button
                      onClick={() => setIsFullScreenTicket(true)}
                      className="bg-[#4d5139] hover:bg-[#3d412d] text-white font-sans text-xs font-bold px-3 py-1.5 rounded-xl transition flex items-center gap-1.5 cursor-pointer shadow-xs ml-1"
                      title="Öppna detta ärende i fullskärm för mer utrymme"
                    >
                      <Maximize2 className="h-3.5 w-3.5" />
                      <span>Fullskärm</span>
                    </button>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <h3 className="font-sans font-bold text-lg text-[#2a2c1e] tracking-tight leading-tight">
                    {selectedThreadDetail.thread.subject}
                  </h3>
                  
                  <div className="flex flex-wrap items-center gap-2 text-xs text-stone-500 font-sans">
                    <span className="font-semibold text-stone-800">{selectedThreadDetail.thread.customerName}</span>
                    <span className="text-stone-300">|</span>
                    <span className="font-mono">{selectedThreadDetail.thread.externalSender}</span>
                    <span className="text-stone-300">|</span>
                    <span>Sentiment: {getSentimentEmoji(selectedThreadDetail.thread.sentiment)} <span className="font-semibold capitalize text-stone-700">{selectedThreadDetail.thread.sentiment}</span></span>
                  </div>
                </div>

                {/* Ticket Lifecycle Action Bar (Frappe Helpdesk Inspired) */}
                <div className="p-3 bg-[#fcfcf9] border border-[#e5e5dd] rounded-2xl flex flex-wrap items-center justify-between gap-3 text-xs font-sans">
                  <div className="flex flex-wrap items-center gap-3">
                    {/* Status dropdown */}
                    <div className="flex items-center gap-1.5">
                      <Layers className="h-3.5 w-3.5 text-[#4d5139]" />
                      <span className="font-bold text-stone-600 text-[11px]">Status:</span>
                      <select
                        value={selectedThreadDetail.thread.status}
                        onChange={(e) => handleUpdateStatus(e.target.value as EmailThreadStatus)}
                        disabled={changingStatus}
                        className="p-1 border border-[#e5e5dd] bg-white rounded-lg font-bold text-stone-800 text-[11px] outline-none focus:border-[#4d5139]"
                      >
                        <option value="unread">Oläst</option>
                        <option value="in_progress">Pågående / Behandlas</option>
                        <option value="needs_review">Behöver granskning</option>
                        <option value="pending_customer">Väntar på kund</option>
                        <option value="replied">Besvarat</option>
                        <option value="resolved">Löst</option>
                        <option value="closed">Stängt</option>
                        <option value="manual">Manuell</option>
                      </select>
                    </div>

                    {/* Assigned agent dropdown */}
                    <div className="flex items-center gap-1.5">
                      <UserPlus className="h-3.5 w-3.5 text-[#4d5139]" />
                      <span className="font-bold text-stone-600 text-[11px]">Tilldelad:</span>
                      <select
                        value={selectedThreadDetail.thread.assignedAgent || "Ej tilldelad"}
                        onChange={(e) => handleUpdateStatus(selectedThreadDetail.thread.status, e.target.value)}
                        disabled={changingStatus}
                        className="p-1 border border-[#e5e5dd] bg-white rounded-lg text-stone-800 text-[11px] outline-none focus:border-[#4d5139]"
                      >
                        <option value="Ej tilldelad">Ej tilldelad</option>
                        <option value="Christian (Support)">Christian (Support)</option>
                        <option value="Sara (Reklamation)">Sara (Reklamation)</option>
                        <option value="Erik (Lager & Logistik)">Erik (Lager)</option>
                      </select>
                    </div>

                    {/* Urgency dropdown */}
                    <div className="flex items-center gap-1.5">
                      <Flag className="h-3.5 w-3.5 text-[#4d5139]" />
                      <span className="font-bold text-stone-600 text-[11px]">Prioritet:</span>
                      <select
                        value={selectedThreadDetail.thread.urgency || "low"}
                        onChange={(e) => handleUpdateStatus(selectedThreadDetail.thread.status, selectedThreadDetail.thread.assignedAgent, e.target.value as any)}
                        disabled={changingStatus}
                        className="p-1 border border-[#e5e5dd] bg-white rounded-lg text-stone-800 text-[11px] outline-none focus:border-[#4d5139]"
                      >
                        <option value="low">Låg</option>
                        <option value="medium">Medium</option>
                        <option value="high">Hög</option>
                        <option value="urgent">Brådskande / Urgent</option>
                      </select>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 text-[10px] text-stone-500 font-mono">
                    <Clock className="h-3 w-3 text-emerald-600" />
                    <span>SLA Mål: Svar inom 24h</span>
                  </div>
                </div>

                {selectedThreadDetail.thread.shortInternalSummary && (
                  <div className="p-3 bg-[#fcfcf9] border border-[#e5e5dd]/60 rounded-xl text-xs text-stone-600 font-sans leading-normal">
                    <span className="font-bold text-[#2a2c1e] block text-[10px] uppercase tracking-wider mb-0.5">AI-Sammanfattning</span>
                    "{selectedThreadDetail.thread.shortInternalSummary}"
                  </div>
                )}
              </div>

              {/* Requires Human Review Banner */}
              {selectedThreadDetail.thread.requiresHumanReview && (
                <div className="p-3.5 bg-amber-50/60 border border-amber-200 text-amber-900 rounded-2xl flex items-start gap-3 text-xs leading-relaxed font-sans shadow-xs">
                  <ShieldAlert className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <p className="font-bold text-amber-950">Mänsklig handpåläggning behövs i detta ärende</p>
                    <p className="text-amber-800">
                      <span className="font-semibold">Orsak:</span> {selectedThreadDetail.thread.humanReviewReason || "Systemet känner sig osäker på att besvara detta meddelande automatiskt."}
                    </p>
                    <p className="text-[10px] text-amber-700 font-medium">
                      Du bör granska svarsutkastet extra noga eller redigera det helt manuellt innan du skickar.
                    </p>
                  </div>
                </div>
              )}

              {/* Collateral references matched from Shopify/Knowledge base */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* 1. Linked Order details */}
                <div className="bg-[#fcfcf9] border border-[#e5e5dd] rounded-2xl p-4 text-xs font-sans space-y-3">
                  <div className="flex items-center gap-1.5 border-b border-[#e5e5dd]/70 pb-1.5">
                    <ShoppingBag className="h-4 w-4 text-[#4d5139]" />
                    <span className="font-bold text-[#2a2c1e]">Shopify Butiksorder</span>
                  </div>

                  {selectedThreadDetail.linkedOrder ? (
                    <div className="space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="font-mono font-bold text-[#2a2c1e] text-[13px]">
                          {selectedThreadDetail.linkedOrder.orderNumber}
                        </span>
                        <span className="bg-[#4d5139]/10 text-[#4d5139] text-[9px] font-bold px-2 py-0.5 rounded font-mono uppercase">
                          {selectedThreadDetail.linkedOrder.status}
                        </span>
                      </div>

                      <div className="text-stone-600 space-y-1 text-[11px]">
                        <p><span className="font-medium text-stone-500">Mottagare:</span> {selectedThreadDetail.linkedOrder.customerName}</p>
                        <p><span className="font-medium text-stone-500">Lagerplats:</span> <span className="font-bold">{selectedThreadDetail.linkedOrder.shippingLocation === "TJÅKKO" ? "ÖSTERSUND (1-2 dgr)" : "FJÄRRLAGER (5-7 dgr)"}</span></p>
                        <p><span className="font-medium text-stone-500">Lagd den:</span> {new Date(selectedThreadDetail.linkedOrder.createdAt).toLocaleDateString()}</p>
                      </div>

                      <div className="pt-1.5 border-t border-stone-200/50">
                        <span className="text-[10px] font-bold text-stone-400 block uppercase tracking-wider mb-1">Artiklar i ordern</span>
                        <div className="space-y-1 max-h-[60px] overflow-y-auto">
                          {selectedThreadDetail.linkedOrder.items.map((item, idx) => (
                            <div key={idx} className="flex justify-between text-[10px] text-stone-700 font-mono">
                              <span className="truncate max-w-[150px]">{item.productName}</span>
                              <span>Stl {item.size} × {item.quantity}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="py-4 text-stone-400 italic text-center text-[11px]">
                      Ingen Shopify-order hittades för e-postadressen.
                    </div>
                  )}
                </div>

                {/* 2. Brand Policies / FAQ Context matched */}
                <div className="bg-[#fcfcf9] border border-[#e5e5dd] rounded-2xl p-4 text-xs font-sans space-y-3">
                  <div className="flex items-center gap-1.5 border-b border-[#e5e5dd]/70 pb-1.5">
                    <BookOpen className="h-4 w-4 text-[#4d5139]" />
                    <span className="font-bold text-[#2a2c1e]">Kunskapsdatabas & Policy</span>
                  </div>

                  <div className="space-y-2 max-h-[145px] overflow-y-auto text-[11px] leading-relaxed scrollbar-thin">
                    {selectedThreadDetail.relevantFAQs.length === 0 && selectedThreadDetail.relevantPolicies.length === 0 ? (
                      <div className="py-4 text-stone-400 italic text-center">
                        Inga specifika policies eller FAQ-matchningar identifierade.
                      </div>
                    ) : (
                      <>
                        {selectedThreadDetail.relevantFAQs.map((faq) => (
                          <div key={faq.id} className="p-2 bg-white rounded-xl border border-stone-200/60">
                            <span className="font-bold text-[#2a2c1e] text-[10px] block">FAQ: {faq.question}</span>
                            <p className="text-stone-500 mt-0.5 line-clamp-2">{faq.answer}</p>
                          </div>
                        ))}
                        {selectedThreadDetail.relevantPolicies.map((policy) => (
                          <div key={policy.id} className="p-2 bg-white rounded-xl border border-stone-200/60">
                            <span className="font-bold text-[#2a2c1e] text-[10px] block">POLICY: {policy.title}</span>
                            <p className="text-stone-500 mt-0.5 line-clamp-2">{policy.content}</p>
                          </div>
                        ))}
                      </>
                    )}
                  </div>
                </div>
              </div>

              {/* Chat-style Email Message Stream */}
              <div className="space-y-3">
                <span className="font-sans font-bold text-xs text-stone-400 uppercase tracking-wider block">Konversationshistorik</span>
                <div className="space-y-3 bg-[#fcfcf9] border border-[#e5e5dd]/60 rounded-2xl p-4 max-h-[220px] overflow-y-auto scrollbar-thin">
                  {selectedThreadDetail.messages.map((msg) => {
                    const isUser = msg.role === "user";
                    return (
                      <div
                        key={msg.id}
                        className={`flex flex-col max-w-[85%] space-y-1 p-3 rounded-2xl text-xs ${
                          isUser
                            ? "bg-white border border-[#e5e5dd] mr-auto shadow-sm"
                            : "bg-[#4d5139]/10 text-[#2a2c1e] ml-auto border border-[#4d5139]/10"
                        }`}
                      >
                        <div className="flex justify-between items-center gap-3 text-[10px] font-mono text-stone-400 font-medium pb-1 border-b border-stone-100">
                          <span className={isUser ? "text-stone-600" : "text-[#4d5139] font-bold"}>
                            {isUser ? msg.sender : "Tjåkko AI Agent"}
                          </span>
                          <span>{new Date(msg.timestamp).toLocaleString("sv-SE", { hour: '2-digit', minute: '2-digit', day: 'numeric', month: 'short' })}</span>
                        </div>
                        <p className="font-sans leading-relaxed text-[#2a2c1e] whitespace-pre-wrap pt-1">
                          {msg.content}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Internal Notes Section */}
              <div className="bg-[#fcfcf9] border border-[#e5e5dd] rounded-2xl p-4 space-y-3">
                <div className="flex items-center justify-between border-b border-[#e5e5dd]/70 pb-2">
                  <div className="flex items-center gap-1.5">
                    <StickyNote className="h-4 w-4 text-amber-700" />
                    <span className="font-bold text-[#2a2c1e] text-xs font-sans">
                      Interna anteckningar & kommentarer
                    </span>
                    <span className="bg-amber-100 text-amber-800 text-[10px] font-mono font-bold px-1.5 py-0.5 rounded-full">
                      {selectedThreadDetail.notes?.length || 0}
                    </span>
                  </div>
                  <span className="text-[10px] text-stone-400 font-sans italic">
                    Sparas i databasen & skickas med till AI
                  </span>
                </div>

                {/* Notes List */}
                <div className="space-y-2 max-h-[160px] overflow-y-auto scrollbar-thin">
                  {(!selectedThreadDetail.notes || selectedThreadDetail.notes.length === 0) ? (
                    <p className="text-[11px] text-stone-400 italic py-2 text-center font-sans">
                      Inga interna anteckningar ännu för detta mailärende. Skriv en nedan för att anteckna innan svar skickas.
                    </p>
                  ) : (
                    selectedThreadDetail.notes.map((note) => (
                      <div key={note.id} className="p-2.5 bg-amber-50/60 border border-amber-200/70 rounded-xl text-xs font-sans space-y-1 relative">
                        <div className="flex justify-between items-center text-[10px]">
                          <span className="font-bold text-amber-950 flex items-center gap-1">
                            <UserCheck className="h-3 w-3 text-amber-700" />
                            {note.author}
                          </span>
                          <div className="flex items-center gap-2">
                            <span className="text-stone-400 font-mono">
                              {new Date(note.createdAt).toLocaleString("sv-SE", { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                            </span>
                            <button
                              onClick={() => handleDeleteNote(note.id)}
                              disabled={deletingNoteId === note.id}
                              title="Ta bort anteckning"
                              className="text-stone-400 hover:text-rose-600 transition p-0.5 rounded cursor-pointer"
                            >
                              <Trash2 className="h-3 w-3" />
                            </button>
                          </div>
                        </div>
                        <p className="text-stone-800 font-sans leading-relaxed whitespace-pre-wrap text-[11px]">
                          {note.content}
                        </p>
                      </div>
                    ))
                  )}
                </div>

                {/* New Note Form */}
                <div className="pt-2 border-t border-[#e5e5dd]/60 space-y-2">
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      placeholder="Ditt namn / roll..."
                      value={noteAuthor}
                      onChange={(e) => setNoteAuthor(e.target.value)}
                      className="w-1/2 text-[11px] text-[#2a2c1e] border border-[#e5e5dd] bg-white rounded-lg px-2.5 py-1.5 outline-none focus:border-[#4d5139] font-sans font-medium"
                    />
                    <span className="text-[10px] text-stone-400 font-sans">Signatur för anteckningen</span>
                  </div>
                  <div className="flex gap-2">
                    <textarea
                      rows={2}
                      placeholder="Skriv en intern kommentar eller anteckning inför svar..."
                      value={newNoteContent}
                      onChange={(e) => setNewNoteContent(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
                          handleAddNote();
                        }
                      }}
                      className="flex-1 text-xs text-[#2a2c1e] border border-[#e5e5dd] bg-white rounded-xl p-2.5 outline-none focus:border-[#4d5139] font-sans leading-normal"
                    />
                    <button
                      onClick={handleAddNote}
                      disabled={addingNote || !newNoteContent.trim()}
                      className="px-3.5 py-2 bg-[#4d5139] hover:bg-[#3d412d] disabled:opacity-40 text-white rounded-xl text-xs font-bold transition flex flex-col items-center justify-center gap-1 shrink-0 cursor-pointer shadow-xs"
                    >
                      <Plus className="h-4 w-4" />
                      <span className="text-[10px]">Spara</span>
                    </button>
                  </div>
                  <div className="flex justify-between items-center text-[9px] text-stone-400 font-sans">
                    <span>Tryck <kbd className="font-mono bg-stone-100 px-1 rounded">Ctrl+Enter</kbd> för snabb-sparning.</span>
                    <span className="text-[#4d5139] font-medium">Anteckningar beaktas automatiskt vid AI-regenerering</span>
                  </div>
                </div>
              </div>

              {/* Response Workspace Tabs (AI-Utkast vs Direktsvar) */}
              <div className="border-t border-[#e5e5dd] pt-5 space-y-4">
                {/* Mode Selector Tabs */}
                <div className="flex justify-between items-center border-b border-[#e5e5dd] pb-2">
                  <div className="flex gap-2">
                    <button
                      onClick={() => setReplyTab("ai_draft")}
                      className={`px-3.5 py-2 text-xs font-sans font-bold rounded-xl transition flex items-center gap-1.5 cursor-pointer ${
                        replyTab === "ai_draft"
                          ? "bg-[#4d5139] text-white shadow-xs"
                          : "bg-stone-100 text-stone-600 hover:bg-stone-200"
                      }`}
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      <span>AI-Svarsförslag</span>
                    </button>

                    <button
                      onClick={() => {
                        setReplyTab("direct_reply");
                        if (!customReplyContent && draftContent) {
                          setCustomReplyContent(draftContent);
                        }
                      }}
                      className={`px-3.5 py-2 text-xs font-sans font-bold rounded-xl transition flex items-center gap-1.5 cursor-pointer ${
                        replyTab === "direct_reply"
                          ? "bg-[#4d5139] text-white shadow-xs"
                          : "bg-stone-100 text-stone-600 hover:bg-stone-200"
                      }`}
                    >
                      <Send className="h-3.5 w-3.5" />
                      <span>Direktsvar & Snabbmallar</span>
                    </button>
                  </div>

                  <div className="text-[10px] text-stone-500 font-sans font-medium">
                    {replyTab === "ai_draft" ? (
                      <span>Utkaststatus: <span className="font-bold uppercase text-[#4d5139]">{selectedThreadDetail.draft?.status || "Ingen"}</span></span>
                    ) : (
                      <span className="text-emerald-700 font-semibold flex items-center gap-1">
                        <CheckCircle2 className="h-3 w-3" /> Redo för utskick
                      </span>
                    )}
                  </div>
                </div>

                {/* Tab Content 1: AI Draft Workspace */}
                {replyTab === "ai_draft" && (
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <textarea
                        rows={9}
                        value={draftContent}
                        onChange={(e) => setDraftContent(e.target.value)}
                        placeholder="Inget AI-utkast genererat ännu..."
                        className="w-full text-xs text-[#2a2c1e] border border-[#e5e5dd] bg-white rounded-2xl p-4 outline-none focus:border-[#4d5139] focus:ring-1 focus:ring-[#4d5139] font-sans leading-relaxed shadow-inner"
                      />

                      {selectedThreadDetail.draft && selectedThreadDetail.draft.status === "sent" && (
                        <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-[11px] font-sans font-semibold flex items-center gap-2">
                          <Check className="h-4 w-4 text-emerald-600 shrink-0" />
                          <span>Detta svar har godkänts och skickats till kund via e-post!</span>
                        </div>
                      )}
                    </div>

                    {/* AI Regeneration block */}
                    {(!selectedThreadDetail.draft || selectedThreadDetail.draft.status !== "sent") && (
                      <div className="bg-[#fcfcf9] border border-[#e5e5dd] rounded-2xl p-3.5 space-y-2.5">
                        <label className="block text-[11px] font-bold text-stone-600 font-sans uppercase tracking-wider">
                          Instruera AI-Agenten (Skräddarsy svaret)
                        </label>
                        <div className="flex gap-2">
                          <input
                            type="text"
                            placeholder="t.ex. 'Be om kunden fotmått i mm', 'Ge 15% kompensation', 'Svara på engelska'..."
                            value={regenInstructions}
                            onChange={(e) => setRegenInstructions(e.target.value)}
                            onKeyDown={(e) => e.key === "Enter" && handleRegenerateDraft()}
                            className="flex-1 text-xs text-[#2a2c1e] border border-[#e5e5dd] bg-white rounded-xl px-3 py-2 outline-none focus:border-[#4d5139] font-sans"
                          />
                          <button
                            onClick={handleRegenerateDraft}
                            disabled={regeneratingDraft || !regenInstructions.trim()}
                            className="bg-[#4d5139] hover:bg-[#3d412d] disabled:opacity-40 text-white text-xs font-bold px-4 py-2 rounded-xl transition flex items-center gap-1 cursor-pointer shrink-0"
                          >
                            <Sparkles className="h-3.5 w-3.5" />
                            {regeneratingDraft ? "Tänker..." : "Regenerera"}
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Operational Action buttons */}
                    {(!selectedThreadDetail.draft || selectedThreadDetail.draft.status !== "sent") && (
                      <div className="flex flex-wrap gap-2.5 justify-end">
                        <button
                          onClick={handleFlagManual}
                          className="px-4 py-2 border border-[#e5e5dd] rounded-xl text-xs font-bold text-stone-600 bg-white hover:bg-stone-50 transition cursor-pointer"
                        >
                          Manuell hantering
                        </button>
                        
                        <button
                          onClick={handleRejectDraft}
                          className="px-4 py-2 border border-rose-200 text-rose-700 rounded-xl text-xs font-bold bg-white hover:bg-rose-50 transition cursor-pointer"
                        >
                          Avvisa utkast
                        </button>

                        <button
                          onClick={handleSaveDraft}
                          disabled={savingDraft}
                          className="px-4 py-2 bg-stone-100 hover:bg-stone-200 text-[#2a2c1e] border border-[#e5e5dd] rounded-xl text-xs font-bold transition cursor-pointer"
                        >
                          {savingDraft ? "Sparar..." : "Spara ändringar"}
                        </button>

                        <button
                          onClick={handleApproveAndSend}
                          disabled={sendingEmail}
                          className="px-5 py-2.5 bg-[#4d5139] hover:bg-[#3d412d] disabled:opacity-50 text-white rounded-xl text-xs font-bold flex items-center gap-2 shadow-sm transition cursor-pointer"
                        >
                          <Send className="h-3.5 w-3.5" />
                          {sendingEmail ? "Skickar..." : "GODKÄNN & SKICKA SVAR"}
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {/* Tab Content 2: Direct Reply & Canned Macro Responses */}
                {replyTab === "direct_reply" && (
                  <div className="space-y-4">
                    {/* Canned Responses Macro Bar */}
                    <div className="bg-[#fcfcf9] border border-[#e5e5dd] rounded-2xl p-3.5 space-y-2.5 font-sans">
                      <div className="flex justify-between items-center">
                        <span className="text-[11px] font-bold text-stone-700 uppercase tracking-wider flex items-center gap-1.5">
                          <Tag className="h-3.5 w-3.5 text-[#4d5139]" />
                          Snabbmallar & Canned Responses
                        </span>
                        <button
                          onClick={() => setCustomReplyContent(draftContent)}
                          disabled={!draftContent}
                          className="text-[10px] font-bold text-[#4d5139] hover:underline disabled:opacity-40 flex items-center gap-1"
                        >
                          <Sparkles className="h-3 w-3" /> Kopiera AI-förslaget hit
                        </button>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        {CANNED_RESPONSES.map((macro) => (
                          <button
                            key={macro.id}
                            onClick={() => setCustomReplyContent(macro.content)}
                            className="text-xs bg-white border border-[#e5e5dd] hover:border-[#4d5139] hover:bg-[#4d5139]/5 text-stone-700 font-semibold px-3 py-1.5 rounded-xl transition cursor-pointer text-left"
                          >
                            {macro.title}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Metadata & Author config */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-sans">
                      <div className="bg-[#fcfcf9] p-2.5 rounded-xl border border-[#e5e5dd]">
                        <span className="text-[10px] text-stone-400 block font-bold uppercase">Mottagare</span>
                        <span className="font-mono font-bold text-[#2a2c1e] text-[11px]">
                          {selectedThreadDetail.thread.externalSender}
                        </span>
                      </div>

                      <div className="bg-[#fcfcf9] p-2.5 rounded-xl border border-[#e5e5dd]">
                        <span className="text-[10px] text-stone-400 block font-bold uppercase mb-0.5">Avsändarsignatur</span>
                        <input
                          type="text"
                          value={replyAuthor}
                          onChange={(e) => setReplyAuthor(e.target.value)}
                          className="w-full text-[11px] font-bold text-[#2a2c1e] border-none bg-transparent outline-none p-0"
                        />
                      </div>
                    </div>

                    {/* Custom Reply Textarea */}
                    <div className="space-y-2">
                      <textarea
                        rows={8}
                        value={customReplyContent}
                        onChange={(e) => setCustomReplyContent(e.target.value)}
                        placeholder="Skriv ditt direkta e-postsvar här eller välj en snabbmall ovan..."
                        className="w-full text-xs text-[#2a2c1e] border border-[#e5e5dd] bg-white rounded-2xl p-4 outline-none focus:border-[#4d5139] focus:ring-1 focus:ring-[#4d5139] font-sans leading-relaxed shadow-inner"
                      />
                    </div>

                    {/* Target status after sending & Action button */}
                    <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                      <div className="flex items-center gap-2 text-xs font-sans">
                        <span className="font-bold text-stone-600 text-[11px]">Sätt status efter sändning:</span>
                        <select
                          value={targetReplyStatus}
                          onChange={(e) => setTargetReplyStatus(e.target.value as EmailThreadStatus)}
                          className="p-1.5 border border-[#e5e5dd] bg-white rounded-xl text-stone-800 text-xs font-bold outline-none focus:border-[#4d5139]"
                        >
                          <option value="pending_customer">Väntar på kund</option>
                          <option value="resolved">Löst</option>
                          <option value="replied">Besvarat</option>
                          <option value="closed">Stängt</option>
                        </select>
                      </div>

                      <button
                        onClick={handleSendCustomReply}
                        disabled={sendingEmail || !customReplyContent.trim()}
                        className="px-6 py-2.5 bg-[#4d5139] hover:bg-[#3d412d] disabled:opacity-50 text-white rounded-xl text-xs font-bold flex items-center gap-2 shadow-sm transition cursor-pointer"
                      >
                        <Send className={`h-4 w-4 ${sendingEmail ? "animate-pulse" : ""}`} />
                        <span>{sendingEmail ? "Skickar e-post..." : "SKICKA DIREKT E-POSTSVAR"}</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>

            </div>
          ) : (
            <div className="bg-white rounded-3xl border border-[#e5e5dd] shadow-sm p-12 text-center h-[550px] flex flex-col items-center justify-center space-y-3">
              <Mail className="h-10 w-10 text-stone-300" />
              <p className="text-[#2a2c1e] font-sans font-bold text-sm">Välj ett e-postärende i listan</p>
              <p className="text-stone-400 text-xs font-sans max-w-sm">
                Klicka på en e-posttråd i listan till vänster för att granska konversationen, matchade policyer, Shopify-order samt redigera och godkänna det AI-genererade svarsförslaget.
              </p>
            </div>
          )}
        </div>
      </div>
      )}

      {/* Fullscreen Ticket Workspace Overlay */}
      <AnimatePresence>
        {isFullScreenTicket && selectedThreadDetail && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-stone-900/80 backdrop-blur-md p-3 sm:p-6 overflow-y-auto flex justify-center items-start font-sans"
          >
            <motion.div
              initial={{ scale: 0.96, y: 15 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.96, y: 15 }}
              className="bg-white rounded-3xl border border-[#e5e5dd] shadow-2xl p-6 sm:p-8 w-full max-w-7xl my-auto space-y-6 relative"
            >
              {/* Sticky Top Header */}
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#e5e5dd] pb-4 bg-white sticky -top-6 sm:-top-8 pt-2 z-20">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 bg-[#4d5139] text-white rounded-2xl shadow-xs">
                    <Mail className="h-6 w-6" />
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-xs">
                      <span className="font-mono text-stone-400 font-bold">Ärende-ID: #{selectedThreadDetail.thread.id}</span>
                      {getStatusBadge(selectedThreadDetail.thread.status)}
                      <span className="bg-stone-100 text-stone-700 text-[10px] font-mono font-bold px-2 py-0.5 rounded uppercase">
                        {selectedThreadDetail.thread.category}
                      </span>
                    </div>
                    <h2 className="font-bold text-xl sm:text-2xl text-[#2a2c1e] tracking-tight">
                      {selectedThreadDetail.thread.subject}
                    </h2>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="hidden md:flex items-center gap-2 text-xs text-stone-500 font-sans border-r border-[#e5e5dd] pr-4">
                    <User className="h-4 w-4 text-[#4d5139]" />
                    <span className="font-bold text-stone-800">{selectedThreadDetail.thread.customerName}</span>
                    <span className="font-mono text-stone-400">({selectedThreadDetail.thread.externalSender})</span>
                  </div>

                  <button
                    onClick={() => setIsFullScreenTicket(false)}
                    className="bg-[#4d5139] hover:bg-[#3d412d] text-white text-xs font-bold px-4 py-2.5 rounded-2xl transition flex items-center gap-2 cursor-pointer shadow-md"
                  >
                    <Minimize2 className="h-4 w-4" />
                    <span>Minimera / Stäng (Esc)</span>
                  </button>
                </div>
              </div>

              {/* Grid 2 Columns: Main Work Area + Context Sidebar */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                
                {/* Left Side (col-span-8): Stream + Response + Internal Notes */}
                <div className="lg:col-span-8 space-y-6">
                  
                  {/* Human Review Alert Banner if needed */}
                  {selectedThreadDetail.thread.requiresHumanReview && (
                    <div className="p-4 bg-amber-50 border border-amber-200 text-amber-950 rounded-2xl flex items-start gap-3 text-xs leading-relaxed font-sans shadow-xs">
                      <ShieldAlert className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
                      <div>
                        <p className="font-bold text-amber-950 text-sm">Mänsklig handpåläggning behövs i detta ärende</p>
                        <p className="text-amber-900 mt-0.5">
                          <span className="font-semibold">Orsak:</span> {selectedThreadDetail.thread.humanReviewReason || "Systemet känner sig osäker på att besvara detta meddelande automatiskt."}
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Expanded Conversation History */}
                  <div className="bg-[#fcfcf9] border border-[#e5e5dd] rounded-2xl p-5 space-y-3">
                    <div className="flex justify-between items-center border-b border-[#e5e5dd]/70 pb-2">
                      <span className="font-bold text-xs text-[#2a2c1e] uppercase tracking-wider flex items-center gap-2">
                        <MessageSquare className="h-4 w-4 text-[#4d5139]" />
                        Konversationshistorik
                      </span>
                      <span className="text-[11px] text-stone-500 font-mono">
                        {selectedThreadDetail.messages.length} meddelanden i tråden
                      </span>
                    </div>

                    <div className="space-y-4 max-h-[380px] overflow-y-auto scrollbar-thin p-1">
                      {selectedThreadDetail.messages.map((msg) => {
                        const isUser = msg.role === "user";
                        return (
                          <div
                            key={msg.id}
                            className={`flex flex-col max-w-[88%] space-y-1.5 p-4 rounded-2xl text-xs leading-relaxed ${
                              isUser
                                ? "bg-white border border-[#e5e5dd] mr-auto shadow-sm"
                                : "bg-[#4d5139]/10 text-[#2a2c1e] ml-auto border border-[#4d5139]/15"
                            }`}
                          >
                            <div className="flex justify-between items-center gap-4 text-[11px] font-mono text-stone-500 pb-1.5 border-b border-stone-100">
                              <span className={isUser ? "text-stone-800 font-bold" : "text-[#4d5139] font-bold flex items-center gap-1"}>
                                {!isUser && <Sparkles className="h-3 w-3" />}
                                {isUser ? msg.sender : "Tjåkko Support / AI Agent"}
                              </span>
                              <span>{new Date(msg.timestamp).toLocaleString("sv-SE", { hour: '2-digit', minute: '2-digit', day: 'numeric', month: 'short' })}</span>
                            </div>
                            <p className="font-sans text-[#2a2c1e] whitespace-pre-wrap pt-1 text-xs leading-relaxed">
                              {msg.content}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Response Workspace inside Fullscreen */}
                  <div className="bg-white border border-[#e5e5dd] rounded-2xl p-5 space-y-4 shadow-sm">
                    {/* Tab Selectors */}
                    <div className="flex justify-between items-center border-b border-[#e5e5dd] pb-3">
                      <div className="flex gap-2">
                        <button
                          onClick={() => setReplyTab("ai_draft")}
                          className={`px-4 py-2 text-xs font-bold rounded-xl transition flex items-center gap-2 cursor-pointer ${
                            replyTab === "ai_draft"
                              ? "bg-[#4d5139] text-white shadow-xs"
                              : "bg-stone-100 text-stone-600 hover:bg-stone-200"
                          }`}
                        >
                          <Sparkles className="h-4 w-4" />
                          <span>AI-Svarsförslag</span>
                        </button>

                        <button
                          onClick={() => {
                            setReplyTab("direct_reply");
                            if (!customReplyContent && draftContent) {
                              setCustomReplyContent(draftContent);
                            }
                          }}
                          className={`px-4 py-2 text-xs font-bold rounded-xl transition flex items-center gap-2 cursor-pointer ${
                            replyTab === "direct_reply"
                              ? "bg-[#4d5139] text-white shadow-xs"
                              : "bg-stone-100 text-stone-600 hover:bg-stone-200"
                          }`}
                        >
                          <Send className="h-4 w-4" />
                          <span>Direktsvar & Snabbmallar</span>
                        </button>
                      </div>

                      <span className="text-xs text-stone-500 font-medium">
                        {replyTab === "ai_draft" ? `Utkaststatus: ${selectedThreadDetail.draft?.status || "Inget"}` : "Klar för utskick"}
                      </span>
                    </div>

                    {/* AI Draft Editor */}
                    {replyTab === "ai_draft" && (
                      <div className="space-y-4">
                        <textarea
                          rows={11}
                          value={draftContent}
                          onChange={(e) => setDraftContent(e.target.value)}
                          placeholder="Inget AI-utkast genererat ännu..."
                          className="w-full text-xs text-[#2a2c1e] border border-[#e5e5dd] bg-white rounded-2xl p-4 outline-none focus:border-[#4d5139] focus:ring-1 focus:ring-[#4d5139] font-sans leading-relaxed shadow-inner"
                        />

                        {/* AI Instructions Input */}
                        <div className="bg-[#fcfcf9] border border-[#e5e5dd] rounded-2xl p-3.5 space-y-2">
                          <span className="text-xs font-bold text-stone-700 uppercase tracking-wider block">
                            Instruera AI-Agenten
                          </span>
                          <div className="flex gap-2">
                            <input
                              type="text"
                              placeholder="t.ex. 'Be om kunden fotmått i mm', 'Erbjud 15% rabattkod', 'Svara på engelska'..."
                              value={regenInstructions}
                              onChange={(e) => setRegenInstructions(e.target.value)}
                              onKeyDown={(e) => e.key === "Enter" && handleRegenerateDraft()}
                              className="flex-1 text-xs border border-[#e5e5dd] bg-white rounded-xl px-3.5 py-2 outline-none focus:border-[#4d5139]"
                            />
                            <button
                              onClick={handleRegenerateDraft}
                              disabled={regeneratingDraft || !regenInstructions.trim()}
                              className="bg-[#4d5139] hover:bg-[#3d412d] disabled:opacity-40 text-white text-xs font-bold px-4 py-2 rounded-xl transition flex items-center gap-1.5 cursor-pointer shrink-0"
                            >
                              <Sparkles className="h-3.5 w-3.5" />
                              {regeneratingDraft ? "Regenererar..." : "Regenerera"}
                            </button>
                          </div>
                        </div>

                        {/* Actions */}
                        <div className="flex flex-wrap gap-2.5 justify-end pt-2">
                          <button
                            onClick={handleFlagManual}
                            className="px-4 py-2 border border-[#e5e5dd] rounded-xl text-xs font-bold text-stone-600 bg-white hover:bg-stone-50 transition cursor-pointer"
                          >
                            Manuell hantering
                          </button>
                          
                          <button
                            onClick={handleRejectDraft}
                            className="px-4 py-2 border border-rose-200 text-rose-700 rounded-xl text-xs font-bold bg-white hover:bg-rose-50 transition cursor-pointer"
                          >
                            Avvisa utkast
                          </button>

                          <button
                            onClick={handleSaveDraft}
                            disabled={savingDraft}
                            className="px-4 py-2 bg-stone-100 hover:bg-stone-200 text-[#2a2c1e] border border-[#e5e5dd] rounded-xl text-xs font-bold transition cursor-pointer"
                          >
                            {savingDraft ? "Sparar..." : "Spara ändringar"}
                          </button>

                          <button
                            onClick={handleApproveAndSend}
                            disabled={sendingEmail}
                            className="px-5 py-2.5 bg-[#4d5139] hover:bg-[#3d412d] disabled:opacity-50 text-white rounded-xl text-xs font-bold flex items-center gap-2 shadow-md transition cursor-pointer"
                          >
                            <Send className="h-4 w-4" />
                            {sendingEmail ? "Skickar..." : "GODKÄNN & SKICKA SVAR"}
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Direct Reply Editor */}
                    {replyTab === "direct_reply" && (
                      <div className="space-y-4">
                        {/* Macro bar */}
                        <div className="bg-[#fcfcf9] border border-[#e5e5dd] rounded-2xl p-3.5 space-y-2">
                          <span className="text-xs font-bold text-stone-700 uppercase tracking-wider block">
                            Snabbmallar & Canned Responses
                          </span>
                          <div className="flex flex-wrap gap-2">
                            {CANNED_RESPONSES.map((macro) => (
                              <button
                                key={macro.id}
                                onClick={() => setCustomReplyContent(macro.content)}
                                className="text-xs bg-white border border-[#e5e5dd] hover:border-[#4d5139] hover:bg-[#4d5139]/5 text-stone-700 font-semibold px-3 py-1.5 rounded-xl transition cursor-pointer"
                              >
                                {macro.title}
                              </button>
                            ))}
                          </div>
                        </div>

                        <textarea
                          rows={10}
                          value={customReplyContent}
                          onChange={(e) => setCustomReplyContent(e.target.value)}
                          placeholder="Skriv ditt direkta e-postsvar här..."
                          className="w-full text-xs text-[#2a2c1e] border border-[#e5e5dd] bg-white rounded-2xl p-4 outline-none focus:border-[#4d5139] font-sans leading-relaxed shadow-inner"
                        />

                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div className="flex items-center gap-2 text-xs font-sans">
                            <span className="font-bold text-stone-600 text-xs">Sätt status efter sändning:</span>
                            <select
                              value={targetReplyStatus}
                              onChange={(e) => setTargetReplyStatus(e.target.value as EmailThreadStatus)}
                              className="p-1.5 border border-[#e5e5dd] bg-white rounded-xl text-stone-800 text-xs font-bold outline-none focus:border-[#4d5139]"
                            >
                              <option value="pending_customer">Väntar på kund</option>
                              <option value="resolved">Löst</option>
                              <option value="replied">Besvarat</option>
                              <option value="closed">Stängt</option>
                            </select>
                          </div>

                          <button
                            onClick={handleSendCustomReply}
                            disabled={sendingEmail || !customReplyContent.trim()}
                            className="px-6 py-2.5 bg-[#4d5139] hover:bg-[#3d412d] disabled:opacity-50 text-white rounded-xl text-xs font-bold flex items-center gap-2 shadow-md transition cursor-pointer"
                          >
                            <Send className="h-4 w-4" />
                            <span>{sendingEmail ? "Skickar..." : "SKICKA DIREKT E-POSTSVAR"}</span>
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Internal Notes inside Fullscreen */}
                  <div className="bg-[#fcfcf9] border border-[#e5e5dd] rounded-2xl p-5 space-y-4">
                    <div className="flex justify-between items-center border-b border-[#e5e5dd]/70 pb-2">
                      <span className="font-bold text-xs text-[#2a2c1e] uppercase tracking-wider flex items-center gap-2">
                        <StickyNote className="h-4 w-4 text-amber-700" />
                        Interna anteckningar & teamkommentarer ({selectedThreadDetail.notes?.length || 0})
                      </span>
                    </div>

                    <div className="space-y-2 max-h-[160px] overflow-y-auto scrollbar-thin">
                      {(!selectedThreadDetail.notes || selectedThreadDetail.notes.length === 0) ? (
                        <p className="text-xs text-stone-400 italic py-2 text-center">
                          Inga interna anteckningar ännu.
                        </p>
                      ) : (
                        selectedThreadDetail.notes.map((note) => (
                          <div key={note.id} className="p-3 bg-amber-50/60 border border-amber-200/70 rounded-xl text-xs space-y-1">
                            <div className="flex justify-between items-center text-[10px] text-stone-500">
                              <span className="font-bold text-amber-950">{note.author}</span>
                              <div className="flex items-center gap-2">
                                <span>{new Date(note.createdAt).toLocaleString("sv-SE")}</span>
                                <button
                                  onClick={() => handleDeleteNote(note.id)}
                                  className="text-stone-400 hover:text-rose-600 cursor-pointer"
                                >
                                  <Trash2 className="h-3 w-3" />
                                </button>
                              </div>
                            </div>
                            <p className="text-stone-800 whitespace-pre-wrap">{note.content}</p>
                          </div>
                        ))
                      )}
                    </div>

                    {/* New Note Form */}
                    <div className="flex gap-2 pt-2">
                      <textarea
                        rows={2}
                        placeholder="Skriv en intern anteckning..."
                        value={newNoteContent}
                        onChange={(e) => setNewNoteContent(e.target.value)}
                        className="flex-1 text-xs border border-[#e5e5dd] bg-white rounded-xl p-2.5 outline-none focus:border-[#4d5139]"
                      />
                      <button
                        onClick={handleAddNote}
                        disabled={addingNote || !newNoteContent.trim()}
                        className="px-4 bg-[#4d5139] hover:bg-[#3d412d] text-white rounded-xl text-xs font-bold transition flex items-center justify-center cursor-pointer shrink-0"
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Right Side Sidebar (col-span-4): Ticket Lifecycle Controls & Order / KB Details */}
                <div className="lg:col-span-4 space-y-6">
                  
                  {/* Ticket Lifecycle Panel */}
                  <div className="bg-[#fcfcf9] border border-[#e5e5dd] rounded-2xl p-5 space-y-4">
                    <span className="font-bold text-xs text-[#2a2c1e] uppercase tracking-wider block border-b border-[#e5e5dd]/70 pb-2">
                      ⚙️ Ärendekontroll & Status
                    </span>

                    <div className="space-y-3 text-xs">
                      <div>
                        <label className="text-[11px] font-bold text-stone-500 block mb-1">Status:</label>
                        <select
                          value={selectedThreadDetail.thread.status}
                          onChange={(e) => handleUpdateStatus(e.target.value as EmailThreadStatus)}
                          disabled={changingStatus}
                          className="w-full p-2 border border-[#e5e5dd] bg-white rounded-xl font-bold text-stone-800 text-xs outline-none focus:border-[#4d5139]"
                        >
                          <option value="unread">Oläst</option>
                          <option value="in_progress">Pågående / Behandlas</option>
                          <option value="needs_review">Behöver granskning</option>
                          <option value="pending_customer">Väntar på kund</option>
                          <option value="replied">Besvarat</option>
                          <option value="resolved">Löst</option>
                          <option value="closed">Stängt</option>
                          <option value="manual">Manuell</option>
                        </select>
                      </div>

                      <div>
                        <label className="text-[11px] font-bold text-stone-500 block mb-1">Tilldelad Agent:</label>
                        <select
                          value={selectedThreadDetail.thread.assignedAgent || "Ej tilldelad"}
                          onChange={(e) => handleUpdateStatus(selectedThreadDetail.thread.status, e.target.value)}
                          disabled={changingStatus}
                          className="w-full p-2 border border-[#e5e5dd] bg-white rounded-xl text-stone-800 text-xs outline-none focus:border-[#4d5139]"
                        >
                          <option value="Ej tilldelad">Ej tilldelad</option>
                          <option value="Christian (Support)">Christian (Support)</option>
                          <option value="Sara (Reklamation)">Sara (Reklamation)</option>
                          <option value="Erik (Lager & Logistik)">Erik (Lager)</option>
                        </select>
                      </div>

                      <div>
                        <label className="text-[11px] font-bold text-stone-500 block mb-1">Prioritet:</label>
                        <select
                          value={selectedThreadDetail.thread.urgency || "low"}
                          onChange={(e) => handleUpdateStatus(selectedThreadDetail.thread.status, selectedThreadDetail.thread.assignedAgent, e.target.value as any)}
                          disabled={changingStatus}
                          className="w-full p-2 border border-[#e5e5dd] bg-white rounded-xl text-stone-800 text-xs outline-none focus:border-[#4d5139]"
                        >
                          <option value="low">Låg</option>
                          <option value="medium">Medium</option>
                          <option value="high">Hög</option>
                          <option value="urgent">Brådskande / Urgent</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  {/* Linked Shopify Order */}
                  <div className="bg-[#fcfcf9] border border-[#e5e5dd] rounded-2xl p-5 space-y-3">
                    <div className="flex items-center gap-2 border-b border-[#e5e5dd]/70 pb-2">
                      <ShoppingBag className="h-4 w-4 text-[#4d5139]" />
                      <span className="font-bold text-xs text-[#2a2c1e]">Shopify Butiksorder</span>
                    </div>

                    {selectedThreadDetail.linkedOrder ? (
                      <div className="space-y-3 text-xs">
                        <div className="flex justify-between items-center">
                          <span className="font-mono font-bold text-[#2a2c1e] text-sm">
                            {selectedThreadDetail.linkedOrder.orderNumber}
                          </span>
                          <span className="bg-[#4d5139]/10 text-[#4d5139] text-[10px] font-bold px-2 py-0.5 rounded font-mono uppercase">
                            {selectedThreadDetail.linkedOrder.status}
                          </span>
                        </div>

                        <div className="text-stone-600 space-y-1 text-xs">
                          <p><span className="font-medium text-stone-500">Mottagare:</span> {selectedThreadDetail.linkedOrder.customerName}</p>
                          <p><span className="font-medium text-stone-500">Lagerplats:</span> <span className="font-bold">{selectedThreadDetail.linkedOrder.shippingLocation === "TJÅKKO" ? "ÖSTERSUND (1-2 dgr)" : "FJÄRRLAGER (5-7 dgr)"}</span></p>
                          <p><span className="font-medium text-stone-500">Lagd den:</span> {new Date(selectedThreadDetail.linkedOrder.createdAt).toLocaleDateString()}</p>
                        </div>

                        <div className="pt-2 border-t border-stone-200/60 space-y-1">
                          <span className="text-[10px] font-bold text-stone-400 block uppercase tracking-wider">Artiklar</span>
                          {selectedThreadDetail.linkedOrder.items.map((item, idx) => (
                            <div key={idx} className="flex justify-between text-xs text-stone-700 font-mono">
                              <span className="truncate max-w-[170px]">{item.productName}</span>
                              <span>Stl {item.size} × {item.quantity}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <p className="text-xs text-stone-400 italic py-2 text-center">
                        Ingen Shopify-order tillkopplad.
                      </p>
                    )}
                  </div>

                  {/* Knowledge Base & Policy */}
                  <div className="bg-[#fcfcf9] border border-[#e5e5dd] rounded-2xl p-5 space-y-3">
                    <div className="flex items-center gap-2 border-b border-[#e5e5dd]/70 pb-2">
                      <BookOpen className="h-4 w-4 text-[#4d5139]" />
                      <span className="font-bold text-xs text-[#2a2c1e]">Kunskapsdatabas & Policy</span>
                    </div>

                    <div className="space-y-2 max-h-[220px] overflow-y-auto text-xs leading-relaxed scrollbar-thin">
                      {selectedThreadDetail.relevantFAQs.length === 0 && selectedThreadDetail.relevantPolicies.length === 0 ? (
                        <p className="text-xs text-stone-400 italic py-2 text-center">
                          Inga matchningar i kunskapsdatabasen.
                        </p>
                      ) : (
                        <>
                          {selectedThreadDetail.relevantFAQs.map((faq) => (
                            <div key={faq.id} className="p-2.5 bg-white rounded-xl border border-stone-200/60">
                              <span className="font-bold text-[#2a2c1e] text-[11px] block">FAQ: {faq.question}</span>
                              <p className="text-stone-600 mt-0.5 text-xs">{faq.answer}</p>
                            </div>
                          ))}
                          {selectedThreadDetail.relevantPolicies.map((policy) => (
                            <div key={policy.id} className="p-2.5 bg-white rounded-xl border border-stone-200/60">
                              <span className="font-bold text-[#2a2c1e] text-[11px] block">POLICY: {policy.title}</span>
                              <p className="text-stone-600 mt-0.5 text-xs">{policy.content}</p>
                            </div>
                          ))}
                        </>
                      )}
                    </div>
                  </div>

                </div>

              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Simulator Modal Backdrop & Container */}
      {showSimulatorModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-xs">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white w-full max-w-xl rounded-3xl border border-[#e5e5dd] shadow-xl p-5 space-y-4"
          >
            <div className="flex justify-between items-center border-b border-[#e5e5dd] pb-3">
              <div className="flex items-center gap-1.5">
                <Play className="h-5 w-5 text-[#4d5139]" />
                <h3 className="font-sans font-bold text-[#2a2c1e] text-base">E-post Simulator (Inkommande mail)</h3>
              </div>
              <button
                onClick={() => setShowSimulatorModal(false)}
                className="p-1 rounded-lg hover:bg-stone-100 transition text-stone-400"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <p className="text-xs text-stone-500 font-sans leading-normal">
              Välj en snabbmall för att testa hur systemets AI-katalogisering, sentiment-analys, order-matchning och e-post-utkastare fungerar direkt:
            </p>

            <div className="flex flex-wrap gap-2 pb-2">
              <button
                type="button"
                onClick={() => applySimulationTemplate("sizing")}
                className="bg-[#4d5139]/5 border border-[#4d5139]/10 hover:bg-[#4d5139]/10 rounded-xl px-3 py-1.5 text-xs text-[#4d5139] font-bold cursor-pointer"
              >
                📏 Storlek & Passform (Shapen)
              </button>
              <button
                type="button"
                onClick={() => applySimulationTemplate("shipping")}
                className="bg-[#4d5139]/5 border border-[#4d5139]/10 hover:bg-[#4d5139]/10 rounded-xl px-3 py-1.5 text-xs text-[#4d5139] font-bold cursor-pointer"
              >
                🚚 Leveranstid (Fjärrlager)
              </button>
              <button
                type="button"
                onClick={() => applySimulationTemplate("claim")}
                className="bg-[#4d5139]/5 border border-[#4d5139]/10 hover:bg-[#4d5139]/10 rounded-xl px-3 py-1.5 text-xs text-[#4d5139] font-bold cursor-pointer"
              >
                ⚠️ Reklamation (Realfoot)
              </button>
            </div>

            <div className="space-y-3.5 text-xs font-sans">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-bold text-stone-500 uppercase tracking-wider mb-1">Avsändarnamn</label>
                  <input
                    type="text"
                    value={simSenderName}
                    onChange={(e) => setSimSenderName(e.target.value)}
                    className="w-full text-xs text-[#2a2c1e] border border-[#e5e5dd] rounded-xl p-2 bg-[#fcfcf9] outline-none focus:border-[#4d5139]"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-stone-500 uppercase tracking-wider mb-1">Avsändar-epost (matchar order)</label>
                  <input
                    type="email"
                    value={simSenderEmail}
                    onChange={(e) => setSimSenderEmail(e.target.value)}
                    className="w-full text-xs text-[#2a2c1e] border border-[#e5e5dd] rounded-xl p-2 bg-[#fcfcf9] outline-none focus:border-[#4d5139] font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-stone-500 uppercase tracking-wider mb-1">Ämnesrad (Subject)</label>
                <input
                  type="text"
                  value={simSubject}
                  onChange={(e) => setSimSubject(e.target.value)}
                  className="w-full text-xs text-[#2a2c1e] border border-[#e5e5dd] rounded-xl p-2 bg-[#fcfcf9] outline-none focus:border-[#4d5139]"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-stone-500 uppercase tracking-wider mb-1">Mailinnehåll (Brödtext)</label>
                <textarea
                  rows={6}
                  value={simContent}
                  onChange={(e) => setSimContent(e.target.value)}
                  className="w-full text-xs text-[#2a2c1e] border border-[#e5e5dd] rounded-xl p-2.5 bg-[#fcfcf9] outline-none focus:border-[#4d5139] font-sans leading-relaxed"
                />
              </div>
            </div>

            <div className="flex gap-2.5 pt-3 border-t border-[#e5e5dd] justify-end">
              <button
                type="button"
                onClick={() => setShowSimulatorModal(false)}
                className="px-4 py-2 border border-[#e5e5dd] text-stone-600 rounded-xl text-xs font-bold hover:bg-stone-50 cursor-pointer"
              >
                Avbryt
              </button>
              <button
                type="button"
                onClick={handleSimulateEmail}
                disabled={simulating || !simSubject.trim() || !simContent.trim() || !simSenderEmail.trim()}
                className="px-5 py-2.5 bg-[#4d5139] hover:bg-[#3d412d] disabled:opacity-40 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-sm cursor-pointer"
              >
                <Play className="h-3.5 w-3.5" />
                {simulating ? "Simulerar..." : "Simulera & Skicka in"}
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* Reconciliation Modal Backdrop & Container */}
      {showReconcileModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-xs">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white w-full max-w-md rounded-3xl border border-[#e5e5dd] shadow-xl p-5 space-y-4"
          >
            <div className="flex justify-between items-center border-b border-[#e5e5dd] pb-3">
              <div className="flex items-center gap-1.5">
                <ShieldAlert className="h-5 w-5 text-[#4d5139]" />
                <h3 className="font-sans font-bold text-[#2a2c1e] text-base">Robusthetsanalys & Avstämning</h3>
              </div>
              <button
                onClick={() => setShowReconcileModal(false)}
                className="p-1 rounded-lg hover:bg-stone-100 transition text-stone-400 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {reconciling ? (
              <div className="py-12 flex flex-col items-center justify-center text-center space-y-4 font-sans">
                <RefreshCw className="h-10 w-10 text-[#4d5139] animate-spin" />
                <div className="space-y-1">
                  <p className="text-sm font-bold text-[#2a2c1e]">Analyserar e-postinkorgen...</p>
                  <p className="text-xs text-stone-500 max-w-sm leading-relaxed">
                    Vi stämmer av alla aktiva UIDs i din Loopia-inkorg mot databasen och söker efter förlorade meddelanden eller synkroniseringsgap.
                  </p>
                </div>
              </div>
            ) : reconcileResult ? (
              <div className="space-y-4 font-sans">
                {/* Status Card */}
                <div className={`p-4 rounded-2xl flex items-start gap-3.5 border ${
                  (reconcileResult.missingUids && reconcileResult.missingUids.length > 0) || reconcileResult.reconciledCount > 0
                    ? "bg-amber-50/70 border-amber-200 text-amber-900"
                    : "bg-emerald-50/70 border-emerald-200 text-emerald-900"
                }`}>
                  {(reconcileResult.missingUids && reconcileResult.missingUids.length > 0) || reconcileResult.reconciledCount > 0 ? (
                    <ShieldAlert className="h-5 w-5 text-amber-600 shrink-0 mt-0.5 animate-bounce" />
                  ) : (
                    <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
                  )}
                  <div className="space-y-1">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-stone-500">Analysstatus</p>
                    <p className="text-sm font-bold">
                      {reconcileResult.reconciledCount > 0 
                        ? `Åtgärdat: ${reconcileResult.reconciledCount} förlorade mail återställda!` 
                        : "100% Synkroniserad & Säkrad"}
                    </p>
                    <p className="text-xs text-stone-600 leading-normal">
                      {reconcileResult.details}
                    </p>
                  </div>
                </div>

                {/* Audit Details Grid */}
                <div className="grid grid-cols-2 gap-3 bg-[#fcfcf9] p-4 rounded-2xl border border-[#e5e5dd]">
                  <div className="space-y-0.5">
                    <span className="text-[10px] uppercase font-bold text-stone-500 tracking-wider">Loopia IMAP Inbox</span>
                    <p className="text-lg font-extrabold text-[#2a2c1e]">{reconcileResult.totalInInbox} st</p>
                  </div>
                  <div className="space-y-0.5">
                    <span className="text-[10px] uppercase font-bold text-stone-500 tracking-wider">Tjåkko Databas</span>
                    <p className="text-lg font-extrabold text-[#2a2c1e]">{reconcileResult.totalInDb} st</p>
                  </div>
                  <div className="space-y-0.5 col-span-2 border-t border-[#e5e5dd] pt-3 mt-1 flex justify-between items-center">
                    <div>
                      <span className="text-[10px] uppercase font-bold text-stone-500 tracking-wider">Gap / Missade Mail</span>
                      <p className="text-sm font-bold text-[#2a2c1e]">{reconcileResult.missingUids ? reconcileResult.missingUids.length : 0} st</p>
                    </div>
                    {reconcileResult.reconciledCount > 0 && (
                      <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-1 rounded-lg">Automatisk återläsning klar</span>
                    )}
                  </div>
                </div>

                {/* Robustness Best Practices Checklist */}
                <div className="space-y-2">
                  <h4 className="text-xs font-bold text-stone-500 uppercase tracking-wider">Implementerad Säkerhet & Best Practice</h4>
                  <div className="space-y-1.5 text-xs text-stone-700 bg-white p-3 border border-[#e5e5dd] rounded-2xl">
                    <div className="flex items-center gap-2">
                      <Check className="h-4 w-4 text-emerald-600 shrink-0" />
                      <span><strong>Ingest First, Move Later:</strong> Förhindrar mailförlust vid serveravbrott.</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Check className="h-4 w-4 text-emerald-600 shrink-0" />
                      <span><strong>RFC-Header Trådning:</strong> Message-ID, In-Reply-To & References länkning.</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Check className="h-4 w-4 text-emerald-600 shrink-0" />
                      <span><strong>UID-baserad Spårning:</strong> Ignorerar sekvensnummer, låser mot IMAP UID.</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Check className="h-4 w-4 text-emerald-600 shrink-0" />
                      <span><strong>Reconciliation Engine:</strong> Jämför djupt inkorg och databas för noll procent bortfall.</span>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="py-6 text-center text-xs text-stone-400">Ingen data tillgänglig.</div>
            )}

            <div className="flex gap-2.5 pt-3 border-t border-[#e5e5dd] justify-end">
              <button
                type="button"
                onClick={() => setShowReconcileModal(false)}
                className="px-5 py-2.5 bg-[#4d5139] hover:bg-[#3d412d] text-white rounded-xl text-xs font-bold cursor-pointer transition shadow-sm"
              >
                Stäng analys
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
