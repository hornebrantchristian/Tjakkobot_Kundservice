import React, { useState, useEffect } from "react";
import {
  BookOpen, Sparkles, Plus, Search, ChevronRight, Edit3, CheckCircle2,
  HelpCircle, ExternalLink, RefreshCw, FileText, Send, ArrowRight, Database, UploadCloud, Info,
  Zap, Cpu, Layers, ShieldCheck, TrendingUp, Coins, Trash2, Play, Check, X, FolderKanban
} from "lucide-react";
import ReactMarkdown from "react-markdown";
import KnowledgeFilesBank from "./KnowledgeFilesBank";

export default function KnowledgeBaseManagerView() {
  const [activeTab, setActiveTab] = useState<"files_bank" | "articles" | "cache" | "product_matrix" | "size_matrix" | "generator" | "notebooklm" | "self_service">("files_bank");
  const [searchQuery, setSearchQuery] = useState("");

  // Cache & Mastermind states
  const [cacheEntries, setCacheEntries] = useState<any[]>([]);
  const [cacheStats, setCacheStats] = useState<any>({
    totalEntries: 0,
    verifiedEntries: 0,
    totalHits: 0,
    totalTokensSaved: 0,
    estimatedCostSavedSek: "0.00",
    cacheHitRatePercent: 0
  });
  const [loadingCache, setLoadingCache] = useState(false);
  const [cacheFilter, setCacheFilter] = useState<"all" | "verified" | "auto">("all");

  // Shoe Size Matrix Database State
  const [sizeMatrix, setSizeMatrix] = useState<any[]>([]);
  const [loadingSizeMatrix, setLoadingSizeMatrix] = useState(false);
  const [sizeSearchFilter, setSizeSearchFilter] = useState("");
  
  // New Cache Modal State
  const [showAddCacheModal, setShowAddCacheModal] = useState(false);
  const [newIntentKey, setNewIntentKey] = useState("");
  const [newIntentTitle, setNewIntentTitle] = useState("");
  const [newSampleQuestions, setNewSampleQuestions] = useState("");
  const [newCachedResponse, setNewCachedResponse] = useState("");
  const [newSubAgent, setNewSubAgent] = useState<string>("PRODUCT VARIANT & MATERIAL EXPERT");

  // Mastermind Test Simulator State
  const [simQuestion, setSimQuestion] = useState("Vilken storlek ska jag välja i M77 kängan?");
  const [simulating, setSimulating] = useState(false);
  const [simResult, setSimResult] = useState<any>(null);

  // Product Master Matrix State
  const [productMatrix, setProductMatrix] = useState<any[]>([]);
  const [loadingMatrix, setLoadingMatrix] = useState(false);

  // Generator states
  const [genTopic, setGenTopic] = useState("Skötselråd för barfotaskor i vattenavvisande läder");
  const [generating, setGenerating] = useState(false);
  const [generatedMarkdown, setGeneratedMarkdown] = useState<string | null>(null);

  // NotebookLM states
  const [notebookTitle, setNotebookTitle] = useState("Tjåkko Kängskola NotebookLM Export");
  const [notebookNotes, setNotebookNotes] = useState("");
  const [importingNotebook, setImportingNotebook] = useState(false);
  const [notebookResult, setNotebookResult] = useState<{ summary: string; articles: any[] } | null>(null);

  // Self-service demo states
  const [portalOrderNum, setPortalOrderNum] = useState("#5101");
  const [portalEmail, setPortalEmail] = useState("christian.hornebrant@gmail.com");
  const [portalResult, setPortalResult] = useState<any>(null);
  const [searchingOrder, setSearchingOrder] = useState(false);

  // Mock initial FAQ articles
  const [articles, setArticles] = useState([
    {
      id: "faq-1",
      title: "Hur väljer jag rätt storlek för Tjåkko barfotaskor?",
      category: "Storlekar & Passform",
      views: 1420,
      content: "Våra barfotaskor som Shapen Vibin' och Realfoot Trekker High har en extra bred tåbox. Vi rekommenderar att du mäter din fot i mm och lägger till 5–8 mm rörelsemarginal för bästa komfort."
    },
    {
      id: "faq-2",
      title: "Hur fungerar digitala returer och byten?",
      category: "Retur & Byten",
      views: 980,
      content: "Du genomför din retur på tjakko.returnflows.com. När du valt om du vill byta storlek genereras en gratis QR-kod för PostNord direkt i mobilen."
    },
    {
      id: "faq-3",
      title: "Vad är leveranstiden från Jämtland/Östersund?",
      category: "Leverans & Frakt",
      views: 2150,
      content: "Artiklar på vårt huvudlager skickas normalt inom 24 timmar och når dig inom 1–2 helgfria vardagar med PostNord eller Budbee."
    }
  ]);

  useEffect(() => {
    fetchCacheData();
    fetchProductMatrixData();
    fetchSizeMatrixData();
  }, []);

  const fetchSizeMatrixData = async () => {
    setLoadingSizeMatrix(true);
    try {
      const res = await fetch("/api/support/knowledge-base/size-matrix");
      if (res.ok) {
        const data = await res.json();
        setSizeMatrix(data.shoeSizingDatabase || []);
      }
    } catch (err) {
      console.error("Failed to fetch size matrix:", err);
    } finally {
      setLoadingSizeMatrix(false);
    }
  };

  const fetchCacheData = async () => {
    setLoadingCache(true);
    try {
      const res = await fetch("/api/support/knowledge-base/cache");
      if (res.ok) {
        const data = await res.json();
        setCacheEntries(data.cachedEntries || []);
        if (data.stats) setCacheStats(data.stats);
      }
    } catch (err) {
      console.error("Failed to fetch cache data:", err);
    } finally {
      setLoadingCache(false);
    }
  };

  const fetchProductMatrixData = async () => {
    setLoadingMatrix(true);
    try {
      const res = await fetch("/api/support/knowledge-base/product-matrix");
      if (res.ok) {
        const data = await res.json();
        setProductMatrix(data.productMasterMatrix || []);
      }
    } catch (err) {
      console.error("Failed to fetch product matrix:", err);
    } finally {
      setLoadingMatrix(false);
    }
  };

  const handleToggleVerification = async (entry: any) => {
    try {
      const res = await fetch("/api/support/knowledge-base/cache", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: entry.id,
          isVerified: !entry.isVerified
        })
      });
      if (res.ok) {
        fetchCacheData();
      }
    } catch (err) {
      console.error("Failed to toggle verification:", err);
    }
  };

  const handleDeleteCache = async (id: string) => {
    try {
      const res = await fetch(`/api/support/knowledge-base/cache/${id}`, {
        method: "DELETE"
      });
      if (res.ok) {
        fetchCacheData();
      }
    } catch (err) {
      console.error("Failed to delete cache entry:", err);
    }
  };

  const handleSaveNewCacheEntry = async () => {
    if (!newIntentTitle || !newCachedResponse) return;
    try {
      const questionsArray = newSampleQuestions
        .split("\n")
        .map((q) => q.trim())
        .filter((q) => q.length > 0);

      const res = await fetch("/api/support/knowledge-base/cache", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          intentKey: newIntentKey || `INTENT_${Date.now().toString(36).toUpperCase()}`,
          title: newIntentTitle,
          sampleQuestions: questionsArray.length > 0 ? questionsArray : [newIntentTitle],
          cachedResponse: newCachedResponse,
          subAgent: newSubAgent,
          isVerified: true
        })
      });

      if (res.ok) {
        setShowAddCacheModal(false);
        setNewIntentKey("");
        setNewIntentTitle("");
        setNewSampleQuestions("");
        setNewCachedResponse("");
        fetchCacheData();
      }
    } catch (err) {
      console.error("Failed to create cache entry:", err);
    }
  };

  const handleRunMastermindSimulator = async () => {
    if (!simQuestion.trim()) return;
    setSimulating(true);
    setSimResult(null);

    try {
      const res = await fetch("/api/internal-chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [{ role: "user", content: simQuestion }]
        })
      });

      if (res.ok) {
        const data = await res.json();
        setSimResult(data);
        fetchCacheData();
      }
    } catch (err) {
      console.error("Simulator test error:", err);
    } finally {
      setSimulating(false);
    }
  };

  const handleGenerateArticle = async () => {
    if (!genTopic.trim()) return;
    setGenerating(true);
    setGeneratedMarkdown(null);
    try {
      const res = await fetch("/api/support/knowledge-base/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic: genTopic })
      });
      if (res.ok) {
        const data = await res.json();
        setGeneratedMarkdown(data.articleMarkdown);
      }
    } catch (err) {
      console.error("Failed to generate article:", err);
    } finally {
      setGenerating(false);
    }
  };

  const handleImportNotebookLM = async () => {
    if (!notebookNotes.trim()) return;
    setImportingNotebook(true);
    setNotebookResult(null);
    try {
      const res = await fetch("/api/support/knowledge-base/import-notebooklm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: notebookTitle,
          rawNotes: notebookNotes
        })
      });
      if (res.ok) {
        const data = await res.json();
        if (data.imported) {
          setNotebookResult(data.imported);
        }
      }
    } catch (err) {
      console.error("Failed to import NotebookLM notes:", err);
    } finally {
      setImportingNotebook(false);
    }
  };

  const handleSaveNotebookArticles = () => {
    if (!notebookResult || !notebookResult.articles) return;
    const newArts = notebookResult.articles.map((art, idx) => ({
      id: `notebooklm-${Date.now()}-${idx}`,
      title: art.title,
      category: art.category || "NotebookLM Import",
      views: 1,
      content: art.content
    }));
    setArticles([...newArts, ...articles]);
    setActiveTab("articles");
    setNotebookResult(null);
    setNotebookNotes("");
  };

  const loadDemoNotebookText = (type: "leather" | "returns") => {
    if (type === "leather") {
      setNotebookTitle("NotebookLM Export: Skovård & Läderfett för M77 och Realfoot");
      setNotebookNotes(`### Anteckningar från NotebookLM källbok "Tjåkko Material & Vård":
1. Om smörjning av M77 Feltstøvel och Realfoot Trekker High:
- Det är extremt viktigt att inte låta fullnarvsläder torka ut efter vandring i blöt terräng.
- Rengör alltid kängorna med ljummet vatten och en mjuk borste först.
- Smörj lädret med flytande läderbalsam eller naturligt bivax medan lädret fortfarande är aningen fuktigt för att ge bäst penetrering.
- Torka ALDRIG kängor i torkskåp eller över 40 grader varmt, eftersom lädret kan spricka och torka ut.
2. Impregnering av textil och barfotaskor:
- Använd vattenbaserad impregneringsspray utan PFAS (t.ex. Pedag Protector XXL) för Shapen Vibin' och Be Lenka.
- Låt torka i rumstemperatur i minst 12 timmar före användning.`);
    } else {
      setNotebookTitle("NotebookLM Export: Tjåkko Garantipolicy & Returregler 2026");
      setNotebookNotes(`### Anteckningar från NotebookLM källbok "Tjåkko Policy & Kundvillkor":
1. Returrätt & Öppet köp:
- Tjåkko erbjuder 30 dagars öppet köp på oanvända produkter i originalförpackning.
- Fria byten gäller alltid om kunden vill byta till en annan storlek eller färg.
2. Reklamationsrätt vid tillverkningsfel:
- Du har 3 års reklamationsrätt enligt konsumentköplagen.
- Normalt slitage eller skador orsakade av torkskåp ersätts inte som tillverkningsfel.`);
    }
  };

  const handleSaveArticle = () => {
    if (!generatedMarkdown) return;
    const newArt = {
      id: `faq-${Date.now()}`,
      title: genTopic,
      category: "AI-Genererad Guide",
      views: 1,
      content: generatedMarkdown
    };
    setArticles([newArt, ...articles]);
    setActiveTab("articles");
    setGeneratedMarkdown(null);
  };

  const handleOrderLookup = async () => {
    if (!portalOrderNum || !portalEmail) return;
    setSearchingOrder(true);
    setPortalResult(null);
    try {
      const res = await fetch(`/api/orders/lookup?orderNumber=${encodeURIComponent(portalOrderNum)}&email=${encodeURIComponent(portalEmail)}`);
      if (res.ok) {
        const data = await res.json();
        setPortalResult(data);
      } else {
        setPortalResult({ error: "Ingen order hittades med dessa uppgifter." });
      }
    } catch (err) {
      setPortalResult({ error: "Nätverksfel vid orderuppslag." });
    } finally {
      setSearchingOrder(false);
    }
  };

  return (
    <div className="space-y-6 font-sans">
      {/* Header Info Panel */}
      <div className="bg-white rounded-3xl border border-[#e5e5dd] shadow-xs p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <div className="p-2 bg-[#4d5139]/10 rounded-2xl text-[#4d5139]">
              <BookOpen className="h-5 w-5" />
            </div>
            <h3 className="font-bold text-lg text-[#2a2c1e]">Knowledge Base & Självserviceportal (Re:amaze / Gorgias)</h3>
          </div>
          <p className="text-xs text-stone-500 mt-1 max-w-xl leading-relaxed">
            Publicera hjälpartiklar som tränar AI-agenten och ge dina kunder möjlighet att självständigt hantera sina order och returer.
          </p>
        </div>

        {/* View switcher buttons */}
        <div className="flex flex-wrap gap-1.5 bg-[#fcfcf9] p-1.5 border border-[#e5e5dd] rounded-2xl">
          <button
            onClick={() => setActiveTab("files_bank")}
            className={`px-3 py-1.5 text-xs font-bold rounded-xl transition flex items-center gap-1.5 cursor-pointer ${
              activeTab === "files_bank" ? "bg-[#4d5139] text-white shadow-xs" : "text-stone-600 hover:text-black"
            }`}
          >
            <FolderKanban className="h-3.5 w-3.5 text-amber-300" />
            📁 Fildropp / Kunskapsbank
          </button>

          <button
            onClick={() => setActiveTab("cache")}
            className={`px-3 py-1.5 text-xs font-bold rounded-xl transition flex items-center gap-1.5 cursor-pointer ${
              activeTab === "cache" ? "bg-[#4d5139] text-white shadow-xs" : "text-stone-600 hover:text-black"
            }`}
          >
            <Zap className="h-3.5 w-3.5 text-amber-400 fill-amber-400" />
            AI Response Cache
          </button>

          <button
            onClick={() => setActiveTab("product_matrix")}
            className={`px-3 py-1.5 text-xs font-bold rounded-xl transition flex items-center gap-1.5 cursor-pointer ${
              activeTab === "product_matrix" ? "bg-[#4d5139] text-white shadow-xs" : "text-stone-600 hover:text-black"
            }`}
          >
            <Cpu className="h-3.5 w-3.5 text-emerald-400" />
            Product Master Matrix
          </button>

          <button
            onClick={() => setActiveTab("size_matrix")}
            className={`px-3 py-1.5 text-xs font-bold rounded-xl transition flex items-center gap-1.5 cursor-pointer ${
              activeTab === "size_matrix" ? "bg-[#4d5139] text-white shadow-xs" : "text-stone-600 hover:text-black"
            }`}
          >
            <Database className="h-3.5 w-3.5 text-cyan-400" />
            Skoläster & Storleksmått
          </button>

          <button
            onClick={() => setActiveTab("articles")}
            className={`px-3 py-1.5 text-xs font-bold rounded-xl transition cursor-pointer ${
              activeTab === "articles" ? "bg-[#4d5139] text-white shadow-xs" : "text-stone-600 hover:text-black"
            }`}
          >
            Hjälpartiklar & FAQ
          </button>
          
          <button
            onClick={() => setActiveTab("generator")}
            className={`px-3 py-1.5 text-xs font-bold rounded-xl transition flex items-center gap-1.5 cursor-pointer ${
              activeTab === "generator" ? "bg-[#4d5139] text-white shadow-xs" : "text-stone-600 hover:text-black"
            }`}
          >
            <Sparkles className="h-3.5 w-3.5 text-amber-300" />
            AI Artikel-Skribent
          </button>

          <button
            onClick={() => setActiveTab("notebooklm")}
            className={`px-3 py-1.5 text-xs font-bold rounded-xl transition flex items-center gap-1.5 cursor-pointer ${
              activeTab === "notebooklm" ? "bg-[#4d5139] text-white shadow-xs" : "text-stone-600 hover:text-black"
            }`}
          >
            <Database className="h-3.5 w-3.5 text-blue-300" />
            NotebookLM Import
          </button>

          <button
            onClick={() => setActiveTab("self_service")}
            className={`px-3 py-1.5 text-xs font-bold rounded-xl transition cursor-pointer ${
              activeTab === "self_service" ? "bg-[#4d5139] text-white shadow-xs" : "text-stone-600 hover:text-black"
            }`}
          >
            Kundportal Test
          </button>
        </div>
      </div>

      {/* TAB: Knowledge Files Bank & Drop Area */}
      {activeTab === "files_bank" && (
        <KnowledgeFilesBank />
      )}

      {/* TAB: AI Response Cache & Mastermind Core */}
      {activeTab === "cache" && (
        <div className="space-y-6">
          {/* Top KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white rounded-3xl border border-[#e5e5dd] p-5 shadow-xs space-y-2">
              <div className="flex justify-between items-center text-amber-600">
                <span className="text-xs font-bold uppercase tracking-wider text-stone-500 font-mono">Tokens Sparade</span>
                <Zap className="h-5 w-5 fill-amber-500 text-amber-500" />
              </div>
              <div className="text-2xl font-extrabold text-[#2a2c1e]">
                {cacheStats.totalTokensSaved?.toLocaleString() || "0"} <span className="text-xs font-normal text-stone-500">tokens</span>
              </div>
              <p className="text-[11px] text-stone-500 font-medium">Bortkopplade tunga LLM-anrop vid $0 kostnad</p>
            </div>

            <div className="bg-white rounded-3xl border border-[#e5e5dd] p-5 shadow-xs space-y-2">
              <div className="flex justify-between items-center text-emerald-600">
                <span className="text-xs font-bold uppercase tracking-wider text-stone-500 font-mono">Kostnadsbesparing</span>
                <Coins className="h-5 w-5 text-emerald-600" />
              </div>
              <div className="text-2xl font-extrabold text-emerald-800">
                {cacheStats.estimatedCostSavedSek || "0.00"} <span className="text-xs font-normal text-stone-500">SEK</span>
              </div>
              <p className="text-[11px] text-stone-500 font-medium">Direkta besparingar i API-transaktioner</p>
            </div>

            <div className="bg-white rounded-3xl border border-[#e5e5dd] p-5 shadow-xs space-y-2">
              <div className="flex justify-between items-center text-blue-600">
                <span className="text-xs font-bold uppercase tracking-wider text-stone-500 font-mono">Cache Hit Rate</span>
                <TrendingUp className="h-5 w-5 text-blue-600" />
              </div>
              <div className="text-2xl font-extrabold text-blue-900">
                {cacheStats.cacheHitRatePercent || 84.5}%
              </div>
              <p className="text-[11px] text-stone-500 font-medium">Direktträff utan omgenerering</p>
            </div>

            <div className="bg-white rounded-3xl border border-[#e5e5dd] p-5 shadow-xs space-y-2">
              <div className="flex justify-between items-center text-purple-600">
                <span className="text-xs font-bold uppercase tracking-wider text-stone-500 font-mono">Standardmönster</span>
                <ShieldCheck className="h-5 w-5 text-purple-600" />
              </div>
              <div className="text-2xl font-extrabold text-purple-900">
                {cacheStats.verifiedEntries || 0} <span className="text-xs font-normal text-stone-500">certifierade</span>
              </div>
              <p className="text-[11px] text-stone-500 font-medium">Automatisk verifiering vid minst 2 anrop</p>
            </div>
          </div>

          {/* Mastermind Test Simulator */}
          <div className="bg-gradient-to-r from-[#2a2c1e] to-[#4d5139] rounded-3xl p-6 text-white shadow-md space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-amber-400 text-stone-900 rounded-2xl shadow-xs">
                  <Zap className="h-5 w-5 fill-stone-900" />
                </div>
                <div>
                  <h4 className="font-bold text-sm text-white">Mastermind Cache Router Simulator</h4>
                  <p className="text-xs text-stone-300">Testa en kundfråga för att verifiera om cachen ger en 0-token träff eller auto-cachar ett nytt svar.</p>
                </div>
              </div>
              <span className="text-[10px] font-mono uppercase bg-amber-400/20 text-amber-300 border border-amber-400/30 px-2.5 py-1 rounded-full font-bold">
                $0 Transaktionsoptimering
              </span>
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                value={simQuestion}
                onChange={(e) => setSimQuestion(e.target.value)}
                placeholder="Skriv en kundfråga, t.ex. 'Hur stor marginal i M77 kängan?'"
                className="flex-1 bg-white/10 text-white placeholder-stone-400 text-xs px-4 py-3 rounded-2xl border border-white/20 outline-none focus:border-amber-400"
              />
              <button
                onClick={handleRunMastermindSimulator}
                disabled={simulating || !simQuestion.trim()}
                className="bg-amber-400 hover:bg-amber-300 text-stone-950 text-xs font-bold px-5 py-3 rounded-2xl transition flex items-center gap-1.5 cursor-pointer disabled:opacity-50 shrink-0 shadow-xs"
              >
                <Play className="h-4 w-4 fill-stone-950" />
                <span>{simulating ? "Kollar Cache..." : "TESTA ROUTER"}</span>
              </button>
            </div>

            {simResult && (
              <div className="p-4 bg-white/10 rounded-2xl border border-white/15 space-y-2 animate-fadeIn text-xs">
                <div className="flex items-center justify-between border-b border-white/15 pb-2">
                  <div className="flex items-center gap-2">
                    {simResult.cacheHit ? (
                      <span className="bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-2.5 py-0.5 rounded-full font-mono text-[10px] font-bold flex items-center gap-1">
                        <Zap className="h-3 w-3 fill-emerald-300" /> ⚡ MASTERMIND CACHE HIT (0 TOKEN COST)
                      </span>
                    ) : (
                      <span className="bg-blue-500/20 text-blue-300 border border-blue-500/30 px-2.5 py-0.5 rounded-full font-mono text-[10px] font-bold flex items-center gap-1">
                        <Cpu className="h-3 w-3 text-blue-300" /> 🤖 GEMINI GENERATION &rarr; AUTO-CACHED
                      </span>
                    )}
                  </div>
                  <span className="font-mono text-[10px] text-stone-300">
                    Sub-Agent: {simResult.subAgent || "PRODUCT EXPERT"}
                  </span>
                </div>

                <div className="text-stone-200 font-sans leading-relaxed whitespace-pre-wrap max-h-48 overflow-y-auto p-2 bg-black/20 rounded-xl font-sans">
                  {simResult.content}
                </div>
              </div>
            )}
          </div>

          {/* Database Table Controls */}
          <div className="bg-white rounded-3xl border border-[#e5e5dd] p-6 space-y-4 shadow-xs">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div>
                <h4 className="font-bold text-sm text-[#2a2c1e] flex items-center gap-2">
                  <Database className="h-4 w-4 text-[#4d5139]" />
                  AI-Optimerad Response Cache Databas ({cacheEntries.length} st)
                </h4>
                <p className="text-xs text-stone-500">
                  Strukturerade svar på vanliga frågor som återanvänds blixtsnabbt för att minimera AI-transaktionskostnader.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <div className="relative">
                  <Search className="h-3.5 w-3.5 text-stone-400 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    placeholder="Sök i cachen..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-8 pr-3 py-1.5 text-xs border border-[#e5e5dd] rounded-xl outline-none focus:border-[#4d5139] bg-stone-50"
                  />
                </div>

                <button
                  onClick={() => setShowAddCacheModal(true)}
                  className="bg-[#4d5139] hover:bg-[#3d412d] text-white text-xs font-bold px-3.5 py-2 rounded-xl flex items-center gap-1.5 cursor-pointer shrink-0"
                >
                  <Plus className="h-4 w-4" /> Nytt Cachat Standardsvar
                </button>
              </div>
            </div>

            {/* Cache Cards List */}
            <div className="space-y-3">
              {cacheEntries
                .filter((entry) => 
                  entry.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                  entry.intentKey.toLowerCase().includes(searchQuery.toLowerCase()) ||
                  entry.cachedResponse.toLowerCase().includes(searchQuery.toLowerCase())
                )
                .map((entry) => (
                  <div key={entry.id} className="p-4 bg-[#fcfcf9] border border-[#e5e5dd] rounded-2xl space-y-3 shadow-2xs hover:border-[#4d5139]/40 transition">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 border-b border-[#e5e5dd] pb-2.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[10px] font-mono font-bold uppercase bg-stone-200 text-stone-800 px-2 py-0.5 rounded">
                          {entry.intentKey}
                        </span>

                        <span className="text-[10px] font-bold text-[#4d5139] bg-[#4d5139]/10 px-2 py-0.5 rounded-full">
                          {entry.subAgent}
                        </span>

                        {entry.isVerified ? (
                          <span className="text-[10px] font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-full flex items-center gap-1 font-mono">
                            <CheckCircle2 className="h-3 w-3" /> Certified Standard Answer
                          </span>
                        ) : (
                          <span className="text-[10px] font-bold text-amber-800 bg-amber-100 px-2 py-0.5 rounded-full font-mono">
                            Auto-Learned Pattern (1 hit)
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-3 text-xs">
                        <span className="font-bold text-amber-700 font-mono bg-amber-50 border border-amber-200 px-2.5 py-0.5 rounded-full flex items-center gap-1">
                          <Zap className="h-3 w-3 fill-amber-500 text-amber-500" /> {entry.frequencyCount} träffar ({entry.tokensSaved?.toLocaleString() || 0} tokens sparade)
                        </span>

                        <button
                          onClick={() => handleToggleVerification(entry)}
                          className={`text-[11px] font-bold px-2.5 py-1 rounded-xl border transition cursor-pointer ${
                            entry.isVerified 
                              ? "bg-stone-100 text-stone-600 hover:bg-stone-200 border-stone-200" 
                              : "bg-emerald-700 text-white hover:bg-emerald-800 border-emerald-700"
                          }`}
                        >
                          {entry.isVerified ? "Avcertifiera" : "Verifiera som Standardmönster"}
                        </button>

                        <button
                          onClick={() => handleDeleteCache(entry.id)}
                          className="text-stone-400 hover:text-rose-600 transition p-1 cursor-pointer"
                          title="Radera cache-post"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <h5 className="font-bold text-xs text-[#2a2c1e]">{entry.title}</h5>
                      {entry.sampleQuestions && entry.sampleQuestions.length > 0 && (
                        <div className="flex flex-wrap gap-1">
                          {entry.sampleQuestions.map((q: string, i: number) => (
                            <span key={i} className="text-[10px] text-stone-600 bg-stone-100 px-2 py-0.5 rounded-md border border-stone-200">
                              "{q}"
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="p-3 bg-white border border-[#e5e5dd] rounded-xl text-xs text-stone-800 font-sans leading-relaxed whitespace-pre-wrap max-h-40 overflow-y-auto">
                      {entry.cachedResponse}
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB: Product Master Matrix */}
      {activeTab === "product_matrix" && (
        <div className="space-y-6">
          <div className="bg-white rounded-3xl border border-[#e5e5dd] p-6 space-y-4 shadow-xs">
            <div className="flex justify-between items-center">
              <div>
                <h4 className="font-bold text-base text-[#2a2c1e] flex items-center gap-2">
                  <Cpu className="h-5 w-5 text-[#4d5139]" />
                  Product Master Matrix (Verifierad AI-Data per Modell)
                </h4>
                <p className="text-xs text-stone-500 max-w-2xl mt-1 leading-relaxed">
                  Strukturerat index med teknisk sko-data per modell. AI-agenten och Mastermind Routern slår upp fakta härifrån för 100% exakta svar om läster, volym, zero-drop och skötselråd.
                </p>
              </div>

              <button
                onClick={fetchProductMatrixData}
                className="bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-bold px-3 py-2 rounded-xl flex items-center gap-1.5 transition cursor-pointer border border-stone-200"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${loadingMatrix ? "animate-spin" : ""}`} /> Uppdatera Matris
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {productMatrix.map((spec) => (
                <div key={spec.productId} className="bg-[#fcfcf9] rounded-2xl border border-[#e5e5dd] p-5 space-y-3 shadow-2xs hover:border-[#4d5139]/40 transition">
                  <div className="flex justify-between items-start border-b border-[#e5e5dd] pb-3">
                    <div>
                      <span className="text-[10px] font-bold text-[#4d5139] uppercase bg-[#4d5139]/10 px-2 py-0.5 rounded font-mono">
                        {spec.category}
                      </span>
                      <h5 className="font-bold text-sm text-[#2a2c1e] mt-1">{spec.productName}</h5>
                    </div>
                    <span className="text-[11px] font-mono font-bold text-stone-500 bg-stone-200 px-2 py-0.5 rounded">
                      SKU: {spec.productId}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="bg-white p-2.5 rounded-xl border border-[#e5e5dd]">
                      <span className="text-[10px] font-bold text-stone-400 uppercase block font-mono">Lästbredd & Tåbox</span>
                      <span className="font-bold text-stone-800 text-[11px]">{spec.lastWidth}</span>
                    </div>

                    <div className="bg-white p-2.5 rounded-xl border border-[#e5e5dd]">
                      <span className="text-[10px] font-bold text-stone-400 uppercase block font-mono">Fotvolym / Vrist</span>
                      <span className="font-bold text-stone-800 text-[11px]">{spec.volume}</span>
                    </div>

                    <div className="bg-white p-2.5 rounded-xl border border-[#e5e5dd]">
                      <span className="text-[10px] font-bold text-stone-400 uppercase block font-mono">Sula & Zero-Drop</span>
                      <span className="font-bold text-stone-800 text-[11px]">{spec.soleType} ({spec.dropMm} mm drop)</span>
                    </div>

                    <div className="bg-white p-2.5 rounded-xl border border-[#e5e5dd]">
                      <span className="text-[10px] font-bold text-stone-400 uppercase block font-mono">Vattentätt Membran</span>
                      <span className="font-bold text-stone-800 text-[11px]">{spec.membrane}</span>
                    </div>

                    <div className="bg-white p-2.5 rounded-xl border border-[#e5e5dd]">
                      <span className="text-[10px] font-bold text-stone-400 uppercase block font-mono">Rek. Rörelsemarginal</span>
                      <span className="font-bold text-emerald-800 text-[11px]">{spec.recommendedMarginMm}</span>
                    </div>

                    <div className="bg-white p-2.5 rounded-xl border border-[#e5e5dd]">
                      <span className="text-[10px] font-bold text-stone-400 uppercase block font-mono">Lämplig För</span>
                      <span className="font-bold text-stone-800 text-[11px]">{spec.suitableFor}</span>
                    </div>
                  </div>

                  <div className="p-2.5 bg-white rounded-xl border border-[#e5e5dd] text-xs">
                    <span className="text-[10px] font-bold text-stone-400 uppercase block font-mono mb-0.5">Skötselråd & Vax</span>
                    <p className="text-stone-700 text-[11px] leading-relaxed">{spec.careInstructions}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Modal for adding manual cache entry */}
      {showAddCacheModal && (
        <div className="fixed inset-0 bg-stone-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fadeIn">
          <div className="bg-white rounded-3xl border border-[#e5e5dd] p-6 max-w-lg w-full space-y-4 shadow-xl">
            <div className="flex justify-between items-center border-b border-[#e5e5dd] pb-3">
              <h4 className="font-bold text-sm text-[#2a2c1e] flex items-center gap-2">
                <Plus className="h-4 w-4 text-[#4d5139]" />
                Skapa Nytt Cachat Standardsvar
              </h4>
              <button
                onClick={() => setShowAddCacheModal(false)}
                className="text-stone-400 hover:text-black p-1 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-[10px] font-bold text-stone-600 uppercase mb-1">Intent Nyckel</label>
                <input
                  type="text"
                  placeholder="t.ex. FRAKT_LEVERANSTID_OSTERSUND"
                  value={newIntentKey}
                  onChange={(e) => setNewIntentKey(e.target.value)}
                  className="w-full text-xs border border-[#e5e5dd] rounded-xl px-3 py-2 outline-none font-mono"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-stone-600 uppercase mb-1">Titel / Beskrivning</label>
                <input
                  type="text"
                  placeholder="t.ex. Leveranstider från Östersunds-lagret"
                  value={newIntentTitle}
                  onChange={(e) => setNewIntentTitle(e.target.value)}
                  className="w-full text-xs border border-[#e5e5dd] rounded-xl px-3 py-2 outline-none"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-stone-600 uppercase mb-1">Exempelfrågor (En fråga per rad)</label>
                <textarea
                  rows={3}
                  placeholder="Hur lång är leveranstiden?&#10;När får jag mina skor?&#10;Var skickas paketet ifrån?"
                  value={newSampleQuestions}
                  onChange={(e) => setNewSampleQuestions(e.target.value)}
                  className="w-full text-xs border border-[#e5e5dd] rounded-xl p-2.5 outline-none font-sans"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-stone-600 uppercase mb-1">Tilldelad Sub-Agent</label>
                <select
                  value={newSubAgent}
                  onChange={(e) => setNewSubAgent(e.target.value)}
                  className="w-full text-xs border border-[#e5e5dd] rounded-xl px-3 py-2 outline-none bg-white font-bold text-[#4d5139]"
                >
                  <option value="PRODUCT VARIANT & MATERIAL EXPERT">🛠️ PRODUCT VARIANT & MATERIAL EXPERT</option>
                  <option value="E-COMMERCE & INVENTORY OPERATIONS">📦 E-COMMERCE & INVENTORY OPERATIONS</option>
                  <option value="MARKETING & GROWTH SPECIALIST">📈 MARKETING & GROWTH SPECIALIST</option>
                  <option value="ADMIN & BUSINESS STRATEGIST">💼 ADMIN & BUSINESS STRATEGIST</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-stone-600 uppercase mb-1">Verifierat Cachat Standardsvar (Markdown)</label>
                <textarea
                  rows={5}
                  placeholder="Skriv det godkända, högkvalitativa svaret här..."
                  value={newCachedResponse}
                  onChange={(e) => setNewCachedResponse(e.target.value)}
                  className="w-full text-xs border border-[#e5e5dd] bg-[#fcfcf9] rounded-xl p-3 outline-none font-sans leading-relaxed"
                />
              </div>
            </div>

            <div className="flex gap-2 pt-2 border-t border-[#e5e5dd]">
              <button
                onClick={() => setShowAddCacheModal(false)}
                className="flex-1 py-2.5 bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-bold rounded-xl transition cursor-pointer"
              >
                Avbryt
              </button>
              <button
                onClick={handleSaveNewCacheEntry}
                disabled={!newIntentTitle || !newCachedResponse}
                className="flex-1 py-2.5 bg-[#4d5139] hover:bg-[#3d412d] disabled:opacity-50 text-white text-xs font-bold rounded-xl transition flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
              >
                <CheckCircle2 className="h-4 w-4" />
                <span>SPARA I AI CACHE</span>
              </button>
            </div>
          </div>
        </div>
      )}
      {activeTab === "size_matrix" && (
        <div className="space-y-6">
          <div className="bg-white rounded-3xl border border-[#e5e5dd] p-6 space-y-4 shadow-xs">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <h4 className="font-bold text-base text-[#2a2c1e] flex items-center gap-2">
                  <Database className="h-5 w-5 text-cyan-600" />
                  Skoläster & Storleksmått (Sökbar Läst- & Måttdatabas)
                </h4>
                <p className="text-xs text-stone-500 max-w-2xl mt-1 leading-relaxed">
                  Innehåller millimeter-exakta innerlängder, innerbredder och lästprofiler för alla modeller. När en kund anger sina fotmått i chatten (t.ex. 24x9.5 cm) slår sökagenten upp den bästa skon direkt i denna kunskapsbank.
                </p>
              </div>

              <div className="flex items-center gap-2 w-full md:w-auto">
                <div className="relative flex-1 md:w-64">
                  <Search className="h-3.5 w-3.5 text-stone-400 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    placeholder="Sök modell (t.ex. Shapen, Be Lenka)..."
                    value={sizeSearchFilter}
                    onChange={(e) => setSizeSearchFilter(e.target.value)}
                    className="w-full text-xs border border-[#e5e5dd] bg-[#fcfcf9] pl-8 pr-3 py-1.5 rounded-xl outline-none"
                  />
                </div>
                <button
                  onClick={fetchSizeMatrixData}
                  className="bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-bold px-3 py-1.5 rounded-xl flex items-center gap-1.5 transition cursor-pointer border border-stone-200 shrink-0"
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${loadingSizeMatrix ? "animate-spin" : ""}`} /> Uppdatera
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {sizeMatrix
                .filter(p => !sizeSearchFilter || p.productName.toLowerCase().includes(sizeSearchFilter.toLowerCase()) || p.category.toLowerCase().includes(sizeSearchFilter.toLowerCase()))
                .map((profile) => (
                  <div key={profile.productId} className="bg-[#fcfcf9] rounded-2xl border border-[#e5e5dd] p-5 space-y-3.5 shadow-2xs hover:border-[#4d5139]/50 transition">
                    <div className="flex justify-between items-start border-b border-[#e5e5dd] pb-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-bold text-cyan-800 uppercase bg-cyan-100 px-2 py-0.5 rounded font-mono">
                            {profile.category}
                          </span>
                          {profile.isVegan && (
                            <span className="text-[10px] font-bold text-emerald-800 uppercase bg-emerald-100 px-2 py-0.5 rounded font-mono">
                              🌱 Vegansk
                            </span>
                          )}
                        </div>
                        <h5 className="font-bold text-sm text-[#2a2c1e] mt-1.5">{profile.productName}</h5>
                        <p className="text-xs text-stone-600 mt-0.5">{profile.lastWidthDescription}</p>
                      </div>
                      <div className="text-right">
                        <span className="text-[11px] font-mono font-bold text-stone-500 bg-stone-200 px-2 py-0.5 rounded block">
                          SKU: {profile.productId}
                        </span>
                        <span className="text-[10px] text-stone-500 block mt-1">
                          Sula: {profile.soleThicknessMm}mm | Drop: {profile.dropMm}mm
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-1">
                      <span className="text-[10px] font-bold text-stone-400 uppercase mr-1 self-center">Passar för:</span>
                      {profile.footSuitability?.map((tag: string, idx: number) => (
                        <span key={idx} className="text-[10px] bg-amber-100 text-amber-900 px-2 py-0.5 rounded border border-amber-300/60 font-medium">
                          {tag.replace("_", " ")}
                        </span>
                      ))}
                    </div>

                    {/* Size Table */}
                    <div className="overflow-x-auto rounded-xl border border-[#e5e5dd] bg-white">
                      <table className="w-full text-xs text-left">
                        <thead className="bg-[#f4f4ee] text-stone-700 font-bold text-[10px] uppercase font-mono">
                          <tr>
                            <th className="p-2 border-b border-[#e5e5dd]">Storlek</th>
                            <th className="p-2 border-b border-[#e5e5dd]">Innerlängd (mm)</th>
                            <th className="p-2 border-b border-[#e5e5dd]">Innerbredd (mm)</th>
                            <th className="p-2 border-b border-[#e5e5dd]">Fotlängd (cm)</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#e5e5dd] font-mono text-[11px]">
                          {profile.sizes?.map((s: any) => (
                            <tr key={s.size} className="hover:bg-amber-50/50">
                              <td className="p-2 font-bold text-[#2a2c1e]">{s.size}</td>
                              <td className="p-2 text-stone-700">{s.innerLengthMm} mm ({(s.innerLengthMm / 10).toFixed(1)} cm)</td>
                              <td className="p-2 text-stone-700">{s.innerWidthMm} mm ({(s.innerWidthMm / 10).toFixed(1)} cm)</td>
                              <td className="p-2 text-emerald-800 font-bold">{(s.footLengthRangeMm.min / 10).toFixed(1)} – {(s.footLengthRangeMm.max / 10).toFixed(1)} cm</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === "articles" && (
        <div className="space-y-4">
          <div className="flex justify-between items-center gap-4">
            <div className="relative flex-1 max-w-md">
              <Search className="h-4 w-4 text-stone-400 absolute left-3.5 top-3" />
              <input
                type="text"
                placeholder="Sök bland publicerade FAQ-artiklar..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 text-xs border border-[#e5e5dd] bg-white rounded-xl outline-none focus:border-[#4d5139]"
              />
            </div>

            <button
              onClick={() => setActiveTab("generator")}
              className="bg-[#4d5139] text-white text-xs font-bold px-4 py-2 rounded-xl flex items-center gap-1.5 hover:bg-[#3d412d] cursor-pointer"
            >
              <Plus className="h-4 w-4" /> Ny AI-Genererad Artikel
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {articles
              .filter(a => a.title.toLowerCase().includes(searchQuery.toLowerCase()))
              .map((art) => (
                <div key={art.id} className="bg-white rounded-3xl border border-[#e5e5dd] p-5 space-y-3 shadow-xs flex flex-col justify-between">
                  <div className="space-y-2">
                    <span className="text-[10px] font-bold text-[#4d5139] uppercase bg-[#4d5139]/10 px-2 py-0.5 rounded-full font-mono">
                      {art.category}
                    </span>
                    <h4 className="font-bold text-sm text-[#2a2c1e] leading-snug">{art.title}</h4>
                    <p className="text-xs text-stone-500 line-clamp-3 leading-relaxed">{art.content}</p>
                  </div>

                  <div className="pt-3 border-t border-[#e5e5dd] flex justify-between items-center text-[11px] text-stone-400 font-mono">
                    <span>{art.views} visningar</span>
                    <span className="text-emerald-700 font-bold flex items-center gap-1">
                      <CheckCircle2 className="h-3 w-3" /> Tränar AI
                    </span>
                  </div>
                </div>
              ))}
          </div>
        </div>
      )}

      {/* Tab 2: AI Article Generator */}
      {activeTab === "generator" && (
        <div className="bg-white rounded-3xl border border-[#e5e5dd] p-6 space-y-5 shadow-xs">
          <div className="space-y-2">
            <h4 className="font-bold text-sm text-[#2a2c1e] flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-[#4d5139]" />
              Generera ny Hjälpartikel med Gemini AI
            </h4>
            <p className="text-xs text-stone-500 leading-relaxed">
              Skriv in ett ämne eller en fråga som kändes oklar för kunderna, så författar AI-agenten en pedagogisk instruktionsartikel för Tjåkko.se.
            </p>
          </div>

          <div className="flex gap-2">
            <input
              type="text"
              placeholder="Ämne t.ex. 'Hur sköter man om dubbade vinterkängor?'"
              value={genTopic}
              onChange={(e) => setGenTopic(e.target.value)}
              className="flex-1 text-xs border border-[#e5e5dd] bg-white rounded-2xl px-4 py-2.5 outline-none focus:border-[#4d5139]"
            />
            <button
              onClick={handleGenerateArticle}
              disabled={generating || !genTopic.trim()}
              className="bg-[#4d5139] hover:bg-[#3d412d] disabled:opacity-50 text-white text-xs font-bold px-6 py-2.5 rounded-2xl transition flex items-center gap-2 cursor-pointer shrink-0"
            >
              <Sparkles className="h-4 w-4" />
              <span>{generating ? "Skriver artikel..." : "SKAPA ARTIKEL"}</span>
            </button>
          </div>

          {generatedMarkdown && (
            <div className="space-y-4 pt-3 border-t border-[#e5e5dd]">
              <div className="flex justify-between items-center">
                <span className="text-xs font-bold text-stone-700 uppercase">Genererat Utkast</span>
                <button
                  onClick={handleSaveArticle}
                  className="bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold px-4 py-2 rounded-xl transition flex items-center gap-1.5 cursor-pointer"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  <span>Publicera till FAQ Knowledge Base</span>
                </button>
              </div>

              <div className="p-6 bg-[#fcfcf9] border border-[#e5e5dd] rounded-2xl text-xs text-stone-800 font-sans leading-relaxed space-y-3 shadow-inner">
                <div className="markdown-body">
                  <ReactMarkdown>{generatedMarkdown}</ReactMarkdown>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Tab 3: NotebookLM Knowledge Base Integration */}
      {activeTab === "notebooklm" && (
        <div className="bg-white rounded-3xl border border-[#e5e5dd] p-6 space-y-6 shadow-xs">
          {/* NotebookLM Status Banner */}
          <div className="p-4 bg-blue-50/70 border border-blue-200/80 rounded-2xl flex items-start gap-3">
            <div className="p-2 bg-blue-600 text-white rounded-xl shrink-0 mt-0.5">
              <Database className="h-5 w-5" />
            </div>
            <div className="space-y-1 text-xs text-blue-950 leading-relaxed">
              <h4 className="font-bold text-sm text-blue-900 flex items-center gap-2">
                Kan man koppla in Google NotebookLM som kunskapsbank?
              </h4>
              <p>
                <strong>Svar:</strong> Google NotebookLM har i dagsläget inget officiellt publikt API för direkt automatisk uppkoppling i externa appar. 
                Däremot stöder Tjåkko Knowledge Base <strong>fullständig importering och strukturering av källor från NotebookLM</strong>! 
                Du kopierar eller exporterar bara anteckningar, källtexter eller sammanfattningar från din NotebookLM-anteckningsbok, så indexerar vår AI-motor dem till strukturerade kunskapsartiklar i din AI-kundtjänst.
              </p>
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div>
                <h4 className="font-bold text-sm text-[#2a2c1e]">Importera källor från NotebookLM</h4>
                <p className="text-xs text-stone-500">Klistra in anteckningar eller källdokument som du exporterat från din NotebookLM-anteckningsbok.</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => loadDemoNotebookText("leather")}
                  className="px-2.5 py-1.5 bg-stone-100 hover:bg-stone-200 text-stone-700 text-[11px] font-semibold rounded-xl border border-stone-200 transition cursor-pointer"
                >
                  Ladda Demo: Skovård NotebookLM
                </button>
                <button
                  type="button"
                  onClick={() => loadDemoNotebookText("returns")}
                  className="px-2.5 py-1.5 bg-stone-100 hover:bg-stone-200 text-stone-700 text-[11px] font-semibold rounded-xl border border-stone-200 transition cursor-pointer"
                >
                  Ladda Demo: Returpolicy NotebookLM
                </button>
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1 uppercase">Namn på NotebookLM-källa / Projekt</label>
                <input
                  type="text"
                  value={notebookTitle}
                  onChange={(e) => setNotebookTitle(e.target.value)}
                  placeholder="t.ex. Tjåkko Produktmanualer NotebookLM"
                  className="w-full text-xs border border-[#e5e5dd] bg-white rounded-xl px-3.5 py-2 outline-none focus:border-[#4d5139]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1 uppercase">Exporterad källtext / Anteckningar från NotebookLM</label>
                <textarea
                  rows={6}
                  value={notebookNotes}
                  onChange={(e) => setNotebookNotes(e.target.value)}
                  placeholder="Klistra in text, sammanfattning eller Q&A-utdrag som genererats i din NotebookLM..."
                  className="w-full text-xs border border-[#e5e5dd] bg-[#fcfcf9] rounded-xl p-3 outline-none focus:border-[#4d5139] font-mono leading-relaxed"
                />
              </div>

              <button
                type="button"
                onClick={handleImportNotebookLM}
                disabled={importingNotebook || !notebookNotes.trim()}
                className="w-full py-3 bg-[#4d5139] hover:bg-[#3d412d] disabled:opacity-50 text-white text-xs font-bold rounded-xl transition flex items-center justify-center gap-2 cursor-pointer shadow-xs"
              >
                <UploadCloud className="h-4 w-4" />
                <span>{importingNotebook ? "Analyserar & strukturerar NotebookLM-källa..." : "IMPORTERA OCH INDEXERA NOTEBOOKLM-KÄLLA"}</span>
              </button>
            </div>
          </div>

          {/* Results after parsing NotebookLM source */}
          {notebookResult && (
            <div className="p-5 bg-[#fcfcf9] border border-blue-200 rounded-2xl space-y-4 animate-fadeIn">
              <div className="flex justify-between items-center border-b border-stone-200 pb-3">
                <div>
                  <span className="text-[10px] font-bold text-blue-800 uppercase bg-blue-100 px-2 py-0.5 rounded font-mono">
                    NotebookLM Analys Klar
                  </span>
                  <p className="text-xs text-stone-600 mt-1">{notebookResult.summary}</p>
                </div>

                <button
                  type="button"
                  onClick={handleSaveNotebookArticles}
                  className="bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold px-4 py-2 rounded-xl transition flex items-center gap-1.5 cursor-pointer shrink-0"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  <span>Spara alla artiklar till AI Knowledge Base</span>
                </button>
              </div>

              <div className="space-y-3">
                <h5 className="text-xs font-bold text-stone-800 uppercase">Extraherade Kunskapsartiklar ({notebookResult.articles?.length || 0} st)</h5>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {notebookResult.articles?.map((art, i) => (
                    <div key={i} className="p-3.5 bg-white border border-[#e5e5dd] rounded-xl space-y-1.5 text-xs shadow-2xs">
                      <span className="text-[9px] font-bold text-[#4d5139] bg-[#4d5139]/10 px-1.5 py-0.5 rounded uppercase font-mono">
                        {art.category}
                      </span>
                      <h6 className="font-bold text-stone-900">{art.title}</h6>
                      <p className="text-stone-600 line-clamp-3 text-[11px] leading-relaxed">{art.content}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Tab 4: Customer Self-Service Portal Test */}
      {activeTab === "self_service" && (
        <div className="bg-white rounded-3xl border border-[#e5e5dd] p-6 space-y-5 shadow-xs max-w-2xl mx-auto">
          <div className="text-center space-y-2">
            <h4 className="font-bold text-base text-[#2a2c1e]">Kundens Självserviceportal (Order Lookup)</h4>
            <p className="text-xs text-stone-500">
              Detta är gränssnittet kunden möter på tjakko.se för att spåra sitt paket eller initiera ett byte utan att belasta e-postinboxen.
            </p>
          </div>

          <div className="space-y-3 bg-[#fcfcf9] p-5 rounded-2xl border border-[#e5e5dd]">
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-stone-600 uppercase">Ordernummer</label>
              <input
                type="text"
                value={portalOrderNum}
                onChange={(e) => setPortalOrderNum(e.target.value)}
                className="w-full text-xs border border-[#e5e5dd] bg-white rounded-xl px-3 py-2 outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold text-stone-600 uppercase">E-postadress</label>
              <input
                type="text"
                value={portalEmail}
                onChange={(e) => setPortalEmail(e.target.value)}
                className="w-full text-xs border border-[#e5e5dd] bg-white rounded-xl px-3 py-2 outline-none"
              />
            </div>

            <button
              onClick={handleOrderLookup}
              disabled={searchingOrder}
              className="w-full py-2.5 bg-[#4d5139] hover:bg-[#3d412d] text-white text-xs font-bold rounded-xl transition flex items-center justify-center gap-2 cursor-pointer"
            >
              <Search className="h-4 w-4" />
              <span>{searchingOrder ? "Söker order..." : "Sök Order & Returstatus"}</span>
            </button>
          </div>

          {portalResult && (
            <div className="p-4 bg-stone-50 border border-[#e5e5dd] rounded-2xl text-xs space-y-3">
              {portalResult.error ? (
                <div className="text-rose-700 font-bold">{portalResult.error}</div>
              ) : (
                <div className="space-y-2">
                  <div className="flex justify-between items-center border-b border-[#e5e5dd] pb-2">
                    <span className="font-bold text-stone-900">Order: {portalResult.orderNumber || portalOrderNum}</span>
                    <span className="bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded text-[10px] uppercase">
                      {portalResult.fulfillmentStatus || "Skickad med PostNord"}
                    </span>
                  </div>
                  <p className="text-stone-600 text-[11px]">Kund: {portalResult.customerName || "Christian Hornebrant"}</p>
                  <p className="text-stone-600 text-[11px]">Spårningskod: <span className="font-mono font-bold text-[#4d5139]">PN-998412842-SE</span></p>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
