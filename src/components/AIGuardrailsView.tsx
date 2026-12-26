import React, { useState, useEffect } from "react";
import {
  ShieldAlert, Settings, Plus, Trash2, CheckCircle2, Play,
  Sparkles, Save, AlertTriangle, Cpu, Layers, Tag, Flag, UserPlus
} from "lucide-react";

export default function AIGuardrailsView() {
  const [guardrails, setGuardrails] = useState<any>({
    maxAutoRefundSek: 500,
    maxDiscountPercent: 15,
    autoExchangeWindowDays: 30,
    escalateNegativeSentiment: true,
    autoEscalateKeywords: ["konsumentverket", "jurist", "polisanmälan", "skadestånd", "advokat"],
    autoAssignRules: []
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  // New Rule Modal / Form states
  const [newRuleName, setNewRuleName] = useState("");
  const [newRuleKeywords, setNewRuleKeywords] = useState("");
  const [newRuleTarget, setNewRuleTarget] = useState("Sara (Reklamation)");
  const [newRulePriority, setNewRulePriority] = useState("high");

  // New Keyword input
  const [newKeyword, setNewKeyword] = useState("");

  // Simulation test states
  const [simQuery, setSimQuery] = useState(
    "Min känga har en sprucken söm efter två månaders användning. Jag tänker anmäla detta till Konsumentverket om jag inte får 800 kr i återbetalning direkt."
  );
  const [simulating, setSimulating] = useState(false);
  const [simResult, setSimResult] = useState<any>(null);

  useEffect(() => {
    fetchGuardrails();
  }, []);

  const fetchGuardrails = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/support/guardrails");
      if (res.ok) {
        const data = await res.json();
        setGuardrails(data);
      }
    } catch (err) {
      console.error("Failed to fetch guardrails:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveGuardrails = async () => {
    setSaving(true);
    setSaveSuccess(false);
    try {
      const res = await fetch("/api/support/guardrails", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(guardrails)
      });
      if (res.ok) {
        setSaveSuccess(true);
        setTimeout(() => setSaveSuccess(false), 3000);
      }
    } catch (err) {
      console.error("Save error:", err);
    } finally {
      setSaving(false);
    }
  };

  const handleAddKeyword = () => {
    if (!newKeyword.trim()) return;
    const kw = newKeyword.trim().toLowerCase();
    if (!guardrails.autoEscalateKeywords.includes(kw)) {
      setGuardrails({
        ...guardrails,
        autoEscalateKeywords: [...guardrails.autoEscalateKeywords, kw]
      });
    }
    setNewKeyword("");
  };

  const handleRemoveKeyword = (kwToRemove: string) => {
    setGuardrails({
      ...guardrails,
      autoEscalateKeywords: guardrails.autoEscalateKeywords.filter((k: string) => k !== kwToRemove)
    });
  };

  const handleAddRule = () => {
    if (!newRuleName.trim() || !newRuleKeywords.trim()) return;
    const kwArray = newRuleKeywords.split(",").map(s => s.trim().toLowerCase()).filter(Boolean);
    const newRule = {
      id: `rule-${Date.now()}`,
      name: newRuleName.trim(),
      ifContains: kwArray,
      action: "assign",
      target: newRuleTarget,
      setPriority: newRulePriority
    };

    setGuardrails({
      ...guardrails,
      autoAssignRules: [...(guardrails.autoAssignRules || []), newRule]
    });

    setNewRuleName("");
    setNewRuleKeywords("");
  };

  const handleRemoveRule = (ruleId: string) => {
    setGuardrails({
      ...guardrails,
      autoAssignRules: guardrails.autoAssignRules.filter((r: any) => r.id !== ruleId)
    });
  };

  const handleRunSimulation = async () => {
    if (!simQuery.trim()) return;
    setSimulating(true);
    setSimResult(null);
    try {
      const res = await fetch("/api/support/simulation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: simQuery })
      });
      if (res.ok) {
        const data = await res.json();
        setSimResult(data.simulationResult);
      }
    } catch (err) {
      console.error("Simulation error:", err);
    } finally {
      setSimulating(false);
    }
  };

  if (loading) {
    return <div className="p-8 text-center text-xs font-bold text-stone-500">Laddar AI Guardrails & Regler...</div>;
  }

  return (
    <div className="space-y-6 font-sans">
      {/* Top Banner */}
      <div className="bg-white rounded-3xl border border-[#e5e5dd] shadow-xs p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <div className="p-2 bg-[#4d5139]/10 rounded-2xl text-[#4d5139]">
              <ShieldAlert className="h-5 w-5" />
            </div>
            <h3 className="font-bold text-lg text-[#2a2c1e]">AI Guardrails & Automationsregler (Gorgias / Freshdesk)</h3>
          </div>
          <p className="text-xs text-stone-500 mt-1 max-w-xl leading-relaxed">
            Ställ in exakta gränser för vad AI-agenten får besluta själv (max belopp, auto-byten, rabattkoder) och definiera IF-THEN auto-routing.
          </p>
        </div>

        <button
          onClick={handleSaveGuardrails}
          disabled={saving}
          className="bg-[#4d5139] hover:bg-[#3d412d] disabled:opacity-50 text-white text-xs font-bold px-5 py-2.5 rounded-xl transition flex items-center gap-2 shadow-xs cursor-pointer"
        >
          <Save className="h-4 w-4" />
          <span>{saving ? "Sparar..." : saveSuccess ? "Sparat i Firestore!" : "SPARA MANDAT & REGLER"}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Authority Thresholds & Escalation Keywords (col-span-7) */}
        <div className="lg:col-span-7 space-y-6">
          {/* Autonomy Limits Card */}
          <div className="bg-white rounded-3xl border border-[#e5e5dd] p-6 space-y-5 shadow-xs">
            <h4 className="font-bold text-sm text-[#2a2c1e] flex items-center gap-2 border-b border-[#e5e5dd] pb-3">
              <Cpu className="h-4 w-4 text-[#4d5139]" />
              Ekonomiska Mandat & Återbetalningsgränser
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="space-y-1.5">
                <label className="block font-bold text-stone-700">Max Auto-Återbetalning (SEK)</label>
                <input
                  type="number"
                  value={guardrails.maxAutoRefundSek}
                  onChange={(e) => setGuardrails({ ...guardrails, maxAutoRefundSek: Number(e.target.value) })}
                  className="w-full border border-[#e5e5dd] rounded-xl px-3 py-2 font-mono font-bold text-stone-800 outline-none focus:border-[#4d5139]"
                />
                <span className="text-[10px] text-stone-400 block">Kräver agentgodkännande om beloppet överstiger.</span>
              </div>

              <div className="space-y-1.5">
                <label className="block font-bold text-stone-700">Max Rabattkod för Kompensation (%)</label>
                <input
                  type="number"
                  value={guardrails.maxDiscountPercent}
                  onChange={(e) => setGuardrails({ ...guardrails, maxDiscountPercent: Number(e.target.value) })}
                  className="w-full border border-[#e5e5dd] rounded-xl px-3 py-2 font-mono font-bold text-stone-800 outline-none focus:border-[#4d5139]"
                />
                <span className="text-[10px] text-stone-400 block">t.ex. 15% vid försenad leverans.</span>
              </div>
            </div>

            <div className="pt-2">
              <label className="flex items-center gap-2 cursor-pointer text-xs font-bold text-stone-700">
                <input
                  type="checkbox"
                  checked={guardrails.escalateNegativeSentiment}
                  onChange={(e) => setGuardrails({ ...guardrails, escalateNegativeSentiment: e.target.checked })}
                  className="rounded text-[#4d5139] focus:ring-0"
                />
                <span>Automatisk eskalering till människa vid kraftigt negativt sentiment (Aggressiv/Arg ton)</span>
              </label>
            </div>
          </div>

          {/* Keywords Escalation Card */}
          <div className="bg-white rounded-3xl border border-[#e5e5dd] p-6 space-y-4 shadow-xs">
            <h4 className="font-bold text-sm text-[#2a2c1e] flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-rose-600" />
              Nyckelord som triggar OMEDELBAR Eskalering
            </h4>
            <p className="text-xs text-stone-500 leading-relaxed">
              Om något av dessa ord upptäcks i ett inkommande mail flaggas ärendet direkt för manuell granskning.
            </p>

            <div className="flex flex-wrap gap-2 pt-1">
              {guardrails.autoEscalateKeywords?.map((kw: string, idx: number) => (
                <span key={idx} className="bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold px-3 py-1 rounded-xl flex items-center gap-1.5 font-mono">
                  <span>{kw}</span>
                  <button onClick={() => handleRemoveKeyword(kw)} className="hover:text-rose-950 cursor-pointer">
                    <Trash2 className="h-3 w-3" />
                  </button>
                </span>
              ))}
            </div>

            <div className="flex gap-2 pt-2">
              <input
                type="text"
                placeholder="Lägg till ord (t.ex. 'reklamationsnämnden')..."
                value={newKeyword}
                onChange={(e) => setNewKeyword(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleAddKeyword()}
                className="flex-1 text-xs border border-[#e5e5dd] rounded-xl px-3 py-2 outline-none focus:border-[#4d5139]"
              />
              <button
                onClick={handleAddKeyword}
                className="bg-stone-800 text-white text-xs font-bold px-4 py-2 rounded-xl hover:bg-black cursor-pointer"
              >
                + Lägg till
              </button>
            </div>
          </div>

          {/* IF-THEN Rules Card */}
          <div className="bg-white rounded-3xl border border-[#e5e5dd] p-6 space-y-4 shadow-xs">
            <h4 className="font-bold text-sm text-[#2a2c1e] flex items-center gap-2">
              <Layers className="h-4 w-4 text-[#4d5139]" />
              Gorgias IF-THEN Auto-Routing & Taggning
            </h4>

            <div className="space-y-3">
              {guardrails.autoAssignRules?.map((rule: any) => (
                <div key={rule.id} className="p-3.5 bg-[#fcfcf9] border border-[#e5e5dd] rounded-2xl flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div>
                    <span className="font-bold text-stone-900 block">{rule.name}</span>
                    <span className="text-[11px] text-stone-500">
                      IF innehåller: <span className="font-mono text-[#4d5139]">{rule.ifContains?.join(", ")}</span>
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="bg-indigo-50 border border-indigo-200 text-indigo-800 font-bold px-2.5 py-0.5 rounded-lg text-[10px]">
                      Tilldela: {rule.target}
                    </span>
                    <button onClick={() => handleRemoveRule(rule.id)} className="text-stone-400 hover:text-rose-600 cursor-pointer">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Add new Rule form */}
            <div className="p-4 bg-stone-50 border border-dashed border-[#e5e5dd] rounded-2xl space-y-3 pt-3">
              <span className="text-xs font-bold text-stone-700 block uppercase tracking-wider">Skapa Ny IF-THEN Regel</span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                <input
                  type="text"
                  placeholder="Regelnamn (t.ex. 'Lagerfrågor')"
                  value={newRuleName}
                  onChange={(e) => setNewRuleName(e.target.value)}
                  className="border border-[#e5e5dd] bg-white rounded-xl px-3 py-1.5 outline-none"
                />
                <input
                  type="text"
                  placeholder="Sökord komma-separerade (t.ex. 'leverans, kolli')"
                  value={newRuleKeywords}
                  onChange={(e) => setNewRuleKeywords(e.target.value)}
                  className="border border-[#e5e5dd] bg-white rounded-xl px-3 py-1.5 outline-none"
                />
              </div>

              <div className="flex justify-between items-center gap-2">
                <select
                  value={newRuleTarget}
                  onChange={(e) => setNewRuleTarget(e.target.value)}
                  className="border border-[#e5e5dd] bg-white text-xs font-bold rounded-xl px-3 py-1.5 outline-none"
                >
                  <option value="Sara (Reklamation)">Sara (Reklamation)</option>
                  <option value="Erik (Lager & Logistik)">Erik (Lager)</option>
                  <option value="Christian (Support)">Christian (Support)</option>
                </select>

                <button
                  onClick={handleAddRule}
                  className="bg-[#4d5139] text-white text-xs font-bold px-4 py-2 rounded-xl hover:bg-[#3d412d] cursor-pointer"
                >
                  + Spara Regel
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: AI Simulation Engine (col-span-5) */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-[#fcfcf9] rounded-3xl border border-[#e5e5dd] p-6 space-y-4 shadow-xs">
            <div className="flex items-center gap-2 text-[#4d5139]">
              <Play className="h-5 w-5" />
              <h4 className="font-bold text-sm text-[#2a2c1e]">AI Simulation Engine</h4>
            </div>
            <p className="text-xs text-stone-600 leading-relaxed">
              Testa hur dina AI Guardrails reagerar på en skarp kundfråga i sanbox-miljö innan du släpper lös regeln i produktion.
            </p>

            <div className="space-y-2">
              <label className="text-[11px] font-bold text-stone-600 uppercase">Testfråga / Kundmail</label>
              <textarea
                rows={5}
                value={simQuery}
                onChange={(e) => setSimQuery(e.target.value)}
                className="w-full text-xs border border-[#e5e5dd] bg-white rounded-2xl p-3 outline-none focus:border-[#4d5139]"
              />
            </div>

            <button
              onClick={handleRunSimulation}
              disabled={simulating || !simQuery.trim()}
              className="w-full py-3 bg-[#4d5139] hover:bg-[#3d412d] disabled:opacity-50 text-white rounded-2xl text-xs font-bold flex items-center justify-center gap-2 shadow-xs cursor-pointer"
            >
              <Sparkles className="h-4 w-4" />
              <span>{simulating ? "Kör Guardrail-analys..." : "KÖR AI SIMULERINGSTEST"}</span>
            </button>

            {/* Test Simulation Results */}
            {simResult && (
              <div className="p-4 bg-white border border-[#e5e5dd] rounded-2xl space-y-3 text-xs font-sans">
                <div className="flex justify-between items-center border-b border-[#e5e5dd] pb-2">
                  <span className="font-bold text-stone-800">Simulerat Resultat</span>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold font-mono uppercase ${simResult.canAutoHandle ? "bg-emerald-100 text-emerald-800" : "bg-rose-100 text-rose-800"}`}>
                    {simResult.canAutoHandle ? "Kan hanteras autonomt" : "ESKALERAS TILL MÄNNISKA"}
                  </span>
                </div>

                {simResult.escalationReason && (
                  <div className="p-2.5 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl text-[11px] font-semibold">
                    Anledning: {simResult.escalationReason}
                  </div>
                )}

                <div className="space-y-1">
                  <span className="text-[10px] text-stone-400 uppercase font-bold block">Föreslagen Åtgärd</span>
                  <p className="font-semibold text-stone-800">{simResult.proposedAction}</p>
                </div>

                <div className="space-y-1">
                  <span className="text-[10px] text-stone-400 uppercase font-bold block">Genererat AI-Svar</span>
                  <p className="p-3 bg-stone-50 border border-stone-200 rounded-xl text-stone-700 font-sans italic text-[11px] leading-relaxed">
                    "{simResult.suggestedResponseText}"
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
