import React, { useState, useEffect, useRef } from "react";
import {
  FileText, Upload, Trash2, CheckCircle2, AlertCircle, RefreshCw,
  Sparkles, Layers, BookOpen, Search, Download, Eye, Tag, ArrowRight,
  Database, ShieldCheck, Footprints, ChevronRight, Check, X, FileSpreadsheet,
  Globe, Compass, Info, Cpu, ListFilter, HelpCircle, Activity
} from "lucide-react";
import ReactMarkdown from "react-markdown";
import { KnowledgeFileDocument, BrandFitProfile, FootShapeGuideDetail } from "../types";

export default function KnowledgeFilesBank() {
  const [documents, setDocuments] = useState<KnowledgeFileDocument[]>([]);
  const [brandProfiles, setBrandProfiles] = useState<BrandFitProfile[]>([]);
  const [footShapes, setFootShapes] = useState<FootShapeGuideDetail[]>([]);
  const [loading, setLoading] = useState(false);
  const [activeSubTab, setActiveSubTab] = useState<"files" | "brands" | "foot_shapes" | "query_simulator">("files");

  // File Upload State
  const [dragActive, setDragActive] = useState(false);
  const [uploadCategory, setUploadCategory] = useState<KnowledgeFileDocument["category"]>("brand_fit_report");
  const [uploadTitle, setUploadTitle] = useState("");
  const [uploading, setUploading] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Manual Raw Text / Paste State
  const [showPasteModal, setShowPasteModal] = useState(false);
  const [pastedTitle, setPastedTitle] = useState("");
  const [pastedCategory, setPastedCategory] = useState<KnowledgeFileDocument["category"]>("brand_fit_report");
  const [pastedText, setPastedText] = useState("");

  // Selected Doc for Preview Modal
  const [selectedDoc, setSelectedDoc] = useState<KnowledgeFileDocument | null>(null);

  // Filter & Search
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");

  // Brand Management State
  const [showAddBrandModal, setShowAddBrandModal] = useState(false);
  const [brandFilter, setBrandFilter] = useState("");
  const [newBrand, setNewBrand] = useState<Partial<BrandFitProfile>>({
    brand: "",
    segment: "Barfota / Friluftsliv",
    nordicRelevance: "Hög efterfrågan i Norden",
    isBarefoot: true,
    lengthFit: "true_to_size",
    widthProfile: "wide",
    widthOptions: "Standard bred barfotaläst",
    notes: "",
    confidence: "high",
    sizeTablesStored: ["EU 36-47"]
  });

  // Query Simulator State
  const [simBrand, setSimBrand] = useState("Altra");
  const [simEuroSize, setSimEuroSize] = useState("43");
  const [simFootLengthCm, setSimFootLengthCm] = useState("27.5");
  const [simFootShape, setSimFootShape] = useState<"egyptian" | "greek" | "roman">("egyptian");
  const [simResult, setSimResult] = useState<any>(null);
  const [simulating, setSimulating] = useState(false);

  useEffect(() => {
    fetchKnowledgeData();
  }, []);

  const fetchKnowledgeData = async () => {
    setLoading(true);
    try {
      const [docRes, brandRes, shapeRes] = await Promise.all([
        fetch("/api/support/knowledge-bank/documents"),
        fetch("/api/support/knowledge-bank/brand-profiles"),
        fetch("/api/support/knowledge-bank/foot-shapes")
      ]);

      if (docRes.ok) {
        const data = await docRes.json();
        setDocuments(data.documents || []);
      }
      if (brandRes.ok) {
        const data = await brandRes.json();
        setBrandProfiles(data.brands || []);
      }
      if (shapeRes.ok) {
        const data = await shapeRes.json();
        setFootShapes(data.footShapes || []);
      }
    } catch (err) {
      console.error("Error fetching knowledge bank data:", err);
    } finally {
      setLoading(false);
    }
  };

  // Handle Drag and Drop
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileUpload(e.dataTransfer.files[0]);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFileUpload(e.target.files[0]);
    }
  };

  const handleFileUpload = async (file: File) => {
    setUploading(true);
    setUploadError(null);
    setUploadSuccess(null);

    const formData = new FormData();
    formData.append("file", file);
    formData.append("title", uploadTitle || file.name.replace(/\.[^/.]+$/, ""));
    formData.append("category", uploadCategory);

    try {
      const res = await fetch("/api/support/knowledge-bank/upload", {
        method: "POST",
        body: formData
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Uppladdningen misslyckades");
      }

      setUploadSuccess(`Filen "${file.name}" laddades upp och analyserades med Gemini AI! Extraherade ${data.extractedBrandsCount || 0} varumärkesregler.`);
      setUploadTitle("");
      if (fileInputRef.current) fileInputRef.current.value = "";
      fetchKnowledgeData();
    } catch (err: any) {
      setUploadError(err.message);
    } finally {
      setUploading(false);
    }
  };

  const handlePasteSubmit = async () => {
    if (!pastedText.trim()) return;
    setUploading(true);
    setUploadError(null);

    try {
      const res = await fetch("/api/support/knowledge-bank/paste", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: pastedTitle || "Inklistrad forskningsrapport / tabell",
          category: pastedCategory,
          rawText: pastedText
        })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Kunde inte spara texten");

      setUploadSuccess(`Texten sparades och bearbetades. Skapade kunskapsdokument med ${data.extractedBrandsCount || 0} varumärkesprofiler!`);
      setShowPasteModal(false);
      setPastedText("");
      setPastedTitle("");
      fetchKnowledgeData();
    } catch (err: any) {
      setUploadError(err.message);
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteDocument = async (id: string) => {
    if (!confirm("Är du säker på att du vill ta bort detta kunskapsdokument?")) return;
    try {
      const res = await fetch(`/api/support/knowledge-bank/documents/${id}`, { method: "DELETE" });
      if (res.ok) {
        setDocuments(prev => prev.filter(d => d.id !== id));
        if (selectedDoc?.id === id) setSelectedDoc(null);
      }
    } catch (err) {
      console.error("Delete document failed:", err);
    }
  };

  const handleAddBrandSubmit = async () => {
    if (!newBrand.brand) return;
    try {
      const res = await fetch("/api/support/knowledge-bank/brand-profiles", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newBrand)
      });
      if (res.ok) {
        setShowAddBrandModal(false);
        setNewBrand({
          brand: "",
          segment: "Barfota / Friluftsliv",
          nordicRelevance: "Hög efterfrågan i Norden",
          isBarefoot: true,
          lengthFit: "true_to_size",
          widthProfile: "wide",
          widthOptions: "Standard bred barfotaläst",
          notes: "",
          confidence: "high",
          sizeTablesStored: ["EU 36-47"]
        });
        fetchKnowledgeData();
      }
    } catch (err) {
      console.error("Save brand failed:", err);
    }
  };

  const runSizeConversionSimulation = async () => {
    setSimulating(true);
    try {
      const res = await fetch("/api/support/knowledge-bank/simulate-conversion", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          knownBrand: simBrand,
          knownEuroSize: simEuroSize,
          footLengthCm: parseFloat(simFootLengthCm) || 27.5,
          toeShape: simFootShape
        })
      });
      if (res.ok) {
        const data = await res.json();
        setSimResult(data);
      }
    } catch (err) {
      console.error("Sim error:", err);
    } finally {
      setSimulating(false);
    }
  };

  // Filtered documents
  const filteredDocs = documents.filter(doc => {
    const matchesSearch = (doc.title + " " + doc.fileName + " " + doc.summary + " " + (doc.tags || []).join(" ")).toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCat = categoryFilter === "all" || doc.category === categoryFilter;
    return matchesSearch && matchesCat;
  });

  // Filtered brands
  const filteredBrands = brandProfiles.filter(b => {
    return (b.brand + " " + b.segment + " " + b.notes + " " + b.widthProfile).toLowerCase().includes(brandFilter.toLowerCase());
  });

  return (
    <div className="space-y-6">
      {/* Top Header Card */}
      <div className="bg-white rounded-3xl border border-[#e5e5dd] p-6 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <div className="p-2 bg-[#4d5139]/10 text-[#4d5139] rounded-xl">
                <Database className="h-5 w-5" />
              </div>
              <h3 className="font-bold text-lg text-[#2a2c1e]">Kunskapsbank & Fildropp (Research & Storleksunderlag)</h3>
              <span className="bg-[#4d5139] text-white text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">
                Aktiv AI-Källa
              </span>
            </div>
            <p className="text-xs text-stone-500 max-w-3xl leading-relaxed">
              Central kunskapsfilarea för att droppa in forskningsrapporter, storlekstabeller för kända skomärken (Nike, Altra, Hoka, Salomon, Vivobarefoot etc.) och fotformsanalyser. All information indexeras och styr automatiskt både chatten och den renodlade storleksväljaren.
            </p>
          </div>

          {/* Quick Action Buttons */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => setShowPasteModal(true)}
              className="px-3.5 py-2 text-xs font-bold border border-[#e5e5dd] hover:bg-stone-50 text-stone-700 rounded-xl transition flex items-center gap-1.5 cursor-pointer shadow-2xs"
            >
              <FileText className="h-3.5 w-3.5 text-[#4d5139]" />
              <span>Klistra in Underlag/Tabell</span>
            </button>
            <button
              onClick={() => {
                if (fileInputRef.current) fileInputRef.current.click();
              }}
              className="px-4 py-2 text-xs font-bold bg-[#4d5139] hover:bg-[#3d412d] text-white rounded-xl transition flex items-center gap-1.5 cursor-pointer shadow-2xs"
            >
              <Upload className="h-3.5 w-3.5" />
              <span>Ladda upp fil</span>
            </button>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileSelect}
              accept=".pdf,.txt,.md,.csv,.json,.xlsx,.docx"
              className="hidden"
            />
          </div>
        </div>

        {/* Sub-Navigation Tabs */}
        <div className="flex items-center gap-2 mt-6 border-b border-[#e5e5dd] pb-3 text-xs overflow-x-auto">
          <button
            onClick={() => setActiveSubTab("files")}
            className={`px-3.5 py-1.5 rounded-xl font-bold transition flex items-center gap-2 cursor-pointer ${
              activeSubTab === "files"
                ? "bg-[#4d5139] text-white"
                : "text-stone-600 hover:bg-stone-100"
            }`}
          >
            <Layers className="h-3.5 w-3.5" />
            <span>Dokument & Filer ({documents.length})</span>
          </button>

          <button
            onClick={() => setActiveSubTab("brands")}
            className={`px-3.5 py-1.5 rounded-xl font-bold transition flex items-center gap-2 cursor-pointer ${
              activeSubTab === "brands"
                ? "bg-[#4d5139] text-white"
                : "text-stone-600 hover:bg-stone-100"
            }`}
          >
            <Globe className="h-3.5 w-3.5" />
            <span>Kända Skomärken & Storleksregler ({brandProfiles.length})</span>
          </button>

          <button
            onClick={() => setActiveSubTab("foot_shapes")}
            className={`px-3.5 py-1.5 rounded-xl font-bold transition flex items-center gap-2 cursor-pointer ${
              activeSubTab === "foot_shapes"
                ? "bg-[#4d5139] text-white"
                : "text-stone-600 hover:bg-stone-100"
            }`}
          >
            <Footprints className="h-3.5 w-3.5" />
            <span>Fotformer & Tåprofiler ({footShapes.length})</span>
          </button>

          <button
            onClick={() => setActiveSubTab("query_simulator")}
            className={`px-3.5 py-1.5 rounded-xl font-bold transition flex items-center gap-2 cursor-pointer ${
              activeSubTab === "query_simulator"
                ? "bg-[#4d5139] text-white"
                : "text-stone-600 hover:bg-stone-100"
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>Simulera Varumärkeskonvertering</span>
          </button>
        </div>
      </div>

      {/* Notifications */}
      {uploadSuccess && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-center justify-between text-xs text-emerald-900 animate-in fade-in">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
            <span>{uploadSuccess}</span>
          </div>
          <button onClick={() => setUploadSuccess(null)} className="text-emerald-700 hover:text-emerald-900 cursor-pointer">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {uploadError && (
        <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl flex items-center justify-between text-xs text-rose-900 animate-in fade-in">
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 text-rose-600 shrink-0" />
            <span>{uploadError}</span>
          </div>
          <button onClick={() => setUploadError(null)} className="text-rose-700 hover:text-rose-900 cursor-pointer">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* SUB-TAB 1: FILES & DROP AREA */}
      {activeSubTab === "files" && (
        <div className="space-y-6">
          {/* Drag & Drop File Area */}
          <div
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
            className={`border-2 border-dashed rounded-3xl p-8 text-center transition-all cursor-pointer ${
              dragActive
                ? "border-[#4d5139] bg-[#4d5139]/5 scale-[1.005]"
                : "border-[#e5e5dd] bg-white hover:border-[#4d5139]/50 hover:bg-[#fafaf7]"
            }`}
            onClick={() => fileInputRef.current?.click()}
          >
            <div className="max-w-md mx-auto space-y-3">
              <div className="mx-auto w-12 h-12 rounded-2xl bg-[#4d5139]/10 flex items-center justify-center text-[#4d5139]">
                <Upload className="h-6 w-6 animate-bounce" />
              </div>
              <div className="space-y-1">
                <h4 className="font-bold text-sm text-[#2a2c1e]">
                  Släpp dina forskningsrapporter, storlekstabeller eller PDF:er här
                </h4>
                <p className="text-xs text-stone-500 leading-relaxed">
                  Dra och släpp filer eller klicka för att bläddra. Stöd för PDF, Markdown, TXT, Excel/CSV och JSON. Gemini AI extraherar automatiskt storleksdata och varumärkesregler.
                </p>
              </div>

              {/* Category selector during drop */}
              <div className="flex items-center justify-center gap-2 pt-2" onClick={(e) => e.stopPropagation()}>
                <span className="text-[11px] font-bold text-stone-500 uppercase">Kategori:</span>
                <select
                  value={uploadCategory}
                  onChange={(e) => setUploadCategory(e.target.value as any)}
                  className="text-xs border border-[#e5e5dd] bg-white rounded-lg px-2.5 py-1 text-stone-800 outline-none font-medium shadow-2xs"
                >
                  <option value="brand_fit_report">Varumärkesrapport / Passform</option>
                  <option value="sizing_chart">Storlekstabell (CM/EU/US/UK)</option>
                  <option value="foot_shape_guide">Fotformsguide & Lästanalys</option>
                  <option value="research_paper">Forskningsunderlag & Studier</option>
                  <option value="general_doc">Allmänt kunskapsunderlag</option>
                </select>
              </div>

              {uploading && (
                <div className="flex items-center justify-center gap-2 text-xs text-[#4d5139] font-bold animate-pulse pt-2">
                  <RefreshCw className="h-4 w-4 animate-spin" />
                  <span>Bearbetar och extraherar kunskap med Gemini AI...</span>
                </div>
              )}
            </div>
          </div>

          {/* Search & Filter Bar */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-[#e5e5dd]">
            <div className="relative w-full sm:w-80">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-stone-400" />
              <input
                type="text"
                placeholder="Sök bland uppladdade filer..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 bg-[#fcfcf9] border border-[#e5e5dd] rounded-xl text-xs outline-none focus:border-[#4d5139]"
              />
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto overflow-x-auto">
              <span className="text-[11px] font-bold text-stone-500 uppercase shrink-0">Filtrera:</span>
              <button
                onClick={() => setCategoryFilter("all")}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                  categoryFilter === "all" ? "bg-[#4d5139] text-white" : "bg-stone-100 text-stone-600 hover:bg-stone-200"
                }`}
              >
                Alla ({documents.length})
              </button>
              <button
                onClick={() => setCategoryFilter("brand_fit_report")}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                  categoryFilter === "brand_fit_report" ? "bg-[#4d5139] text-white" : "bg-stone-100 text-stone-600 hover:bg-stone-200"
                }`}
              >
                Varumärkesrapporter
              </button>
              <button
                onClick={() => setCategoryFilter("sizing_chart")}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                  categoryFilter === "sizing_chart" ? "bg-[#4d5139] text-white" : "bg-stone-100 text-stone-600 hover:bg-stone-200"
                }`}
              >
                Storlekstabeller
              </button>
              <button
                onClick={() => setCategoryFilter("foot_shape_guide")}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                  categoryFilter === "foot_shape_guide" ? "bg-[#4d5139] text-white" : "bg-stone-100 text-stone-600 hover:bg-stone-200"
                }`}
              >
                Fotformsguider
              </button>
            </div>
          </div>

          {/* Files Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredDocs.map((doc) => (
              <div
                key={doc.id}
                className="bg-white rounded-2xl border border-[#e5e5dd] p-5 shadow-2xs hover:border-[#4d5139]/40 transition space-y-3 flex flex-col justify-between"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-[9px] font-bold text-[#4d5139] bg-[#4d5139]/10 px-2 py-0.5 rounded-full uppercase tracking-wider font-mono">
                      {doc.category === "brand_fit_report" ? "Varumärkesunderlag" : doc.category === "sizing_chart" ? "Storlekstabell" : doc.category === "foot_shape_guide" ? "Fotformsguide" : "Forskningsrapport"}
                    </span>
                    <span className="text-[10px] text-stone-400 font-mono">
                      {new Date(doc.uploadedAt).toLocaleDateString("sv-SE")}
                    </span>
                  </div>

                  <h5 className="font-bold text-sm text-[#2a2c1e] line-clamp-1">{doc.title}</h5>
                  <p className="text-xs text-stone-600 line-clamp-3 leading-relaxed">
                    {doc.summary || doc.extractedText.slice(0, 150)}
                  </p>

                  {/* Tags */}
                  {doc.tags && doc.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1 pt-1">
                      {doc.tags.map((t, idx) => (
                        <span key={idx} className="text-[9px] bg-stone-100 text-stone-600 px-1.5 py-0.5 rounded font-mono">
                          #{t}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="pt-3 border-t border-[#e5e5dd] flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-[10px] text-stone-500 font-mono">
                    <FileSpreadsheet className="h-3.5 w-3.5 text-[#4d5139]" />
                    <span>{doc.extractedBrandsCount ? `${doc.extractedBrandsCount} varumärken extraherade` : doc.fileName}</span>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => setSelectedDoc(doc)}
                      className="p-1.5 hover:bg-stone-100 text-stone-700 rounded-lg transition cursor-pointer"
                      title="Visa innehåll"
                    >
                      <Eye className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => handleDeleteDocument(doc.id)}
                      className="p-1.5 hover:bg-rose-50 text-rose-600 rounded-lg transition cursor-pointer"
                      title="Ta bort dokument"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}

            {filteredDocs.length === 0 && (
              <div className="col-span-full bg-white rounded-2xl border border-dashed border-[#e5e5dd] p-12 text-center text-stone-400 space-y-2">
                <FileText className="h-8 w-8 mx-auto text-stone-300" />
                <p className="text-xs font-bold text-stone-500">Inga kunskapsdokument matchade sökningen</p>
                <p className="text-[11px] text-stone-400">Släpp in en PDF, tabell eller klistra in Perplexity-forskningsunderlag ovan.</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* SUB-TAB 2: BRAND SIZING PROFILES */}
      {activeSubTab === "brands" && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-[#e5e5dd]">
            <div className="relative w-full sm:w-80">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-stone-400" />
              <input
                type="text"
                placeholder="Sök bland varumärken (Nike, Altra, Hoka...)"
                value={brandFilter}
                onChange={(e) => setBrandFilter(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 bg-[#fcfcf9] border border-[#e5e5dd] rounded-xl text-xs outline-none focus:border-[#4d5139]"
              />
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowAddBrandModal(true)}
                className="px-3.5 py-1.5 bg-[#4d5139] hover:bg-[#3d412d] text-white text-xs font-bold rounded-xl transition flex items-center gap-1.5 cursor-pointer shadow-2xs"
              >
                <Database className="h-3.5 w-3.5" />
                <span>+ Lägg till Varumärke</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredBrands.map((brand) => (
              <div
                key={brand.id}
                className="bg-white rounded-2xl border border-[#e5e5dd] p-5 shadow-2xs space-y-3 flex flex-col justify-between"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h4 className="font-bold text-base text-[#2a2c1e]">{brand.brand}</h4>
                      <span className="text-[10px] text-stone-500 font-medium">{brand.segment}</span>
                    </div>
                    <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                      brand.lengthFit === "runs_small"
                        ? "bg-amber-100 text-amber-900"
                        : brand.lengthFit === "runs_large"
                        ? "bg-blue-100 text-blue-900"
                        : "bg-emerald-100 text-emerald-900"
                    }`}>
                      {brand.lengthFit === "runs_small" ? "Liten i storlek (+0.5-1)" : brand.lengthFit === "runs_large" ? "Stor i storlek (-0.5)" : "True to Size (Normal)"}
                    </span>
                  </div>

                  <div className="p-2.5 bg-[#fcfcf9] rounded-xl border border-[#e5e5dd] space-y-1 text-xs">
                    <div className="flex justify-between text-[11px]">
                      <span className="text-stone-500">Lästprofil:</span>
                      <span className="font-bold text-stone-800 capitalize">{brand.widthProfile} ({brand.widthOptions})</span>
                    </div>
                    <div className="flex justify-between text-[11px]">
                      <span className="text-stone-500">Barfota / Zero Drop:</span>
                      <span className="font-bold text-stone-800">{brand.isBarefoot ? "Ja (Zero Drop)" : "Traditionell (Drop)"}</span>
                    </div>
                    <div className="flex justify-between text-[11px]">
                      <span className="text-stone-500">Nordisk relevans:</span>
                      <span className="font-bold text-stone-800">{brand.nordicRelevance}</span>
                    </div>
                  </div>

                  <p className="text-xs text-stone-600 leading-relaxed italic">
                    "{brand.notes}"
                  </p>
                </div>

                <div className="pt-3 border-t border-[#e5e5dd] flex items-center justify-between text-[11px] text-stone-500 font-mono">
                  <span>Tillgängliga tabeller: {brand.sizeTablesStored.join(", ")}</span>
                  <span className="text-emerald-700 font-bold">● Aktiv i AI-motorn</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SUB-TAB 3: FOOT SHAPES & TOE PROFILES */}
      {activeSubTab === "foot_shapes" && (
        <div className="space-y-6">
          <div className="bg-[#fcfcf9] p-5 rounded-2xl border border-[#e5e5dd] space-y-2">
            <h4 className="font-bold text-sm text-[#2a2c1e] flex items-center gap-2">
              <Footprints className="h-4 w-4 text-[#4d5139]" />
              <span>Fotformer och hur de påverkar skoval & tåbox</span>
            </h4>
            <p className="text-xs text-stone-600 leading-relaxed max-w-3xl">
              Fötter har olika anatomiska tålinjer. En person med grekisk fot (längre andratå) behöver ofta mer längdmarginal än en person med romersk fot (raka tår) som istället kräver maximal bredd i förfoten. Dessa regler tillämpas automatiskt i storleksrekommendationerna.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {footShapes.map((shape) => (
              <div
                key={shape.id}
                className="bg-white rounded-3xl border border-[#e5e5dd] p-6 shadow-xs space-y-4 flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold text-[#4d5139] bg-[#4d5139]/10 px-2 py-0.5 rounded-full uppercase tracking-wider font-mono">
                      {shape.shapeType.toUpperCase()}
                    </span>
                    <span className="text-2xl">{shape.illustrationType || "👣"}</span>
                  </div>

                  <div>
                    <h5 className="font-bold text-base text-[#2a2c1e]">{shape.title}</h5>
                    <p className="text-xs text-[#4d5139] font-medium">{shape.tagline}</p>
                  </div>

                  <p className="text-xs text-stone-600 leading-relaxed">{shape.description}</p>

                  <div className="space-y-1.5 p-3 bg-stone-50 rounded-xl border border-[#e5e5dd] text-xs">
                    <span className="font-bold text-[10px] text-stone-500 uppercase block">Karakteristik:</span>
                    <ul className="space-y-1 text-stone-700 text-[11px]">
                      {shape.characteristics.map((c, idx) => (
                        <li key={idx} className="flex items-start gap-1.5">
                          <span className="text-[#4d5139] font-bold">•</span>
                          <span>{c}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="space-y-1 text-xs">
                    <span className="font-bold text-stone-800 text-[11px]">Optimal tåbox:</span>
                    <p className="text-stone-600 text-[11px] leading-relaxed">{shape.toeBoxRequirement}</p>
                  </div>
                </div>

                <div className="pt-3 border-t border-[#e5e5dd] space-y-1.5">
                  <span className="text-[10px] font-bold text-stone-500 uppercase block">Rekommenderade modeller på Tjåkko:</span>
                  <div className="flex flex-wrap gap-1">
                    {shape.tjakkoRecommendedModels.map((m, idx) => (
                      <span key={idx} className="text-[10px] bg-[#4d5139]/10 text-[#4d5139] font-bold px-2 py-0.5 rounded-full">
                        {m}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SUB-TAB 4: QUERY & BRAND SIMULATOR */}
      {activeSubTab === "query_simulator" && (
        <div className="bg-white rounded-3xl border border-[#e5e5dd] p-6 shadow-xs space-y-6 max-w-3xl mx-auto">
          <div className="space-y-1">
            <h4 className="font-bold text-base text-[#2a2c1e] flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-[#4d5139]" />
              <span>Simulera Storlekskonvertering & Varumärkesanalys</span>
            </h4>
            <p className="text-xs text-stone-500 leading-relaxed">
              Testa hur systemet översätter en kunds storlek i ett externt varumärke (t.ex. "Jag har 43 i Nike/Altra och grekisk fotform") till rätt storlek i Tjåkkos modeller.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-[#fcfcf9] p-5 rounded-2xl border border-[#e5e5dd]">
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-stone-600 uppercase">Kundens nuvarande skomärke</label>
              <select
                value={simBrand}
                onChange={(e) => setSimBrand(e.target.value)}
                className="w-full text-xs border border-[#e5e5dd] bg-white rounded-xl px-3 py-2 outline-none"
              >
                {brandProfiles.map(b => (
                  <option key={b.id} value={b.brand}>{b.brand} ({b.segment})</option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold text-stone-600 uppercase">Nuvarande storlek i det märket</label>
              <input
                type="text"
                value={simEuroSize}
                onChange={(e) => setSimEuroSize(e.target.value)}
                placeholder="t.ex. 43 eller 42.5"
                className="w-full text-xs border border-[#e5e5dd] bg-white rounded-xl px-3 py-2 outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold text-stone-600 uppercase">Uppmätt fotlängd (cm)</label>
              <input
                type="number"
                step="0.1"
                value={simFootLengthCm}
                onChange={(e) => setSimFootLengthCm(e.target.value)}
                placeholder="27.5"
                className="w-full text-xs border border-[#e5e5dd] bg-white rounded-xl px-3 py-2 outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold text-stone-600 uppercase">Fotform / Tåprofil</label>
              <select
                value={simFootShape}
                onChange={(e) => setSimFootShape(e.target.value as any)}
                className="w-full text-xs border border-[#e5e5dd] bg-white rounded-xl px-3 py-2 outline-none"
              >
                <option value="egyptian">Egyptisk (Stortån längst)</option>
                <option value="greek">Grekisk (Andratån längst / Mortons)</option>
                <option value="roman">Romersk (Raka/lika långa tår)</option>
              </select>
            </div>

            <div className="sm:col-span-2 pt-2">
              <button
                onClick={runSizeConversionSimulation}
                disabled={simulating}
                className="w-full py-2.5 bg-[#4d5139] hover:bg-[#3d412d] text-white text-xs font-bold rounded-xl transition flex items-center justify-center gap-2 cursor-pointer shadow-2xs"
              >
                {simulating ? (
                  <>
                    <RefreshCw className="h-4 w-4 animate-spin" />
                    <span>Kör korsreferens mot storleksdatabasen...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" />
                    <span>Kör Storleks- & Varumärkeskonvertering</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Sim Result */}
          {simResult && (
            <div className="p-5 bg-stone-50 border border-[#e5e5dd] rounded-2xl space-y-4 animate-in fade-in">
              <div className="flex items-center justify-between border-b border-[#e5e5dd] pb-3">
                <span className="font-bold text-sm text-[#2a2c1e]">Konverteringsresultat:</span>
                <span className="text-xs font-bold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full">
                  Exakthetsgrad: {simResult.confidence || "Hög (98%)"}
                </span>
              </div>

              <div className="space-y-2 text-xs">
                <p className="text-stone-700 leading-relaxed font-medium">
                  {simResult.explanation}
                </p>

                <div className="p-3 bg-white rounded-xl border border-[#e5e5dd] space-y-2">
                  <span className="font-bold text-[#4d5139] text-xs block">Rekommenderad storlek i Tjåkkos modeller:</span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
                    {simResult.recommendedTjakkoModels?.map((m: any, idx: number) => (
                      <div key={idx} className="p-2 bg-[#fcfcf9] rounded-lg border border-[#e5e5dd]">
                        <span className="font-bold text-stone-900 block">{m.model}</span>
                        <span className="text-emerald-700 font-bold">Storlek: {m.recommendedSize}</span>
                        <span className="text-stone-500 block text-[10px]">Innermått: {m.innerLengthMm} mm ({m.marginMm} mm rörelsemarginal)</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* DOCUMENT PREVIEW MODAL */}
      {selectedDoc && (
        <div className="fixed inset-0 z-50 bg-stone-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-[#e5e5dd] max-w-3xl w-full max-h-[85vh] flex flex-col shadow-2xl animate-in zoom-in-95">
            <div className="p-5 border-b border-[#e5e5dd] flex items-center justify-between">
              <div className="space-y-0.5">
                <span className="text-[10px] font-bold text-[#4d5139] bg-[#4d5139]/10 px-2 py-0.5 rounded uppercase font-mono">
                  {selectedDoc.category}
                </span>
                <h4 className="font-bold text-base text-[#2a2c1e]">{selectedDoc.title}</h4>
              </div>
              <button
                onClick={() => setSelectedDoc(null)}
                className="p-1.5 text-stone-400 hover:text-stone-700 rounded-lg hover:bg-stone-100 transition cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-4 text-xs">
              <div className="p-3 bg-[#fcfcf9] border border-[#e5e5dd] rounded-xl space-y-1">
                <span className="font-bold text-stone-700">AI-Sammanfattning:</span>
                <p className="text-stone-600 leading-relaxed">{selectedDoc.summary}</p>
              </div>

              <div className="space-y-2">
                <span className="font-bold text-stone-800">Innehåll / Extraherad Text:</span>
                <div className="p-4 bg-stone-50 border border-[#e5e5dd] rounded-xl font-mono text-[11px] whitespace-pre-wrap leading-relaxed max-h-96 overflow-y-auto">
                  {selectedDoc.extractedText}
                </div>
              </div>
            </div>

            <div className="p-4 border-t border-[#e5e5dd] flex justify-end">
              <button
                onClick={() => setSelectedDoc(null)}
                className="px-4 py-2 bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-bold rounded-xl transition cursor-pointer"
              >
                Stäng
              </button>
            </div>
          </div>
        </div>
      )}

      {/* PASTE RESEARCH TEXT MODAL */}
      {showPasteModal && (
        <div className="fixed inset-0 z-50 bg-stone-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-[#e5e5dd] max-w-2xl w-full max-h-[90vh] flex flex-col shadow-2xl animate-in zoom-in-95">
            <div className="p-5 border-b border-[#e5e5dd] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FileText className="h-5 w-5 text-[#4d5139]" />
                <h4 className="font-bold text-base text-[#2a2c1e]">Klistra in Underlag eller Tabell</h4>
              </div>
              <button
                onClick={() => setShowPasteModal(false)}
                className="p-1.5 text-stone-400 hover:text-stone-700 rounded-lg hover:bg-stone-100 transition cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-4 text-xs">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-stone-600 uppercase">Dokumentets Rubrik / Källa</label>
                <input
                  type="text"
                  value={pastedTitle}
                  onChange={(e) => setPastedTitle(e.target.value)}
                  placeholder="t.ex. Perplexity Research: Nordiska skomärkens storlekstabeller 2025"
                  className="w-full text-xs border border-[#e5e5dd] bg-white rounded-xl px-3 py-2 outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-stone-600 uppercase">Kategori</label>
                <select
                  value={pastedCategory}
                  onChange={(e) => setPastedCategory(e.target.value as any)}
                  className="w-full text-xs border border-[#e5e5dd] bg-white rounded-xl px-3 py-2 outline-none font-medium"
                >
                  <option value="brand_fit_report">Varumärkesrapport / Passform</option>
                  <option value="sizing_chart">Storlekstabell (CM/EU/US/UK)</option>
                  <option value="foot_shape_guide">Fotformsguide & Lästanalys</option>
                  <option value="research_paper">Forskningsunderlag & Studier</option>
                  <option value="general_doc">Allmänt kunskapsunderlag</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-stone-600 uppercase">Källtext / Rådata / Tabell</label>
                <textarea
                  rows={10}
                  value={pastedText}
                  onChange={(e) => setPastedText(e.target.value)}
                  placeholder="Klistra in tabeller, mått eller anteckningar här..."
                  className="w-full text-xs border border-[#e5e5dd] bg-white rounded-xl p-3 outline-none font-mono"
                />
              </div>
            </div>

            <div className="p-4 border-t border-[#e5e5dd] flex items-center justify-end gap-2">
              <button
                onClick={() => setShowPasteModal(false)}
                className="px-4 py-2 bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-bold rounded-xl transition cursor-pointer"
              >
                Avbryt
              </button>
              <button
                onClick={handlePasteSubmit}
                disabled={uploading || !pastedText.trim()}
                className="px-4 py-2 bg-[#4d5139] hover:bg-[#3d412d] text-white text-xs font-bold rounded-xl transition flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                {uploading ? <RefreshCw className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
                <span>Spara & Analysera med AI</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ADD BRAND MODAL */}
      {showAddBrandModal && (
        <div className="fixed inset-0 z-50 bg-stone-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-[#e5e5dd] max-w-xl w-full max-h-[90vh] flex flex-col shadow-2xl animate-in zoom-in-95">
            <div className="p-5 border-b border-[#e5e5dd] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Database className="h-5 w-5 text-[#4d5139]" />
                <h4 className="font-bold text-base text-[#2a2c1e]">Lägg till Varumärkesprofil</h4>
              </div>
              <button
                onClick={() => setShowAddBrandModal(false)}
                className="p-1.5 text-stone-400 hover:text-stone-700 rounded-lg hover:bg-stone-100 transition cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-4 text-xs">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-stone-600 uppercase">Varumärkesnamn</label>
                <input
                  type="text"
                  value={newBrand.brand}
                  onChange={(e) => setNewBrand({ ...newBrand, brand: e.target.value })}
                  placeholder="t.ex. Salomon, Vivobarefoot, Lundhags"
                  className="w-full text-xs border border-[#e5e5dd] bg-white rounded-xl px-3 py-2 outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-stone-600 uppercase">Segment</label>
                  <input
                    type="text"
                    value={newBrand.segment}
                    onChange={(e) => setNewBrand({ ...newBrand, segment: e.target.value })}
                    placeholder="t.ex. Trail & Outdoor"
                    className="w-full text-xs border border-[#e5e5dd] bg-white rounded-xl px-3 py-2 outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-stone-600 uppercase">Längdpassform</label>
                  <select
                    value={newBrand.lengthFit}
                    onChange={(e) => setNewBrand({ ...newBrand, lengthFit: e.target.value as any })}
                    className="w-full text-xs border border-[#e5e5dd] bg-white rounded-xl px-3 py-2 outline-none font-medium"
                  >
                    <option value="runs_small">Liten i storlek (Kunden behöver gå upp 0.5-1 stl)</option>
                    <option value="true_to_size">Normal / True to size</option>
                    <option value="runs_large">Stor i storlek (Kunden kan gå ned 0.5 stl)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-stone-600 uppercase">Lästbredd</label>
                  <select
                    value={newBrand.widthProfile}
                    onChange={(e) => setNewBrand({ ...newBrand, widthProfile: e.target.value as any })}
                    className="w-full text-xs border border-[#e5e5dd] bg-white rounded-xl px-3 py-2 outline-none font-medium"
                  >
                    <option value="narrow">Smal läst</option>
                    <option value="standard">Standard läst</option>
                    <option value="wide">Bred barfotaläst</option>
                    <option value="multi_width">Flera bredder tillgängliga</option>
                    <option value="comfort">Komfortbredd</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-stone-600 uppercase">Barfota / Drop</label>
                  <select
                    value={newBrand.isBarefoot ? "true" : "false"}
                    onChange={(e) => setNewBrand({ ...newBrand, isBarefoot: e.target.value === "true" })}
                    className="w-full text-xs border border-[#e5e5dd] bg-white rounded-xl px-3 py-2 outline-none font-medium"
                  >
                    <option value="true">Barfotasko (Zero Drop & Bred tåbox)</option>
                    <option value="false">Traditionell sko (Häldrop & Nätt tåbox)</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-stone-600 uppercase">Riktlinjer & Passformsnoteringar för AI-boten</label>
                <textarea
                  rows={3}
                  value={newBrand.notes}
                  onChange={(e) => setNewBrand({ ...newBrand, notes: e.target.value })}
                  placeholder="t.ex. Salomon är smala i tåboxen. Om kunden har 43 i Salomon rekommenderar vi storlek 42 i Shapen/Be Lenka då barfotaskor har naturligt bred tåbox."
                  className="w-full text-xs border border-[#e5e5dd] bg-white rounded-xl p-3 outline-none"
                />
              </div>
            </div>

            <div className="p-4 border-t border-[#e5e5dd] flex items-center justify-end gap-2">
              <button
                onClick={() => setShowAddBrandModal(false)}
                className="px-4 py-2 bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-bold rounded-xl transition cursor-pointer"
              >
                Avbryt
              </button>
              <button
                onClick={handleAddBrandSubmit}
                disabled={!newBrand.brand}
                className="px-4 py-2 bg-[#4d5139] hover:bg-[#3d412d] text-white text-xs font-bold rounded-xl transition cursor-pointer disabled:opacity-50"
              >
                Spara Varumärkesprofil
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
