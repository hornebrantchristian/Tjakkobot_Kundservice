import React, { useState, useEffect } from "react";
import {
  BarChart3, TrendingUp, DollarSign, Clock, ShieldCheck,
  CheckCircle2, AlertTriangle, Download, Sparkles, PieChart,
  Users, MessageSquare, Mail, RefreshCw, Zap, ArrowUpRight
} from "lucide-react";

interface SupportAnalyticsViewProps {
  onRefresh?: () => void;
}

export default function SupportAnalyticsView({ onRefresh }: SupportAnalyticsViewProps) {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/support/analytics");
      if (res.ok) {
        const json = await res.json();
        setData(json);
      }
    } catch (err) {
      console.error("Failed to load analytics:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleExportCSV = () => {
    if (!data) return;
    const csvContent =
      "data:text/csv;charset=utf-8," +
      "Kategori,Värde\n" +
      `Totalt antal ärenden,${data.totalTickets}\n` +
      `AI-deflekterade (Autonoma),${data.deflectedTickets}\n` +
      `Mänskliga ärenden,${data.humanTickets}\n` +
      `Deflektionsgrad (%),${data.deflectionRatePercent}%\n` +
      `Nettobesparing (SEK),${data.totalCostSavedSek} kr\n` +
      `Genomsnittlig svarstid,${data.avgResponseTimeMinutes} min\n` +
      `CSAT Nöjdhetsgrad,${data.csatScore} / 5.0\n`;

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `tjakko_support_analytics_${new Date().toISOString().split("T")[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (loading) {
    return (
      <div className="bg-white rounded-3xl border border-[#e5e5dd] p-12 text-center space-y-3 font-sans">
        <RefreshCw className="h-8 w-8 text-[#4d5139] animate-spin mx-auto" />
        <p className="text-sm font-bold text-stone-700">Beräknar Support P&L och Gorgias ROI-analys...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 font-sans">
      {/* Top Banner & Export */}
      <div className="bg-white rounded-3xl border border-[#e5e5dd] shadow-xs p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <div className="p-2 bg-[#4d5139]/10 rounded-2xl text-[#4d5139]">
              <BarChart3 className="h-5 w-5" />
            </div>
            <h3 className="font-bold text-lg text-[#2a2c1e]">Support P&L & Deflektions-Analytics</h3>
          </div>
          <p className="text-xs text-stone-500 mt-1 max-w-xl leading-relaxed">
            Realtidsöversikt över AI-agentens kostnadsbesparingar, svarstider, nöjdhetsgrad (CSAT) och kanalmix för Tjåkko Kundservice.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={fetchAnalytics}
            className="p-2.5 border border-[#e5e5dd] rounded-xl text-stone-600 hover:bg-stone-50 transition cursor-pointer"
            title="Uppdatera mätvärden"
          >
            <RefreshCw className="h-4 w-4" />
          </button>
          
          <button
            onClick={handleExportCSV}
            className="bg-[#4d5139] hover:bg-[#3d412d] text-white text-xs font-bold px-4 py-2.5 rounded-xl transition flex items-center gap-2 shadow-xs cursor-pointer"
          >
            <Download className="h-4 w-4" />
            <span>Exportera Rapport (CSV)</span>
          </button>
        </div>
      </div>

      {/* KPI Highlight Grid (Gorgias / Freshdesk ROI style) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Cost Savings Card */}
        <div className="bg-emerald-50/70 border border-emerald-200/80 rounded-3xl p-5 space-y-2">
          <div className="flex justify-between items-center text-emerald-800">
            <span className="text-[11px] font-bold uppercase tracking-wider">Nettobesparing (Support P&L)</span>
            <DollarSign className="h-4 w-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-extrabold text-emerald-950 tracking-tight">
            +{data?.totalCostSavedSek?.toLocaleString()} SEK
          </div>
          <p className="text-[10px] text-emerald-700 font-medium">
            Jämfört med mänsklig agent (~85 kr/ärende vs AI ~9,50 kr).
          </p>
        </div>

        {/* Deflection Rate */}
        <div className="bg-white border border-[#e5e5dd] rounded-3xl p-5 space-y-2 shadow-xs">
          <div className="flex justify-between items-center text-stone-500">
            <span className="text-[11px] font-bold uppercase tracking-wider">AI Deflektionsgrad</span>
            <Zap className="h-4 w-4 text-[#4d5139]" />
          </div>
          <div className="text-2xl font-extrabold text-[#2a2c1e] tracking-tight">
            {data?.deflectionRatePercent}%
          </div>
          <div className="w-full bg-stone-100 rounded-full h-1.5 overflow-hidden">
            <div
              className="bg-[#4d5139] h-full rounded-full transition-all duration-500"
              style={{ width: `${data?.deflectionRatePercent}%` }}
            ></div>
          </div>
        </div>

        {/* Average Response Time */}
        <div className="bg-white border border-[#e5e5dd] rounded-3xl p-5 space-y-2 shadow-xs">
          <div className="flex justify-between items-center text-stone-500">
            <span className="text-[11px] font-bold uppercase tracking-wider">Snittsvarstid (SLA)</span>
            <Clock className="h-4 w-4 text-stone-500" />
          </div>
          <div className="text-2xl font-extrabold text-[#2a2c1e] tracking-tight flex items-baseline gap-1.5">
            <span>{data?.avgResponseTimeMinutes} min</span>
            <span className="text-xs text-emerald-600 font-bold">-99.7% vs bransch</span>
          </div>
          <p className="text-[10px] text-stone-500">Branschsnitt e-post: 24 timmar.</p>
        </div>

        {/* CSAT Score */}
        <div className="bg-white border border-[#e5e5dd] rounded-3xl p-5 space-y-2 shadow-xs">
          <div className="flex justify-between items-center text-stone-500">
            <span className="text-[11px] font-bold uppercase tracking-wider">CSAT Kundnöjdhet</span>
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-extrabold text-[#2a2c1e] tracking-tight flex items-baseline gap-1">
            <span>{data?.csatScore}</span>
            <span className="text-xs text-stone-400 font-normal">/ 5.0</span>
          </div>
          <p className="text-[10px] text-stone-500">Baserat på {data?.csatTotalVotes} utskickade enkäter.</p>
        </div>
      </div>

      {/* Analytics Breakdown Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Channel Breakdown Card */}
        <div className="bg-white rounded-3xl border border-[#e5e5dd] p-6 space-y-4 shadow-xs">
          <div className="flex justify-between items-center">
            <h4 className="font-bold text-sm text-[#2a2c1e] flex items-center gap-2">
              <PieChart className="h-4 w-4 text-[#4d5139]" />
              Kanalvolym & Omnikanalmix
            </h4>
            <span className="text-[10px] font-mono text-stone-400">Totalt {data?.totalTickets} ärenden</span>
          </div>

          <div className="space-y-3">
            {data?.channelBreakdown?.map((channel: any, idx: number) => (
              <div key={idx} className="space-y-1">
                <div className="flex justify-between text-xs font-semibold text-stone-700">
                  <span>{channel.name}</span>
                  <span>{channel.count} st ({channel.percent}%)</span>
                </div>
                <div className="w-full bg-stone-100 rounded-full h-2 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{ width: `${channel.percent}%`, backgroundColor: channel.color }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Intent Deflection Breakdown */}
        <div className="bg-white rounded-3xl border border-[#e5e5dd] p-6 space-y-4 shadow-xs">
          <div className="flex justify-between items-center">
            <h4 className="font-bold text-sm text-[#2a2c1e] flex items-center gap-2">
              <Zap className="h-4 w-4 text-[#4d5139]" />
              Automation per Intent Category
            </h4>
            <span className="text-[10px] font-mono text-emerald-700 font-bold">Autonom Lösning</span>
          </div>

          <div className="space-y-2.5">
            {data?.intentBreakdown?.map((intent: any, idx: number) => (
              <div key={idx} className="p-3 bg-[#fcfcf9] border border-[#e5e5dd] rounded-2xl flex items-center justify-between text-xs font-sans">
                <div>
                  <span className="font-bold text-stone-800 block">{intent.category}</span>
                  <span className="text-[10px] text-stone-400">{intent.count} inkomna ärenden</span>
                </div>
                <span className="px-2.5 py-1 bg-emerald-100 text-emerald-800 font-mono font-bold text-[11px] rounded-lg border border-emerald-200">
                  {intent.deflection}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
