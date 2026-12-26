import React, { useState, useEffect } from "react";
import {
  Ruler,
  Sparkles,
  ShoppingBag,
  Eye,
  Code,
  Table,
  Check,
  Copy,
  ExternalLink,
  ChevronRight,
  ShieldCheck,
  Info,
  Footprints,
  Layers,
  ArrowUpRight,
  HelpCircle,
  Truck,
  Heart
} from "lucide-react";
import SizeAdvisorModal from "./SizeAdvisorModal";
import { ShoeSizingProfile } from "../types";

export default function SizeAdvisorTab() {
  const [activeSubTab, setActiveSubTab] = useState<"product_preview" | "interactive_sandbox" | "embed_code" | "size_matrix">("product_preview");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeShoeHandle, setActiveShoeHandle] = useState("shapen-vibin-veganska-unisex-sneakers");
  const [selectedSizeOnPage, setSelectedSizeOnPage] = useState<string>("41");
  const [copiedCode, setCopiedCode] = useState(false);
  const [notification, setNotification] = useState<string | null>(null);

  // Shoes data
  const [shoes, setShoes] = useState<ShoeSizingProfile[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/size-advisor/shoes")
      .then(res => res.json())
      .then(data => {
        if (data.shoes) {
          setShoes(data.shoes);
        }
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const currentShoe = shoes.find(s => s.handle === activeShoeHandle) || shoes[0];

  const handleSizeChosenFromModal = (shoe: ShoeSizingProfile, size: string) => {
    setSelectedSizeOnPage(size);
    setActiveShoeHandle(shoe.handle);
    setIsModalOpen(false);
    setNotification(`Storlek ${size} valdes och applicerades på produktsidan för ${shoe.productName}!`);
    setTimeout(() => setNotification(null), 4000);
  };

  const scriptOrigin = typeof window !== "undefined" ? window.location.origin : "https://ais-dev-bbze2u6jft6qgtt2735zjt-21172503001.europe-west1.run.app";
  const scriptUrl = `${scriptOrigin}/scripts/size-advisor-modal.v1.js`;

  const liquidEmbedSnippet = `<!-- 🌲 TJÅKKO STORLEKSCHATT-VÄLJARE / SIZE ADVISOR MODAL -->
<!-- Klistra in i sections/main-product.liquid eller snippets/tjakko-size-advisor.liquid -->

<div class="tjakko-size-advisor-trigger" style="margin: 12px 0 16px 0;">
  <button 
    type="button"
    id="open-tjakko-size-advisor"
    data-tjakko-size-advisor
    data-handle="{{ product.handle }}"
    onclick="window.TjakkoSizeAdvisor && window.TjakkoSizeAdvisor.open({ handle: '{{ product.handle }}', title: '{{ product.title | escape }}' })"
    style="display: inline-flex; align-items: center; gap: 8px; font-size: 13px; font-weight: 600; color: #354238; background: #f0f4f1; border: 1px solid #c8d6cb; padding: 8px 14px; border-radius: 9999px; cursor: pointer; transition: all 0.2s ease;"
    onmouseover="this.style.background='#e2ebe4'"
    onmouseout="this.style.background='#f0f4f1'"
  >
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M21.3 15.3a2.4 2.4 0 0 1 0 3.4l-2.6 2.6a2.4 2.4 0 0 1-3.4 0L2.7 8.7a2.41 2.41 0 0 1 0-3.4l2.6-2.6a2.41 2.41 0 0 1 3.4 0Z"></path>
      <path d="m14.5 12.5 2-2"></path>
      <path d="m11.5 9.5 2-2"></path>
      <path d="m8.5 6.5 2-2"></path>
      <path d="m17.5 15.5 2-2"></path>
    </svg>
    <span>📏 Osäker på storlek? Öppna Storlekschattväljaren</span>
  </button>
</div>

<!-- Ladda Tjåkko Size Advisor Modal Script från din aktiva Tjåkko Agent-portal -->
<script src="${scriptUrl}" async></script>`;

  const copyEmbedCode = () => {
    navigator.clipboard.writeText(liquidEmbedSnippet);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2500);
  };

  return (
    <div className="space-y-6">
      
      {/* 🏷️ INTRO HEADER */}
      <div className="bg-natural-card rounded-3xl border border-natural-border p-6 sm:p-7 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <span className="p-2 rounded-xl bg-natural-primary text-white shadow-3xs">
                <Ruler className="h-5 w-5" />
              </span>
              <h2 className="font-display font-extrabold text-xl sm:text-2xl text-natural-text-heading">
                Renodlad Storlekschattväljare
              </h2>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-mono uppercase font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                Lightbox / Modal
              </span>
            </div>
            <p className="text-xs sm:text-sm text-natural-text-secondary max-w-2xl leading-relaxed">
              En dedikerad funktion som bäddas in som en länk på produktsidan. När kunden klickar öppnas en intuitiv modal med grafiska val, linjal, tåbox-visualisering och AI-storleksguidning.
            </p>
          </div>

          {/* Quick trigger demo button */}
          <button
            onClick={() => setIsModalOpen(true)}
            className="bg-natural-primary hover:bg-natural-primary-hover text-white font-bold py-3 px-5 rounded-2xl text-xs sm:text-sm flex items-center justify-center gap-2 shadow-xs transition cursor-pointer shrink-0"
          >
            <Sparkles className="h-4 w-4" />
            <span>Testa Storleksväljaren (Lightbox)</span>
          </button>
        </div>

        {/* Sub-Tabs */}
        <div className="flex flex-wrap items-center gap-2 mt-6 pt-5 border-t border-natural-border">
          <button
            onClick={() => setActiveSubTab("product_preview")}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer flex items-center gap-2 ${
              activeSubTab === "product_preview"
                ? "bg-natural-primary text-white shadow-3xs"
                : "bg-white border border-natural-border text-natural-text-dark hover:bg-natural-aside"
            }`}
          >
            <Eye className="h-4 w-4" />
            <span>Live Produktsida (Shopify Demo)</span>
          </button>
          
          <button
            onClick={() => setActiveSubTab("interactive_sandbox")}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer flex items-center gap-2 ${
              activeSubTab === "interactive_sandbox"
                ? "bg-natural-primary text-white shadow-3xs"
                : "bg-white border border-natural-border text-natural-text-dark hover:bg-natural-aside"
            }`}
          >
            <Footprints className="h-4 w-4" />
            <span>Inbäddad Arbetsyta (Helskärm)</span>
          </button>

          <button
            onClick={() => setActiveSubTab("embed_code")}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer flex items-center gap-2 ${
              activeSubTab === "embed_code"
                ? "bg-natural-primary text-white shadow-3xs"
                : "bg-white border border-natural-border text-natural-text-dark hover:bg-natural-aside"
            }`}
          >
            <Code className="h-4 w-4" />
            <span>Shopify Inbäddningskod (Liquid)</span>
          </button>

          <button
            onClick={() => setActiveSubTab("size_matrix")}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer flex items-center gap-2 ${
              activeSubTab === "size_matrix"
                ? "bg-natural-primary text-white shadow-3xs"
                : "bg-white border border-natural-border text-natural-text-dark hover:bg-natural-aside"
            }`}
          >
            <Table className="h-4 w-4" />
            <span>Skotabell & Innermått (9 Modeller)</span>
          </button>
        </div>
      </div>

      {/* Notification toast */}
      {notification && (
        <div className="bg-emerald-800 text-white px-5 py-3 rounded-2xl text-xs font-medium shadow-md flex items-center justify-between animate-fade-in">
          <div className="flex items-center gap-2">
            <Check className="h-4 w-4" />
            <span>{notification}</span>
          </div>
          <button onClick={() => setNotification(null)} className="text-white/80 hover:text-white">✕</button>
        </div>
      )}

      {/* ------------------------------------------------------------- */}
      {/* 🛍️ SUB-TAB 1: LIVE PRODUKTSIDA (SHOPIFY DEMO) */}
      {/* ------------------------------------------------------------- */}
      {activeSubTab === "product_preview" && (
        <div className="space-y-4">
          <div className="bg-natural-aside/60 border border-natural-border rounded-2xl px-4 py-3 flex items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2 text-natural-text-secondary">
              <Info className="h-4 w-4 text-natural-primary shrink-0" />
              <span>
                Detta är en interaktiv simulering av hur länken <strong>"📏 Osäker på storlek? Öppna Storlekschattväljaren"</strong> ser ut och fungerar på en riktig produktsida i Shopify.
              </span>
            </div>

            {/* Skobytare */}
            <div className="flex items-center gap-2 shrink-0">
              <span className="font-semibold text-natural-text-muted">Byt produkt:</span>
              <select
                value={activeShoeHandle}
                onChange={(e) => setActiveShoeHandle(e.target.value)}
                className="bg-white border border-natural-border rounded-xl px-3 py-1 text-xs font-medium text-natural-text-dark outline-none cursor-pointer"
              >
                {shoes.map((s, idx) => (
                  <option key={`${s.productId || s.handle}-${idx}`} value={s.handle}>
                    {s.productName}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* MOCK SHOPIFY PRODUCT PAGE */}
          <div className="bg-white rounded-3xl border border-natural-border p-6 sm:p-10 shadow-xs">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
              
              {/* Vänster: Produktbild & Badges */}
              <div className="md:col-span-5 space-y-3">
                <div className="relative aspect-square rounded-2xl overflow-hidden bg-natural-aside border border-natural-border group">
                  <img
                    src={currentShoe?.image || "https://cdn.shopify.com/s/files/1/0795/2400/4163/files/shapen-vibin-white-1.jpg?v=1761138000"}
                    alt={currentShoe?.productName}
                    className="w-full h-full object-cover object-center group-hover:scale-105 transition duration-500"
                  />
                  <div className="absolute top-3 left-3 flex flex-col gap-1.5">
                    {currentShoe?.isVegan && (
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-white/90 backdrop-blur-xs text-emerald-800 border border-emerald-200">
                        🌱 100% Vegansk
                      </span>
                    )}
                    <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-natural-primary text-white">
                      {currentShoe?.category}
                    </span>
                  </div>
                </div>

                {/* Leverans och ursprung */}
                <div className="p-3.5 rounded-xl bg-natural-aside border border-natural-border text-xs space-y-1.5">
                  <div className="flex items-center gap-2 text-natural-text-dark font-semibold">
                    <Truck className="h-3.5 w-3.5 text-natural-primary" />
                    <span>
                      {currentShoe?.productId.includes("samelin") || currentShoe?.productId.includes("tarkovsky")
                        ? "Direkt från fabriken i Estland (2–4 vardagar)"
                        : "Skickas från TJÅKKO Huvudlager (1–2 vardagar)"}
                    </span>
                  </div>
                  <p className="text-[11px] text-natural-text-muted">
                    Fri frakt & 30 dagars öppet köp med fria storleksbyten.
                  </p>
                </div>
              </div>

              {/* Höger: Produktinfo, Storleksväljare & TRIGGER-LÄNK */}
              <div className="md:col-span-7 space-y-5">
                <div>
                  <span className="text-xs font-mono uppercase text-natural-primary font-bold tracking-wider">
                    Tjåkko Footwear
                  </span>
                  <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-natural-text-heading mt-1">
                    {currentShoe?.productName}
                  </h1>
                  <div className="flex items-center gap-3 mt-2">
                    <span className="text-xl font-black text-natural-text-heading">
                      {currentShoe?.price || 1499} SEK
                    </span>
                    <span className="text-xs text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-md font-bold border border-emerald-200">
                      I lager för omgående leverans
                    </span>
                  </div>
                </div>

                <p className="text-xs sm:text-sm text-natural-text-secondary leading-relaxed">
                  {currentShoe?.lastWidthDescription}. Utvecklad för optimal rörelsefrihet, naturlig tåspridning (toe splay) och noll drop (zero-drop) för en frisk och stark fot.
                </p>

                {/* 🌟 HÄR ÄR DEN DEDIKERADE STORLEKSCHATT-TRIGGERN (LÄNK/KNAPP) 🌟 */}
                <div className="bg-emerald-50/80 border-2 border-emerald-300/80 rounded-2xl p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-emerald-950 flex items-center gap-1.5">
                      <Ruler className="h-4 w-4 text-emerald-700" />
                      Hitta din perfekta passform
                    </span>
                    <span className="text-[10px] uppercase font-mono font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded">
                      Rekommenderas
                    </span>
                  </div>
                  
                  <p className="text-xs text-emerald-900 leading-tight">
                    Barfotaskor ska ha ca 8–12 mm marginal framför tårna. Vår interaktiva storlekschattväljare mäter ditt fotmått och väljer exakt rätt storlek.
                  </p>

                  <button
                    onClick={() => setIsModalOpen(true)}
                    className="w-full bg-natural-primary hover:bg-natural-primary-hover text-white font-bold py-2.5 px-4 rounded-xl text-xs flex items-center justify-center gap-2 shadow-xs transition cursor-pointer"
                  >
                    <Sparkles className="h-4 w-4" />
                    <span>📏 Öppna Storlekschattväljaren (Lightbox)</span>
                  </button>
                </div>

                {/* Standard Variantväljare (Visar vald storlek från modalen) */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-natural-text-dark uppercase tracking-wider">
                      Välj Storlek (EU):
                    </label>
                    <span className="text-xs text-natural-text-secondary">
                      Vald: <strong className="text-natural-primary">Stl {selectedSizeOnPage}</strong>
                    </span>
                  </div>

                  <div className="grid grid-cols-4 sm:grid-cols-7 gap-2">
                    {currentShoe?.sizes.map((s) => (
                      <button
                        key={s.size}
                        onClick={() => setSelectedSizeOnPage(s.size)}
                        className={`py-2.5 rounded-xl border text-xs font-bold transition cursor-pointer flex flex-col items-center justify-center ${
                          selectedSizeOnPage === s.size
                            ? "border-natural-primary bg-natural-primary text-white shadow-3xs"
                            : "border-natural-border bg-white text-natural-text-dark hover:bg-natural-aside"
                        }`}
                      >
                        <span>{s.size}</span>
                        <span className={`text-[9px] font-normal font-mono ${selectedSizeOnPage === s.size ? "text-white/80" : "text-natural-text-muted"}`}>
                          {s.innerLengthMm} mm
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Köpknapp */}
                <div className="pt-2">
                  <button
                    onClick={() => {
                      setNotification(`Lade ${currentShoe?.productName} i storlek ${selectedSizeOnPage} i varukorgen!`);
                      setTimeout(() => setNotification(null), 4000);
                    }}
                    className="w-full bg-natural-accent hover:bg-natural-accent-hover text-white font-bold py-3.5 px-6 rounded-2xl text-sm flex items-center justify-center gap-2 shadow-xs transition cursor-pointer"
                  >
                    <ShoppingBag className="h-5 w-5" />
                    <span>Lägg i varukorg (Stl {selectedSizeOnPage}) • {currentShoe?.price || 1499} SEK</span>
                  </button>
                </div>

              </div>

            </div>
          </div>
        </div>
      )}

      {/* ------------------------------------------------------------- */}
      {/* 📱 SUB-TAB 2: INBÄDDAD ARBETSYTA (STANDALONE SANDBOX) */}
      {/* ------------------------------------------------------------- */}
      {activeSubTab === "interactive_sandbox" && (
        <div className="space-y-4">
          <div className="bg-natural-aside/60 border border-natural-border rounded-2xl px-4 py-3 text-xs text-natural-text-secondary flex items-center gap-2">
            <Info className="h-4 w-4 text-natural-primary shrink-0" />
            <span>
              Här körs hela storlekschattväljaren i helskärmsläge så att du kan testa alla grafiska val, linjalen och AI-chatten utan att öppna en modal.
            </span>
          </div>

          <SizeAdvisorModal
            isOpen={true}
            onClose={() => {}}
            isStandaloneTab={true}
            initialShoeHandle={activeShoeHandle}
          />
        </div>
      )}

      {/* ------------------------------------------------------------- */}
      {/* 💻 SUB-TAB 3: SHOPIFY INBÄDDNINGSKOD (LIQUID SNIPPET) */}
      {/* ------------------------------------------------------------- */}
      {activeSubTab === "embed_code" && (
        <div className="space-y-6">
          <div className="bg-natural-card rounded-3xl border border-natural-border p-6 sm:p-8 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-display font-extrabold text-base sm:text-lg text-natural-text-heading">
                  Shopify Liquid / HTML Snippet
                </h3>
                <p className="text-xs text-natural-text-secondary">
                  Klistra in denna kod på din produktsida för att visa länken som öppnar modalen för kunden.
                </p>
              </div>

              <button
                onClick={copyEmbedCode}
                className="bg-natural-primary hover:bg-natural-primary-hover text-white px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-3xs transition cursor-pointer"
              >
                {copiedCode ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                <span>{copiedCode ? "Kopierad!" : "Kopiera kod"}</span>
              </button>
            </div>

            {/* Code block */}
            <div className="relative">
              <pre className="bg-neutral-900 text-emerald-300 font-mono text-xs p-5 rounded-2xl overflow-x-auto border border-neutral-800 leading-relaxed">
                {liquidEmbedSnippet}
              </pre>
            </div>

            {/* Installationsguide */}
            <div className="p-4 rounded-2xl bg-natural-aside border border-natural-border space-y-2 text-xs">
              <h4 className="font-bold text-natural-text-heading flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-emerald-700" />
                Så här installerar du i Shopify:
              </h4>
              <ol className="list-decimal list-inside space-y-1 text-natural-text-secondary leading-relaxed">
                <li>Gå till <strong>Shopify Admin &gt; Webbutik &gt; Teman &gt; Redigera kod</strong>.</li>
                <li>Öppna filen <code>sections/main-product.liquid</code> eller <code>snippets/product-form.liquid</code>.</li>
                <li>Hitta sektionen för storleksväljaren och klistra in koden precis ovanför storleksknapparna.</li>
                <li>Spara! Modalen laddas automatiskt och anpassar sig efter vilken sko kunden tittar på.</li>
              </ol>
            </div>
          </div>
        </div>
      )}

      {/* ------------------------------------------------------------- */}
      {/* 📊 SUB-TAB 4: SKOTABELL & INNERMÅTT */}
      {/* ------------------------------------------------------------- */}
      {activeSubTab === "size_matrix" && (
        <div className="bg-natural-card rounded-3xl border border-natural-border p-6 sm:p-8 shadow-xs space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="font-display font-extrabold text-base sm:text-lg text-natural-text-heading">
                Tjåkko Innermåttsmatris & Lästguide
              </h3>
              <p className="text-xs text-natural-text-secondary">
                Komplett databas över alla 9 skomodeller med exakta millimeter, lästbredd och drop.
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-natural-border bg-natural-aside text-natural-text-heading font-bold">
                  <th className="py-3 px-4">Modell</th>
                  <th className="py-3 px-4">Kategori</th>
                  <th className="py-3 px-4">Läst & Tåbox</th>
                  <th className="py-3 px-4">Drop</th>
                  <th className="py-3 px-4">Sula</th>
                  <th className="py-3 px-4">Storlekar & Innermått</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-natural-border">
                {shoes.map((shoe, idx) => (
                  <tr key={`${shoe.productId || shoe.handle}-${idx}`} className="hover:bg-natural-bg/50 transition">
                    <td className="py-3.5 px-4 font-bold text-natural-text-dark">
                      <div>{shoe.productName}</div>
                      <span className="text-[10px] font-mono text-natural-text-muted">{shoe.handle}</span>
                    </td>
                    <td className="py-3.5 px-4 text-natural-text-secondary">{shoe.category}</td>
                    <td className="py-3.5 px-4 text-natural-text-dark font-medium">{shoe.lastWidthDescription}</td>
                    <td className="py-3.5 px-4 font-mono font-bold text-natural-primary">{shoe.dropMm} mm</td>
                    <td className="py-3.5 px-4 font-mono text-natural-text-secondary">{shoe.soleThicknessMm} mm</td>
                    <td className="py-3.5 px-4">
                      <div className="flex flex-wrap gap-1">
                        {shoe.sizes.map((s, sIdx) => (
                          <span key={`${s.size}-${sIdx}`} className="px-1.5 py-0.5 rounded bg-white border border-natural-border text-[10px] font-mono">
                            <strong>{s.size}:</strong> {s.innerLengthMm}mm
                          </span>
                        ))}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* LIGHTBOX MODAL */}
      <SizeAdvisorModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        initialShoeHandle={activeShoeHandle}
        onSelectSize={handleSizeChosenFromModal}
      />

    </div>
  );
}
