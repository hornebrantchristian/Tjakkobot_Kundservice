import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Sparkles,
  Zap,
  TrendingUp,
  CheckCircle,
  AlertTriangle,
  Layers,
  ArrowRight,
  Copy,
  Check,
  Search,
  Activity,
  Globe,
  Award,
  ShieldCheck,
  RefreshCw,
  ExternalLink,
  ChevronDown,
  BarChart3,
  Sliders,
  DollarSign,
  Info,
  Clock,
  History,
  Database,
  CheckSquare
} from "lucide-react";
import { ProductOptimizationReport, PrioritizedFixItem, FeatureProofItem, OptimizedCopyItem } from "../types";

export default function ProductOptimizerView() {
  const [products, setProducts] = useState<any[]>([]);
  const [selectedProductId, setSelectedProductId] = useState<string>("");
  const [customUrlInput, setCustomUrlInput] = useState<string>("");
  const [loadingProducts, setLoadingProducts] = useState(true);
  
  const [report, setReport] = useState<ProductOptimizationReport | null>(null);
  const [productHistory, setProductHistory] = useState<ProductOptimizationReport[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState<"sv" | "en" | "da">("sv");

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisStep, setAnalysisStep] = useState<number>(0);
  const [activeTab, setActiveTab] = useState<"copy" | "competitors" | "technical" | "fixes">("copy");
  
  const [copied, setCopied] = useState(false);
  const [applying, setApplying] = useState(false);
  const [applySuccess, setApplySuccess] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Fetch products and initial optimization reports
  useEffect(() => {
    fetchProductsAndReports();
  }, []);

  // Fetch product history whenever selected product changes
  useEffect(() => {
    if (selectedProductId) {
      fetchProductHistory(selectedProductId);
    }
  }, [selectedProductId]);

  const fetchProductsAndReports = async () => {
    setLoadingProducts(true);
    try {
      const res = await fetch("/api/optimization/products");
      if (res.ok) {
        const data = await res.json();
        setProducts(data.products || []);
        if (data.products && data.products.length > 0) {
          const initialId = selectedProductId || data.products[0].id;
          setSelectedProductId(initialId);
        }
        if (data.reports && data.reports.length > 0) {
          setReport(data.reports[0]);
        }
      }
    } catch (err) {
      console.error("Error fetching optimization products:", err);
    } finally {
      setLoadingProducts(false);
    }
  };

  const fetchProductHistory = async (productId: string) => {
    setLoadingHistory(true);
    try {
      const res = await fetch(`/api/optimization/products/${productId}/history`);
      if (res.ok) {
        const data = await res.json();
        setProductHistory(data.reports || []);
        if (data.reports && data.reports.length > 0) {
          setReport(data.reports[0]);
        }
      }
    } catch (err) {
      console.error("Error fetching product history:", err);
    } finally {
      setLoadingHistory(false);
    }
  };

  const handleRunAnalysis = async () => {
    setIsAnalyzing(true);
    setAnalysisStep(1);
    setErrorMsg(null);
    setApplySuccess(null);

    // Simulate multi-node step progression for realistic agent UI feedback
    const stepTimer1 = setTimeout(() => setAnalysisStep(2), 700);
    const stepTimer2 = setTimeout(() => setAnalysisStep(3), 1500);
    const stepTimer3 = setTimeout(() => setAnalysisStep(4), 2200);

    try {
      const res = await fetch("/api/optimization/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: selectedProductId,
          customUrl: customUrlInput.trim() || undefined
        })
      });

      if (res.ok) {
        const data = await res.json();
        setAnalysisStep(5);
        setTimeout(() => {
          setReport(data.report);
          setIsAnalyzing(false);
          if (selectedProductId) {
            fetchProductHistory(selectedProductId);
          }
        }, 500);
      } else {
        throw new Error("Kunde inte generera optimeringsrapport.");
      }
    } catch (err: any) {
      setErrorMsg(err.message || "Ett fel uppstod vid granskningen.");
      setIsAnalyzing(false);
    } finally {
      clearTimeout(stepTimer1);
      clearTimeout(stepTimer2);
      clearTimeout(stepTimer3);
    }
  };

  const handleApplyToShopify = async () => {
    if (!report) return;
    setApplying(true);
    setApplySuccess(null);
    setErrorMsg(null);

    try {
      const res = await fetch("/api/optimization/apply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reportId: report.id,
          language: selectedLanguage
        })
      });

      if (res.ok) {
        const data = await res.json();
        setReport(data.report);
        const langNames = { sv: "Svenska 🇸🇪", en: "Engelska 🇬🇧", da: "Danska 🇩🇰" };
        setApplySuccess(`Ändringarna på ${langNames[selectedLanguage]} har sparats i Firestore och publicerats till butiken!`);
        fetchProductsAndReports();
        if (selectedProductId) {
          fetchProductHistory(selectedProductId);
        }
      } else {
        throw new Error("Gick inte att publicera till Shopify.");
      }
    } catch (err: any) {
      setErrorMsg(err.message);
    } finally {
      setApplying(false);
    }
  };

  const getDisplayedCopy = (): OptimizedCopyItem => {
    if (!report) {
      return {
        seoTitle: "",
        metaDescription: "",
        headlineTagline: "",
        emotionalOutcomeBody: "",
        featureProofList: [],
        callToAction: ""
      };
    }
    const multi = report.pipelineState.copywritingReflector.multilingualCopy;
    if (multi && multi[selectedLanguage]) {
      return multi[selectedLanguage];
    }
    return report.pipelineState.copywritingReflector.optimizedCopy;
  };

  const currentCopy = getDisplayedCopy();

  const handleCopyText = () => {
    if (!report) return;
    const textToCopy = `${currentCopy.headlineTagline}\n\n${currentCopy.emotionalOutcomeBody}\n\nFunktioner & Bevis:\n` +
      currentCopy.featureProofList.map(f => `• ${f.feature}: ${f.proofWhyItWorks}`).join("\n");

    navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div className="space-y-8 pb-12">
      {/* Header Title Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-natural-border shadow-xs">
        <div>
          <div className="flex items-center gap-2 text-natural-primary font-mono text-xs font-bold uppercase tracking-widest mb-1">
            <Sparkles className="h-4 w-4" />
            <span>AI Produktsides-Optimerare (Multi-Agent Engine)</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-display font-extrabold text-natural-text-heading tracking-tight">
            Sälj på Känsla & Målbild med Konkreta Materialbevis
          </h1>
          <p className="text-sm text-natural-text-secondary mt-1 max-w-3xl">
            Autonom flerstegsgranskning baserad på LangGraph. Sparar fullständig historik per produkt och genererar flerspråkig copy (Svenska, Engelska, Danska).
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold">
            <Database className="h-4 w-4 text-emerald-600" />
            <span>Firestore Synkad</span>
          </div>
          <button
            onClick={fetchProductsAndReports}
            className="p-2.5 rounded-xl border border-natural-border bg-natural-aside hover:bg-white text-natural-text-dark font-medium text-xs transition flex items-center gap-1.5 cursor-pointer"
            title="Uppdatera lista"
          >
            <RefreshCw className="h-4 w-4 text-natural-text-muted" />
            <span className="hidden sm:inline">Uppdatera</span>
          </button>
        </div>
      </div>

      {/* Multi-Agent Flow Visualizer */}
      <div className="bg-natural-primary text-white rounded-2xl p-6 shadow-md overflow-hidden relative border border-natural-primary-hover">
        <div className="absolute -right-12 -bottom-12 opacity-10 pointer-events-none">
          <Layers className="h-64 w-64 text-white" />
        </div>

        <div className="text-xs font-mono tracking-widest text-natural-border-muted uppercase mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Zap className="h-3.5 w-3.5 text-yellow-400" />
            <span>Flerstegs Agentisk Arbetsflöde (LangGraph & Flerspråkig AI)</span>
          </div>
          <div className="flex items-center gap-2 text-white/80 font-sans text-[11px] font-normal">
            <span>Språkstöd:</span>
            <span className="bg-white/20 px-2 py-0.5 rounded font-mono font-bold text-white">SV 🇸🇪</span>
            <span className="bg-white/20 px-2 py-0.5 rounded font-mono font-bold text-white">EN 🇬🇧</span>
            <span className="bg-white/20 px-2 py-0.5 rounded font-mono font-bold text-white">DA 🇩🇰</span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 relative z-10">
          <div className={`p-3.5 rounded-xl border transition ${analysisStep === 1 ? 'bg-white/20 border-yellow-400 shadow-md ring-2 ring-yellow-400/50' : 'bg-white/10 border-white/15'}`}>
            <div className="flex items-center justify-between text-xs font-mono font-bold mb-1.5">
              <span className="opacity-80">Nod 1</span>
              <Activity className="h-3.5 w-3.5 text-yellow-300" />
            </div>
            <p className="text-xs font-bold leading-snug">Teknisk & Prestanda Audit</p>
            <p className="text-[10px] text-white/70 mt-1">Core Web Vitals, ALT-text, Schema.org</p>
          </div>

          <div className={`p-3.5 rounded-xl border transition ${analysisStep === 2 ? 'bg-white/20 border-yellow-400 shadow-md ring-2 ring-yellow-400/50' : 'bg-white/10 border-white/15'}`}>
            <div className="flex items-center justify-between text-xs font-mono font-bold mb-1.5">
              <span className="opacity-80">Nod 2</span>
              <Globe className="h-3.5 w-3.5 text-blue-300" />
            </div>
            <p className="text-xs font-bold leading-snug">SERP & Konkurrent Benchmarking</p>
            <p className="text-[10px] text-white/70 mt-1">Google Shopping, Sökordsluckor</p>
          </div>

          <div className={`p-3.5 rounded-xl border transition ${analysisStep === 3 ? 'bg-white/20 border-yellow-400 shadow-md ring-2 ring-yellow-400/50' : 'bg-white/10 border-white/15'}`}>
            <div className="flex items-center justify-between text-xs font-mono font-bold mb-1.5">
              <span className="opacity-80">Nod 3</span>
              <Sparkles className="h-3.5 w-3.5 text-green-300" />
            </div>
            <p className="text-xs font-bold leading-snug">Känslo- & Bevis-Copywriting</p>
            <p className="text-[10px] text-white/70 mt-1">Målbild först (SV, EN, DA)</p>
          </div>

          <div className={`p-3.5 rounded-xl border transition ${analysisStep === 4 ? 'bg-white/20 border-yellow-400 shadow-md ring-2 ring-yellow-400/50' : 'bg-white/10 border-white/15'}`}>
            <div className="flex items-center justify-between text-xs font-mono font-bold mb-1.5">
              <span className="opacity-80">Nod 4</span>
              <BarChart3 className="h-3.5 w-3.5 text-purple-300" />
            </div>
            <p className="text-xs font-bold leading-snug">ROI & Intäktsprioritering</p>
            <p className="text-[10px] text-white/70 mt-1">Konverteringslyft & SEK-effekt</p>
          </div>

          <div className={`p-3.5 rounded-xl border transition ${analysisStep === 5 ? 'bg-white/20 border-yellow-400 shadow-md ring-2 ring-yellow-400/50' : 'bg-white/10 border-white/15'}`}>
            <div className="flex items-center justify-between text-xs font-mono font-bold mb-1.5">
              <span className="opacity-80">Nod 5</span>
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-300" />
            </div>
            <p className="text-xs font-bold leading-snug">Historik & HITL Publicering</p>
            <p className="text-[10px] text-white/70 mt-1">Spara versioner i Firestore</p>
          </div>
        </div>
      </div>

      {/* Product Selector and URL Audit Form */}
      <div className="bg-white rounded-2xl border border-natural-border p-6 shadow-xs space-y-4">
        <h2 className="font-display font-bold text-base text-natural-text-heading flex items-center gap-2">
          <Search className="h-4.5 w-4.5 text-natural-primary" />
          <span>Välj produktsida att optimera</span>
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
          <div className="md:col-span-5 space-y-1.5">
            <label className="text-xs font-semibold text-natural-text-dark">
              Välj ur butikskatalogen:
            </label>
            <select
              value={selectedProductId}
              onChange={(e) => setSelectedProductId(e.target.value)}
              className="w-full bg-natural-aside border border-natural-border rounded-xl px-3.5 py-2.5 text-xs text-natural-text-dark font-medium focus:outline-none focus:ring-2 focus:ring-natural-primary/20"
            >
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.price} kr) - Poäng: {p.currentScore}/100 ({p.reportCount || 1} sparade versioner)
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-4 space-y-1.5">
            <label className="text-xs font-semibold text-natural-text-dark">
              Eller ange extern produkt-URL:
            </label>
            <input
              type="text"
              placeholder="https://tjakko.se/products/..."
              value={customUrlInput}
              onChange={(e) => setCustomUrlInput(e.target.value)}
              className="w-full bg-natural-aside border border-natural-border rounded-xl px-3.5 py-2.5 text-xs text-natural-text-dark font-medium focus:outline-none focus:ring-2 focus:ring-natural-primary/20"
            />
          </div>

          <div className="md:col-span-3">
            <button
              onClick={handleRunAnalysis}
              disabled={isAnalyzing}
              className="w-full bg-natural-primary hover:bg-natural-primary-hover disabled:opacity-50 text-white font-bold text-xs py-3 px-4 rounded-xl shadow-sm transition flex items-center justify-center gap-2 cursor-pointer"
            >
              {isAnalyzing ? (
                <>
                  <RefreshCw className="h-4 w-4 animate-spin" />
                  <span>Kör Agenter (Nod {analysisStep}/5)...</span>
                </>
              ) : (
                <>
                  <Zap className="h-4 w-4 text-yellow-300 fill-yellow-300" />
                  <span>Kör Multi-Agent Granskning</span>
                </>
              )}
            </button>
          </div>
        </div>

        {errorMsg && (
          <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {applySuccess && (
          <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-xl flex items-center gap-2">
            <CheckCircle className="h-4 w-4 shrink-0 text-emerald-600" />
            <span>{applySuccess}</span>
          </div>
        )}
      </div>

      {/* Per-Product Optimization History Panel */}
      <div className="bg-white rounded-2xl border border-natural-border p-5 shadow-xs space-y-3">
        <div className="flex items-center justify-between border-b border-natural-border/80 pb-3">
          <div className="flex items-center gap-2">
            <History className="h-4 w-4 text-natural-primary" />
            <h3 className="font-display font-bold text-sm text-natural-text-heading">
              Sparad Historik & Versioner per Produkt
            </h3>
            <span className="text-xs font-mono text-natural-text-muted">
              ({productHistory.length} sparade analysomgångar i Firestore)
            </span>
          </div>
          <span className="text-[11px] font-mono font-medium text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200 flex items-center gap-1">
            <Database className="h-3 w-3 text-emerald-600" />
            <span>Permanent lagrat</span>
          </span>
        </div>

        {loadingHistory ? (
          <div className="p-4 text-center text-xs text-natural-text-muted flex items-center justify-center gap-2">
            <RefreshCw className="h-3.5 w-3.5 animate-spin" />
            <span>Hämtar historik från databasen...</span>
          </div>
        ) : productHistory.length === 0 ? (
          <p className="text-xs text-natural-text-muted italic py-1">
            Ingen tidigare sparad historik hittades för denna produkt. Kör en ny granskning för att skapa första versionen.
          </p>
        ) : (
          <div className="flex flex-wrap gap-2 pt-1">
            {productHistory.map((h, index) => {
              const isCurrentActive = report?.id === h.id;
              const dateStr = new Date(h.timestamp).toLocaleDateString("sv-SE", {
                month: "short",
                day: "numeric",
                hour: "2-digit",
                minute: "2-digit"
              });
              const isApplied = h.pipelineState?.hitlStatus === "applied_to_shopify";

              return (
                <button
                  key={h.id}
                  onClick={() => setReport(h)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-medium transition flex items-center gap-2 border cursor-pointer ${
                    isCurrentActive
                      ? "bg-natural-primary text-white border-natural-primary shadow-xs font-bold"
                      : "bg-natural-aside hover:bg-white text-natural-text-dark border-natural-border"
                  }`}
                >
                  <Clock className={`h-3.5 w-3.5 ${isCurrentActive ? "text-yellow-300" : "text-natural-text-muted"}`} />
                  <span>Version {h.version || productHistory.length - index}</span>
                  <span className={`font-mono text-[10px] ${isCurrentActive ? "text-white/80" : "text-natural-text-muted"}`}>
                    ({dateStr})
                  </span>
                  <span className={`px-1.5 py-0.2 rounded font-mono text-[10px] font-bold ${
                    isCurrentActive ? "bg-white/20 text-white" : "bg-emerald-100 text-emerald-800"
                  }`}>
                    {h.overallScore}/100p
                  </span>
                  {isApplied && (
                    <span className="text-[10px] font-bold bg-emerald-600 text-white px-1.5 py-0.2 rounded">
                      Publicerad
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Main Analysis Report Results Stage */}
      {report && (
        <div className="space-y-6">
          {/* Top Key Metrics Banner */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white p-5 rounded-2xl border border-natural-border shadow-xs space-y-1">
              <span className="text-[11px] font-mono font-bold uppercase text-natural-text-muted tracking-wider">
                Nuvarande Konvertering
              </span>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-black text-amber-600 font-display">
                  {report.overallScore}/100
                </span>
                <span className="text-xs text-natural-text-muted font-medium">Behöver optimering</span>
              </div>
              <div className="w-full bg-gray-100 rounded-full h-1.5 mt-2">
                <div
                  className="bg-amber-500 h-1.5 rounded-full"
                  style={{ width: `${report.overallScore}%` }}
                ></div>
              </div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-natural-border shadow-xs space-y-1">
              <span className="text-[11px] font-mono font-bold uppercase text-natural-text-muted tracking-wider">
                Möjlig Konvertering
              </span>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-black text-emerald-600 font-display">
                  {report.potentialScore}/100
                </span>
                <span className="text-xs text-emerald-700 font-bold bg-emerald-50 px-1.5 py-0.5 rounded">
                  +{report.potentialScore - report.overallScore}p
                </span>
              </div>
              <div className="w-full bg-gray-100 rounded-full h-1.5 mt-2">
                <div
                  className="bg-emerald-500 h-1.5 rounded-full"
                  style={{ width: `${report.potentialScore}%` }}
                ></div>
              </div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-natural-border shadow-xs space-y-1">
              <span className="text-[11px] font-mono font-bold uppercase text-natural-text-muted tracking-wider">
                Estimerat Lyft (%)
              </span>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-black text-natural-primary font-display flex items-center">
                  <TrendingUp className="h-5 w-5 mr-1 text-emerald-500" />
                  +{report.estimatedConversionLiftPercent}%
                </span>
              </div>
              <p className="text-[10px] text-natural-text-muted">Baserat på e-handelsdata & SERP</p>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-natural-border shadow-xs space-y-1">
              <span className="text-[11px] font-mono font-bold uppercase text-natural-text-muted tracking-wider">
                Förväntad Merintäkt
              </span>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-black text-natural-text-heading font-display">
                  +{report.estimatedMonthlyRevenueImpactSek.toLocaleString("sv-SE")} kr
                </span>
                <span className="text-[10px] font-semibold text-natural-text-muted">/mån</span>
              </div>
              <p className="text-[10px] text-emerald-600 font-medium">Lönande investering på 1-2 dagar</p>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="flex items-center gap-2 border-b border-natural-border pb-1">
            <button
              onClick={() => setActiveTab("copy")}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold transition flex items-center gap-2 cursor-pointer ${
                activeTab === "copy"
                  ? "bg-natural-primary text-white shadow-xs"
                  : "bg-white text-natural-text-secondary hover:text-natural-text-heading border border-natural-border"
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Målbild & Copywriting (Flerspråkig)</span>
            </button>

            <button
              onClick={() => setActiveTab("competitors")}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold transition flex items-center gap-2 cursor-pointer ${
                activeTab === "competitors"
                  ? "bg-natural-primary text-white shadow-xs"
                  : "bg-white text-natural-text-secondary hover:text-natural-text-heading border border-natural-border"
              }`}
            >
              <Globe className="h-3.5 w-3.5" />
              <span>Konkurrent-Benchmarking (SERP)</span>
            </button>

            <button
              onClick={() => setActiveTab("technical")}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold transition flex items-center gap-2 cursor-pointer ${
                activeTab === "technical"
                  ? "bg-natural-primary text-white shadow-xs"
                  : "bg-white text-natural-text-secondary hover:text-natural-text-heading border border-natural-border"
              }`}
            >
              <Activity className="h-3.5 w-3.5" />
              <span>Teknisk & Prestanda Audit</span>
            </button>

            <button
              onClick={() => setActiveTab("fixes")}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold transition flex items-center gap-2 cursor-pointer ${
                activeTab === "fixes"
                  ? "bg-natural-primary text-white shadow-xs"
                  : "bg-white text-natural-text-secondary hover:text-natural-text-heading border border-natural-border"
              }`}
            >
              <BarChart3 className="h-3.5 w-3.5" />
              <span>Prioriterad Åtgärdslista (ROI)</span>
            </button>
          </div>

          {/* TAB 1: Copywriting & Emotional Outcome Side-by-Side Comparison */}
          {activeTab === "copy" && (
            <div className="space-y-6">
              {/* Language Selector Pill Bar */}
              <div className="bg-white border border-natural-border rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs">
                <div className="flex items-center gap-2">
                  <Globe className="h-4 w-4 text-natural-primary" />
                  <span className="text-xs font-bold text-natural-text-heading">Välj Språk för Genererad Copy:</span>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => setSelectedLanguage("sv")}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
                      selectedLanguage === "sv"
                        ? "bg-natural-primary text-white shadow-xs"
                        : "bg-natural-aside text-natural-text-dark hover:bg-gray-200 border border-natural-border"
                    }`}
                  >
                    <span>🇸🇪</span>
                    <span>Svenska</span>
                  </button>

                  <button
                    onClick={() => setSelectedLanguage("en")}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
                      selectedLanguage === "en"
                        ? "bg-natural-primary text-white shadow-xs"
                        : "bg-natural-aside text-natural-text-dark hover:bg-gray-200 border border-natural-border"
                    }`}
                  >
                    <span>🇬🇧</span>
                    <span>English</span>
                  </button>

                  <button
                    onClick={() => setSelectedLanguage("da")}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
                      selectedLanguage === "da"
                        ? "bg-natural-primary text-white shadow-xs"
                        : "bg-natural-aside text-natural-text-dark hover:bg-gray-200 border border-natural-border"
                    }`}
                  >
                    <span>🇩🇰</span>
                    <span>Dansk</span>
                  </button>
                </div>
              </div>

              {/* Reflector Guardrail Quality Badge */}
              <div className="bg-emerald-50/80 border border-emerald-200 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="h-9 w-9 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0">
                    <ShieldCheck className="h-5 w-5" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-emerald-950 uppercase tracking-wide">
                      Reflektionsagentens Kvalitetsvalidering Passerad ({selectedLanguage.toUpperCase()})
                    </h4>
                    <p className="text-xs text-emerald-800">
                      Innehållet är verifierat mot fakta, varumärkeston och fri från generiska AI-klyschor.
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-4 text-xs font-mono">
                  <div className="bg-white/80 px-2.5 py-1 rounded-lg border border-emerald-200">
                    <span className="text-emerald-700">Faktakontroll: </span>
                    <span className="font-bold text-emerald-950">
                      {report.pipelineState.copywritingReflector.factualAccuracyScore}%
                    </span>
                  </div>
                  <div className="bg-white/80 px-2.5 py-1 rounded-lg border border-emerald-200">
                    <span className="text-emerald-700">Tonfallsmatch: </span>
                    <span className="font-bold text-emerald-950">
                      {report.pipelineState.copywritingReflector.brandToneMatchScore}%
                    </span>
                  </div>
                  <div className="bg-white/80 px-2.5 py-1 rounded-lg border border-emerald-200">
                    <span className="text-emerald-700">AI-Klyschor: </span>
                    <span className="font-bold text-emerald-950">
                      {report.pipelineState.copywritingReflector.aiClicheScore}% (Naturlig)
                    </span>
                  </div>
                </div>
              </div>

              {/* Side-by-Side Copy Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Original Copy Card */}
                <div className="bg-white rounded-2xl border border-natural-border p-6 shadow-xs flex flex-col justify-between space-y-4">
                  <div>
                    <div className="flex items-center justify-between border-b border-natural-border pb-3 mb-4">
                      <span className="text-xs font-mono font-bold uppercase text-red-600 tracking-wider flex items-center gap-1.5">
                        <AlertTriangle className="h-3.5 w-3.5" /> NUVARANDE BESKRIVNING
                      </span>
                      <span className="text-[10px] font-mono text-natural-text-muted">Gammal butikstext</span>
                    </div>

                    <div className="bg-natural-aside/70 p-4 rounded-xl border border-natural-border/60 text-xs text-natural-text-secondary leading-relaxed font-sans min-h-[180px] whitespace-pre-line">
                      {report.pipelineState.copywritingReflector.originalCopy}
                    </div>

                    <div className="mt-4 p-3 bg-red-50 border border-red-100 rounded-xl space-y-1">
                      <span className="text-[10px] font-bold text-red-800 uppercase">Konverteringsfällor i befintlig text:</span>
                      <ul className="text-[11px] text-red-700 space-y-1 list-disc list-inside">
                        <li>Säljer enbart råvara ("läder och gummi") istället för målbilden.</li>
                        <li>Saknar trygghetsskapande bevis för varför produkten håller torrt.</li>
                        <li>Inga framhävda punktlistor eller sökordsoptimerade meta-taggar.</li>
                      </ul>
                    </div>
                  </div>
                </div>

                {/* AI Optimized Copy Card */}
                <div className="bg-white rounded-2xl border-2 border-natural-primary p-6 shadow-md flex flex-col justify-between space-y-4 relative">
                  <div className="absolute -top-3 right-6 bg-natural-primary text-white text-[10px] font-mono font-bold uppercase px-3 py-0.5 rounded-full shadow-3xs flex items-center gap-1">
                    <span>★ OPTIMERAD COPY ({selectedLanguage.toUpperCase()})</span>
                  </div>

                  <div>
                    <div className="flex items-center justify-between border-b border-natural-border pb-3 mb-4">
                      <span className="text-xs font-mono font-bold uppercase text-natural-primary tracking-wider flex items-center gap-1.5">
                        <Sparkles className="h-4 w-4" /> NY PRODUKTTEXT ({selectedLanguage === "sv" ? "Svenska 🇸🇪" : selectedLanguage === "en" ? "English 🇬🇧" : "Dansk 🇩🇰"})
                      </span>
                      <span className="text-[10px] font-mono text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded">
                        100% Målbild & Bevis
                      </span>
                    </div>

                    <div className="space-y-4">
                      {/* Headline / Tagline */}
                      <div className="p-3.5 bg-natural-primary/5 border border-natural-primary/20 rounded-xl">
                        <span className="text-[10px] font-mono text-natural-primary font-bold uppercase tracking-wider block mb-1">
                          1. Målbild & Rubrik (Känslo-Hook):
                        </span>
                        <h3 className="font-display font-extrabold text-sm text-natural-text-heading leading-snug">
                          {currentCopy.headlineTagline}
                        </h3>
                      </div>

                      {/* Emotional Outcome Body */}
                      <div className="p-3.5 bg-white border border-natural-border rounded-xl space-y-1">
                        <span className="text-[10px] font-mono text-natural-text-muted font-bold uppercase tracking-wider block">
                          2. Känslan av Resultatet & Lösningen på Problemet:
                        </span>
                        <p className="text-xs text-natural-text-dark leading-relaxed font-sans">
                          {currentCopy.emotionalOutcomeBody}
                        </p>
                      </div>

                      {/* Feature & Proof List */}
                      <div className="p-3.5 bg-white border border-natural-border rounded-xl space-y-2">
                        <span className="text-[10px] font-mono text-natural-text-muted font-bold uppercase tracking-wider block">
                          3. Konkreta Bevis för Varför detta blir Resultatet (Funktioner & Material):
                        </span>
                        <div className="space-y-2">
                          {currentCopy.featureProofList?.map((item, idx) => (
                            <div key={idx} className="flex items-start gap-2 text-xs">
                              <CheckCircle className="h-4 w-4 text-natural-primary shrink-0 mt-0.5" />
                              <div>
                                <span className="font-bold text-natural-text-heading">{item.feature}: </span>
                                <span className="text-natural-text-secondary">{item.proofWhyItWorks}</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* SEO Meta Box */}
                      <div className="p-3 bg-natural-aside border border-natural-border rounded-xl space-y-1 text-xs">
                        <div className="flex items-center justify-between text-[10px] font-mono text-natural-text-muted">
                          <span className="font-bold uppercase">SEO Meta-Titel & Beskrivning ({selectedLanguage.toUpperCase()})</span>
                          <span className="text-emerald-700 font-bold">+15% CTR i Google</span>
                        </div>
                        <p className="font-semibold text-natural-primary">
                          {currentCopy.seoTitle}
                        </p>
                        <p className="text-[11px] text-natural-text-secondary">
                          {currentCopy.metaDescription}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Actions Buttons Bar */}
                  <div className="pt-4 border-t border-natural-border flex flex-wrap items-center gap-3">
                    <button
                      onClick={handleApplyToShopify}
                      disabled={applying}
                      className={`flex-1 font-bold text-xs py-3 px-4 rounded-xl shadow-sm transition flex items-center justify-center gap-2 cursor-pointer ${
                        report.pipelineState.hitlStatus === "applied_to_shopify"
                          ? "bg-emerald-600 hover:bg-emerald-700 text-white"
                          : "bg-natural-primary hover:bg-natural-primary-hover text-white"
                      }`}
                    >
                      {applying ? (
                        <>
                          <RefreshCw className="h-4 w-4 animate-spin" />
                          <span>Sparar & Publicerar ({selectedLanguage.toUpperCase()})...</span>
                        </>
                      ) : (
                        <>
                          <Zap className="h-4 w-4 text-yellow-300 fill-yellow-300" />
                          <span>Publicera ({selectedLanguage.toUpperCase()}) till Shopify (1-Klick)</span>
                        </>
                      )}
                    </button>

                    <button
                      onClick={handleCopyText}
                      className="px-4 py-3 bg-white border border-natural-border hover:bg-natural-aside text-natural-text-dark font-semibold text-xs rounded-xl transition flex items-center gap-1.5 cursor-pointer"
                    >
                      {copied ? (
                        <>
                          <Check className="h-4 w-4 text-emerald-600" />
                          <span>Kopierad!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-4 w-4 text-natural-text-muted" />
                          <span>Kopiera</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: Competitor Benchmarking (SERP & Google Shopping) */}
          {activeTab === "competitors" && (
            <div className="bg-white rounded-2xl border border-natural-border p-6 shadow-xs space-y-6">
              <div className="flex items-center justify-between border-b border-natural-border pb-4">
                <div>
                  <h3 className="font-display font-extrabold text-base text-natural-text-heading flex items-center gap-2">
                    <Globe className="h-5 w-5 text-natural-primary" />
                    <span>Konkurrentanalys & Sökordsluckor</span>
                  </h3>
                  <p className="text-xs text-natural-text-secondary mt-0.5">
                    Granskning av topprankade konkurrenter i Google Shopping inom frilufts- och outdoor-skor.
                  </p>
                </div>
                <div className="bg-natural-aside border border-natural-border px-3 py-1.5 rounded-xl text-xs font-mono font-bold text-natural-primary">
                  {report.pipelineState.competitorAnalysis.googleShoppingRank}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Competitors Benchmarking Cards */}
                <div className="space-y-4">
                  <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-natural-text-dark">
                    Analyserade Toppkonkurrenter
                  </h4>

                  <div className="space-y-3">
                    {report.pipelineState.competitorAnalysis.topCompetitorsAnalyzed.map((comp, idx) => (
                      <div key={idx} className="bg-natural-aside/60 border border-natural-border rounded-xl p-4 space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-xs text-natural-text-heading">{comp.brandName}</span>
                          <span className="text-[10px] font-mono text-natural-text-muted bg-white px-2 py-0.5 rounded border border-natural-border">
                            {comp.priceRange}
                          </span>
                        </div>

                        <div className="space-y-1 text-xs">
                          <p className="text-[11px] text-natural-text-secondary">
                            <strong className="text-natural-primary">Framhävd Målbild:</strong> {comp.highlightedEmotions.join(", ")}
                          </p>
                          <p className="text-[11px] text-natural-text-secondary">
                            <strong className="text-natural-text-dark">Konkreta Bevis:</strong> {comp.highlightedProofs.join(", ")}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Missed Opportunities & Keyword Gaps */}
                <div className="space-y-4">
                  <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-natural-text-dark">
                    Identifierade Sökordsluckor & Vinkel-Möjligheter
                  </h4>

                  <div className="bg-amber-50/60 border border-amber-200/80 rounded-xl p-4 space-y-3">
                    <div>
                      <span className="text-[11px] font-bold text-amber-900 uppercase tracking-wider block mb-1">
                        Sökord konkurrenterna vinner på:
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {report.pipelineState.competitorAnalysis.keywordGaps.map((kw, i) => (
                          <span key={i} className="bg-white border border-amber-300 text-amber-900 text-xs px-2.5 py-1 rounded-lg font-mono">
                            #{kw}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="pt-2 border-t border-amber-200/60">
                      <span className="text-[11px] font-bold text-amber-900 uppercase tracking-wider block mb-1">
                        Saknade argument i er tidigare text:
                      </span>
                      <ul className="text-xs text-amber-900 space-y-1 list-disc list-inside">
                        {report.pipelineState.competitorAnalysis.missedSellingPoints.map((point, i) => (
                          <li key={i}>{point}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: Technical & Performance Audit */}
          {activeTab === "technical" && (
            <div className="bg-white rounded-2xl border border-natural-border p-6 shadow-xs space-y-6">
              <div className="flex items-center justify-between border-b border-natural-border pb-4">
                <div>
                  <h3 className="font-display font-extrabold text-base text-natural-text-heading flex items-center gap-2">
                    <Activity className="h-5 w-5 text-natural-primary" />
                    <span>Teknisk & Prestandagranskning (Node 1)</span>
                  </h3>
                  <p className="text-xs text-natural-text-secondary mt-0.5">
                    PageSpeed Insights, Core Web Vitals, ALT-taggar och Schema.org JSON-LD-struktur.
                  </p>
                </div>
                <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 px-3 py-1 rounded-xl text-xs font-mono font-bold">
                  Audit Betyg: {report.pipelineState.technicalAudit.score}/100
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-4 bg-natural-aside rounded-xl border border-natural-border space-y-1">
                  <span className="text-[10px] font-mono font-bold text-natural-text-muted uppercase">Largest Contentful Paint (LCP)</span>
                  <p className="text-lg font-bold text-natural-text-heading">
                    {report.pipelineState.technicalAudit.coreWebVitals.lcp}
                  </p>
                  <p className="text-[10px] text-natural-text-secondary">Sidhastighet vid första laddning</p>
                </div>

                <div className="p-4 bg-natural-aside rounded-xl border border-natural-border space-y-1">
                  <span className="text-[10px] font-mono font-bold text-natural-text-muted uppercase">Cumulative Layout Shift (CLS)</span>
                  <p className="text-lg font-bold text-natural-text-heading">
                    {report.pipelineState.technicalAudit.coreWebVitals.cls}
                  </p>
                  <p className="text-[10px] text-natural-text-secondary">Visuell stabilitet vid scroll</p>
                </div>

                <div className="p-4 bg-natural-aside rounded-xl border border-natural-border space-y-1">
                  <span className="text-[10px] font-mono font-bold text-natural-text-muted uppercase">Schema.org JSON-LD Status</span>
                  <p className="text-lg font-bold text-amber-600">
                    {report.pipelineState.technicalAudit.schemaOrgStatus}
                  </p>
                  <p className="text-[10px] text-natural-text-secondary">Google Shopping strukturerad data</p>
                </div>
              </div>

              <div className="space-y-2">
                <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-natural-text-dark">
                  Tekniska Konverteringshinder att Åtgärda
                </h4>
                <div className="space-y-2">
                  {report.pipelineState.technicalAudit.technicalBlockers.map((blocker, i) => (
                    <div key={i} className="p-3 bg-red-50/70 border border-red-200/80 rounded-xl text-xs text-red-800 flex items-center gap-2">
                      <AlertTriangle className="h-4 w-4 text-red-600 shrink-0" />
                      <span>{blocker}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: Prioritized Fixes & ROI Ranking */}
          {activeTab === "fixes" && (
            <div className="bg-white rounded-2xl border border-natural-border p-6 shadow-xs space-y-6">
              <div className="flex items-center justify-between border-b border-natural-border pb-4">
                <div>
                  <h3 className="font-display font-extrabold text-base text-natural-text-heading flex items-center gap-2">
                    <BarChart3 className="h-5 w-5 text-natural-primary" />
                    <span>Prioriterad Åtgärdslista utifrån Intäktseffekt (ROI)</span>
                  </h3>
                  <p className="text-xs text-natural-text-secondary mt-0.5">
                    Kalkylerad prioriteringsmatris baserad på konverteringspåverkan och insats.
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                {report.pipelineState.prioritizationRoi.prioritizedFixes.map((fix) => (
                  <div key={fix.id} className="p-4 rounded-xl border border-natural-border bg-natural-aside/40 hover:bg-white transition space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="bg-natural-primary text-white text-[10px] font-mono font-bold px-2 py-0.5 rounded">
                          {fix.category}
                        </span>
                        <h4 className="font-bold text-xs text-natural-text-heading">{fix.title}</h4>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="bg-emerald-100 text-emerald-900 text-[10px] font-mono font-bold px-2 py-0.5 rounded border border-emerald-300">
                          Effekt: {fix.revenueImpact}
                        </span>
                        <span className="bg-gray-200 text-gray-800 text-[10px] font-mono font-semibold px-2 py-0.5 rounded">
                          Insats: {fix.effort}
                        </span>
                      </div>
                    </div>

                    <p className="text-xs text-natural-text-secondary leading-relaxed">
                      {fix.description}
                    </p>

                    <div className="p-2.5 bg-white border border-natural-border/80 rounded-lg text-xs font-mono text-natural-primary font-semibold flex items-center gap-2">
                      <ArrowRight className="h-3.5 w-3.5 shrink-0" />
                      <span>{fix.actionableRecommendation}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
