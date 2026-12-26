import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Search, RotateCcw, ArrowRight, Check, Package, Sparkles, RefreshCw, AlertCircle, FileText, Calendar } from "lucide-react";
import { Order, ReturnRequest, ReturnItem } from "../types";

interface ReturnPortalProps {
  preFilledOrderNumber?: string;
  preFilledEmail?: string;
  onClearPreFilled?: () => void;
  onReturnSubmitted?: () => void;
}

export default function ReturnPortal({
  preFilledOrderNumber = "",
  preFilledEmail = "",
  onClearPreFilled,
  onReturnSubmitted,
}: ReturnPortalProps) {
  const [orderNumber, setOrderNumber] = useState(preFilledOrderNumber);
  const [email, setEmail] = useState(preFilledEmail);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeOrder, setActiveOrder] = useState<Order | null>(null);

  // Return wizard state
  const [step, setStep] = useState(1); // 1: Identify, 2: Select Items, 3: Success
  const [selectedItems, setSelectedItems] = useState<{ [key: string]: boolean }>({});
  const [itemReasons, setItemReasons] = useState<{ [key: string]: string }>({});
  const [itemActions, setItemActions] = useState<{ [key: string]: "return" | "exchange" }>({});
  const [itemExchangeSizes, setItemExchangeSizes] = useState<{ [key: string]: string }>({});
  const [generatedReturn, setGeneratedReturn] = useState<ReturnRequest | null>(null);

  // Active track search
  const [trackIdInput, setTrackIdInput] = useState("");
  const [trackResult, setTrackResult] = useState<ReturnRequest | null>(null);
  const [trackError, setTrackError] = useState<string | null>(null);

  // Listen for pre-fill triggers from Chatbot
  useEffect(() => {
    if (preFilledOrderNumber && preFilledEmail) {
      setOrderNumber(preFilledOrderNumber);
      setEmail(preFilledEmail);
      handleFindOrder(preFilledOrderNumber, preFilledEmail);
    }
  }, [preFilledOrderNumber, preFilledEmail]);

  const handleFindOrder = async (oNum: string, mail: string) => {
    if (!oNum.trim() || !mail.trim()) return;
    setLoading(true);
    setError(null);
    setActiveOrder(null);
    setStep(1);

    try {
      const response = await fetch(`/api/orders?orderNumber=${encodeURIComponent(oNum.trim())}&email=${encodeURIComponent(mail.trim())}`);
      const data = await response.json();

      if (data && data.length > 0) {
        setActiveOrder(data[0]);
        // Pre-initialize selection
        const initialSel: { [key: string]: boolean } = {};
        const initialReasons: { [key: string]: string } = {};
        const initialActions: { [key: string]: "return" | "exchange" } = {};
        const initialSizes: { [key: string]: string } = {};

        data[0].items.forEach((item: any) => {
          const key = `${item.productName}-${item.size}`;
          initialSel[key] = false;
          initialReasons[key] = "Fel storlek";
          initialActions[key] = "return";
          initialSizes[key] = (parseInt(item.size) + 1).toString(); // default guess
        });

        setSelectedItems(initialSel);
        setItemReasons(initialReasons);
        setItemActions(initialActions);
        setItemExchangeSizes(initialSizes);
        setStep(2);
      } else {
        setError("Ingen order hittades med det ordernumret och den e-postadressen. Kontrollera stavning och försök igen.");
      }
    } catch (err) {
      setError("Tekniskt fel vid hämtning av order. Försök igen.");
    } finally {
      setLoading(false);
    }
  };

  const handleItemToggle = (key: string) => {
    setSelectedItems((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleReasonChange = (key: string, val: string) => {
    setItemReasons((prev) => ({ ...prev, [key]: val }));
  };

  const handleActionChange = (key: string, val: "return" | "exchange") => {
    setItemActions((prev) => ({ ...prev, [key]: val }));
  };

  const handleExchangeSizeChange = (key: string, val: string) => {
    setItemExchangeSizes((prev) => ({ ...prev, [key]: val }));
  };

  const handleSubmitReturn = async () => {
    if (!activeOrder) return;

    // Filter out only selected items
    const itemsToSubmit: ReturnItem[] = activeOrder.items
      .filter((item) => {
        const key = `${item.productName}-${item.size}`;
        return selectedItems[key];
      })
      .map((item) => {
        const key = `${item.productName}-${item.size}`;
        return {
          productName: item.productName,
          size: item.size,
          quantity: item.quantity,
          reason: itemReasons[key],
          action: itemActions[key],
          exchangeSize: itemActions[key] === "exchange" ? itemExchangeSizes[key] : undefined,
        };
      });

    if (itemsToSubmit.length === 0) {
      setError("Välj minst en produkt som du vill returnera eller byta.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/returns", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderNumber: activeOrder.orderNumber,
          email: activeOrder.email,
          items: itemsToSubmit,
        }),
      });

      if (!response.ok) {
        const errData = await response.json();
        setError(errData.error || "Misslyckades att registrera retur.");
      } else {
        const data = await response.json();
        setGeneratedReturn(data);
        setStep(3);
        if (onReturnSubmitted) onReturnSubmitted();
      }
    } catch (err) {
      setError("Tekniskt fel vid registrering av returen.");
    } finally {
      setLoading(false);
    }
  };

  const handleTrackReturn = async (rId: string) => {
    if (!rId.trim()) return;
    setLoading(true);
    setTrackError(null);
    setTrackResult(null);

    try {
      const response = await fetch(`/api/returns`);
      const allReturns: ReturnRequest[] = await response.json();

      const matched = allReturns.find((r) => r.id.toLowerCase() === rId.trim().toLowerCase());
      if (matched) {
        setTrackResult(matched);
      } else {
        setTrackError("Det finns ingen retur registrerad med detta returnummer.");
      }
    } catch (err) {
      setTrackError("Kunde inte hämta returstatus.");
    } finally {
      setLoading(false);
    }
  };

  const getStatusStepClass = (currentStatus: string, stepName: string) => {
    const statuses = ["Skapad", "Mottagen och granskas", "Godkänd", "Paket Mottaget", "Återbetald", "Byte Skickat"];
    const currentIndex = statuses.indexOf(currentStatus);
    const stepIndices: { [key: string]: number[] } = {
      skapad: [0, 1, 2, 3, 4, 5],
      mottagen: [1, 2, 3, 4, 5],
      godkänd: [2, 3, 4, 5],
      slutförd: [4, 5],
    };

    const isDone = currentIndex >= Math.max(...(stepIndices[stepName] || [0]));
    const isActive = currentStatus === stepName || (stepName === "mottagen" && currentStatus === "Mottagen och granskas");

    if (isDone) return "bg-natural-primary text-white border-natural-primary";
    if (isActive) return "bg-amber-600 text-white border-amber-600 ring-2 ring-amber-200";
    return "bg-natural-aside text-natural-text-muted border-natural-border";
  };

  return (
    <div className="bg-white rounded-2xl border border-natural-border shadow-md overflow-hidden p-6">
      {/* Portal Header */}
      <div className="border-b border-natural-border pb-5 mb-6">
        <div className="flex items-center gap-2">
          <RotateCcw className="h-6 w-6 text-natural-primary" />
          <h2 className="font-sans font-bold text-xl text-natural-text-heading tracking-tight">Retur- & Bytesportal</h2>
        </div>
        <p className="text-sm text-natural-text-secondary mt-1">
          Här kan du snabbt påbörja en retur eller byta storlek på dina Tjåkko-skor. Helt integrerat med vårt lagersystem.
        </p>
      </div>

      {/* Returnflows Redirect Premium Banner */}
      <div className="bg-amber-50 border border-amber-200 p-4 rounded-xl mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-3xs">
        <div className="space-y-1">
          <div className="flex items-center gap-1.5 text-amber-800 font-sans font-bold text-sm">
            <Sparkles className="h-4.5 w-4.5 text-amber-600" />
            <span>Snabbare hantering via Returnflows!</span>
          </div>
          <p className="text-xs text-amber-700 leading-relaxed max-w-2xl">
            Vi har övergått till en separat, automatiserad returportal hos <strong>Returnflows</strong>. För snabbast möjliga hantering, direktutskrift av fraktsedel och automatisk registrering av ditt byte rekommenderar vi att du klickar på knappen nedan:
          </p>
        </div>
        <a 
          href="https://tjakko.returnflows.com" 
          target="_blank" 
          rel="noopener noreferrer"
          className="bg-natural-primary hover:bg-natural-primary-hover transition text-white px-4 py-2 rounded-lg text-xs font-semibold flex items-center gap-1 shrink-0 self-start sm:self-center shadow-xs cursor-pointer"
        >
          <span>Öppna Returnflows Portal</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </a>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left column: Return wizard */}
        <div className="lg:col-span-7 border-r border-natural-border/40 pr-0 lg:pr-8">
          <div className="mb-4">
            <span className="text-xs uppercase tracking-wider font-mono text-natural-text-muted">Steg {step} av 3</span>
            <div className="h-1 w-full bg-natural-aside rounded-full mt-1 overflow-hidden border border-natural-border/30">
              <div
                className="h-full bg-natural-primary transition-all duration-300"
                style={{ width: `${step * 33.3}%` }}
              ></div>
            </div>
          </div>

          <AnimatePresence mode="wait">
            {step === 1 && (
              <motion.div
                key="step1"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                className="space-y-4"
              >
                <h3 className="font-sans font-bold text-natural-text-heading text-base">Hitta din order</h3>
                <p className="text-xs text-natural-text-secondary">
                  Fyll i ditt ordernummer (t.ex. <span className="font-mono bg-natural-card px-1.5 py-0.5 rounded text-natural-text-dark border border-natural-border/60">#5101</span>) och e-postadress för att se dina köpta artiklar.
                </p>

                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-medium text-natural-text-secondary mb-1">Ordernummer</label>
                    <input
                      type="text"
                      placeholder="#5101"
                      value={orderNumber}
                      onChange={(e) => setOrderNumber(e.target.value)}
                      className="w-full text-sm text-natural-text-dark placeholder-natural-text-muted border border-natural-border rounded-lg px-3 py-2 outline-none focus:border-natural-primary focus:ring-1 focus:ring-natural-primary transition bg-natural-bg"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-natural-text-secondary mb-1">E-postadress</label>
                    <input
                      type="email"
                      placeholder="christian.hornebrant@gmail.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full text-sm text-natural-text-dark placeholder-natural-text-muted border border-natural-border rounded-lg px-3 py-2 outline-none focus:border-natural-primary focus:ring-1 focus:ring-natural-primary transition bg-natural-bg"
                    />
                  </div>
                </div>

                {error && (
                  <div className="p-3 bg-red-50 text-red-700 text-xs rounded-lg flex items-start gap-2 border border-red-100">
                    <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                    <span>{error}</span>
                  </div>
                )}

                <button
                  onClick={() => handleFindOrder(orderNumber, email)}
                  disabled={loading || !orderNumber.trim() || !email.trim()}
                  className="w-full py-2.5 px-4 bg-natural-primary text-white rounded-lg font-sans font-semibold text-sm hover:bg-natural-primary-hover transition disabled:opacity-50 flex items-center justify-center gap-1.5 shadow cursor-pointer"
                >
                  {loading ? "Söker..." : "Hämta mina artiklar"}
                  <ArrowRight className="h-4 w-4" />
                </button>
              </motion.div>
            )}

            {step === 2 && activeOrder && (
              <motion.div
                key="step2"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                className="space-y-4"
              >
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="font-sans font-bold text-natural-text-heading text-base">Välj skor att returnera/byta</h3>
                    <p className="text-xs text-natural-text-muted mt-0.5">Order {activeOrder.orderNumber}</p>
                  </div>
                  <button
                    onClick={() => {
                      setStep(1);
                      if (onClearPreFilled) onClearPreFilled();
                    }}
                    className="text-xs text-natural-text-muted hover:text-natural-text-heading border-b border-natural-border-muted cursor-pointer"
                  >
                    Ändra sökning
                  </button>
                </div>

                <div className="space-y-3 max-h-[350px] overflow-y-auto pr-2">
                  {activeOrder.items.map((item, idx) => {
                    const key = `${item.productName}-${item.size}`;
                    const isSelected = selectedItems[key];

                    return (
                      <div
                        key={idx}
                        className={`p-3 rounded-xl border transition ${
                          isSelected ? "border-natural-primary bg-natural-primary/5" : "border-natural-border hover:bg-natural-aside/45"
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <input
                            type="checkbox"
                            checked={isSelected || false}
                            onChange={() => handleItemToggle(key)}
                            className="h-4 w-4 mt-1 rounded text-natural-primary border-natural-border focus:ring-natural-primary cursor-pointer"
                          />
                          <div className="flex-1">
                            <h4 className="font-sans font-bold text-sm text-natural-text-heading">{item.productName}</h4>
                            <p className="text-xs text-natural-text-muted font-mono">Storlek: {item.size} | {item.price} kr</p>

                            {isSelected && (
                              <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: "auto" }}
                                className="mt-3 space-y-3 pt-3 border-t border-natural-border/45"
                              >
                                {/* Return / Exchange toggle */}
                                <div>
                                  <label className="block text-[10px] uppercase font-mono text-natural-text-muted mb-1">Vad vill du göra?</label>
                                  <div className="flex gap-2">
                                    <button
                                      onClick={() => handleActionChange(key, "return")}
                                      className={`flex-1 py-1.5 px-2.5 rounded text-xs font-semibold text-center border transition cursor-pointer ${
                                        itemActions[key] === "return"
                                          ? "bg-natural-primary text-white border-natural-primary"
                                          : "bg-natural-card text-natural-text-secondary border-natural-border"
                                      }`}
                                    >
                                      Återbetalning
                                    </button>
                                    <button
                                      onClick={() => handleActionChange(key, "exchange")}
                                      className={`flex-1 py-1.5 px-2.5 rounded text-xs font-semibold text-center border transition cursor-pointer ${
                                        itemActions[key] === "exchange"
                                          ? "bg-natural-primary text-white border-natural-primary"
                                          : "bg-natural-card text-natural-text-secondary border-natural-border"
                                      }`}
                                    >
                                      Byt storlek
                                    </button>
                                  </div>
                                </div>

                                {/* Reason selector */}
                                <div>
                                  <label className="block text-[10px] uppercase font-mono text-natural-text-muted mb-1">Anledning</label>
                                  <select
                                    value={itemReasons[key]}
                                    onChange={(e) => handleReasonChange(key, e.target.value)}
                                    className="w-full text-xs text-natural-text-dark bg-natural-card border border-natural-border rounded p-1.5 outline-none cursor-pointer"
                                  >
                                    <option value="Fel storlek (för liten)">Fel storlek (för liten)</option>
                                    <option value="Fel storlek (för stor)">Fel storlek (för stor)</option>
                                    <option value="Motsvarade inte förväntningar">Motsvarade inte förväntningar</option>
                                    <option value="Skadad eller felaktig produkt">Skadad eller felaktig produkt</option>
                                    <option value="Fel färg/sko levererades">Fel färg/sko levererades</option>
                                  </select>
                                </div>

                                {/* New Size if Exchange */}
                                {itemActions[key] === "exchange" && (
                                  <div>
                                    <label className="block text-[10px] uppercase font-mono text-natural-text-muted mb-1">Storlek att byta till</label>
                                    <select
                                      value={itemExchangeSizes[key]}
                                      onChange={(e) => handleExchangeSizeChange(key, e.target.value)}
                                      className="w-24 text-xs text-natural-text-dark bg-natural-card border border-natural-border rounded p-1.5 outline-none cursor-pointer"
                                    >
                                      {["36", "37", "38", "39", "40", "41", "42", "43", "44", "45"].map((sz) => (
                                        <option key={sz} value={sz}>
                                          Storlek {sz}
                                        </option>
                                      ))}
                                    </select>
                                    <span className="text-[10px] text-natural-primary font-mono block mt-1">
                                      * Byteslager verifieras i realtid vid inskickning.
                                    </span>
                                  </div>
                                )}
                              </motion.div>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {error && (
                  <div className="p-3 bg-red-50 text-red-700 text-xs rounded-lg flex items-start gap-2 border border-red-100">
                    <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                    <span>{error}</span>
                  </div>
                )}

                <button
                  onClick={handleSubmitReturn}
                  disabled={loading || !Object.values(selectedItems).some((x) => x)}
                  className="w-full py-2.5 px-4 bg-natural-primary text-white rounded-lg font-sans font-semibold text-sm hover:bg-natural-primary-hover transition disabled:opacity-50 flex items-center justify-center gap-1.5 shadow cursor-pointer"
                >
                  {loading ? "Registrerar..." : "Bekräfta och skicka returförfrågan"}
                </button>
              </motion.div>
            )}

            {step === 3 && generatedReturn && (
              <motion.div
                key="step3"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                className="space-y-5 text-center py-4"
              >
                <div className="h-14 w-14 rounded-full bg-natural-primary/10 text-natural-primary flex items-center justify-center mx-auto shadow-inner border border-natural-primary/5">
                  <Check className="h-8 w-8" />
                </div>

                <div>
                  <h3 className="font-sans font-extrabold text-natural-text-heading text-lg">Returen är registrerad!</h3>
                  <p className="text-xs text-natural-text-secondary mt-1">
                    Vi har skapat ditt ärende och skickat en fraktsedel till <span className="font-semibold">{generatedReturn.email}</span>.
                  </p>
                </div>

                <div className="p-4 bg-natural-aside border border-natural-border rounded-xl space-y-2 text-left font-sans text-xs">
                  <div className="flex justify-between text-natural-text-secondary">
                    <span>Returnummer:</span>
                    <span className="font-mono font-bold text-natural-text-dark">{generatedReturn.id}</span>
                  </div>
                  <div className="flex justify-between text-natural-text-secondary">
                    <span>Orderreferens:</span>
                    <span className="font-mono text-natural-text-dark">{generatedReturn.orderNumber}</span>
                  </div>
                  <div className="flex justify-between text-natural-text-secondary">
                    <span>Status:</span>
                    <span className="bg-amber-100 text-amber-800 px-2.5 py-0.5 rounded-full font-semibold text-[10px]">
                      {generatedReturn.status}
                    </span>
                  </div>
                  <div className="border-t border-natural-border pt-2 mt-2">
                    <span className="text-[10px] uppercase font-mono text-natural-text-muted">Artiklar:</span>
                    {generatedReturn.items.map((it, idx) => (
                      <div key={idx} className="flex justify-between text-natural-text-secondary mt-1">
                        <span>{it.productName} (stl {it.size})</span>
                        <span className="capitalize font-medium text-natural-primary">{it.action === "exchange" ? `Byte till stl ${it.exchangeSize}` : "Retur"}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <button
                    onClick={() => {
                      setStep(1);
                      setActiveOrder(null);
                      setOrderNumber("");
                      if (onClearPreFilled) onClearPreFilled();
                    }}
                    className="w-full py-2 px-4 bg-natural-primary text-white rounded-lg text-xs font-semibold hover:bg-natural-primary-hover transition cursor-pointer"
                  >
                    Gör en till retur/byte
                  </button>
                  <button
                    onClick={() => {
                      setStep(1);
                      setActiveOrder(null);
                      setOrderNumber("");
                      if (onClearPreFilled) onClearPreFilled();
                      setTrackIdInput(generatedReturn.id);
                      handleTrackReturn(generatedReturn.id);
                    }}
                    className="w-full py-2 px-4 bg-natural-card hover:bg-natural-aside text-natural-text-secondary border border-natural-border rounded-lg text-xs font-semibold transition cursor-pointer"
                  >
                    Spåra denna retur
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Right column: Track return request */}
        <div className="lg:col-span-5 space-y-5">
          <div>
            <h3 className="font-sans font-bold text-natural-text-heading text-base flex items-center gap-1.5">
              <Search className="h-5 w-5 text-natural-text-muted" /> Spåra pågående retur
            </h3>
            <p className="text-xs text-natural-text-secondary mt-1">
              Ange ditt returnummer (t.ex. <span className="font-mono bg-natural-card px-1.5 py-0.5 border border-natural-border/50 rounded">RET-1001</span>) för att se status på din inskickade retur.
            </p>
          </div>

          <div className="flex gap-2">
            <input
              type="text"
              placeholder="RET-1001"
              value={trackIdInput}
              onChange={(e) => setTrackIdInput(e.target.value)}
              className="flex-1 text-sm text-natural-text-dark placeholder-natural-text-muted border border-natural-border rounded-lg px-3 py-1.5 bg-white outline-none focus:border-natural-primary focus:ring-1 focus:ring-natural-primary transition"
            />
            <button
              onClick={() => handleTrackReturn(trackIdInput)}
              className="py-1.5 px-3 bg-natural-primary hover:bg-natural-primary-hover text-white text-xs font-semibold rounded-lg transition cursor-pointer"
            >
              Hämta status
            </button>
          </div>

          {trackError && (
            <div className="p-3 bg-red-50 text-red-700 text-xs rounded-lg border border-red-100">
              {trackError}
            </div>
          )}

          {trackResult && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-4 border border-natural-border bg-natural-card rounded-xl space-y-4"
            >
              <div className="flex justify-between items-start">
                <div>
                  <span className="text-[10px] uppercase font-mono text-natural-text-muted">Retur-ID</span>
                  <h4 className="font-sans font-bold text-sm text-natural-text-heading">{trackResult.id}</h4>
                </div>
                <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${
                  trackResult.status === "Återbetald" || trackResult.status === "Byte Skickat"
                    ? "bg-natural-primary/10 text-natural-primary"
                    : "bg-amber-100 text-amber-800"
                }`}>
                  {trackResult.status}
                </span>
              </div>

              {/* Step Tracking Line */}
              <div className="relative pt-2">
                <div className="absolute top-5 left-3 right-3 h-0.5 bg-natural-border-muted/65"></div>
                <div className="flex justify-between relative text-center">
                  <div className="flex flex-col items-center">
                    <div className={`h-6 w-6 rounded-full border-2 flex items-center justify-center text-[10px] font-bold transition-all duration-300 ${getStatusStepClass(trackResult.status, "Skapad")}`}>
                      1
                    </div>
                    <span className="text-[9px] font-medium text-natural-text-muted mt-1">Registrerad</span>
                  </div>
                  <div className="flex flex-col items-center">
                    <div className={`h-6 w-6 rounded-full border-2 flex items-center justify-center text-[10px] font-bold transition-all duration-300 ${getStatusStepClass(trackResult.status, "Mottagen och granskas")}`}>
                      2
                    </div>
                    <span className="text-[9px] font-medium text-natural-text-muted mt-1">Granskas</span>
                  </div>
                  <div className="flex flex-col items-center">
                    <div className={`h-6 w-6 rounded-full border-2 flex items-center justify-center text-[10px] font-bold transition-all duration-300 ${getStatusStepClass(trackResult.status, "Paket Mottaget")}`}>
                      3
                    </div>
                    <span className="text-[9px] font-medium text-natural-text-muted mt-1">Mottagen</span>
                  </div>
                  <div className="flex flex-col items-center">
                    <div className={`h-6 w-6 rounded-full border-2 flex items-center justify-center text-[10px] font-bold transition-all duration-300 ${getStatusStepClass(trackResult.status, "Återbetald")}`}>
                      4
                    </div>
                    <span className="text-[9px] font-medium text-natural-text-muted mt-1">Klar</span>
                  </div>
                </div>
              </div>

              <div className="border-t border-natural-border pt-3 text-xs space-y-1.5 text-natural-text-secondary">
                <div className="flex justify-between">
                  <span>Kund:</span>
                  <span className="font-medium text-natural-text-dark">{trackResult.customerName}</span>
                </div>
                <div className="flex justify-between">
                  <span>Order:</span>
                  <span className="font-mono text-natural-text-dark">{trackResult.orderNumber}</span>
                </div>
                <div className="flex justify-between">
                  <span>Inskickat datum:</span>
                  <span className="text-natural-text-dark">{new Date(trackResult.createdAt).toLocaleDateString()}</span>
                </div>
                <div className="pt-2 mt-2 border-t border-natural-border">
                  <span className="text-[10px] uppercase font-mono text-natural-text-muted block mb-1">Returprodukter:</span>
                  {trackResult.items.map((it, i) => (
                    <div key={i} className="flex justify-between font-sans text-natural-text-dark">
                      <span>{it.productName} (stl {it.size})</span>
                      <span className="text-natural-primary font-semibold">{it.action === "exchange" ? `Byte stl ${it.exchangeSize}` : "Retur"}</span>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}
