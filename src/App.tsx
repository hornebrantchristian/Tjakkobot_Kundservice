import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Compass, Sparkles, RotateCcw, ShoppingBag, ShieldAlert, CheckCircle, Zap, Mail, ChevronRight, HelpCircle, TrendingUp, Ruler, FolderKanban, BookOpen, Globe } from "lucide-react";
import Chatbot from "./components/Chatbot";
import InternalMerchantChatbot from "./components/InternalMerchantChatbot";
import ReturnPortal from "./components/ReturnPortal";
import ProductCatalog from "./components/ProductCatalog";
import AdminPanel from "./components/AdminPanel";
import InternalSupport from "./components/InternalSupport";
import ProductOptimizerView from "./components/ProductOptimizerView";
import SizeAdvisorTab from "./components/SizeAdvisorTab";
import SizeAdvisorModal from "./components/SizeAdvisorModal";
import KnowledgeFilesBank from "./components/KnowledgeFilesBank";
import LanguageSelector from "./components/LanguageSelector";
import { useLanguage } from "./context/LanguageContext";

export default function App() {
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState<"chat" | "returns" | "catalog" | "size-advisor" | "internal-support" | "knowledge-bank" | "optimizer" | "admin">("chat");

  // Pre-fill states when user wants to initiate a return from chatbot context
  const [preFilledOrder, setPreFilledOrder] = useState("");
  const [preFilledEmail, setPreFilledEmail] = useState("");

  // Trigger admin re-fetch when returns are submitted
  const [adminTrigger, setAdminTrigger] = useState(0);

  const searchParams = typeof window !== "undefined" ? new URLSearchParams(window.location.search) : null;
  const isEmbed = searchParams ? searchParams.get("embed") === "true" : false;
  const isSizeAdvisorEmbed = searchParams ? (
    searchParams.get("view") === "size-advisor-modal" || 
    searchParams.get("embed") === "size-advisor" ||
    searchParams.get("size_advisor") === "true"
  ) : false;
  const initialShoeHandle = searchParams ? (searchParams.get("handle") || searchParams.get("product") || undefined) : undefined;

  const handleReturnInitiate = (orderNumber: string, email: string) => {
    setPreFilledOrder(orderNumber);
    setPreFilledEmail(email);
    setActiveTab("returns");
  };

  const handleClearPreFilled = () => {
    setPreFilledOrder("");
    setPreFilledEmail("");
  };

  const handleReturnSubmitted = () => {
    setAdminTrigger((prev) => prev + 1);
  };

  if (isSizeAdvisorEmbed) {
    return (
      <div className="w-screen h-screen bg-transparent text-natural-text-dark font-sans flex flex-col items-center justify-center p-0 sm:p-4 overflow-y-auto">
        <div className="w-full h-full max-w-5xl flex items-center justify-center">
          <SizeAdvisorModal
            isOpen={true}
            onClose={() => {
              try {
                window.parent.postMessage({ type: "TJAKKO_SIZE_MODAL_CLOSE" }, "*");
              } catch (e) {}
            }}
            initialShoeHandle={initialShoeHandle}
            onSelectSize={(shoe, size) => {
              try {
                window.parent.postMessage({
                  type: "TJAKKO_SIZE_SELECTED",
                  size: size,
                  shoeHandle: shoe.handle,
                  productName: shoe.productName
                }, "*");
              } catch (e) {}
            }}
            isStandaloneTab={false}
          />
        </div>
      </div>
    );
  }

  if (isEmbed) {
    return (
      <div className="w-screen h-screen bg-white text-natural-text-dark font-sans flex flex-col overflow-hidden">
        <div className="flex-1 h-full flex flex-col overflow-hidden">
          <Chatbot onReturnInitiate={handleReturnInitiate} />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-natural-bg text-natural-text-dark font-sans flex flex-col antialiased">
      {/* Premium Top Brand Banner */}
      <div className="bg-natural-primary text-natural-card py-1.5 px-4 text-center text-[10px] font-mono tracking-widest uppercase border-b border-natural-border-muted/10 flex items-center justify-center gap-4 flex-wrap">
        <span className="flex items-center gap-1"><Zap className="h-3 w-3 text-natural-border-muted" /> {t.topBannerDelivery}</span>
        <span className="text-natural-text-muted/40 hidden sm:inline">|</span>
        <span className="flex items-center gap-1">🌲 {t.topBannerReturns}</span>
        <span className="text-natural-text-muted/40 hidden sm:inline">|</span>
        <span className="flex items-center gap-1">🇸🇪 {t.topBannerShoes}</span>
      </div>

      {/* Main Navigation Header */}
      <header className="bg-natural-card border-b border-natural-border sticky top-0 z-40 shadow-3xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
          {/* Logo Brand */}
          <div className="flex items-center gap-3">
            <div className="h-11 w-11 rounded-full bg-natural-primary flex items-center justify-center shadow-md">
              <Compass className="h-6 w-6 text-natural-bg" />
            </div>
            <div>
              <h1 className="font-display font-extrabold text-lg sm:text-xl text-natural-text-heading tracking-tight flex items-center gap-1.5">
                TJÅKKO <span className="font-light text-natural-text-muted text-xs sm:text-sm tracking-wide hidden sm:inline">SHOES & ADVENTURE</span>
              </h1>
              <p className="text-[10px] font-medium font-mono text-natural-text-muted opacity-80 tracking-wider">{t.portalSubtitle}</p>
            </div>
          </div>

          {/* Desktop Navigation Links & Language Switcher */}
          <div className="flex items-center gap-2 flex-wrap">
            <nav className="flex items-center bg-natural-aside p-1.5 rounded-xl border border-natural-border/60 gap-1 overflow-x-auto max-w-[calc(100vw-280px)]">
              <button
                onClick={() => setActiveTab("chat")}
                className={`px-3 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition flex items-center gap-1.5 outline-none cursor-pointer whitespace-nowrap ${
                  activeTab === "chat"
                    ? "bg-white text-natural-primary shadow-xs border border-natural-border"
                    : "text-natural-text-secondary hover:text-natural-text-heading"
                }`}
              >
                <Sparkles className="h-4 w-4" />
                <span>{t.tabAiChat}</span>
              </button>

              <button
                onClick={() => setActiveTab("returns")}
                className={`px-3 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition flex items-center gap-1.5 outline-none cursor-pointer whitespace-nowrap ${
                  activeTab === "returns"
                    ? "bg-white text-natural-primary shadow-xs border border-natural-border"
                    : "text-natural-text-secondary hover:text-natural-text-heading"
                }`}
              >
                <RotateCcw className="h-4 w-4" />
                <span>{t.tabReturns}</span>
              </button>

              <button
                onClick={() => setActiveTab("catalog")}
                className={`px-3 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition flex items-center gap-1.5 outline-none cursor-pointer whitespace-nowrap ${
                  activeTab === "catalog"
                    ? "bg-white text-natural-primary shadow-xs border border-natural-border"
                    : "text-natural-text-secondary hover:text-natural-text-heading"
                }`}
              >
                <ShoppingBag className="h-4 w-4" />
                <span>{t.tabCatalog}</span>
              </button>

              <button
                onClick={() => setActiveTab("size-advisor")}
                className={`px-3 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition flex items-center gap-1.5 outline-none cursor-pointer whitespace-nowrap ${
                  activeTab === "size-advisor"
                    ? "bg-white text-natural-primary shadow-xs border border-natural-border"
                    : "text-natural-text-secondary hover:text-natural-text-heading"
                }`}
              >
                <Ruler className="h-4 w-4 text-emerald-700" />
                <span>{t.tabSizeAdvisor}</span>
              </button>

              <button
                onClick={() => setActiveTab("internal-support")}
                className={`px-3 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition flex items-center gap-1.5 outline-none cursor-pointer whitespace-nowrap ${
                  activeTab === "internal-support"
                    ? "bg-white text-natural-primary shadow-xs border border-natural-border"
                    : "text-natural-text-secondary hover:text-natural-text-heading"
                }`}
              >
                <Mail className="h-4 w-4" />
                <span>{t.tabInternalSupport}</span>
              </button>

              <button
                onClick={() => setActiveTab("knowledge-bank")}
                className={`px-3 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition flex items-center gap-1.5 outline-none cursor-pointer whitespace-nowrap ${
                  activeTab === "knowledge-bank"
                    ? "bg-white text-natural-primary shadow-xs border border-natural-border"
                    : "text-natural-text-secondary hover:text-natural-text-heading"
                }`}
              >
                <FolderKanban className="h-4 w-4 text-amber-500" />
                <span>{t.tabKnowledgeBank}</span>
              </button>

              <button
                onClick={() => setActiveTab("optimizer")}
                className={`px-3 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition flex items-center gap-1.5 outline-none cursor-pointer whitespace-nowrap ${
                  activeTab === "optimizer"
                    ? "bg-white text-natural-primary shadow-xs border border-natural-border"
                    : "text-natural-text-secondary hover:text-natural-text-heading"
                }`}
              >
                <TrendingUp className="h-4 w-4 text-emerald-600" />
                <span>{t.tabOptimizer}</span>
              </button>

              <button
                onClick={() => setActiveTab("admin")}
                className={`px-2.5 sm:px-3 py-2 rounded-lg text-xs sm:text-sm font-mono font-bold transition flex items-center gap-1 outline-none cursor-pointer whitespace-nowrap ${
                  activeTab === "admin"
                    ? "bg-natural-primary text-white shadow-xs"
                    : "text-natural-text-muted hover:text-natural-text-heading"
                }`}
              >
                <span>{t.tabAdmin}</span>
                <span className="h-1.5 w-1.5 rounded-full bg-green-500 animate-pulse"></span>
              </button>
            </nav>

            {/* Global Language Selector */}
            <LanguageSelector variant="header" />
          </div>
        </div>
      </header>

      {/* Main Content Stage */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.22 }}
            className="h-full"
          >
            {activeTab === "chat" && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:h-[calc(100vh-13rem)] h-auto min-h-[500px]">
                {/* Left panel: Floating Brand Intro Card */}
                <div className="lg:col-span-4 flex flex-col justify-between space-y-6">
                  <div className="bg-white rounded-2xl border border-natural-border p-6 shadow-xs space-y-4">
                    <div className="flex items-center gap-2 text-natural-primary">
                      <Compass className="h-5.5 w-5.5" />
                      <h2 className="font-display font-extrabold text-base tracking-tight text-natural-text-heading">
                        Skor för Skandinaviska Väder
                      </h2>
                    </div>
                    <p className="text-xs text-natural-text-secondary leading-relaxed font-sans">
                      Tjåkko Shoes & Adventure utvecklar slitstarka skor anpassade för det tuffa nordiska klimatet. Vårt lager och fysiska butik i Jämtland erbjuder snabba leveranser, fri support och smidiga byten.
                    </p>

                    <div className="space-y-2 pt-3 border-t border-natural-border">
                      <div className="flex items-center gap-2 text-xs text-natural-text-dark font-sans">
                        <CheckCircle className="h-4 w-4 text-natural-primary" />
                        <span>Realtidslager kopplat via Shopify MCP</span>
                      </div>
                      <div className="flex items-center gap-2 text-xs text-natural-text-dark font-sans">
                        <CheckCircle className="h-4 w-4 text-natural-primary" />
                        <span>Smidig digital retur & bytesregistrering</span>
                      </div>
                      <div className="flex items-center gap-2 text-xs text-natural-text-dark font-sans">
                        <CheckCircle className="h-4 w-4 text-natural-primary" />
                        <span>Snabb leverans (1-2 d) på markerat lager</span>
                      </div>
                    </div>
                  </div>

                  <div className="bg-natural-primary/10 border border-natural-primary/20 rounded-2xl p-6 shadow-3xs space-y-3">
                    <h3 className="font-sans font-bold text-xs text-natural-primary uppercase tracking-wide">
                      Testa AI Kundsupport!
                    </h3>
                    <p className="text-xs text-natural-primary-hover leading-relaxed font-sans">
                      För att få hjälp med returer eller storleksval, skriv t.ex:
                      <br />
                      <span className="font-semibold block mt-1.5 bg-white/80 p-1.5 rounded font-mono text-natural-text-dark shadow-3xs border border-natural-border">
                        "Hur gör jag för att registrera en retur eller byta storlek?"
                      </span>
                    </p>
                  </div>
                </div>

                {/* Right panel: Active Chatbot */}
                <div className="lg:col-span-8 h-[550px] sm:h-[600px] lg:h-full flex flex-col">
                  <Chatbot onReturnInitiate={handleReturnInitiate} />
                </div>
              </div>
            )}

            {activeTab === "returns" && (
              <ReturnPortal
                preFilledOrderNumber={preFilledOrder}
                preFilledEmail={preFilledEmail}
                onClearPreFilled={handleClearPreFilled}
                onReturnSubmitted={handleReturnSubmitted}
              />
            )}

            {activeTab === "catalog" && <ProductCatalog />}

            {activeTab === "size-advisor" && <SizeAdvisorTab />}

            {activeTab === "internal-support" && <InternalSupport />}
            
            {activeTab === "knowledge-bank" && <KnowledgeFilesBank />}


            {activeTab === "optimizer" && <ProductOptimizerView />}

            {activeTab === "admin" && (
              <AdminPanel
                onRefreshData={handleReturnSubmitted}
                returnRequestsTrigger={adminTrigger}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>


      {/* Floating System Assistant (Internal App Chatbot) */}
      {!isEmbed && <InternalMerchantChatbot />}
    </div>
  );
}
