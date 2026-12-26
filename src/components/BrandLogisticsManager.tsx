import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Truck, Package, Clock, Zap, AlertCircle, CheckCircle, Edit3, Plus, 
  Trash2, RefreshCw, Send, Sparkles, Mail, ShieldAlert, ArrowRight, 
  Info, ExternalLink, Box, Layers, HelpCircle, Save, X
} from "lucide-react";
import { BrandShippingRule, KeepWarmEmailStep } from "../types";

export default function BrandLogisticsManager() {
  const [activeSubTab, setActiveSubTab] = useState<"brand-rules" | "keep-warm" | "co-shipping-matrix">("brand-rules");
  const [brandRules, setBrandRules] = useState<BrandShippingRule[]>([]);
  const [keepWarmSteps, setKeepWarmSteps] = useState<KeepWarmEmailStep[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  
  // Modal state for editing brand rule
  const [editingRule, setEditingRule] = useState<BrandShippingRule | null>(null);
  const [isNewRule, setIsNewRule] = useState(false);
  const [showModal, setShowModal] = useState(false);

  // Keep warm preview & editing
  const [selectedStep, setSelectedStep] = useState<KeepWarmEmailStep | null>(null);
  const [testEmailAddress, setTestEmailAddress] = useState("christian.hornebrant@gmail.com");
  const [sendingTest, setSendingTest] = useState(false);
  const [testResult, setTestResult] = useState<{ success: boolean; message: string } | null>(null);

  // Notification message
  const [notification, setNotification] = useState<{ type: "success" | "error"; message: string } | null>(null);

  useEffect(() => {
    fetchLogisticsData();
  }, []);

  const fetchLogisticsData = async () => {
    setLoading(true);
    try {
      const [rulesRes, keepWarmRes] = await Promise.all([
        fetch("/api/inventory/brand-rules"),
        fetch("/api/inventory/keep-warm-flow")
      ]);

      if (rulesRes.ok) {
        const rulesData = await rulesRes.json();
        setBrandRules(rulesData);
      }

      if (keepWarmRes.ok) {
        const keepWarmData = await keepWarmRes.json();
        setKeepWarmSteps(keepWarmData);
        if (keepWarmData.length > 0 && !selectedStep) {
          setSelectedStep(keepWarmData[0]);
        }
      }
    } catch (err: any) {
      console.error("Error loading logistics data:", err);
      showNotification("error", "Kunde inte ladda varumärkes- och logistikregler.");
    } finally {
      setLoading(false);
    }
  };

  const showNotification = (type: "success" | "error", message: string) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 5000);
  };

  const handleOpenEdit = (rule: BrandShippingRule) => {
    setEditingRule({ ...rule });
    setIsNewRule(false);
    setShowModal(true);
  };

  const handleOpenCreate = () => {
    setEditingRule({
      id: `rule-${Date.now()}`,
      brand: "",
      primaryLocation: "TJÅKKO Huvudlager",
      transitDaysToTjakko: 0,
      deliveryTimeToCustomer: "1–2 arbetsdagar",
      isLocalOnly: false,
      canCoShipWithTjakko: true,
      upsellProducts: [],
      specialNotes: "",
      bundleRestrictions: "",
      keepWarmFlowActive: false,
      updatedAt: new Date().toISOString()
    });
    setIsNewRule(true);
    setShowModal(true);
  };

  const handleSaveRule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingRule || !editingRule.brand.trim()) {
      showNotification("error", "Varumärkesnamn måste anges.");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/inventory/brand-rules", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editingRule)
      });

      if (res.ok) {
        const data = await res.json();
        setBrandRules(data.rules);
        setShowModal(false);
        setEditingRule(null);
        showNotification("success", `Logistikregeln för ${editingRule.brand} sparades framgångsrikt!`);
      } else {
        const err = await res.json();
        showNotification("error", err.error || "Kunde inte spara regel.");
      }
    } catch (err: any) {
      showNotification("error", `Fel: ${err.message}`);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteRule = async (id: string, brandName: string) => {
    if (!confirm(`Är du säker på att du vill ta bort logistikregeln för ${brandName}?`)) return;

    try {
      const res = await fetch(`/api/inventory/brand-rules/${id}`, {
        method: "DELETE"
      });

      if (res.ok) {
        const data = await res.json();
        setBrandRules(data.rules);
        showNotification("success", `Regeln för ${brandName} togs bort.`);
      } else {
        const err = await res.json();
        showNotification("error", err.error || "Kunde inte ta bort regel.");
      }
    } catch (err: any) {
      showNotification("error", `Fel: ${err.message}`);
    }
  };

  const handleSendKeepWarmTest = async () => {
    if (!selectedStep) return;
    setSendingTest(true);
    setTestResult(null);

    try {
      const res = await fetch("/api/inventory/keep-warm-flow/send-test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          stepId: selectedStep.id,
          toEmail: testEmailAddress,
          customerName: "Christian (Testkund)",
          orderNumber: "#5188"
        })
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setTestResult({ success: true, message: data.message || `Testmail skickat till ${testEmailAddress}!` });
      } else {
        setTestResult({ success: false, message: data.error || "Kunde inte skicka testmail." });
      }
    } catch (err: any) {
      setTestResult({ success: false, message: `Nätverksfel: ${err.message}` });
    } finally {
      setSendingTest(false);
    }
  };

  const filteredRules = brandRules.filter(r => 
    r.brand.toLowerCase().includes(searchQuery.toLowerCase()) ||
    r.primaryLocation.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (r.specialNotes || "").toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      <AnimatePresence>
        {notification && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className={`p-4 rounded-2xl border text-xs font-sans font-medium flex items-center justify-between shadow-md ${
              notification.type === "success"
                ? "bg-emerald-50 text-emerald-900 border-emerald-200"
                : "bg-red-50 text-red-900 border-red-200"
            }`}
          >
            <div className="flex items-center gap-2">
              {notification.type === "success" ? (
                <CheckCircle className="h-4 w-4 text-emerald-600 shrink-0" />
              ) : (
                <AlertCircle className="h-4 w-4 text-red-600 shrink-0" />
              )}
              <span>{notification.message}</span>
            </div>
            <button
              onClick={() => setNotification(null)}
              className="text-stone-400 hover:text-stone-700 ml-4"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Sub Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-natural-card/50 p-1.5 rounded-2xl border border-natural-border">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setActiveSubTab("brand-rules")}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 cursor-pointer ${
              activeSubTab === "brand-rules"
                ? "bg-white text-natural-primary shadow-xs border border-natural-border/70"
                : "text-natural-text-secondary hover:text-natural-text-heading hover:bg-white/50"
            }`}
          >
            <Truck className="h-3.5 w-3.5 text-natural-primary" />
            <span>Förväntade Leveranstider per Märke ({brandRules.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveSubTab("keep-warm")}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 cursor-pointer ${
              activeSubTab === "keep-warm"
                ? "bg-white text-natural-primary shadow-xs border border-natural-border/70"
                : "text-natural-text-secondary hover:text-natural-text-heading hover:bg-white/50"
            }`}
          >
            <Mail className="h-3.5 w-3.5 text-amber-600" />
            <span>6-Veckors 'Keep Warm' E-postflöde (Saltic Made-to-Order)</span>
            <span className="px-1.5 py-0.2 bg-amber-100 text-amber-800 text-[10px] rounded-full font-mono font-bold">
              4-7 v
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveSubTab("co-shipping-matrix")}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 cursor-pointer ${
              activeSubTab === "co-shipping-matrix"
                ? "bg-white text-natural-primary shadow-xs border border-natural-border/70"
                : "text-natural-text-secondary hover:text-natural-text-heading hover:bg-white/50"
            }`}
          >
            <Layers className="h-3.5 w-3.5 text-blue-600" />
            <span>Samfrakt & Buntningsregler</span>
          </button>
        </div>

        <button
          type="button"
          onClick={handleOpenCreate}
          className="px-3.5 py-2 rounded-xl text-xs font-bold bg-natural-primary text-white hover:opacity-90 transition flex items-center gap-1.5 shadow-2xs cursor-pointer ml-auto"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>+ Lägg till Varumärkesregel</span>
        </button>
      </div>

      {/* 1. BRAND RULES SUB-TAB */}
      {activeSubTab === "brand-rules" && (
        <div className="space-y-4 animate-fade-in">
          {/* Header Description Card */}
          <div className="p-4 bg-white rounded-2xl border border-natural-border shadow-3xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="space-y-1">
              <h3 className="font-bold text-sm text-natural-text-heading flex items-center gap-2">
                <Package className="h-4 w-4 text-natural-primary" />
                Multi-Hub Logistik & Varumärkesregler
              </h3>
              <p className="text-xs text-natural-text-secondary max-w-3xl leading-relaxed">
                Här definierar du lagerplats, ledtid till Tjåkko, förväntad leveranstid ut till kund samt särskilda mersäljs- och buntningsregler. 
                AI-agenten i chatten och orderhanteringen använder automatiskt dessa regler för att ge exakta leveransbesked.
              </p>
            </div>

            <div className="w-full md:w-64 shrink-0">
              <input
                type="text"
                placeholder="Sök märke eller lagerort..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full text-xs bg-natural-bg/50 border border-natural-border rounded-xl px-3 py-2 outline-none focus:border-natural-primary font-sans"
              />
            </div>
          </div>

          {/* Rules Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredRules.map((rule) => {
              const isTjakkoLocal = rule.primaryLocation.includes("TJÅKKO");
              const isEstoniaFactory = rule.primaryLocation.toLowerCase().includes("estland") || rule.primaryLocation.toLowerCase().includes("hertwill") || rule.brand.toLowerCase().includes("samelin");
              const isSaltic = rule.primaryLocation.includes("Saltic") || rule.brand.toLowerCase().includes("saltic");
              const isShapen = rule.brand.toLowerCase().includes("shapen");

              return (
                <div
                  key={rule.id}
                  className="bg-white rounded-2xl border border-natural-border p-4 shadow-3xs hover:shadow-xs transition flex flex-col justify-between space-y-3"
                >
                  <div className="space-y-2.5">
                    {/* Header line */}
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="text-[10px] uppercase font-mono font-bold px-2 py-0.5 rounded bg-natural-primary/10 text-natural-primary">
                          {isTjakkoLocal ? "Lokalt Lager" : isEstoniaFactory ? "Fabrik i Estland" : isSaltic ? "Handtillverkas (Made-to-Order)" : "Fjärrleverantör"}
                        </span>
                        <h4 className="font-bold text-sm text-natural-text-heading mt-1">
                          {rule.brand}
                        </h4>
                      </div>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => handleOpenEdit(rule)}
                          className="p-1.5 text-natural-primary hover:bg-natural-aside rounded-lg transition cursor-pointer"
                          title="Redigera regel"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteRule(rule.id, rule.brand)}
                          className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition cursor-pointer"
                          title="Ta bort regel"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Logistics Metrics */}
                    <div className="grid grid-cols-2 gap-2 pt-2 border-t border-natural-border/60 text-xs">
                      <div className="p-2 rounded-xl bg-natural-aside/40 border border-natural-border/40">
                        <span className="text-[9px] uppercase font-mono text-natural-text-muted font-bold block">
                          Lagerplats / Hub
                        </span>
                        <span className="font-semibold text-natural-text-dark text-[11px] truncate block mt-0.5">
                          {rule.primaryLocation}
                        </span>
                      </div>

                      <div className="p-2 rounded-xl bg-natural-aside/40 border border-natural-border/40">
                        <span className="text-[9px] uppercase font-mono text-natural-text-muted font-bold block">
                          Leveranstid till kund
                        </span>
                        <span className="font-bold text-natural-primary text-[11px] truncate block mt-0.5">
                          {rule.deliveryTimeToCustomer}
                        </span>
                      </div>
                    </div>

                    {/* Transit to Tjåkko (if remote) */}
                    {rule.transitDaysToTjakko > 0 && (
                      <div className="flex items-center justify-between text-[11px] px-2.5 py-1 rounded-lg bg-stone-50 border border-stone-200/80 text-stone-700">
                        <span className="flex items-center gap-1">
                          <Clock className="h-3 w-3 text-stone-500" />
                          Ledtid till Tjåkko-lagret:
                        </span>
                        <span className="font-mono font-bold">~{rule.transitDaysToTjakko} dagar</span>
                      </div>
                    )}

                    {/* Upsell badge if available */}
                    {rule.upsellProducts && rule.upsellProducts.length > 0 && (
                      <div className="p-2 rounded-xl bg-emerald-50/70 border border-emerald-200 text-emerald-900 text-[11px] flex items-center gap-1.5">
                        <Sparkles className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                        <span>
                          <strong>Mersälj:</strong> {rule.upsellProducts.join(", ")}
                        </span>
                      </div>
                    )}

                    {/* Special Notes & Restrictions */}
                    {rule.specialNotes && (
                      <p className="text-[11px] text-natural-text-secondary leading-relaxed line-clamp-3">
                        {rule.specialNotes}
                      </p>
                    )}

                    {/* Bundle warning if present */}
                    {rule.bundleRestrictions && (
                      <div className="p-2 rounded-xl bg-amber-50/80 border border-amber-200 text-amber-900 text-[10px] flex items-start gap-1.5">
                        <ShieldAlert className="h-3.5 w-3.5 text-amber-600 shrink-0 mt-0.5" />
                        <span className="leading-snug">{rule.bundleRestrictions}</span>
                      </div>
                    )}
                  </div>

                  {/* Footer status pills */}
                  <div className="pt-2 border-t border-natural-border/50 flex flex-wrap items-center justify-between gap-2 text-[10px]">
                    <span className={`px-2 py-0.5 rounded-full font-semibold ${
                      rule.canCoShipWithTjakko 
                        ? "bg-green-100 text-green-800" 
                        : "bg-orange-100 text-orange-800"
                    }`}>
                      {rule.canCoShipWithTjakko ? "✓ Samfrakt med Tjåkko OK" : "⚠️ Separat sändning (Ej samfrakt)"}
                    </span>

                    {rule.keepWarmFlowActive && (
                      <span className="px-2 py-0.5 rounded-full bg-purple-100 text-purple-800 font-semibold font-mono">
                        Keep Warm Aktivt
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 2. KEEP WARM EMAIL FLOW SUB-TAB */}
      {activeSubTab === "keep-warm" && (
        <div className="space-y-6 animate-fade-in">
          {/* Banner Explanation */}
          <div className="bg-white rounded-2xl border border-natural-border p-5 shadow-3xs space-y-3">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <Clock className="h-5 w-5 text-amber-600" />
                  <h3 className="font-bold text-base text-natural-text-heading">
                    6-Veckors 'Keep Warm' E-postflöde för Saltic (Made-to-Order)
                  </h3>
                </div>
                <p className="text-xs text-natural-text-secondary mt-1 max-w-3xl leading-relaxed">
                  Eftersom Saltic-skor handtillverkas på beställning i fabriken (4–7 veckors leveranstid) håller detta automatiserade e-postflöde kunden trygg, informerad och inspirerad under hela tillverkningstiden. 
                  Det minskar avbeställningar, ökar kundnöjdheten och erbjuder smarta tillbehörsköp (t.ex. ekologiskt skovax och barfotasockor) innan skorna skeppas.
                </p>
              </div>

              {/* Test send action */}
              <div className="flex items-center gap-2 w-full md:w-auto">
                <input
                  type="email"
                  value={testEmailAddress}
                  onChange={(e) => setTestEmailAddress(e.target.value)}
                  placeholder="din-epost@exempel.se"
                  className="text-xs bg-natural-bg/50 border border-natural-border rounded-xl px-3 py-2 outline-none focus:border-natural-primary"
                />
                <button
                  type="button"
                  onClick={handleSendKeepWarmTest}
                  disabled={sendingTest}
                  className="px-3.5 py-2 rounded-xl text-xs font-bold bg-stone-900 hover:bg-stone-800 text-white transition flex items-center gap-1.5 shrink-0 cursor-pointer disabled:opacity-50"
                >
                  <Send className={`h-3 w-3 ${sendingTest ? "animate-spin" : ""}`} />
                  <span>{sendingTest ? "Skickar..." : "Testa e-post"}</span>
                </button>
              </div>
            </div>

            {testResult && (
              <div className={`p-3 rounded-xl border text-xs ${
                testResult.success ? "bg-emerald-50 text-emerald-900 border-emerald-200" : "bg-red-50 text-red-900 border-red-200"
              }`}>
                {testResult.message}
              </div>
            )}
          </div>

          {/* Interactive Timeline Stepper */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
            {keepWarmSteps.map((step) => {
              const isSelected = selectedStep?.id === step.id;
              return (
                <button
                  key={step.id}
                  type="button"
                  onClick={() => setSelectedStep(step)}
                  className={`p-4 rounded-2xl border text-left transition cursor-pointer relative flex flex-col justify-between ${
                    isSelected
                      ? "bg-natural-primary/5 border-natural-primary shadow-sm ring-2 ring-natural-primary/20"
                      : "bg-white border-natural-border hover:border-natural-border-muted"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-amber-100 text-amber-800">
                        {step.timingLabel}
                      </span>
                      <span className="text-xs font-mono font-bold text-natural-text-muted">
                        Steg {step.stepNumber}/4
                      </span>
                    </div>

                    <h4 className="font-bold text-xs text-natural-text-heading line-clamp-2 leading-snug">
                      {step.headerTitle}
                    </h4>
                  </div>

                  <p className="text-[11px] text-natural-text-secondary mt-2 line-clamp-2">
                    {step.previewText}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Active Email Preview Card */}
          {selectedStep && (
            <div className="bg-white rounded-3xl border border-natural-border p-6 shadow-md space-y-6">
              {/* Header Email Metadata */}
              <div className="border-b border-natural-border pb-4 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-1 rounded-lg bg-natural-primary/10 text-natural-primary font-mono font-bold text-xs">
                      {selectedStep.timingLabel}
                    </span>
                    <span className="text-xs text-natural-text-muted font-mono">
                      Syfte: {selectedStep.purpose === "order_confirmation_reassurance" ? "Lugnande orderstatus" : selectedStep.purpose === "production_progress_upsell" ? "Produktionsstatus & Tillbehörsmersälj" : selectedStep.purpose === "quality_inspection" ? "Kvalitetskontroll" : "Slutleverans"}
                    </span>
                  </div>
                </div>

                <div className="space-y-1 pt-2">
                  <div className="text-xs text-natural-text-secondary font-mono">
                    <strong>Ämnesrad:</strong> <span className="text-natural-text-dark font-sans font-bold">{selectedStep.subject}</span>
                  </div>
                  <div className="text-xs text-natural-text-secondary font-mono">
                    <strong>Förhandsvisning (Preheader):</strong> <span className="text-natural-text-muted font-sans">{selectedStep.previewText}</span>
                  </div>
                </div>
              </div>

              {/* Email Content Body Preview */}
              <div className="max-w-2xl mx-auto bg-natural-aside/30 border border-natural-border rounded-2xl p-6 space-y-5">
                {/* Brand Header */}
                <div className="text-center pb-4 border-b border-natural-border/60">
                  <span className="font-mono text-sm font-extrabold tracking-widest text-natural-primary uppercase">
                    TJÅKKO SHOES & ADVENTURE
                  </span>
                  <p className="text-[11px] text-natural-text-muted mt-0.5">
                    Hantverk, Funktion & Barfotaskor
                  </p>
                </div>

                {/* Email Title & Message */}
                <div className="space-y-3">
                  <h2 className="font-bold text-lg text-natural-text-heading leading-tight">
                    {selectedStep.headerTitle}
                  </h2>
                  <p className="text-xs text-natural-text-dark leading-relaxed whitespace-pre-line font-sans">
                    {selectedStep.content}
                  </p>
                </div>

                {/* Key Highlights Bullet Box */}
                {selectedStep.keyHighlights && selectedStep.keyHighlights.length > 0 && (
                  <div className="p-4 rounded-xl bg-white border border-natural-border shadow-3xs space-y-2">
                    <span className="text-[10px] font-mono uppercase font-bold text-natural-text-muted tracking-wider block">
                      📌 Status i fabriken just nu:
                    </span>
                    <ul className="space-y-1.5 text-xs text-natural-text-dark">
                      {selectedStep.keyHighlights.map((hl, i) => (
                        <li key={i} className="flex items-center gap-2">
                          <CheckCircle className="h-3.5 w-3.5 text-natural-primary shrink-0" />
                          <span>{hl}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Upsell Product Cards (if any) */}
                {selectedStep.suggestedUpsells && selectedStep.suggestedUpsells.length > 0 && (
                  <div className="p-4 rounded-xl bg-white border border-natural-border shadow-3xs space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-mono uppercase font-bold text-emerald-800 tracking-wider flex items-center gap-1.5">
                        <Sparkles className="h-3.5 w-3.5 text-emerald-600" />
                        Komplettera din leverans innan skeppning:
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {selectedStep.suggestedUpsells.map((up, i) => (
                        <div key={i} className="p-3 rounded-xl border border-natural-border/70 bg-natural-aside/20 flex gap-3 items-center">
                          <img
                            src={up.image}
                            alt={up.name}
                            className="w-12 h-12 object-cover rounded-lg border border-natural-border shrink-0"
                          />
                          <div className="min-w-0 flex-1">
                            <h5 className="font-bold text-xs text-natural-text-heading truncate">{up.name}</h5>
                            <p className="text-[10px] text-natural-text-secondary line-clamp-1">{up.description}</p>
                            <span className="font-mono font-bold text-xs text-natural-primary mt-0.5 block">{up.price} kr</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Call to Action Button */}
                {selectedStep.callToAction && (
                  <div className="text-center pt-2">
                    <a
                      href={selectedStep.callToAction.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-natural-primary hover:opacity-90 text-white font-bold text-xs shadow-xs transition"
                    >
                      <span>{selectedStep.callToAction.text}</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </a>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* 3. CO-SHIPPING & BUNDLE RESTRICTIONS SUB-TAB */}
      {activeSubTab === "co-shipping-matrix" && (
        <div className="space-y-6 animate-fade-in">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Card 1: Co-shipping rules */}
            <div className="bg-white rounded-3xl border border-natural-border p-6 shadow-md space-y-4">
              <div className="flex items-center gap-2 border-b border-natural-border pb-3">
                <Box className="h-5 w-5 text-natural-primary" />
                <h4 className="font-bold text-base text-natural-text-heading">
                  Samfrakt & Fysisk Paketpackning
                </h4>
              </div>

              <div className="space-y-3 text-xs text-natural-text-dark leading-relaxed">
                <div className="p-3.5 rounded-2xl bg-emerald-50/70 border border-emerald-200 text-emerald-950 space-y-1.5">
                  <div className="font-bold flex items-center gap-1.5 text-emerald-900">
                    <CheckCircle className="h-4 w-4 text-emerald-600" />
                    TJÅKKO Lokalt Lager (100% Samfraktbart)
                  </div>
                  <p className="text-[11px] leading-relaxed">
                    Alla produkter som finns på TJÅKKO Huvudlager (inklusive <strong>Oddlysocks</strong>, <strong>KEEN</strong>, <strong>OmaKing</strong>, lokalt lagerförda <strong>Be Lenka/Shapen</strong> och skovård) samfraktas alltid i ett och samma paket med PostNord.
                  </p>
                </div>

                <div className="p-3.5 rounded-2xl bg-amber-50/70 border border-amber-200 text-amber-950 space-y-1.5">
                  <div className="font-bold flex items-center gap-1.5 text-amber-900">
                    <AlertCircle className="h-4 w-4 text-amber-600" />
                    Samelin / M77 direkt från fabriken i Estland (Ej samfrakt med Tjåkko)
                  </div>
                  <p className="text-[11px] leading-relaxed">
                    99% av Samelin-skor skickas direkt från fabriken i Estland. Dessa skickas i en separat sändning och kan inte sampackas i samma kartong som varor från Tjåkko Huvudlager.
                  </p>
                </div>
              </div>
            </div>

            {/* Card 2: Bundle & Return logistics constraint */}
            <div className="bg-white rounded-3xl border border-natural-border p-6 shadow-md space-y-4">
              <div className="flex items-center gap-2 border-b border-natural-border pb-3">
                <ShieldAlert className="h-5 w-5 text-amber-600" />
                <h4 className="font-bold text-base text-natural-text-heading">
                  Buntningslogik & Dubbla Returadresser
                </h4>
              </div>

              <div className="space-y-3 text-xs text-natural-text-dark leading-relaxed">
                <p>
                  <strong>Bakgrund till buntningsbeslutet:</strong>
                </p>
                <p className="text-natural-text-secondary leading-relaxed">
                  Vi planerade ursprungligen att bygga ett bundlat erbjudande på produktsidan för M77 med de två varianterna av vårt <a href="https://tjakko.se/products/ekologiskt-skovax-med-bivax" target="_blank" rel="noreferrer" className="text-natural-primary underline font-medium">Ekologiska Skovax med bivax</a>.
                </p>
                <div className="p-3.5 rounded-2xl bg-stone-100 border border-stone-200 text-stone-800 space-y-1.5">
                  <div className="font-bold text-stone-900 flex items-center gap-1.5">
                    <Info className="h-4 w-4 text-stone-600" />
                    Logistisk Returkonflikt:
                  </div>
                  <p className="text-[11px] leading-relaxed">
                    Om en kund returnerar en bunt bestående av M77 (returadress direkt till fabriken i Estland) och Skovax (Tjåkko lokal returadress) skapas dubbla retursedlar och förvirring för kunden.
                  </p>
                </div>
                <div className="p-3.5 rounded-2xl bg-natural-aside border border-natural-border text-natural-text-heading font-medium text-[11px]">
                  💡 <strong>Beslutad Lösning:</strong> Vi skippar hård bundle på produktsidan. Istället erbjuder vi <em>M77 Innersocka</em> direkt vid köp (som skickas med M77), och rekommenderar Ekologiskt Skovax och lädervård via efterköpsflöden (post-purchase e-post) eller som separata tillval.
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: ADD / EDIT BRAND SHIPPING RULE */}
      {showModal && editingRule && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white rounded-3xl border border-natural-border shadow-xl max-w-lg w-full p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-natural-border pb-3">
              <h4 className="font-bold text-base text-natural-text-heading">
                {isNewRule ? "Skapa ny logistikregel för varumärke" : `Redigera logistikregel: ${editingRule.brand}`}
              </h4>
              <button
                type="button"
                onClick={() => {
                  setShowModal(false);
                  setEditingRule(null);
                }}
                className="p-1 hover:bg-natural-aside rounded-lg transition text-natural-text-muted cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveRule} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-natural-text-heading mb-1">
                  Varumärke / Modellgrupp *
                </label>
                <input
                  type="text"
                  placeholder="t.ex. Samelin, Saltic, Shapen, Be Lenka..."
                  value={editingRule.brand}
                  onChange={(e) => setEditingRule({ ...editingRule, brand: e.target.value })}
                  className="w-full text-xs text-natural-text-dark border border-natural-border bg-natural-bg rounded-xl p-2.5 outline-none font-sans"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-natural-text-heading mb-1">
                    Primär Lagerort / Hub
                  </label>
                  <input
                    type="text"
                    placeholder="t.ex. Direkt från fabriken i Estland, TJÅKKO Huvudlager..."
                    value={editingRule.primaryLocation}
                    onChange={(e) => setEditingRule({ ...editingRule, primaryLocation: e.target.value })}
                    className="w-full text-xs text-natural-text-dark border border-natural-border bg-natural-bg rounded-xl p-2.5 outline-none font-sans"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-natural-text-heading mb-1">
                    Leveranstid till kund
                  </label>
                  <input
                    type="text"
                    placeholder="t.ex. 1–2 arbetsdagar, 4–7 veckor..."
                    value={editingRule.deliveryTimeToCustomer}
                    onChange={(e) => setEditingRule({ ...editingRule, deliveryTimeToCustomer: e.target.value })}
                    className="w-full text-xs text-natural-text-dark border border-natural-border bg-natural-bg rounded-xl p-2.5 outline-none font-sans"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-natural-text-heading mb-1">
                    Ledtid till Tjåkko (dagar)
                  </label>
                  <input
                    type="number"
                    value={editingRule.transitDaysToTjakko}
                    onChange={(e) => setEditingRule({ ...editingRule, transitDaysToTjakko: parseInt(e.target.value) || 0 })}
                    className="w-full text-xs text-natural-text-dark border border-natural-border bg-natural-bg rounded-xl p-2.5 outline-none font-sans font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-natural-text-heading mb-1">
                    Rekommenderade Mersälj (kommaseparerat)
                  </label>
                  <input
                    type="text"
                    placeholder="t.ex. M77 Innersocka, Skovax..."
                    value={(editingRule.upsellProducts || []).join(", ")}
                    onChange={(e) => setEditingRule({ 
                      ...editingRule, 
                      upsellProducts: e.target.value.split(",").map(s => s.trim()).filter(Boolean) 
                    })}
                    className="w-full text-xs text-natural-text-dark border border-natural-border bg-natural-bg rounded-xl p-2.5 outline-none font-sans"
                  />
                </div>
              </div>

              {/* Toggles */}
              <div className="grid grid-cols-2 gap-3 pt-2">
                <label className="flex items-center gap-2 text-xs text-natural-text-dark font-medium p-2.5 rounded-xl border border-natural-border bg-natural-bg/50 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingRule.canCoShipWithTjakko}
                    onChange={(e) => setEditingRule({ ...editingRule, canCoShipWithTjakko: e.target.checked })}
                    className="rounded text-natural-primary"
                  />
                  <span>Kan samfraktas med Tjåkko</span>
                </label>

                <label className="flex items-center gap-2 text-xs text-natural-text-dark font-medium p-2.5 rounded-xl border border-natural-border bg-natural-bg/50 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingRule.keepWarmFlowActive || false}
                    onChange={(e) => setEditingRule({ ...editingRule, keepWarmFlowActive: e.target.checked })}
                    className="rounded text-natural-primary"
                  />
                  <span>Aktivera 'Keep Warm' flöde</span>
                </label>
              </div>

              <div>
                <label className="block text-xs font-bold text-natural-text-heading mb-1">
                  Särskilda logistikanteckningar & AI-instruktioner
                </label>
                <textarea
                  rows={3}
                  placeholder="Beskriv hur AI ska förklara leveranstider och lagerförhållanden..."
                  value={editingRule.specialNotes || ""}
                  onChange={(e) => setEditingRule({ ...editingRule, specialNotes: e.target.value })}
                  className="w-full text-xs text-natural-text-dark border border-natural-border bg-natural-bg rounded-xl p-2.5 outline-none font-sans leading-relaxed"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-natural-text-heading mb-1">
                  Buntnings- & Returrestriktioner
                </label>
                <textarea
                  rows={2}
                  placeholder="t.ex. Undvik direkt bundle med skovax pga dubbla returadresser..."
                  value={editingRule.bundleRestrictions || ""}
                  onChange={(e) => setEditingRule({ ...editingRule, bundleRestrictions: e.target.value })}
                  className="w-full text-xs text-natural-text-dark border border-natural-border bg-natural-bg rounded-xl p-2.5 outline-none font-sans leading-relaxed"
                />
              </div>

              <div className="pt-3 border-t border-natural-border flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowModal(false);
                    setEditingRule(null);
                  }}
                  className="px-4 py-2 text-xs font-bold text-natural-text-secondary hover:bg-natural-aside rounded-xl transition cursor-pointer"
                >
                  Avbryt
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-4 py-2 text-xs font-bold bg-natural-primary text-white hover:opacity-90 rounded-xl transition shadow-2xs cursor-pointer flex items-center gap-1.5 disabled:opacity-50"
                >
                  <Save className="h-3.5 w-3.5" />
                  <span>{saving ? "Sparar..." : "Spara logistikregel"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
