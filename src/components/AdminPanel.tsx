import React, { useState, useEffect } from "react";
import { motion } from "motion/react";
import { 
  Settings, RefreshCw, Layers, CheckCircle2, ShoppingBag, Truck, 
  Check, AlertTriangle, FileText, Database, Code, Mail, Send, 
  Trash2, ShieldAlert, Sparkles, User, History, Terminal, Play, 
  HelpCircle, CheckSquare, XSquare, Info, Lock, ChevronRight, Eye
} from "lucide-react";
import { Order, ReturnRequest, ShopifyConfig, FaqArticle } from "../types";
import ProductOptimizerView from "./ProductOptimizerView";
import LanguageSelector from "./LanguageSelector";
import { useLanguage } from "../context/LanguageContext";

interface AdminPanelProps {
  onRefreshData?: () => void;
  returnRequestsTrigger?: number;
}

export default function AdminPanel({ onRefreshData, returnRequestsTrigger = 0 }: AdminPanelProps) {
  const { t, language } = useLanguage();
  const [activeTab, setActiveTab] = useState<"shopify" | "shopify-install" | "email-config" | "faq-knowledge" | "optimizer">("shopify");
  const adminPin = "1928";
  
  // Shopify state
  const [returns, setReturns] = useState<ReturnRequest[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [config, setConfig] = useState<ShopifyConfig>({
    storeDomain: "4a88ed-2.myshopify.com",
    adminAccessToken: "",
    storefrontAccessToken: "",
    isLive: false,
    widgetTitle: "Tjåkko Support",
    primaryColor: "#4d5139",
    greetingMessage: "Hej! Vad kan jag hjälpa dig med idag?",
    returnflowsUrl: "https://tjakko.returnflows.com",
    productFetchMethod: "public_feed",
    linkTarget: "new_tab",
  });

  // FAQ state
  const [faqArticles, setFaqArticles] = useState<FaqArticle[]>([]);
  const [loadingFaq, setLoadingFaq] = useState(false);
  const [syncingFaq, setSyncingFaq] = useState(false);
  const [editingFaq, setEditingFaq] = useState<FaqArticle | null>(null);
  const [newFaq, setNewFaq] = useState<Partial<FaqArticle>>({ category: "Leverans & Frakttider", title: "", content: "" });
  const [showFaqModal, setShowFaqModal] = useState(false);
  const [faqSearch, setFaqSearch] = useState("");

  const [testingAdminApi, setTestingAdminApi] = useState(false);
  const [adminApiTestResult, setAdminApiTestResult] = useState<{ success: boolean; message: string } | null>(null);
  const [installingScriptTag, setInstallingScriptTag] = useState(false);
  const [scriptTagResult, setScriptTagResult] = useState<{ success: boolean; message: string } | null>(null);

  // Loopia E-post (IMAP/SMTP) State
  const [emailConfig, setEmailConfig] = useState({
    imapHost: "mailcluster.loopia.se",
    imapPort: 993,
    smtpHost: "mailcluster.loopia.se",
    smtpPort: 587,
    username: "info@tjakko.se",
    password: "",
    hasPassword: false,
    lastStatus: "not_configured",
    lastError: "",
    lastCheckedAt: "",
  });

  const [testingImap, setTestingImap] = useState(false);
  const [testingSmtp, setTestingSmtp] = useState(false);

  // Status flags
  const [loading, setLoading] = useState(false);
  const [fetchingEmail, setFetchingEmail] = useState(false);
  const [savingShopify, setSavingShopify] = useState(false);
  const [savingEmail, setSavingEmail] = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    fetchAdminData();
    fetchEmailConfig();
    fetchFaqArticles();
  }, [returnRequestsTrigger]);

  const fetchFaqArticles = async () => {
    setLoadingFaq(true);
    try {
      const res = await fetch("/api/faq");
      if (res.ok) {
        const data = await res.json();
        setFaqArticles(data);
      }
    } catch (err: any) {
      console.error("Error fetching FAQ articles:", err);
    } finally {
      setLoadingFaq(false);
    }
  };

  const handleSaveFaq = async (e: React.FormEvent) => {
    e.preventDefault();
    const articleToSave = editingFaq || newFaq;
    if (!articleToSave.title || !articleToSave.content) {
      showError("Rubrik och innehåll måste fyllas i.");
      return;
    }
    try {
      const res = await fetch("/api/faq", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(articleToSave)
      });
      if (res.ok) {
        const data = await res.json();
        setFaqArticles(data.articles);
        setShowFaqModal(false);
        setEditingFaq(null);
        setNewFaq({ category: "Leverans & Frakttider", title: "", content: "" });
        showSuccess("FAQ-artikeln sparades framgångsrikt!");
      } else {
        const err = await res.json();
        showError(err.error || "Kunde inte spara FAQ-artikel");
      }
    } catch (err: any) {
      showError(`Fel: ${err.message}`);
    }
  };

  const handleDeleteFaq = async (id: string) => {
    if (!confirm("Är du säker på att du vill ta bort denna FAQ-artikel?")) return;
    try {
      const res = await fetch(`/api/faq/${id}`, { method: "DELETE" });
      if (res.ok) {
        const data = await res.json();
        setFaqArticles(data.articles);
        showSuccess("FAQ-artikeln togs bort.");
      }
    } catch (err: any) {
      showError(`Fel: ${err.message}`);
    }
  };

  const handleSyncShopifyPolicies = async () => {
    setSyncingFaq(true);
    try {
      const res = await fetch("/api/faq/sync-shopify", { method: "POST" });
      const data = await res.json();
      if (data.success) {
        setFaqArticles(data.articles);
        showSuccess(data.message);
      } else {
        showError(data.error || "Synkning misslyckades.");
      }
    } catch (err: any) {
      showError(`Synkningsfel: ${err.message}`);
    } finally {
      setSyncingFaq(false);
    }
  };

  const fetchEmailConfig = async () => {
    setFetchingEmail(true);
    setFetchError(null);
    try {
      const res = await fetch("/api/email-config", {
        headers: { "x-admin-pin": adminPin || "1928" }
      });
      if (res.ok) {
        const data = await res.json();
        setEmailConfig({
          imapHost: data.imapHost || "mailcluster.loopia.se",
          imapPort: Number(data.imapPort) || 993,
          smtpHost: data.smtpHost || "mailcluster.loopia.se",
          smtpPort: Number(data.smtpPort) || 587,
          username: data.username || "info@tjakko.se",
          password: "", // Handled as input
          hasPassword: !!data.hasPassword,
          lastStatus: data.lastStatus || "not_configured",
          lastError: data.lastError || "",
          lastCheckedAt: data.lastCheckedAt || "",
        });
      } else {
        const data = await res.json();
        setFetchError(`Kunde inte ladda e-postinställningar från Firestore: ${data.error || "Okänt fel"}`);
      }
    } catch (err: any) {
      console.error("Error fetching email configuration:", err);
      setFetchError(`Kunde inte ansluta till servern för e-postinställningar: ${err.message}`);
    } finally {
      setFetchingEmail(false);
    }
  };

  const handleSaveEmailConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingEmail(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      const res = await fetch("/api/email-config", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-admin-pin": adminPin || "1928"
        },
        body: JSON.stringify(emailConfig),
      });

      if (res.ok) {
        showSuccess("E-postinställningarna sparades framgångsrikt till Firestore!");
        fetchEmailConfig();
      } else {
        const data = await res.json();
        showError(data.error || "Det gick inte att spara e-postinställningar.");
      }
    } catch (err: any) {
      showError(`Nätverksfel vid sparande till Firestore: ${err.message}`);
    } finally {
      setSavingEmail(false);
    }
  };

  const handleTestImap = async () => {
    setTestingImap(true);
    try {
      const res = await fetch("/api/email-config/test-imap", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(emailConfig),
      });
      const data = await res.json();
      if (data.success) {
        showSuccess(data.message);
      } else {
        showError(data.error || "Test misslyckades.");
      }
      fetchEmailConfig();
    } catch (err: any) {
      showError(`Internt nätverksfel vid test: ${err.message}`);
    } finally {
      setTestingImap(false);
    }
  };

  const handleTestSmtp = async () => {
    setTestingSmtp(true);
    try {
      const res = await fetch("/api/email-config/test-smtp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(emailConfig),
      });
      const data = await res.json();
      if (data.success) {
        showSuccess(data.message);
      } else {
        showError(data.error || "Test misslyckades.");
      }
    } catch (err: any) {
      showError(`Internt nätverksfel vid test: ${err.message}`);
    } finally {
      setTestingSmtp(false);
    }
  };

  const fetchAdminData = async () => {
    setLoading(true);
    setFetchError(null);
    try {
      const headers = { "x-admin-pin": adminPin || "1928" };
      const returnsRes = await fetch("/api/returns", { headers });
      if (!returnsRes.ok) throw new Error("Kunde inte hämta returärenden.");
      const returnsData = await returnsRes.json();
      setReturns(returnsData);

      const ordersRes = await fetch("/api/orders", { headers });
      if (!ordersRes.ok) throw new Error("Kunde inte hämta ordrar.");
      const ordersData = await ordersRes.json();
      setOrders(ordersData);

      const configRes = await fetch("/api/shopify-config", { headers });
      if (!configRes.ok) throw new Error("Kunde inte hämta Shopify-konfiguration.");
      const configData = await configRes.json();
      setConfig(configData);
    } catch (err: any) {
      console.error("Error fetching admin data:", err);
      setFetchError(`Kunde inte synka butiksdata från Firestore: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateReturnStatus = async (retId: string, newStatus: string) => {
    try {
      const res = await fetch(`/api/returns/${retId}/status`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-admin-pin": adminPin || "1928"
        },
        body: JSON.stringify({ status: newStatus }),
      });

      if (res.ok) {
        showSuccess(`Status för ${retId} uppdaterades till: ${newStatus}`);
        fetchAdminData();
        if (onRefreshData) onRefreshData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSaveShopifyConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingShopify(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      const res = await fetch("/api/shopify-config", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-admin-pin": adminPin || "1928"
        },
        body: JSON.stringify(config),
      });

      if (res.ok) {
        showSuccess("Shopify-inställningarna sparades framgångsrikt till Firestore!");
        fetchAdminData();
      } else {
        const data = await res.json();
        showError(data.error || "Det gick inte att spara Shopify-inställningarna.");
      }
    } catch (err: any) {
      console.error(err);
      showError(`Nätverksfel vid sparande till Firestore: ${err.message}`);
    } finally {
      setSavingShopify(false);
    }
  };

  const testAdminApiConnection = async () => {
    setTestingAdminApi(true);
    setAdminApiTestResult(null);
    try {
      const res = await fetch("/api/shopify/test-admin-api", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-admin-pin": adminPin || "1928"
        },
        body: JSON.stringify({
          storeDomain: config.storeDomain,
          adminAccessToken: config.adminAccessToken,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setAdminApiTestResult({ success: true, message: data.message });
        showSuccess("Anslutningstestet lyckades!");
      } else {
        setAdminApiTestResult({ success: false, message: data.error || "Anslutningen misslyckades." });
        showError(data.error || "Anslutningen misslyckades.");
      }
    } catch (err: any) {
      console.error("Test connection error:", err);
      setAdminApiTestResult({ success: false, message: `Anslutningsfel: ${err.message}` });
      showError(`Anslutningsfel: ${err.message}`);
    } finally {
      setTestingAdminApi(false);
    }
  };

  const handleInstallScriptTag = async () => {
    setInstallingScriptTag(true);
    setScriptTagResult(null);
    try {
      const res = await fetch("/api/shopify/install-script-tag", { method: "POST" });
      const data = await res.json();
      if (data.success) {
        setScriptTagResult({ success: true, message: data.message });
        showSuccess(data.message);
      } else {
        setScriptTagResult({ success: false, message: data.error || "Misslyckades att installera ScriptTag." });
        showError(data.error || "ScriptTag-installation misslyckades.");
      }
    } catch (err: any) {
      setScriptTagResult({ success: false, message: `Nätverksfel: ${err.message}` });
    } finally {
      setInstallingScriptTag(false);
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
  return (
    <div className="space-y-6">
      {/* Top Banner explaining Kundservice & Admin controls */}
      <div className="bg-[#4a4a35] text-stone-100 p-5 rounded-3xl shadow-md border border-[#3d3d2c]">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <Mail className="h-6 w-6 text-[#c5c8a9]" />
              <h3 className="font-sans font-bold text-xl text-white tracking-tight">Tjåkko Admin & E-post Kundservice</h3>
            </div>
            <p className="text-xs text-[#dcded0] mt-1.5 max-w-2xl font-sans leading-relaxed">
              Detta är ditt centrala administrativa gränssnitt för Tjåkko. Här hanterar du din smarta AI-kundserviceagent för e-post kopplad till din Loopia-brevlåda (IMAP/SMTP), samt konfigurerar din Shopify-chatt och Returnflows returportal.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <LanguageSelector variant="admin" />
            <button
              onClick={() => {
                fetchAdminData();
                showSuccess("Butiksdata har synkroniserats!");
              }}
              className="flex items-center gap-1.5 text-xs bg-black/25 hover:bg-black/35 font-semibold px-3 py-2 rounded-xl transition text-white border border-white/10 font-mono cursor-pointer"
            >
              <RefreshCw className={`h-3 w-3 ${loading ? "animate-spin" : ""}`} /> Synka butiksdata
            </button>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-natural-border gap-2 overflow-x-auto">
        <button
          onClick={() => setActiveTab("shopify")}
          className={`px-4 py-2.5 font-sans font-bold text-xs flex items-center gap-2 border-b-2 transition cursor-pointer whitespace-nowrap ${
            activeTab === "shopify"
              ? "border-natural-primary text-natural-primary"
              : "border-transparent text-natural-text-secondary hover:text-natural-text-heading"
          }`}
        >
          <Settings className="h-4 w-4" />
          Butiksintegration & API
        </button>
        <button
          onClick={() => setActiveTab("shopify-install")}
          className={`px-4 py-2.5 font-sans font-bold text-xs flex items-center gap-2 border-b-2 transition cursor-pointer whitespace-nowrap ${
            activeTab === "shopify-install"
              ? "border-natural-primary text-natural-primary"
              : "border-transparent text-natural-text-secondary hover:text-natural-text-heading"
          }`}
        >
          <ShoppingBag className="h-4 w-4" />
          Installera som Shopify App
        </button>
        <button
          onClick={() => setActiveTab("email-config")}
          className={`px-4 py-2.5 font-sans font-bold text-xs flex items-center gap-2 border-b-2 transition cursor-pointer whitespace-nowrap ${
            activeTab === "email-config"
              ? "border-natural-primary text-natural-primary"
              : "border-transparent text-natural-text-secondary hover:text-natural-text-heading"
          }`}
        >
          <Lock className="h-4 w-4" />
          E-postinställningar (IMAP/SMTP)
        </button>
        <button
          onClick={() => setActiveTab("faq-knowledge")}
          className={`px-4 py-2.5 font-sans font-bold text-xs flex items-center gap-2 border-b-2 transition cursor-pointer whitespace-nowrap ${
            activeTab === "faq-knowledge"
              ? "border-natural-primary text-natural-primary"
              : "border-transparent text-natural-text-secondary hover:text-natural-text-heading"
          }`}
        >
          <HelpCircle className="h-4 w-4 text-amber-600" />
          FAQ & Knowledge Base ({faqArticles.length})
        </button>
        <button
          onClick={() => setActiveTab("optimizer")}
          className={`px-4 py-2.5 font-sans font-bold text-xs flex items-center gap-2 border-b-2 transition cursor-pointer whitespace-nowrap ${
            activeTab === "optimizer"
              ? "border-natural-primary text-natural-primary"
              : "border-transparent text-natural-text-secondary hover:text-natural-text-heading"
          }`}
        >
          <Sparkles className="h-4 w-4 text-emerald-600" />
          Produktsides-Optimerare (AI Multi-Agent)
        </button>
      </div>

      {/* Messages Feed */}
      {(loading || fetchingEmail) && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          exit={{ opacity: 0, height: 0 }}
          className="p-3.5 bg-natural-aside border border-natural-border/60 text-natural-text-secondary text-xs rounded-2xl font-sans flex items-center justify-between gap-3 shadow-3xs"
        >
          <div className="flex items-center gap-2.5">
            <RefreshCw className="h-4 w-4 text-natural-primary animate-spin" />
            <div>
              <span className="font-bold text-natural-text-heading block">Synkroniserar med Firestore</span>
              <span className="text-[10px] text-natural-text-muted">Hämtar aktuella konfigurationer och butiksdata från din anslutna databas...</span>
            </div>
          </div>
          <span className="text-[9px] font-mono uppercase bg-natural-border/30 px-2 py-0.5 rounded text-natural-text-muted tracking-wider">Aktiv anslutning</span>
        </motion.div>
      )}

      {fetchError && (
        <motion.div
          initial={{ opacity: 0, y: -5 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-4 bg-red-50 border border-red-200 text-red-900 text-xs rounded-2xl font-sans space-y-2 shadow-xs"
        >
          <div className="flex items-start gap-2.5 justify-between">
            <div className="flex gap-2.5">
              <AlertTriangle className="h-5 w-5 text-red-600 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold text-red-950 block">Anslutningsfel mot Firestore</span>
                <p className="text-[11px] text-red-800 leading-relaxed mt-0.5">{fetchError}</p>
              </div>
            </div>
            <button
              onClick={() => {
                fetchAdminData();
                fetchEmailConfig();
              }}
              className="px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white rounded-lg font-bold transition flex items-center gap-1 cursor-pointer shadow-3xs shrink-0 text-[10px]"
            >
              <RefreshCw className="h-3 w-3" />
              <span>Försök igen</span>
            </button>
          </div>
        </motion.div>
      )}

      {successMsg && (
        <motion.div
          initial={{ opacity: 0, y: -5 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-3 bg-natural-primary text-white text-xs rounded-2xl font-sans font-semibold flex items-center gap-2 shadow"
        >
          <CheckCircle2 className="h-4.5 w-4.5 shrink-0" />
          <span>{successMsg}</span>
        </motion.div>
      )}

      {errorMsg && (
        <motion.div
          initial={{ opacity: 0, y: -5 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-3 bg-red-600 text-white text-xs rounded-2xl font-sans font-semibold flex items-center gap-2 shadow"
        >
          <AlertTriangle className="h-4.5 w-4.5 shrink-0" />
          <span>{errorMsg}</span>
        </motion.div>
      )}

      {/* TAB 2: SHOPIFY APP INSTALLATION HUB */}
      {activeTab === "shopify-install" && (
        <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
          {/* Header Banner */}
          <div className="bg-white rounded-3xl border border-natural-border shadow-md p-6 space-y-6">
            <div className="border-b border-natural-border pb-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <ShoppingBag className="h-6 w-6 text-natural-primary" />
                  <h4 className="font-sans font-bold text-lg text-natural-text-heading">
                    Installera Tjåkko AI Support som Shopify App
                  </h4>
                </div>
                <p className="text-xs text-natural-text-secondary mt-1 font-sans max-w-xl">
                  Installera Tjåkko Support-appen direkt på din Shopify-butik. Appen erbjuder 1-klicks OAuth-behörighet, automatisk ScriptTag-injektion för den flytande chatt-widgeten och webhook-synkronisering för ordrar och returer.
                </p>
              </div>

              <div className="bg-natural-aside p-3 rounded-2xl border border-natural-border text-xs space-y-1">
                <span className="text-[10px] uppercase font-mono font-bold text-natural-text-muted block">Ansluten Butik:</span>
                <span className="font-mono font-bold text-natural-primary block text-sm">{config.storeDomain}</span>
                <span className="text-[10px] text-emerald-800 bg-emerald-100 font-bold px-2 py-0.5 rounded-full inline-block mt-1">
                  ✓ App Bridge Ready
                </span>
              </div>
            </div>

            {/* Installation Steps */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Step 1: OAuth Installation */}
              <div className="p-5 border border-natural-border rounded-2xl bg-natural-aside/20 space-y-3 flex flex-col justify-between">
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <span className="h-6 w-6 rounded-full bg-natural-primary text-white font-bold text-xs flex items-center justify-center">1</span>
                    <h5 className="font-bold text-sm text-natural-text-heading">Shopify OAuth-auktorisering</h5>
                  </div>
                  <p className="text-xs text-natural-text-secondary leading-relaxed">
                    Auktorisera appen gentemot din Shopify Admin. Detta ger appen tillgång till produktdata, orderhantering och automatiska returflöden.
                  </p>
                </div>

                <div className="pt-2 space-y-2">
                  <a
                    href={`/api/shopify/auth?shop=${encodeURIComponent(config.storeDomain)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="w-full py-2.5 px-4 bg-natural-primary hover:opacity-90 text-white rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 shadow-2xs cursor-pointer text-center"
                  >
                    <ShoppingBag className="h-4 w-4" />
                    <span>Starta Shopify OAuth (1-klick)</span>
                  </a>
                  <p className="text-[10px] text-natural-text-muted text-center font-mono">
                    Omdirigerar till: https://{config.storeDomain}/admin/oauth/authorize
                  </p>
                </div>
              </div>

              {/* Step 2: One-Click ScriptTag Injector */}
              <div className="p-5 border border-natural-border rounded-2xl bg-natural-aside/20 space-y-3 flex flex-col justify-between">
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <span className="h-6 w-6 rounded-full bg-natural-primary text-white font-bold text-xs flex items-center justify-center">2</span>
                    <h5 className="font-bold text-sm text-natural-text-heading">Injektera AI Chatbot-widget</h5>
                  </div>
                  <p className="text-xs text-natural-text-secondary leading-relaxed">
                    Aktivera den flytande Tjåkko AI Support-chatten automatiskt i din Shopify-butiks temataggar utan att behöva redigera Liquid-kod manuellt.
                  </p>
                </div>

                <div className="pt-2 space-y-2">
                  <button
                    onClick={handleInstallScriptTag}
                    disabled={installingScriptTag}
                    className="w-full py-2.5 px-4 bg-stone-900 hover:bg-stone-800 text-white rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 shadow-2xs cursor-pointer disabled:opacity-50"
                  >
                    <Code className="h-4 w-4" />
                    <span>{installingScriptTag ? "Injekterar ScriptTag..." : "Kör automatisk ScriptTag-injektion"}</span>
                  </button>

                  {scriptTagResult && (
                    <p className={`text-[11px] p-2 rounded-lg font-mono ${scriptTagResult.success ? "bg-emerald-50 text-emerald-800 border border-emerald-200" : "bg-red-50 text-red-800 border border-red-200"}`}>
                      {scriptTagResult.message}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Manual Theme Code Embed Snippet */}
            <div className="p-5 border border-natural-border rounded-2xl bg-white space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Code className="h-5 w-5 text-natural-primary" />
                  <h5 className="font-bold text-sm text-natural-text-heading">Alternativ 3: Manuell Theme Snippet / App Embed Code</h5>
                </div>
                <span className="text-[10px] font-mono text-natural-text-muted bg-natural-aside px-2 py-0.5 rounded border border-natural-border">theme.liquid</span>
              </div>

              <p className="text-xs text-natural-text-secondary leading-relaxed">
                Om du vill bädda in skriptet direkt i ditt Shopify-tema (<code className="font-mono bg-stone-100 px-1 py-0.5 rounded text-[11px]">snippets/tjakko-chat.liquid</code> eller <code className="font-mono bg-stone-100 px-1 py-0.5 rounded text-[11px]">layout/theme.liquid</code> före <code className="font-mono bg-stone-100 px-1 py-0.5 rounded text-[11px]">&lt;/body&gt;</code>):
              </p>

              <div className="relative">
                <pre className="bg-stone-900 text-stone-100 p-3.5 rounded-xl text-[11px] font-mono overflow-x-auto border border-stone-800 whitespace-pre-wrap select-all">
{`<!-- Tjåkko Shoes AI Support & Handover Script Embed -->
<script src="${typeof window !== 'undefined' ? window.location.origin : 'https://tjakko.se'}/embed.js" async defer></script>`}
                </pre>
              </div>
            </div>

            {/* App Health & Webhook Subscriptions */}
            <div className="p-5 border border-natural-border rounded-2xl bg-natural-aside/10 space-y-3">
              <h5 className="font-bold text-sm text-natural-text-heading flex items-center gap-2">
                <ShieldAlert className="h-4 w-4 text-natural-primary" />
                <span>Shopify App Webhooks & Systemhälsa</span>
              </h5>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div className="p-3 bg-white rounded-xl border border-natural-border space-y-1">
                  <div className="flex items-center justify-between font-mono font-bold">
                    <span>orders/create</span>
                    <span className="text-emerald-700 bg-emerald-100 text-[10px] px-1.5 py-0.2 rounded">Aktiv</span>
                  </div>
                  <p className="text-[10px] text-natural-text-secondary">Synkar nya ordrar i realtid till chattassistenten.</p>
                </div>

                <div className="p-3 bg-white rounded-xl border border-natural-border space-y-1">
                  <div className="flex items-center justify-between font-mono font-bold">
                    <span>returns/create</span>
                    <span className="text-emerald-700 bg-emerald-100 text-[10px] px-1.5 py-0.2 rounded">Aktiv</span>
                  </div>
                  <p className="text-[10px] text-natural-text-secondary">Aviserar Returnflows returportal vid nya returer.</p>
                </div>

                <div className="p-3 bg-white rounded-xl border border-natural-border space-y-1">
                  <div className="flex items-center justify-between font-mono font-bold">
                    <span>app/uninstalled</span>
                    <span className="text-emerald-700 bg-emerald-100 text-[10px] px-1.5 py-0.2 rounded">Aktiv</span>
                  </div>
                  <p className="text-[10px] text-natural-text-secondary">Hanterar datasäkerhet och GDPR-avregistrering.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: LOOPIA EMAIL CONFIGURATION */}
      {activeTab === "email-config" && (
        <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
          <div className="bg-white rounded-3xl border border-natural-border shadow-md p-6 space-y-6">
            <div className="border-b border-natural-border pb-4">
              <div className="flex items-center gap-2">
                <Lock className="h-5 w-5 text-natural-primary" />
                <h4 className="font-sans font-bold text-base text-natural-text-heading">
                  Loopia E-postkonfiguration (IMAP/SMTP)
                </h4>
              </div>
              <p className="text-xs text-natural-text-secondary mt-1 font-sans">
                Ange inloggningsuppgifter och serverinställningar för din Loopia-brevlåda (t.ex. <code className="font-mono bg-stone-100 px-1 py-0.5 rounded text-[11px]">info@tjakko.se</code>). Systemet använder IMAP för att hämta olästa kundmejl och SMTP för att sända utkast godkända av operatören.
              </p>
            </div>

            {/* Status Indicator */}
            <div className="bg-natural-bg/50 border border-natural-border p-4 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs font-sans">
              <div className="flex items-center gap-3">
                <div className={`h-3.5 w-3.5 rounded-full shrink-0 ${
                  emailConfig.lastStatus === "connected" ? "bg-emerald-500 animate-pulse" : "bg-amber-400"
                }`} />
                <div>
                  <span className="font-bold text-natural-text-heading block">
                    Loopia-anslutningsstatus: {emailConfig.lastStatus === "connected" ? "Ansluten & aktiv" : "Ej konfigurerad (Sandbox-läge)"}
                  </span>
                  <span className="text-[11px] text-natural-text-muted">
                    Användarnamn: <span className="font-mono font-medium">{emailConfig.username}</span>
                    {emailConfig.lastCheckedAt && ` | Senast synkad: ${new Date(emailConfig.lastCheckedAt).toLocaleString()}`}
                  </span>
                </div>
              </div>
              
              {emailConfig.lastStatus === "connected" ? (
                <span className="bg-emerald-50 text-emerald-800 border border-emerald-200 text-[10px] font-bold px-2.5 py-1 rounded-xl uppercase font-mono tracking-wider">
                  Skarpt läge
                </span>
              ) : (
                <span className="bg-amber-50 text-amber-800 border border-amber-200 text-[10px] font-bold px-2.5 py-1 rounded-xl uppercase font-mono tracking-wider">
                  Sandbox-simulering
                </span>
              )}
            </div>

            {/* Error Message if any */}
            {emailConfig.lastError && (
              <div className="p-3.5 bg-red-50 border border-red-100 text-red-800 text-xs rounded-2xl font-sans flex items-start gap-2.5">
                <AlertTriangle className="h-4.5 w-4.5 text-red-600 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold block">Senaste anslutningsfel:</span>
                  <p className="mt-0.5 leading-relaxed">{emailConfig.lastError}</p>
                </div>
              </div>
            )}

            <form onSubmit={handleSaveEmailConfig} className="space-y-6 text-xs">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Server Settings */}
                <div className="space-y-4">
                  <h5 className="font-bold text-xs uppercase tracking-wider text-natural-text-muted flex items-center gap-1.5 border-b border-natural-border pb-1.5">
                    <Database className="h-4 w-4 text-natural-primary" />
                    Serverinställningar
                  </h5>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block font-semibold text-natural-text-secondary mb-1">IMAP Server</label>
                      <input
                        type="text"
                        required
                        value={emailConfig.imapHost}
                        onChange={(e) => setEmailConfig({ ...emailConfig, imapHost: e.target.value })}
                        className="w-full text-xs text-natural-text-dark border border-natural-border bg-natural-bg rounded-xl p-2.5 outline-none font-mono focus:border-natural-primary"
                        placeholder="mailcluster.loopia.se"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-natural-text-secondary mb-1">IMAP Port (SSL)</label>
                      <input
                        type="number"
                        required
                        value={emailConfig.imapPort}
                        onChange={(e) => setEmailConfig({ ...emailConfig, imapPort: Number(e.target.value) })}
                        className="w-full text-xs text-natural-text-dark border border-natural-border bg-natural-bg rounded-xl p-2.5 outline-none font-mono focus:border-natural-primary"
                        placeholder="993"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block font-semibold text-natural-text-secondary mb-1">SMTP Server</label>
                      <input
                        type="text"
                        required
                        value={emailConfig.smtpHost}
                        onChange={(e) => setEmailConfig({ ...emailConfig, smtpHost: e.target.value })}
                        className="w-full text-xs text-natural-text-dark border border-natural-border bg-natural-bg rounded-xl p-2.5 outline-none font-mono focus:border-natural-primary"
                        placeholder="mailcluster.loopia.se"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-natural-text-secondary mb-1">SMTP Port (STARTTLS)</label>
                      <input
                        type="number"
                        required
                        value={emailConfig.smtpPort}
                        onChange={(e) => setEmailConfig({ ...emailConfig, smtpPort: Number(e.target.value) })}
                        className="w-full text-xs text-natural-text-dark border border-natural-border bg-natural-bg rounded-xl p-2.5 outline-none font-mono focus:border-natural-primary"
                        placeholder="587"
                      />
                    </div>
                  </div>
                </div>

                {/* Authentication Credentials */}
                <div className="space-y-4">
                  <h5 className="font-bold text-xs uppercase tracking-wider text-natural-text-muted flex items-center gap-1.5 border-b border-natural-border pb-1.5">
                    <User className="h-4 w-4 text-natural-primary" />
                    Inloggningsuppgifter
                  </h5>

                  <div>
                    <label className="block font-semibold text-natural-text-secondary mb-1">E-postadress / Användarnamn</label>
                    <input
                      type="email"
                      required
                      value={emailConfig.username}
                      onChange={(e) => setEmailConfig({ ...emailConfig, username: e.target.value })}
                      className="w-full text-xs text-natural-text-dark border border-natural-border bg-natural-bg rounded-xl p-2.5 outline-none font-sans focus:border-natural-primary"
                      placeholder="info@tjakko.se"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-natural-text-secondary mb-1">
                      E-post Lösenord {emailConfig.hasPassword && <span className="text-emerald-600 font-semibold">(Lösenord sparat på servern)</span>}
                    </label>
                    <input
                      type="password"
                      value={emailConfig.password}
                      onChange={(e) => setEmailConfig({ ...emailConfig, password: e.target.value })}
                      className="w-full text-xs text-natural-text-dark border border-natural-border bg-natural-bg rounded-xl p-2.5 outline-none font-mono focus:border-natural-primary"
                      placeholder={emailConfig.hasPassword ? "••••••••••••••••" : "Ange ditt e-postlösenord"}
                    />
                    <p className="text-[10px] text-natural-text-muted mt-1 leading-normal">
                      Lämna lösenordsfältet tomt om du vill behålla ditt befintliga sparade lösenord.
                    </p>
                  </div>
                </div>
              </div>

              {/* Info Banner about sandbox mode vs real mode */}
              <div className="p-4 bg-stone-50 border border-stone-200 rounded-2xl flex gap-3 text-natural-text-secondary">
                <Info className="h-5 w-5 text-stone-500 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <span className="font-bold text-natural-text-heading block">Simulator- & Sandbox-läge</span>
                  <p className="leading-relaxed text-[11px]">
                    Om du anger standardadressen <code className="font-mono bg-stone-100 px-0.5 rounded text-[10px]">info@tjakko.se</code> med valfritt lösenord, kommer systemet att simulera IMAP/SMTP-kontakter utan att ansluta skarpt. Det tillåter dig att simulera inkommande e-post i inkorgen säkert utan externa beroenden.
                  </p>
                </div>
              </div>

              {/* Action and Test Buttons */}
              <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t border-natural-border justify-between items-center">
                <div className="flex flex-wrap gap-2.5 w-full sm:w-auto">
                  <button
                    type="button"
                    disabled={testingImap}
                    onClick={handleTestImap}
                    className="flex-1 sm:flex-initial px-4 py-2.5 bg-stone-100 hover:bg-stone-200 text-natural-text-dark border border-natural-border rounded-xl font-bold transition flex items-center justify-center gap-1.5 cursor-pointer text-xs"
                  >
                    <RefreshCw className={`h-4 w-4 ${testingImap ? "animate-spin" : ""}`} />
                    {testingImap ? "Testar IMAP..." : "Testa IMAP"}
                  </button>
                  <button
                    type="button"
                    disabled={testingSmtp}
                    onClick={handleTestSmtp}
                    className="flex-1 sm:flex-initial px-4 py-2.5 bg-stone-100 hover:bg-stone-200 text-natural-text-dark border border-natural-border rounded-xl font-bold transition flex items-center justify-center gap-1.5 cursor-pointer text-xs"
                  >
                    <Send className={`h-4 w-4 ${testingSmtp ? "animate-spin" : ""}`} />
                    {testingSmtp ? "Testar SMTP..." : "Testa SMTP"}
                  </button>
                </div>

                <button
                  type="submit"
                  disabled={savingEmail}
                  className="w-full sm:w-auto px-6 py-2.5 bg-natural-primary hover:bg-[#3d412d] text-white rounded-xl font-bold shadow transition flex items-center justify-center gap-1.5 cursor-pointer text-xs disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {savingEmail ? (
                    <>
                      <RefreshCw className="h-4 w-4 animate-spin" />
                      <span>Sparar till Firestore...</span>
                    </>
                  ) : (
                    <>
                      <Check className="h-4 w-4" />
                      <span>Spara e-postinställningar</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* TAB 2: SHOPIFY INTEGRATION & RETURNFLOWS PORTAL */}
      {activeTab === "shopify" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fade-in">
          {/* Settings forms - left col */}
          <div className="space-y-6">
            {/* Shopify Config */}
            <div className="bg-white rounded-3xl border border-natural-border shadow-md p-5 space-y-4">
              <div className="flex items-center gap-1.5 border-b border-natural-border pb-3">
                <Settings className="h-5 w-5 text-natural-primary" />
                <h4 className="font-sans font-bold text-sm text-natural-text-heading">Shopify API Anslutning</h4>
              </div>

              <form onSubmit={handleSaveShopifyConfig} className="space-y-3.5 text-xs">
                <div>
                  <label className="block font-medium text-natural-text-secondary mb-1">Shopify Butiks-URL</label>
                  <input
                    type="text"
                    value={config.storeDomain}
                    onChange={(e) => setConfig({ ...config, storeDomain: e.target.value })}
                    className="w-full text-xs text-natural-text-dark border border-natural-border bg-natural-bg rounded-xl p-2 outline-none font-sans"
                  />
                </div>

                <div>
                  <label className="block font-medium text-natural-text-secondary mb-1">Shopify Admin API Access Token</label>
                  <input
                    type="password"
                    placeholder="shpat_xxxxxxxxxxxxxxxxxxxxxx"
                    value={config.adminAccessToken}
                    onChange={(e) => setConfig({ ...config, adminAccessToken: e.target.value })}
                    className="w-full text-xs text-natural-text-dark border border-natural-border bg-natural-bg rounded-xl p-2 outline-none font-mono"
                  />
                </div>

                <div>
                  <label className="block font-medium text-natural-text-secondary mb-1">Shopify Storefront Access Token</label>
                  <input
                    type="password"
                    placeholder="xxxxxxxxxxxxxxxxxxxxxxxxxxxx"
                    value={config.storefrontAccessToken}
                    onChange={(e) => setConfig({ ...config, storefrontAccessToken: e.target.value })}
                    className="w-full text-xs text-natural-text-dark border border-natural-border bg-natural-bg rounded-xl p-2 outline-none font-mono"
                  />
                </div>

                {/* PRODUCT FETCHING TOGGLE */}
                <div className="border-t border-natural-border pt-3">
                  <label className="block font-semibold text-natural-text-heading mb-1">Produktkälla (Hämtningsmetod)</label>
                  <p className="text-[10px] text-natural-text-secondary leading-relaxed mb-2 font-sans">
                    Välj hur Tjåkkos produkter och lagersaldon ska läsas in till AI-kunskapsbasen och lagersidan.
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setConfig({ ...config, productFetchMethod: "public_feed" })}
                      className={`px-2 py-2 rounded-xl border text-center transition font-semibold text-[10px] cursor-pointer outline-none ${
                        config.productFetchMethod === "public_feed"
                          ? "bg-natural-primary text-white border-natural-primary shadow-xs"
                          : "bg-natural-aside hover:bg-natural-card border-natural-border text-natural-text-secondary hover:text-natural-text-heading"
                      }`}
                    >
                      Offentligt Feed (JSON)
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfig({ ...config, productFetchMethod: "storefront_api" })}
                      className={`px-2 py-2 rounded-xl border text-center transition font-semibold text-[10px] cursor-pointer outline-none ${
                        config.productFetchMethod === "storefront_api"
                          ? "bg-natural-primary text-white border-natural-primary shadow-xs"
                          : "bg-natural-aside hover:bg-natural-card border-natural-border text-natural-text-secondary hover:text-natural-text-heading"
                      }`}
                    >
                      Storefront API (GraphQL)
                    </button>
                  </div>
                </div>

                <div className="flex items-center gap-2 py-2 border-t border-natural-border">
                  <input
                    type="checkbox"
                    id="isLiveCheckbox"
                    checked={config.isLive}
                    onChange={(e) => setConfig({ ...config, isLive: e.target.checked })}
                    className="h-4 w-4 text-natural-primary border-natural-border rounded focus:ring-natural-primary cursor-pointer"
                  />
                  <label htmlFor="isLiveCheckbox" className="font-medium text-natural-text-secondary cursor-pointer">
                    Aktivera skarp Shopify-koppling
                  </label>
                </div>

                {/* GRAPHQL VERIFIER ACTION */}
                <div className="flex flex-col gap-2 pt-2 border-t border-natural-border">
                  <button
                    type="button"
                    disabled={testingAdminApi}
                    onClick={testAdminApiConnection}
                    className="w-full py-2 bg-stone-100 hover:bg-stone-200 text-stone-800 border border-stone-300 rounded-xl font-bold transition flex items-center justify-center gap-1.5 cursor-pointer text-[10px]"
                  >
                    <RefreshCw className={`h-3 w-3 ${testingAdminApi ? "animate-spin" : ""}`} />
                    {testingAdminApi ? "Verifierar nyckel..." : "Testa Admin API-nyckel (GraphQL)"}
                  </button>

                  {adminApiTestResult && (
                    <div className={`p-2.5 rounded-xl text-[11px] font-sans border ${
                      adminApiTestResult.success 
                        ? "bg-green-50/60 text-green-800 border-green-200" 
                        : "bg-red-50/60 text-red-800 border-red-200"
                    }`}>
                      <div className="font-bold flex items-center gap-1">
                        {adminApiTestResult.success ? (
                          <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-green-600" />
                        ) : (
                          <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-red-600" />
                        )}
                        <span>{adminApiTestResult.success ? "Verifiering lyckades" : "Verifiering misslyckades"}</span>
                      </div>
                      <p className="mt-1 leading-normal font-medium">{adminApiTestResult.message}</p>
                    </div>
                  )}
                </div>

                {/* INSIGHT: PHYSICAL STORAGE LOCATIONS */}
                <div className="bg-amber-50/70 border border-amber-200 rounded-2xl p-3.5 space-y-1.5">
                  <div className="flex items-center gap-1.5 text-[10px] font-bold text-amber-900 uppercase tracking-wide">
                    <Info className="h-3.5 w-3.5 text-amber-700 shrink-0" />
                    <span>Lagerplatser & Offentlighet</span>
                  </div>
                  <p className="text-[10.5px] text-amber-900 leading-relaxed font-sans">
                    <strong>Kan man se lagerplatser offentligt?</strong> Detaljerad lagerplats (t.ex. <em>TJÅKKO butik</em> vs. <em>Fjärrlager</em>) kan läsas in internt via <strong>Shopify Admin GraphQL API</strong>. Däremot tillåter inte Shopify att dessa data exponeras till webbläsaren via det publika <strong>Storefront API</strong> av säkerhetsskäl. Det rekommenderas att hantera lagerplatsfördelningen via Admin API.
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={savingShopify}
                  className="w-full py-2.5 bg-natural-primary hover:bg-[#3d412d] transition text-white rounded-xl font-semibold shadow cursor-pointer text-xs flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {savingShopify ? (
                    <>
                      <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                      <span>Sparar till Firestore...</span>
                    </>
                  ) : (
                    <span>Spara Shopify Anslutning</span>
                  )}
                </button>
              </form>
            </div>

            {/* Support Widget Settings */}
            <div className="bg-white rounded-3xl border border-natural-border shadow-md p-5 space-y-4">
              <div className="flex items-center gap-1.5 border-b border-natural-border pb-3">
                <Code className="h-5 w-5 text-natural-primary" />
                <h4 className="font-sans font-bold text-sm text-natural-text-heading">AI-Agent & Widgetinställningar</h4>
              </div>

              <form onSubmit={handleSaveShopifyConfig} className="space-y-3 text-xs">
                <div>
                  <label className="block font-medium text-natural-text-secondary mb-1">Rubrik i chattbubbla</label>
                  <input
                    type="text"
                    value={config.widgetTitle}
                    onChange={(e) => setConfig({ ...config, widgetTitle: e.target.value })}
                    className="w-full text-xs text-natural-text-dark border border-natural-border bg-natural-bg rounded-xl p-2 outline-none font-sans"
                  />
                </div>

                <div>
                  <label className="block font-medium text-natural-text-secondary mb-1">Välkomstmeddelande</label>
                  <textarea
                    rows={2}
                    value={config.greetingMessage}
                    onChange={(e) => setConfig({ ...config, greetingMessage: e.target.value })}
                    className="w-full text-xs text-natural-text-dark border border-natural-border bg-natural-bg rounded-xl p-2 outline-none font-sans resize-none"
                  />
                </div>

                <div>
                  <label className="block font-medium text-natural-text-secondary mb-1">Länk till Returnflows Returportal</label>
                  <input
                    type="text"
                    value={config.returnflowsUrl}
                    onChange={(e) => setConfig({ ...config, returnflowsUrl: e.target.value })}
                    className="w-full text-xs text-natural-text-dark border border-natural-border bg-natural-bg rounded-xl p-2 outline-none font-mono"
                  />
                </div>

                <div>
                  <label className="block font-medium text-natural-text-secondary mb-1">Profilfärg för widget</label>
                  <div className="flex gap-2 items-center">
                    <input
                      type="color"
                      value={config.primaryColor || "#4d5139"}
                      onChange={(e) => setConfig({ ...config, primaryColor: e.target.value })}
                      className="h-8 w-12 border border-natural-border rounded cursor-pointer bg-transparent"
                    />
                    <input
                      type="text"
                      value={config.primaryColor}
                      onChange={(e) => setConfig({ ...config, primaryColor: e.target.value })}
                      className="flex-1 text-xs text-natural-text-dark border border-natural-border bg-natural-bg rounded-xl p-1.5 outline-none font-mono"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-medium text-natural-text-secondary mb-1">Öppna produktlänkar i</label>
                  <select
                    value={config.linkTarget || "new_tab"}
                    onChange={(e) => setConfig({ ...config, linkTarget: e.target.value as any })}
                    className="w-full text-xs text-natural-text-dark border border-natural-border bg-natural-bg rounded-xl p-2 outline-none font-sans bg-white cursor-pointer"
                  >
                    <option value="new_tab">Ny flik (target="_blank") - Bäst för testning i admin</option>
                    <option value="parent_window">Hemsidan bakom (target="_top") - För skarpt läge</option>
                  </select>
                  <p className="text-[10px] text-natural-text-muted mt-1 leading-normal">
                    Bestämmer om kunden ska skickas till produktsidan i en ny flik eller om det aktuella fönstret ska navigeras (bra om chatten är inbäddad).
                  </p>
                </div>

                {/* HUMAN HANDOVER TOGGLE */}
                <div className="border-t border-natural-border pt-3.5 space-y-2">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <label className="block font-semibold text-natural-text-heading text-xs">
                        Överlämning till personlig support (Livechatt)
                      </label>
                      <p className="text-[10.5px] text-natural-text-secondary leading-relaxed font-sans mt-0.5">
                        Aktivera eller inaktivera knappen "Prata med person" och automatisk eskalering till personlig direktchatt i kundsupporten.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setConfig({ ...config, allowLiveSupport: config.allowLiveSupport === false ? true : false })}
                      className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                        config.allowLiveSupport !== false ? "bg-natural-primary" : "bg-stone-300"
                      }`}
                    >
                      <span
                        className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out ${
                          config.allowLiveSupport !== false ? "translate-x-4" : "translate-x-0"
                        }`}
                      />
                    </button>
                  </div>
                  <div className="p-2 rounded-xl text-[10.5px] bg-natural-bg border border-natural-border flex items-center justify-between font-sans">
                    <span className="text-natural-text-dark font-medium">
                      Status: {config.allowLiveSupport !== false ? (
                        <span className="text-emerald-700 font-bold">🟢 Aktiv (Kunder kan kopplas till support)</span>
                      ) : (
                        <span className="text-stone-600 font-bold">⚪ Inaktiv (Hänvisar till info@tjakko.se)</span>
                      )}
                    </span>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={savingShopify}
                  className="w-full py-2.5 bg-natural-primary hover:bg-[#3d412d] transition text-white rounded-xl font-semibold shadow cursor-pointer text-xs flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {savingShopify ? (
                    <>
                      <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                      <span>Sparar till Firestore...</span>
                    </>
                  ) : (
                    <span>Spara Chattinställningar</span>
                  )}
                </button>
              </form>
            </div>
          </div>

          {/* Return flows & Embed guides - right cols */}
          <div className="lg:col-span-2 space-y-6">
            {/* Returnflows Requests Manager */}
            <div className="bg-white rounded-3xl border border-natural-border shadow-md p-5 space-y-4">
              <div className="flex items-center gap-1.5 border-b border-natural-border pb-3">
                <Layers className="h-5 w-5 text-natural-primary" />
                <h4 className="font-sans font-bold text-sm text-natural-text-heading">Administrera Returer & Byten (Från Returnflows Portal)</h4>
              </div>

              <div className="space-y-3 max-h-[220px] overflow-y-auto pr-1">
                {returns.length === 0 ? (
                  <p className="text-natural-text-muted text-xs py-8 text-center">Det finns inga registrerade returärenden än.</p>
                ) : (
                  returns.map((ret) => (
                    <div key={ret.id} className="p-3 border border-natural-border rounded-2xl space-y-2.5 text-xs bg-natural-aside">
                      <div className="flex justify-between items-start">
                        <div>
                          <span className="font-mono font-bold text-natural-text-dark text-sm">{ret.id}</span>
                          <span className="text-[10px] text-natural-text-muted font-mono block">Order: {ret.orderNumber} ({ret.customerName})</span>
                        </div>
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          ret.status === "Återbetald" || ret.status === "Byte Skickat"
                            ? "bg-[#4d5139]/10 text-[#4d5139]"
                            : "bg-amber-100 text-amber-800"
                        }`}>
                          {ret.status}
                        </span>
                      </div>

                      <div className="border-t border-natural-border/40 pt-1.5 space-y-1">
                        {ret.items.map((it, i) => (
                          <div key={i} className="flex justify-between">
                            <span className="font-medium text-natural-text-dark">{it.productName} (stl {it.size})</span>
                            <span className="text-natural-primary font-semibold uppercase font-mono text-[9px]">
                              {it.action === "exchange" ? `Byte till stl ${it.exchangeSize}` : "Retur för återbetalning"}
                            </span>
                          </div>
                        ))}
                        <p className="text-natural-text-muted italic mt-1">
                          Anledning: "{ret.items[0]?.reason || "Inte angiven"}"
                        </p>
                      </div>

                      {/* Status controls */}
                      <div className="border-t border-natural-border/40 pt-2 flex flex-wrap gap-1">
                        <span className="text-[9px] uppercase font-mono text-natural-text-muted w-full mb-1">Ändra status för ärende:</span>
                        {["Mottagen och granskas", "Godkänd", "Paket Mottaget", "Återbetald", "Byte Skickat"].map((st) => (
                          <button
                            key={st}
                            onClick={() => handleUpdateReturnStatus(ret.id, st)}
                            className={`px-2 py-0.5 rounded border text-[9px] font-semibold transition cursor-pointer ${
                              ret.status === st
                                ? "bg-natural-primary text-white border-natural-primary"
                                : "bg-white text-natural-text-secondary border-natural-border hover:bg-natural-card/55"
                            }`}
                          >
                            {st}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Embedded widget instructions */}
            <div className="bg-white rounded-3xl border border-natural-border shadow-md p-5 space-y-4">
              <div className="flex items-center justify-between border-b border-natural-border pb-3">
                <div className="flex items-center gap-1.5">
                  <Truck className="h-5 w-5 text-natural-primary" />
                  <h4 className="font-sans font-bold text-sm text-natural-text-heading">Integrera AI-agent på tjakko.se</h4>
                </div>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-green-100 text-green-800 font-bold">Produktionsklar</span>
              </div>

              <p className="text-xs text-natural-text-secondary leading-relaxed">
                För att lansera din färdiga AI-agent direkt som en snygg, svävande chattbubbla nere i högra hörnet på din Shopify-butik <strong>tjakko.se</strong>, följ dessa steg:
              </p>

              {/* Instruction Steps */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs pt-1">
                <div className="p-3 bg-natural-aside/60 border border-natural-border/40 rounded-2xl space-y-1">
                  <span className="font-bold text-natural-primary block font-mono text-sm">1. Kopiera koden</span>
                  <p className="text-[11px] text-natural-text-muted leading-relaxed">Kopiera det färdiga HTML/Javascript-skriptet nedan som är kopplat till denna AI-motor.</p>
                </div>
                <div className="p-3 bg-natural-aside/60 border border-natural-border/40 rounded-2xl space-y-1">
                  <span className="font-bold text-natural-primary block font-mono text-sm">2. Klistra in i Shopify</span>
                  <p className="text-[11px] text-natural-text-muted leading-relaxed">Öppna din Shopify-kodredigerare, hitta filen <code>theme.liquid</code> och klistra in koden precis innan <code>&lt;/body&gt;</code> taggen.</p>
                </div>
                <div className="p-3 bg-natural-aside/60 border border-natural-border/40 rounded-2xl space-y-1">
                  <span className="font-bold text-natural-primary block font-mono text-sm">3. Klart! 🎉</span>
                  <p className="text-[11px] text-natural-text-muted leading-relaxed">Kunder på tjakko.se kan nu klicka på knappen för att få omedelbar support dygnet runt, med full koll på era riktiga produkter och ordrar!</p>
                </div>
              </div>

              {/* Copyable Embed Code Panel */}
              <div className="space-y-2 pt-2">
                <label className="block text-xs font-semibold text-natural-text-secondary">Svävande Chattbubbla (Lägg till i Shopify theme.liquid):</label>
                <div className="relative">
                  <pre className="bg-stone-900 text-stone-100 p-3 rounded-xl text-[10px] font-mono overflow-x-auto border border-stone-800 whitespace-pre-wrap select-all">
  {`<script src="${typeof window !== 'undefined' ? window.location.origin : 'https://tjakko.se'}/embed.js" async defer></script>`}
                  </pre>
                </div>
              </div>

              <div className="space-y-2 pt-1">
                <label className="block text-xs font-semibold text-natural-text-secondary">Fullskärmsportal / Iframe-bäddning (För t.ex. en supportsida):</label>
                <div className="relative">
                  <pre className="bg-stone-900 text-stone-100 p-3 rounded-xl text-[10px] font-mono overflow-x-auto border border-stone-800 whitespace-pre-wrap select-all">
  {`<iframe src="${typeof window !== 'undefined' ? window.location.origin : 'https://tjakko.se'}/?embed=true" width="100%" height="650px" style="border:none; border-radius:12px; box-shadow:0 4px 12px rgba(0,0,0,0.06);"></iframe>`}
                  </pre>
                </div>
              </div>
            </div>

            {/* Shopify Orders Explorer */}
            <div className="bg-white rounded-3xl border border-natural-border shadow-md p-5 space-y-4 col-span-3">
              <div className="flex items-center gap-1.5 border-b border-natural-border pb-3">
                <Database className="h-5 w-5 text-natural-primary" />
                <h4 className="font-sans font-bold text-sm text-natural-text-heading">Shopify Order- och Kunddatabas (Verifierade testfall)</h4>
              </div>

              <p className="text-xs text-natural-text-secondary font-sans">
                Använd följande orderuppgifter i chatten, returportalen eller simulatorn för att testa systemets funktioner:
              </p>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {orders.map((o) => (
                  <div key={o.orderNumber} className="p-3 border border-natural-border rounded-2xl space-y-1 text-xs bg-natural-aside/45">
                    <div className="flex justify-between font-mono font-bold text-natural-text-dark border-b border-natural-border/40 pb-1 mb-1">
                      <span>{o.orderNumber}</span>
                      <span className="text-[10px] uppercase bg-white px-1.5 py-0.5 border border-natural-border rounded font-normal font-sans text-natural-text-secondary">
                        {o.status}
                      </span>
                    </div>
                    <div><span className="text-natural-text-muted">E-post:</span> <span className="font-medium text-natural-text-dark">{o.email}</span></div>
                    <div><span className="text-natural-text-muted">Kund:</span> <span className="text-natural-text-dark">{o.customerName}</span></div>
                    <div className="border-t border-natural-border/40 pt-1 mt-1">
                      <span className="text-[10px] uppercase font-mono text-natural-text-muted">Artiklar:</span>
                      {o.items.map((it, idx) => (
                        <div key={idx} className="flex justify-between font-medium text-natural-text-secondary">
                          <span>{it.productName} (stl {it.size})</span>
                          <span>{it.quantity} st</span>
                        </div>
                      ))}
                    </div>
                    <div className="text-[10px] text-[#4d5139] font-bold mt-1">
                      {o.shippingLocation === "TJÅKKO" ? "⚡ Skickas från Östersund (snabb leverans)" : "📦 Skickas från Fjärrlager (5-7 d)"}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === "faq-knowledge" && (
        <div className="space-y-6 animate-fade-in">
          {/* Header Banner */}
          <div className="bg-white rounded-3xl border border-natural-border shadow-md p-6 space-y-4">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-natural-border pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <HelpCircle className="h-6 w-6 text-natural-primary" />
                  <h4 className="font-sans font-bold text-lg text-natural-text-heading">
                    FAQ & Knowledge Base Manager
                  </h4>
                </div>
                <p className="text-xs text-natural-text-secondary mt-1 font-sans max-w-2xl leading-relaxed">
                  Här hanterar du alla vanliga frågor och butikspolicyer som visas i Tjåkkos chatt-widget och som AI-agenten använder för att svara kunder. Du kan redigera texter, justera leveranstider/lagerplatser eller synka direkt från din Shopify-butiks policyer och hjälpsidor med ett klick.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleSyncShopifyPolicies}
                  disabled={syncingFaq}
                  className="px-3.5 py-2 rounded-xl text-xs font-bold bg-stone-900 hover:bg-stone-800 text-white transition flex items-center gap-1.5 shadow-2xs cursor-pointer disabled:opacity-50"
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${syncingFaq ? "animate-spin" : ""}`} />
                  <span>{syncingFaq ? "Synkar från Shopify..." : "Synka från Shopify"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEditingFaq(null);
                    setNewFaq({ category: "Leverans & Frakttider", title: "", content: "" });
                    setShowFaqModal(true);
                  }}
                  className="px-3.5 py-2 rounded-xl text-xs font-bold bg-natural-primary hover:opacity-90 text-white transition flex items-center gap-1.5 shadow-2xs cursor-pointer"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>+ Skapa ny FAQ-artikel</span>
                </button>
              </div>
            </div>

            {/* Storage explanation banner */}
            <div className="p-3.5 bg-natural-aside/40 rounded-2xl border border-natural-border text-xs flex items-center justify-between gap-4">
              <div className="flex items-center gap-2 text-natural-text-dark">
                <Database className="h-4 w-4 text-natural-primary shrink-0" />
                <span>
                  <strong>Datakälla:</strong> Sparas persistent i Firestore (<code className="font-mono bg-white px-1.5 py-0.5 rounded border text-[11px]">knowledge_base/faq</code>) och laddas dynamiskt av AI-assistenten vid kundfrågor.
                </span>
              </div>
              <div className="text-[11px] font-mono text-natural-text-muted">
                {faqArticles.length} aktiva artiklar
              </div>
            </div>

            {/* Search Bar */}
            <div className="relative">
              <input
                type="text"
                placeholder="Sök bland frågor, svar och kategorier..."
                value={faqSearch}
                onChange={(e) => setFaqSearch(e.target.value)}
                className="w-full bg-natural-bg/50 border border-natural-border rounded-xl px-3.5 py-2.5 text-xs text-natural-text-dark outline-none focus:border-natural-primary"
              />
            </div>

            {/* Articles List */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {faqArticles
                .filter(a =>
                  a.title.toLowerCase().includes(faqSearch.toLowerCase()) ||
                  a.content.toLowerCase().includes(faqSearch.toLowerCase()) ||
                  a.category.toLowerCase().includes(faqSearch.toLowerCase())
                )
                .map((art) => (
                  <div key={art.id} className="p-4 bg-white border border-natural-border rounded-2xl space-y-2.5 shadow-3xs flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-natural-primary/10 text-natural-primary font-bold">
                          {art.category}
                        </span>
                        {art.source === "shopify_policy" && (
                          <span className="text-[9px] font-mono bg-blue-50 text-blue-700 border border-blue-200 px-1.5 py-0.5 rounded">
                            Shopify Policy
                          </span>
                        )}
                        {art.source === "shopify_page" && (
                          <span className="text-[9px] font-mono bg-purple-50 text-purple-700 border border-purple-200 px-1.5 py-0.5 rounded">
                            Shopify Sida
                          </span>
                        )}
                      </div>
                      <h5 className="font-bold text-sm text-natural-text-heading leading-snug">
                        {art.title}
                      </h5>
                      <p className="text-xs text-natural-text-dark/80 mt-1.5 leading-relaxed line-clamp-4">
                        {art.content}
                      </p>
                    </div>

                    <div className="pt-2 border-t border-natural-border/50 flex items-center justify-between">
                      <span className="text-[10px] text-natural-text-muted font-mono">
                        {art.updatedAt ? new Date(art.updatedAt).toLocaleDateString("sv-SE") : "Aktiv"}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingFaq(art);
                            setShowFaqModal(true);
                          }}
                          className="px-2.5 py-1 text-[11px] font-bold text-natural-primary hover:bg-natural-primary/10 rounded-lg transition cursor-pointer"
                        >
                          Redigera
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteFaq(art.id)}
                          className="p-1 text-red-600 hover:bg-red-50 rounded-lg transition cursor-pointer"
                          title="Ta bort artikel"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
            </div>
          </div>

          {/* Modal for Add / Edit FAQ */}
          {showFaqModal && (
            <div className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
              <div className="bg-white rounded-3xl border border-natural-border shadow-xl max-w-lg w-full p-6 space-y-4">
                <div className="flex items-center justify-between border-b border-natural-border pb-3">
                  <h4 className="font-bold text-base text-natural-text-heading">
                    {editingFaq ? "Redigera FAQ-artikel" : "Skapa ny FAQ-artikel"}
                  </h4>
                  <button
                    type="button"
                    onClick={() => {
                      setShowFaqModal(false);
                      setEditingFaq(null);
                    }}
                    className="p-1 hover:bg-natural-aside rounded-lg transition text-natural-text-muted cursor-pointer"
                  >
                    <XSquare className="h-5 w-5" />
                  </button>
                </div>

                <form onSubmit={handleSaveFaq} className="space-y-3.5">
                  <div>
                    <label className="block text-xs font-bold text-natural-text-heading mb-1">
                      Kategori
                    </label>
                    <select
                      value={editingFaq ? editingFaq.category : newFaq.category}
                      onChange={(e) => {
                        if (editingFaq) setEditingFaq({ ...editingFaq, category: e.target.value });
                        else setNewFaq({ ...newFaq, category: e.target.value });
                      }}
                      className="w-full text-xs text-natural-text-dark border border-natural-border bg-natural-bg rounded-xl p-2.5 outline-none font-sans"
                    >
                      <option value="Leverans & Frakttider">Leverans & Frakttider</option>
                      <option value="Retur & Bytesrätt">Retur & Bytesrätt</option>
                      <option value="Storlekar & Passform">Storlekar & Passform</option>
                      <option value="Skoskötsel & Material">Skoskötsel & Material</option>
                      <option value="Betalning & Trygghet">Betalning & Trygghet</option>
                      <option value="Allmänt">Allmänt</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-natural-text-heading mb-1">
                      Fråga / Rubrik
                    </label>
                    <input
                      type="text"
                      placeholder="t.ex. Var skickas era beställningar ifrån?"
                      value={editingFaq ? editingFaq.title : newFaq.title}
                      onChange={(e) => {
                        if (editingFaq) setEditingFaq({ ...editingFaq, title: e.target.value });
                        else setNewFaq({ ...newFaq, title: e.target.value });
                      }}
                      className="w-full text-xs text-natural-text-dark border border-natural-border bg-natural-bg rounded-xl p-2.5 outline-none font-sans"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-natural-text-heading mb-1">
                      Svar / Innehåll
                    </label>
                    <textarea
                      rows={5}
                      placeholder="Skriv det utförliga svaret här..."
                      value={editingFaq ? editingFaq.content : newFaq.content}
                      onChange={(e) => {
                        if (editingFaq) setEditingFaq({ ...editingFaq, content: e.target.value });
                        else setNewFaq({ ...newFaq, content: e.target.value });
                      }}
                      className="w-full text-xs text-natural-text-dark border border-natural-border bg-natural-bg rounded-xl p-2.5 outline-none font-sans leading-relaxed"
                      required
                    />
                  </div>

                  <div className="pt-3 border-t border-natural-border flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setShowFaqModal(false);
                        setEditingFaq(null);
                      }}
                      className="px-4 py-2 text-xs font-bold text-natural-text-secondary hover:bg-natural-aside rounded-xl transition cursor-pointer"
                    >
                      Avbryt
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-2 text-xs font-bold bg-natural-primary text-white hover:opacity-90 rounded-xl transition shadow-2xs cursor-pointer"
                    >
                      Spara artikel
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      )}

      {activeTab === "optimizer" && (
        <div className="pt-4">
          <ProductOptimizerView />
        </div>
      )}
    </div>
  );
}
