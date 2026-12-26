import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  ShoppingBag, Zap, Shield, Truck, Package, Clock, Sparkles, 
  Layers, Mail, AlertCircle, CheckCircle, Info, Ruler 
} from "lucide-react";
import { Product } from "../types";
import BrandLogisticsManager from "./BrandLogisticsManager";
import SizeAdvisorModal from "./SizeAdvisorModal";

export default function ProductCatalog() {
  const [activeCatalogView, setActiveCatalogView] = useState<"catalog" | "logistics">("catalog");
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isSizeAdvisorOpen, setIsSizeAdvisorOpen] = useState(false);


  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/products");
      const data = await response.json();
      setProducts(data);
      if (data.length > 0) {
        setSelectedProduct(data[0]); // default select first
      }
    } catch (err) {
      console.error("Error fetching products:", err);
    } finally {
      setLoading(false);
    }
  };

  // Helper to determine brand delivery details
  const getProductLogisticsMeta = (name: string, category: string) => {
    const lower = name.toLowerCase();
    if (lower.includes("samelin") || lower.includes("m77") || lower.includes("tarkovsky")) {
      return {
        brand: "Samelin",
        hub: "Direkt från fabriken i Estland",
        delivery: "2–4 arbetsdagar",
        coShip: "Separat sändning (ej samfrakt med Tjåkko)",
        upsell: "M77 Innersocka",
        tagColor: "bg-amber-100 text-amber-800 border-amber-200",
        note: "99% skickas direkt från fabriken i Estland. Vid köp av M77 kängor rekommenderas M77 innersocka. Skovård erbjuds separat pga dubbla returadresser."
      };
    }
    if (lower.includes("saltic")) {
      return {
        brand: "Saltic",
        hub: "Saltic Fabrik (Made-to-Order)",
        delivery: "4–7 veckor",
        coShip: "Samfraktas från Tjåkko efter inleverans",
        upsell: "Ekologiskt Skovax & Tåstrumpor",
        tagColor: "bg-purple-100 text-purple-800 border-purple-200",
        note: "Handtillverkas efter lagd order i fabriken. 6-veckors 'Keep Warm' e-postflöde håller kunden uppdaterad under tillverkningstiden."
      };
    }
    if (lower.includes("shapen")) {
      return {
        brand: "Shapen",
        hub: "Shapen Leverantörslager / Tjåkko",
        delivery: "14–16 arbetsdagar (om ej i lokalt lager)",
        coShip: "Samfraktas från Tjåkko",
        upsell: "Pedag Protector XXL Impregnering",
        tagColor: "bg-blue-100 text-blue-800 border-blue-200",
        note: "Långsam leverantörsleverans (ca 2 veckor till Tjåkko + 2 dgr till kund). Om i lager på Tjåkko: 1–2 dgr."
      };
    }
    if (lower.includes("be lenka") || lower.includes("barebarics") || lower.includes("skinners")) {
      return {
        brand: "Be Lenka Group",
        hub: "Be Lenka Fjärrlager / Tjåkko",
        delivery: "10 arbetsdagar (om ej i lokalt lager)",
        coShip: "Samfraktas från Tjåkko",
        upsell: "Barfotasulor & Merino Tåstrumpor",
        tagColor: "bg-emerald-100 text-emerald-800 border-emerald-200",
        note: "Tar ca 8 dagar till Tjåkko + 2 dagar till kund om ej i lokalt lager. Snabb 1-2 dgr om i lager på Tjåkko."
      };
    }
    if (lower.includes("baak")) {
      return {
        brand: "BAAK",
        hub: "BAAK Centrallager / Tjåkko",
        delivery: "8 arbetsdagar (om ej i lokalt lager)",
        coShip: "Samfraktas från Tjåkko",
        upsell: "Arbetssockor & Lädervård",
        tagColor: "bg-stone-100 text-stone-800 border-stone-200",
        note: "Vanligtvis 6 dagar till Tjåkko + 2 dagar till kund."
      };
    }
    if (lower.includes("oddlysocks") || lower.includes("keen") || lower.includes("omaking")) {
      return {
        brand: name.split(" ")[0] || "TJÅKKO",
        hub: "TJÅKKO Huvudlager (Alltid lokalt)",
        delivery: "1–2 arbetsdagar (skickas nästa vardag)",
        coShip: "100% Samfraktbart med alla varor",
        upsell: "Ullsulor & Skovax",
        tagColor: "bg-green-100 text-green-800 border-green-200",
        note: "Lagerförs ALLTID och ENDAST på TJÅKKO lokalt lager."
      };
    }
    return {
      brand: "Tjåkko Partners",
      hub: "TJÅKKO / Fjärrlager",
      delivery: "1–2 dgr (Tjåkko) / 5–7 dgr (Fjärr)",
      coShip: "Samfraktbart",
      upsell: "Skovård",
      tagColor: "bg-stone-100 text-stone-800 border-stone-200",
      note: "Skickas från Tjåkko lokalt lager eller externt centrallager."
    };
  };

  return (
    <div className="bg-white rounded-3xl border border-natural-border shadow-md overflow-hidden p-6 space-y-6">
      {/* Top Header & View Switcher */}
      <div className="border-b border-natural-border pb-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <ShoppingBag className="h-6 w-6 text-natural-primary" />
            <h2 className="font-sans font-extrabold text-xl text-natural-text-heading tracking-tight">
              Lagersaldo, Leveranstider & Multi-Hub Logistik
            </h2>
          </div>
          <p className="text-xs text-natural-text-secondary mt-1">
            Realtidsöversikt över skosortiment, lagerplatser (TJÅKKO vs Fabrik/Fjärr) och förväntade leveranstider per märke.
          </p>
        </div>

        {/* View Toggle Tabs */}
        <div className="flex items-center gap-1.5 bg-natural-card/70 p-1.5 rounded-2xl border border-natural-border self-start lg:self-auto">
          <button
            type="button"
            onClick={() => setActiveCatalogView("catalog")}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 cursor-pointer ${
              activeCatalogView === "catalog"
                ? "bg-white text-natural-primary shadow-xs border border-natural-border/80"
                : "text-natural-text-secondary hover:text-natural-text-heading"
            }`}
          >
            <Package className="h-4 w-4" />
            <span>Skosortiment & Saldo</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveCatalogView("logistics")}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 cursor-pointer ${
              activeCatalogView === "logistics"
                ? "bg-white text-natural-primary shadow-xs border border-natural-border/80"
                : "text-natural-text-secondary hover:text-natural-text-heading"
            }`}
          >
            <Truck className="h-4 w-4 text-natural-primary" />
            <span>Leveranstider & 'Keep Warm' per Märke</span>
            <span className="h-2 w-2 rounded-full bg-natural-primary animate-pulse"></span>
          </button>
        </div>
      </div>

      {/* VIEW 1: SHOE CATALOG & REAL-TIME STOCK */}
      {activeCatalogView === "catalog" && (
        <div className="space-y-6">
          {/* Quick Shipping Guide Pill Bar */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="p-3 rounded-2xl bg-emerald-50/60 border border-emerald-200 text-emerald-950 flex items-center gap-2.5">
              <Zap className="h-4 w-4 text-emerald-700 shrink-0" />
              <div className="text-xs">
                <span className="font-bold block text-emerald-900">TJÅKKO Huvudlager</span>
                <span className="text-[11px] text-emerald-800">Skickas nästa vardag (1–2 dgr)</span>
              </div>
            </div>

            <div className="p-3 rounded-2xl bg-amber-50/60 border border-amber-200 text-amber-950 flex items-center gap-2.5">
              <Truck className="h-4 w-4 text-amber-700 shrink-0" />
              <div className="text-xs">
                <span className="font-bold block text-amber-900">Samelin (Fabriken i Estland)</span>
                <span className="text-[11px] text-amber-800">Direkt från fabrik (2–4 dgr)</span>
              </div>
            </div>

            <div className="p-3 rounded-2xl bg-purple-50/60 border border-purple-200 text-purple-950 flex items-center gap-2.5">
              <Clock className="h-4 w-4 text-purple-700 shrink-0" />
              <div className="text-xs">
                <span className="font-bold block text-purple-900">Saltic (Made-to-Order)</span>
                <span className="text-[11px] text-purple-800">4–7 v med 6v 'Keep Warm' flöde</span>
              </div>
            </div>
          </div>

          {loading ? (
            <div className="flex justify-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-natural-primary"></div>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              {/* Shoe List */}
              <div className="lg:col-span-5 space-y-3 max-h-[560px] overflow-y-auto pr-2">
                {products.map((prod, idx) => {
                  const meta = getProductLogisticsMeta(prod.name, prod.category);
                  const isSelected = selectedProduct?.id === prod.id;

                  return (
                    <button
                      key={`${prod.id || prod.handle}-${idx}`}
                      onClick={() => setSelectedProduct(prod)}
                      className={`w-full p-3.5 rounded-2xl border text-left flex gap-3.5 transition outline-none cursor-pointer ${
                        isSelected
                          ? "border-natural-primary bg-natural-primary/5 shadow-sm ring-1 ring-natural-primary/20"
                          : "border-natural-border/80 hover:bg-natural-card/40"
                      }`}
                    >
                      <img
                        src={prod.image}
                        alt={prod.name}
                        referrerPolicy="no-referrer"
                        className="w-16 h-16 object-cover rounded-xl border border-natural-border-muted shadow-3xs shrink-0 bg-white"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="text-[9px] uppercase font-mono font-bold tracking-wider text-natural-text-muted bg-natural-card px-1.5 py-0.5 rounded">
                            {prod.category}
                          </span>
                          <span className={`text-[9px] font-mono font-bold px-1.5 py-0.5 rounded border ${meta.tagColor}`}>
                            {meta.brand}
                          </span>
                        </div>
                        <h4 className="font-sans font-bold text-sm text-natural-text-heading truncate mt-1">
                          {prod.name}
                        </h4>
                        <div className="flex items-center justify-between mt-1">
                          <p className="text-xs text-natural-text-dark font-semibold font-mono">{prod.price} kr</p>
                          <span className="text-[10px] text-natural-text-muted font-sans flex items-center gap-1">
                            <Clock className="h-2.5 w-2.5" />
                            {meta.delivery}
                          </span>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Active Shoe Details Panel */}
              <div className="lg:col-span-7">
                {selectedProduct ? (
                  <motion.div
                    key={selectedProduct.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="border border-natural-border rounded-3xl p-6 bg-natural-aside/40 space-y-5"
                  >
                    <div className="flex flex-col sm:flex-row gap-5">
                      <img
                        src={selectedProduct.image}
                        alt={selectedProduct.name}
                        referrerPolicy="no-referrer"
                        className="w-full sm:w-44 h-44 object-cover rounded-2xl border border-natural-border shadow-3xs shrink-0 bg-white"
                      />
                      <div className="space-y-2 flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-xs uppercase font-mono tracking-wider font-bold text-natural-primary">
                            {selectedProduct.category}
                          </span>
                          {selectedProduct.handle && (
                            <span className="text-[10px] font-mono text-natural-text-muted">
                              #{selectedProduct.handle}
                            </span>
                          )}
                        </div>
                        <h3 className="font-sans font-extrabold text-natural-text-heading text-xl leading-snug">
                          {selectedProduct.name}
                        </h3>
                        <p className="text-natural-text-dark font-mono font-extrabold text-lg">
                          {selectedProduct.price} SEK
                        </p>
                        <p className="text-xs text-natural-text-secondary leading-relaxed font-sans line-clamp-3">
                          {selectedProduct.description}
                        </p>

                        {/* Technical Shoe Geometry Badges */}
                        <div className="flex flex-wrap items-center gap-1.5 pt-1">
                          {selectedProduct.dropMm !== undefined && (
                            <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-lg border ${
                              selectedProduct.dropMm === 0
                                ? "bg-emerald-50 text-emerald-900 border-emerald-300"
                                : "bg-amber-50 text-amber-900 border-amber-300"
                            }`}>
                              Drop: {selectedProduct.dropMm} mm {selectedProduct.dropMm === 0 ? "(Zero-Drop)" : "(Klassisk klack)"}
                            </span>
                          )}
                          {selectedProduct.dropMm === 0 ? (
                            selectedProduct.soleThicknessMm !== undefined && (
                              <span className="text-[10px] font-mono text-natural-text-dark bg-white px-2 py-0.5 rounded-lg border border-natural-border">
                                Sultjocklek: {selectedProduct.soleThicknessMm} mm
                              </span>
                            )
                          ) : (
                            <>
                              {selectedProduct.heelHeightMm !== undefined && (
                                <span className="text-[10px] font-mono text-natural-text-dark bg-white px-2 py-0.5 rounded-lg border border-natural-border">
                                  Klackhöjd: {selectedProduct.heelHeightMm} mm
                                </span>
                              )}
                              {selectedProduct.soleThicknessMm !== undefined && (
                                <span className="text-[10px] font-mono text-natural-text-dark bg-white px-2 py-0.5 rounded-lg border border-natural-border">
                                  Sula fram: {selectedProduct.soleThicknessMm} mm
                                </span>
                              )}
                            </>
                          )}
                          {selectedProduct.materialDescription && (
                            <span className="text-[10px] text-natural-text-secondary bg-natural-card px-2 py-0.5 rounded-lg border border-natural-border">
                              {selectedProduct.materialDescription}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Logistics & Hub Intelligence Box for this shoe */}
                    {(() => {
                      const meta = getProductLogisticsMeta(selectedProduct.name, selectedProduct.category);
                      return (
                        <div className="p-4 rounded-2xl bg-white border border-natural-border shadow-3xs space-y-2.5">
                          <div className="flex items-center justify-between flex-wrap gap-2">
                            <span className="text-xs font-bold text-natural-text-heading flex items-center gap-1.5">
                              <Truck className="h-4 w-4 text-natural-primary" />
                              Logistikprofil: {meta.brand}
                            </span>
                            <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded border ${meta.tagColor}`}>
                              {meta.hub}
                            </span>
                          </div>

                          <p className="text-xs text-natural-text-secondary leading-relaxed">
                            {meta.note}
                          </p>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2 border-t border-natural-border/50 text-[11px]">
                            <div className="flex items-center gap-1.5 text-natural-text-dark">
                              <Layers className="h-3.5 w-3.5 text-blue-600 shrink-0" />
                              <span>{meta.coShip}</span>
                            </div>
                            <div className="flex items-center gap-1.5 text-emerald-800 font-medium">
                              <Sparkles className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                              <span>Mersälj: {meta.upsell}</span>
                            </div>
                          </div>
                        </div>
                      );
                    })()}

                    {/* Size Advisor Modal Trigger Link */}
                    <div className="p-3.5 rounded-2xl bg-emerald-50/80 border border-emerald-300/80 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        <div className="h-8 w-8 rounded-xl bg-emerald-700 text-white flex items-center justify-center shrink-0 shadow-3xs">
                          <Ruler className="h-4 w-4" />
                        </div>
                        <div>
                          <div className="text-xs font-bold text-emerald-950">Osäker på storlek för denna modell?</div>
                          <div className="text-[11px] text-emerald-800">Öppna storleksväljaren med linjal, tåbox-analys och AI-guide</div>
                        </div>
                      </div>

                      <button
                        onClick={() => setIsSizeAdvisorOpen(true)}
                        className="bg-natural-primary hover:bg-natural-primary-hover text-white text-xs font-bold px-3.5 py-2 rounded-xl flex items-center gap-1.5 shadow-3xs transition cursor-pointer shrink-0"
                      >
                        <Sparkles className="h-3.5 w-3.5" />
                        <span>Öppna Storleksguide</span>
                      </button>
                    </div>

                    {/* Size Grid & Stock Mapping */}
                    <div className="pt-2 border-t border-natural-border/60">
                      <div className="flex items-center justify-between mb-3">
                        <h4 className="font-sans font-bold text-xs text-natural-text-heading uppercase tracking-wide">
                          Storlek & Lagersaldo per Lagerplats
                        </h4>
                        <span className="text-[10px] font-mono text-natural-text-muted">
                          Realtidsuppkoppling
                        </span>
                      </div>


                      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
                        {selectedProduct.inventory.map((inv, i) => {
                          const isOutOfStock = inv.stock === 0;
                          const isTjakko = inv.location === "TJÅKKO";

                          return (
                            <div
                              key={i}
                              className={`p-3 rounded-xl border text-center font-sans transition flex flex-col justify-between ${
                                isOutOfStock
                                  ? "bg-natural-card/55 border-natural-border text-natural-text-muted/60 opacity-60"
                                  : isTjakko
                                  ? "bg-natural-primary/5 border-natural-primary/25 text-natural-primary"
                                  : "bg-amber-50/40 border-amber-200 text-natural-text-dark"
                              }`}
                            >
                              <div className="font-mono font-bold text-sm">Stl {inv.size}</div>
                              <div className="mt-1">
                                {isOutOfStock ? (
                                  <span className="text-[10px] text-red-600 font-semibold font-sans">Slut</span>
                                ) : (
                                  <div className="flex flex-col items-center">
                                    <span className="text-xs font-semibold font-mono">{inv.stock} st i lager</span>
                                    <span
                                      className={`text-[9px] font-semibold mt-1 px-1.5 py-0.5 rounded-full flex items-center gap-0.5 ${
                                        isTjakko
                                          ? "bg-natural-primary/10 text-natural-primary"
                                          : "bg-amber-100 text-amber-800"
                                      }`}
                                    >
                                      {isTjakko ? (
                                        <>
                                          <Zap className="h-2.5 w-2.5 fill-natural-primary stroke-none" />
                                          Tjåkko 1–2d
                                        </>
                                      ) : (
                                        <>
                                          <Package className="h-2.5 w-2.5 text-amber-700" />
                                          Fjärr / Fabrik
                                        </>
                                      )}
                                    </span>
                                  </div>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Returnflows info */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-natural-border/60 text-xs text-natural-text-muted font-sans">
                      <div className="flex items-center gap-2 bg-white p-3 rounded-xl border border-natural-border/60">
                        <Shield className="h-4 w-4 text-natural-primary shrink-0" />
                        <span>30 dagars fri bytesrätt via tjakko.returnflows.com</span>
                      </div>
                      <div className="flex items-center gap-2 bg-white p-3 rounded-xl border border-natural-border/60">
                        <Truck className="h-4 w-4 text-natural-text-muted shrink-0" />
                        <span>Fri frakt vid storleksbyten</span>
                      </div>
                    </div>
                  </motion.div>
                ) : (
                  <div className="h-full flex items-center justify-center border border-dashed border-natural-border rounded-3xl p-12 text-natural-text-muted text-xs">
                    Välj en sko i listan till vänster för att se lagerstatus och logistikinformation.
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* VIEW 2: DEDICATED BRAND LOGISTICS MANAGER */}
      {activeCatalogView === "logistics" && (
        <BrandLogisticsManager />
      )}

      {/* Lightbox / Modal for Size Advisor */}
      <SizeAdvisorModal
        isOpen={isSizeAdvisorOpen}
        onClose={() => setIsSizeAdvisorOpen(false)}
        initialShoeHandle={selectedProduct?.handle || "shapen-vibin-veganska-unisex-sneakers"}
      />
    </div>
  );
}

