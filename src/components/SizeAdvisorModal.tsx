import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Ruler,
  Sparkles,
  CheckCircle,
  AlertCircle,
  ShoppingBag,
  ArrowRight,
  RefreshCw,
  Info,
  HelpCircle,
  ChevronRight,
  Footprints,
  Maximize2,
  Minimize2,
  X,
  MessageSquare,
  ShieldCheck,
  Zap,
  Sliders,
  Send,
  ExternalLink,
  Copy,
  Check,
  Flame,
  CheckCircle2,
  ChevronDown,
  Layers
} from "lucide-react";
import {
  ShoeSizingProfile,
  FootWidthOption,
  ToeShapeOption,
  SockTypeOption,
  InsoleTypeOption,
  FitPreferenceOption,
  SizeRecommendationResult
} from "../types";
import { useLanguage, SupportedLanguage } from "../context/LanguageContext";
import LanguageSelector from "./LanguageSelector";

interface SizeAdvisorModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialShoeHandle?: string;
  onSelectSize?: (shoe: ShoeSizingProfile, size: string) => void;
  isStandaloneTab?: boolean;
}

// 🦶 ANATOMICAL TOE SHAPE ILLUSTRATIONS (Matching the 5 Nordic foot types: Egyptiska, Romerska, Grekiska, Germanska, Keltiska)
function ToeShapeIllustration({ shape, isSelected }: { shape: ToeShapeOption; isSelected: boolean }) {
  const strokeColor = isSelected ? "#1e293b" : "#334155";
  const guideLineColor = isSelected ? "#059669" : "#0f172a";
  const skinFill = isSelected ? "#f8fafc" : "#ffffff";
  const nailFill = isSelected ? "#f1f5f9" : "#f8fafc";
  const bgCard = isSelected ? "#ecfdf5" : "#ffffff";

  // Coordinates for 5 toes across viewBox 0 0 110 115
  // Toe 1 (Stortå): x ≈ 20..35
  // Toe 2 (Pektå): x ≈ 36..49
  // Toe 3 (Långtå): x ≈ 50..62
  // Toe 4 (Ring/4:e tå): x ≈ 63..74
  // Toe 5 (Lilltå): x ≈ 75..86

  if (shape === "egyptian") {
    return (
      <svg viewBox="0 0 110 115" className="w-full h-24 sm:h-26 select-none">
        <rect width="110" height="115" rx="12" fill={bgCard} stroke={isSelected ? "#059669" : "#e2e8f0"} strokeWidth={isSelected ? "2" : "1"} />
        
        {/* Slanted Slope Guide Line (Stortån längst, sluttar rakt nedåt över alla 5 tår) */}
        <line x1="20" y1="16" x2="94" y2="60" stroke={guideLineColor} strokeWidth="2.5" strokeLinecap="round" />
        <circle cx="28" cy="21" r="2.5" fill={guideLineColor} />

        {/* 5-Toe Foot Outline */}
        <path
          d="
            M 20,96
            C 18,75 20,60 20,44
            C 20,28 26,22 32,22 C 38,22 40,28 40,46
            C 41,52 42,52 43,46
            C 44,34 48,30 52,30 C 56,30 57,35 57,48
            C 58,54 59,54 60,48
            C 61,39 64,37 68,37 C 72,37 73,42 73,52
            C 74,56 75,56 76,52
            C 77,45 80,44 83,44 C 86,44 87,48 87,58
            C 88,62 89,62 90,58
            C 91,52 93,51 96,51 C 99,51 100,55 100,66
            C 100,78 98,88 92,98 C 86,106 68,108 58,108 C 44,108 24,104 20,96 Z
          "
          fill={skinFill}
          stroke={strokeColor}
          strokeWidth="1.8"
          strokeLinejoin="round"
        />

        {/* 5 Toe Nails */}
        <path d="M 24,28 Q 30,25 36,28 Q 30,35 24,28 Z" fill={nailFill} stroke={strokeColor} strokeWidth="1" />
        <path d="M 45,36 Q 48,34 52,36 Q 48,41 45,36 Z" fill={nailFill} stroke={strokeColor} strokeWidth="0.8" />
        <path d="M 62,42 Q 65,40 68,42 Q 65,47 62,42 Z" fill={nailFill} stroke={strokeColor} strokeWidth="0.8" />
        <path d="M 78,49 Q 81,47 84,49 Q 81,53 78,49 Z" fill={nailFill} stroke={strokeColor} strokeWidth="0.8" />
        <path d="M 92,56 Q 94,54 97,56 Q 94,59 92,56 Z" fill={nailFill} stroke={strokeColor} strokeWidth="0.8" />

        {/* Toe Crease Lines */}
        <path d="M 25,50 Q 30,52 35,50" stroke={strokeColor} strokeWidth="1" fill="none" strokeLinecap="round" />
        <path d="M 26,54 Q 30,56 34,54" stroke={strokeColor} strokeWidth="0.8" fill="none" strokeLinecap="round" />
      </svg>
    );
  }

  if (shape === "roman") {
    return (
      <svg viewBox="0 0 110 115" className="w-full h-24 sm:h-26 select-none">
        <rect width="110" height="115" rx="12" fill={bgCard} stroke={isSelected ? "#059669" : "#e2e8f0"} strokeWidth={isSelected ? "2" : "1"} />
        
        {/* Straight Horizontal Guide Line across first 3 toes */}
        <line x1="18" y1="22" x2="94" y2="22" stroke={guideLineColor} strokeWidth="2.5" strokeLinecap="round" />
        <circle cx="28" cy="22" r="2.5" fill={guideLineColor} />
        <circle cx="48" cy="22" r="2.5" fill={guideLineColor} />
        <circle cx="64" cy="22" r="2.5" fill={guideLineColor} />

        {/* 5-Toe Foot Outline */}
        <path
          d="
            M 20,96
            C 18,75 20,60 20,44
            C 20,28 26,22 32,22 C 38,22 40,28 40,46
            C 41,52 42,52 43,46
            C 44,28 48,22 52,22 C 56,22 57,28 57,48
            C 58,54 59,54 60,48
            C 61,28 64,23 68,23 C 72,23 73,30 73,50
            C 74,56 75,56 76,52
            C 77,40 80,36 83,36 C 86,36 87,42 87,56
            C 88,60 89,60 90,56
            C 91,48 93,46 96,46 C 99,46 100,52 100,66
            C 100,78 98,88 92,98 C 86,106 68,108 58,108 C 44,108 24,104 20,96 Z
          "
          fill={skinFill}
          stroke={strokeColor}
          strokeWidth="1.8"
          strokeLinejoin="round"
        />

        {/* 5 Toe Nails */}
        <path d="M 24,28 Q 30,25 36,28 Q 30,35 24,28 Z" fill={nailFill} stroke={strokeColor} strokeWidth="1" />
        <path d="M 45,28 Q 48,26 52,28 Q 48,33 45,28 Z" fill={nailFill} stroke={strokeColor} strokeWidth="0.8" />
        <path d="M 62,29 Q 65,27 68,29 Q 65,34 62,29 Z" fill={nailFill} stroke={strokeColor} strokeWidth="0.8" />
        <path d="M 78,41 Q 81,39 84,41 Q 81,45 78,41 Z" fill={nailFill} stroke={strokeColor} strokeWidth="0.8" />
        <path d="M 92,51 Q 94,49 97,51 Q 94,54 92,51 Z" fill={nailFill} stroke={strokeColor} strokeWidth="0.8" />

        {/* Toe Crease Lines */}
        <path d="M 25,50 Q 30,52 35,50" stroke={strokeColor} strokeWidth="1" fill="none" strokeLinecap="round" />
        <path d="M 26,54 Q 30,56 34,54" stroke={strokeColor} strokeWidth="0.8" fill="none" strokeLinecap="round" />
      </svg>
    );
  }

  if (shape === "greek") {
    return (
      <svg viewBox="0 0 110 115" className="w-full h-24 sm:h-26 select-none">
        <rect width="110" height="115" rx="12" fill={bgCard} stroke={isSelected ? "#059669" : "#e2e8f0"} strokeWidth={isSelected ? "2" : "1"} />
        
        {/* Roof / Triangle Peak Line with Toe 2 at Apex */}
        <polyline points="18,34 49,15 94,54" stroke={guideLineColor} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <circle cx="49" cy="15" r="2.5" fill={guideLineColor} />

        {/* 5-Toe Foot Outline */}
        <path
          d="
            M 20,96
            C 18,75 20,60 20,46
            C 20,34 26,28 32,28 C 38,28 40,34 40,48
            C 41,54 42,54 43,46
            C 44,26 48,16 52,16 C 56,16 57,24 57,48
            C 58,54 59,54 60,48
            C 61,35 64,30 68,30 C 72,30 73,36 73,52
            C 74,56 75,56 76,52
            C 77,44 80,41 83,41 C 86,41 87,46 87,58
            C 88,62 89,62 90,58
            C 91,52 93,51 96,51 C 99,51 100,56 100,66
            C 100,78 98,88 92,98 C 86,106 68,108 58,108 C 44,108 24,104 20,96 Z
          "
          fill={skinFill}
          stroke={strokeColor}
          strokeWidth="1.8"
          strokeLinejoin="round"
        />

        {/* 5 Toe Nails */}
        <path d="M 24,34 Q 30,31 36,34 Q 30,40 24,34 Z" fill={nailFill} stroke={strokeColor} strokeWidth="1" />
        <path d="M 45,22 Q 48,20 52,22 Q 48,27 45,22 Z" fill={nailFill} stroke={strokeColor} strokeWidth="0.8" />
        <path d="M 62,35 Q 65,33 68,35 Q 65,40 62,35 Z" fill={nailFill} stroke={strokeColor} strokeWidth="0.8" />
        <path d="M 78,46 Q 81,44 84,46 Q 81,50 78,46 Z" fill={nailFill} stroke={strokeColor} strokeWidth="0.8" />
        <path d="M 92,56 Q 94,54 97,56 Q 94,59 92,56 Z" fill={nailFill} stroke={strokeColor} strokeWidth="0.8" />

        {/* Toe Crease Lines */}
        <path d="M 25,52 Q 30,54 35,52" stroke={strokeColor} strokeWidth="1" fill="none" strokeLinecap="round" />
      </svg>
    );
  }

  if (shape === "germanic") {
    return (
      <svg viewBox="0 0 110 115" className="w-full h-24 sm:h-26 select-none">
        <rect width="110" height="115" rx="12" fill={bgCard} stroke={isSelected ? "#059669" : "#e2e8f0"} strokeWidth={isSelected ? "2" : "1"} />
        
        {/* Step Guide Line: Big Toe Step then Straight Flat Line Across Toes 2-5 */}
        <polyline points="18,24 39,24 39,38 94,38" stroke={guideLineColor} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <circle cx="28" cy="24" r="2.5" fill={guideLineColor} />

        {/* 5-Toe Foot Outline */}
        <path
          d="
            M 20,96
            C 18,75 20,60 20,44
            C 20,28 26,24 32,24 C 38,24 40,30 40,46
            C 41,52 42,52 43,46
            C 44,38 48,36 52,36 C 56,36 57,40 57,50
            C 58,54 59,54 60,50
            C 61,38 64,36 68,36 C 72,36 73,40 73,52
            C 74,56 75,56 76,52
            C 77,39 80,37 83,37 C 86,37 87,42 87,54
            C 88,58 89,58 90,54
            C 91,40 93,38 96,38 C 99,38 100,44 100,64
            C 100,78 98,88 92,98 C 86,106 68,108 58,108 C 44,108 24,104 20,96 Z
          "
          fill={skinFill}
          stroke={strokeColor}
          strokeWidth="1.8"
          strokeLinejoin="round"
        />

        {/* 5 Toe Nails */}
        <path d="M 24,30 Q 30,27 36,30 Q 30,36 24,30 Z" fill={nailFill} stroke={strokeColor} strokeWidth="1" />
        <path d="M 45,41 Q 48,39 52,41 Q 48,45 45,41 Z" fill={nailFill} stroke={strokeColor} strokeWidth="0.8" />
        <path d="M 62,41 Q 65,39 68,41 Q 65,45 62,41 Z" fill={nailFill} stroke={strokeColor} strokeWidth="0.8" />
        <path d="M 78,42 Q 81,40 84,42 Q 81,46 78,42 Z" fill={nailFill} stroke={strokeColor} strokeWidth="0.8" />
        <path d="M 92,43 Q 94,41 97,43 Q 94,47 92,43 Z" fill={nailFill} stroke={strokeColor} strokeWidth="0.8" />

        {/* Toe Crease Lines */}
        <path d="M 25,50 Q 30,52 35,50" stroke={strokeColor} strokeWidth="1" fill="none" strokeLinecap="round" />
      </svg>
    );
  }

  // Celtic (Trappstegsform med pektå som topp över alla 5 tår)
  return (
    <svg viewBox="0 0 110 115" className="w-full h-24 sm:h-26 select-none">
      <rect width="110" height="115" rx="12" fill={bgCard} stroke={isSelected ? "#059669" : "#e2e8f0"} strokeWidth={isSelected ? "2" : "1"} />
      
      {/* Staircase Step Profile Line */}
      <polyline points="18,30 38,30 38,18 56,18 56,32 72,32 72,42 86,42 86,52 98,52" stroke={guideLineColor} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <circle cx="47" cy="18" r="2.5" fill={guideLineColor} />

      {/* 5-Toe Foot Outline */}
      <path
        d="
          M 20,96
          C 18,75 20,60 20,46
          C 20,34 26,30 32,30 C 38,30 40,36 40,48
          C 41,54 42,54 43,46
          C 44,28 48,18 52,18 C 56,18 57,26 57,48
          C 58,54 59,54 60,48
          C 61,36 64,32 68,32 C 72,32 73,38 73,52
          C 74,56 75,56 76,52
          C 77,44 80,42 83,42 C 86,42 87,48 87,58
          C 88,62 89,62 90,58
          C 91,54 93,52 96,52 C 99,52 100,56 100,66
          C 100,78 98,88 92,98 C 86,106 68,108 58,108 C 44,108 24,104 20,96 Z
        "
        fill={skinFill}
        stroke={strokeColor}
        strokeWidth="1.8"
        strokeLinejoin="round"
      />

      {/* 5 Toe Nails */}
      <path d="M 24,35 Q 30,32 36,35 Q 30,41 24,35 Z" fill={nailFill} stroke={strokeColor} strokeWidth="1" />
      <path d="M 45,24 Q 48,22 52,24 Q 48,29 45,24 Z" fill={nailFill} stroke={strokeColor} strokeWidth="0.8" />
      <path d="M 62,37 Q 65,35 68,37 Q 65,42 62,37 Z" fill={nailFill} stroke={strokeColor} strokeWidth="0.8" />
      <path d="M 78,47 Q 81,45 84,47 Q 81,51 78,47 Z" fill={nailFill} stroke={strokeColor} strokeWidth="0.8" />
      <path d="M 92,57 Q 94,55 97,57 Q 94,60 92,57 Z" fill={nailFill} stroke={strokeColor} strokeWidth="0.8" />

      {/* Toe Crease Lines */}
      <path d="M 25,52 Q 30,54 35,52" stroke={strokeColor} strokeWidth="1" fill="none" strokeLinecap="round" />
    </svg>
  );
}

export default function SizeAdvisorModal({
  isOpen,
  onClose,
  initialShoeHandle,
  onSelectSize,
  isStandaloneTab = false
}: SizeAdvisorModalProps) {
  const { t, language, setLanguage } = useLanguage();

  // Synchronize language from URL parameter (e.g. from Shopify storefront iframe "?lang=sv", "?locale=en", etc.)
  useEffect(() => {
    if (typeof window !== "undefined") {
      const urlParams = new URLSearchParams(window.location.search);
      const urlLang = urlParams.get("lang") || urlParams.get("locale");
      if (urlLang) {
        const cleanCode = urlLang.toLowerCase().substring(0, 2) as SupportedLanguage;
        if (["sv", "en", "no", "da", "de", "fi"].includes(cleanCode)) {
          setLanguage(cleanCode);
        }
      }
    }
  }, [setLanguage]);

  // Available shoes list from server
  const [shoes, setShoes] = useState<ShoeSizingProfile[]>([]);
  const [selectedShoe, setSelectedShoe] = useState<ShoeSizingProfile | null>(null);
  const [loadingShoes, setLoadingShoes] = useState(true);

  // Active Modes: "guided" (Grafisk Guide), "direct" (Snabbkalkylator), "ai_chat" (Fråga AI)
  const [activeMode, setActiveMode] = useState<"guided" | "direct" | "ai_chat">("guided");

  // Inputs
  const [footLengthCm, setFootLengthCm] = useState<number>(26.8);
  const [footWidth, setFootWidth] = useState<FootWidthOption>("normal");
  const [toeShape, setToeShape] = useState<ToeShapeOption>("egyptian");
  const [sockType, setSockType] = useState<SockTypeOption>("regular");
  const [insoleType, setInsoleType] = useState<InsoleTypeOption>("original");
  const [fitPreference, setFitPreference] = useState<FitPreferenceOption>("standard_barefoot");
  const [hasHalluxValgus, setHasHalluxValgus] = useState(false);
  const [hasHighInstep, setHasHighInstep] = useState(false);
  const [hasHeelSlipHistory, setHasHeelSlipHistory] = useState(false);

  // Snabbkalkylator States
  const [directInputType, setDirectInputType] = useState<"foot_mm" | "regular_shoe_size">("foot_mm");
  const [regularSizeInput, setRegularSizeInput] = useState<string>("42");

  // Calculation Result
  const [calculating, setCalculating] = useState(false);
  const [recommendation, setRecommendation] = useState<SizeRecommendationResult | null>(null);
  const [showMeasureHelp, setShowMeasureHelp] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  // AI Chat Inside Modal
  const [chatMessages, setChatMessages] = useState<{ role: "user" | "assistant"; content: string }[]>([
    {
      role: "assistant",
      content: t.chatInitialMsg
    }
  ]);
  const [chatInput, setChatInput] = useState("");
  const [chatLoading, setChatLoading] = useState(false);

  // Update initial message when language changes
  useEffect(() => {
    setChatMessages(prev => {
      if (prev.length === 1 && prev[0].role === "assistant") {
        return [{ role: "assistant", content: t.chatInitialMsg }];
      }
      return prev;
    });
  }, [t.chatInitialMsg]);

  // Load shoes from server on mount
  useEffect(() => {
    fetchShoes();
  }, []);

  // Update selected shoe when initialShoeHandle changes or shoes are loaded
  useEffect(() => {
    if (shoes.length > 0) {
      if (initialShoeHandle) {
        const found = shoes.find(s => s.handle === initialShoeHandle || s.productId === initialShoeHandle);
        if (found) {
          setSelectedShoe(found);
          return;
        }
      }
      if (!selectedShoe) {
        setSelectedShoe(shoes[0]);
      }
    }
  }, [shoes, initialShoeHandle]);

  // Recalculate whenever inputs or selected shoe changes
  useEffect(() => {
    if (selectedShoe && footLengthCm > 0) {
      calculateRecommendation();
    }
  }, [selectedShoe, footLengthCm, footWidth, toeShape, sockType, insoleType, fitPreference, hasHalluxValgus, hasHighInstep, hasHeelSlipHistory]);

  const fetchShoes = async () => {
    setLoadingShoes(true);
    try {
      const res = await fetch("/api/size-advisor/shoes");
      if (res.ok) {
        const data = await res.json();
        if (data.shoes) {
          setShoes(data.shoes);
          if (initialShoeHandle) {
            const matched = data.shoes.find((s: ShoeSizingProfile) => s.handle === initialShoeHandle || s.productId === initialShoeHandle);
            if (matched) setSelectedShoe(matched);
            else setSelectedShoe(data.shoes[0]);
          } else {
            setSelectedShoe(data.shoes[0]);
          }
        }
      }
    } catch (err) {
      console.error("Failed to fetch shoes for size advisor:", err);
    } finally {
      setLoadingShoes(false);
    }
  };

  const calculateRecommendation = async () => {
    if (!selectedShoe) return;
    setCalculating(true);
    try {
      const res = await fetch("/api/size-advisor/calculate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          shoeHandle: selectedShoe.handle,
          productId: selectedShoe.productId,
          footLengthCm,
          footLengthMm: Math.round(footLengthCm * 10),
          footWidth,
          toeShape,
          sockType,
          insoleType,
          fitPreference,
          hasHalluxValgus,
          hasHighInstep,
          hasHeelSlipHistory
        })
      });

      if (res.ok) {
        const data = await res.json();
        if (data.result) {
          setRecommendation(data.result);
        }
      }
    } catch (err) {
      console.error("Calculation error:", err);
    } finally {
      setCalculating(false);
    }
  };

  const handleSendChatMessage = async (presetText?: string) => {
    const textToSend = presetText || chatInput.trim();
    if (!textToSend) return;

    setChatMessages(prev => [...prev, { role: "user", content: textToSend }]);
    if (!presetText) setChatInput("");
    setChatLoading(true);

    try {
      const res = await fetch("/api/size-advisor/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          query: textToSend,
          footLengthMm: Math.round(footLengthCm * 10),
          selectedShoe: selectedShoe ? { productName: selectedShoe.productName, handle: selectedShoe.handle } : null,
          fitContext: {
            footWidth,
            toeShape,
            sockType,
            fitPreference,
            hasHalluxValgus,
            hasHeelSlipHistory,
            recommendedSize: recommendation?.recommendedSize
          }
        })
      });

      if (res.ok) {
        const data = await res.json();
        setChatMessages(prev => [...prev, { role: "assistant", content: data.reply }]);
      } else {
        setChatMessages(prev => [...prev, { role: "assistant", content: "För barfotaskor rekommenderar vi ca 8–12 mm rörelsemarginal framför tårna. Välj storlek baserat på fotens längsta punkt!" }]);
      }
    } catch (err) {
      setChatMessages(prev => [...prev, { role: "assistant", content: "Vi rekommenderar ca 8–12 mm marginal. Hör av dig om du vill att vi dubbelkollar dina mått manuellt!" }]);
    } finally {
      setChatLoading(false);
    }
  };

  const handleCopyRecommendation = () => {
    if (!recommendation) return;
    const text = `Tjåkko Storleksrekommendation:\nModell: ${selectedShoe?.productName}\nFotmått: ${footLengthCm} cm\nRekommenderad storlek: ${recommendation.recommendedSize} (Innermått: ${(recommendation.recommendedSizeEntry.innerLengthMm / 10).toFixed(1)} cm)\nFri rörelsemarginal: ${recommendation.toeRoomMarginMm} mm\nLänk: https://tjakko.se/products/${selectedShoe?.handle}`;
    navigator.clipboard.writeText(text);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
  };

  // Convert regular shoe size to approx foot length mm
  const handleRegularSizeChange = (sz: string) => {
    setRegularSizeInput(sz);
    const num = parseInt(sz) || 42;
    // Standard European shoe mapping: e.g. 42 is typically ~26.8 cm foot length
    const approxLengthCm = parseFloat(((num - 32) * 0.67 + 20.1).toFixed(1));
    setFootLengthCm(approxLengthCm);
  };

  // -------------------------------------------------------------
  // 🦶 DYNAMIC HORIZONTAL FOOT SVG GENERATOR (5 ANATOMICAL FOOT TYPES)
  // -------------------------------------------------------------
  const generateDynamicFootPaths = () => {
    // Width offset factors
    let topY = 50;
    let botY = 130;
    if (footWidth === "narrow") { topY = 56; botY = 124; }
    else if (footWidth === "wide") { topY = 44; botY = 136; }
    else if (footWidth === "extra_wide") { topY = 38; botY = 142; }

    // Foot tip X-position based on foot length slider (21cm -> 176px, 31cm -> 234px)
    const baseTipX = Math.min(235, Math.max(176, 52 + (footLengthCm * 6.2)));

    // Individual toe tip X coordinates for the 5 foot types
    let x1 = baseTipX; // Big toe (Tå 1)
    let x2 = baseTipX - 9; // Index toe (Tå 2)
    let x3 = baseTipX - 18; // Middle toe (Tå 3)
    let x4 = baseTipX - 28; // 4th toe (Tå 4)
    let x5 = baseTipX - 38; // Pinky toe (Tå 5)
    let guideLineType = "slope";

    if (toeShape === "egyptian") {
      // Egyptiska: Stortån längst, tårna sluttar mjukt i jämn vinkel ned mot lilltån
      x1 = baseTipX;
      x2 = baseTipX - 9;
      x3 = baseTipX - 18;
      x4 = baseTipX - 28;
      x5 = baseTipX - 38;
      guideLineType = "slope";
    } else if (toeShape === "roman") {
      // Romerska: Första 3 tårna (1, 2, 3) är lika långa och bildar en plan/rak linje
      x1 = baseTipX;
      x2 = baseTipX;
      x3 = baseTipX - 1;
      x4 = baseTipX - 16;
      x5 = baseTipX - 30;
      guideLineType = "roman_flat";
    } else if (toeShape === "greek") {
      // Grekiska: Pektån (Tå 2) är längst och sticker framför stortån som ett tak/spets
      x1 = baseTipX - 10;
      x2 = baseTipX;
      x3 = baseTipX - 10;
      x4 = baseTipX - 22;
      x5 = baseTipX - 35;
      guideLineType = "greek_peak";
    } else if (toeShape === "germanic") {
      // Germanska: Stortån längst och övriga 4 tår i en rak jämn rad
      x1 = baseTipX;
      x2 = baseTipX - 15;
      x3 = baseTipX - 15;
      x4 = baseTipX - 16;
      x5 = baseTipX - 17;
      guideLineType = "germanic_step";
    } else {
      // Keltiska: Trappstegsform med pektå (2) som högsta punkt, stortå och långtå som trappsteg
      x1 = baseTipX - 8;
      x2 = baseTipX;
      x3 = baseTipX - 8;
      x4 = baseTipX - 20;
      x5 = baseTipX - 30;
      guideLineType = "celtic_staircase";
    }

    // Toe Y centers & widths
    const y1 = topY + 9;
    const y2 = topY + 25;
    const y3 = topY + 39;
    const y4 = topY + 52;
    const y5 = topY + 65;

    // Metatarsal web X base
    const webX = baseTipX - 44;

    // Hallux Valgus Medial Bump logic
    let medialJointPath = `C 120,${topY + 2} 75,${topY + 12} 42,90`;
    if (hasHalluxValgus) {
      medialJointPath = `C 135,${topY - 8} 118,${topY - 6} 95,${topY + 4} C 75,${topY + 10} 48,70 42,90`;
    }

    // Full 5-toe continuous anatomical foot outline path
    const footPathD = `
      M 42,90 
      C 42,118 70,${botY} 115,${botY}
      C 135,${botY} 150,${botY - 2} ${webX + 4},${y5 + 6}
      C ${webX + 16},${y5 + 6} ${x5},${y5 + 5} ${x5},${y5}
      C ${x5},${y5 - 5} ${webX + 16},${y5 - 5} ${webX + 6},${y4 + 6}
      C ${webX + 18},${y4 + 6} ${x4},${y4 + 5} ${x4},${y4}
      C ${x4},${y4 - 5} ${webX + 18},${y4 - 5} ${webX + 6},${y3 + 6}
      C ${webX + 18},${y3 + 6} ${x3},${y3 + 5} ${x3},${y3}
      C ${x3},${y3 - 5} ${webX + 18},${y3 - 5} ${webX + 6},${y2 + 6}
      C ${webX + 18},${y2 + 6} ${x2},${y2 + 5} ${x2},${y2}
      C ${x2},${y2 - 5} ${webX + 18},${y2 - 5} ${webX + 4},${y1 + 8}
      C ${webX + 16},${y1 + 8} ${x1},${y1 + 7} ${x1},${y1}
      C ${x1},${y1 - 8} ${webX + 16},${topY} 150,${topY}
      ${medialJointPath}
      Z
    `.replace(/\s+/g, ' ').trim();

    // Sock outer contour factor
    const sockOffset = sockType === "barefoot_thin" ? 0 : sockType === "regular" ? 2 : sockType === "wool_hiking" ? 4 : 6;

    return {
      footPathD,
      baseTipX,
      topY,
      botY,
      x1, x2, x3, x4, x5,
      y1, y2, y3, y4, y5,
      webX,
      guideLineType,
      sockOffset
    };
  };

  const dynamicFoot = generateDynamicFootPaths();

  if (!isOpen && !isStandaloneTab) return null;

  const modalContent = (
    <div className={`flex flex-col bg-white text-natural-text-dark ${isStandaloneTab ? "rounded-3xl border border-natural-border shadow-xs" : "w-full max-w-5xl max-h-[92vh] rounded-3xl shadow-2xl border border-natural-border overflow-hidden"} antialiased`}>
      
      {/* 🌲 HEADER */}
      <div className="bg-natural-card px-5 sm:px-7 py-4 border-b border-natural-border flex items-center justify-between gap-4 sticky top-0 z-20">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-2xl bg-natural-primary text-white flex items-center justify-center shadow-xs">
            <Ruler className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-display font-extrabold text-base sm:text-lg text-natural-text-heading">
                {t.advisorTitle}
              </h3>
              <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold border border-emerald-200 hidden sm:inline-block">
                {t.exactInnerMeasure}
              </span>
            </div>
            <p className="text-xs text-natural-text-secondary">
              {t.advisorSubtitle}
            </p>
          </div>
        </div>

        {/* Action Controls & Language Selector */}
        <div className="flex items-center gap-2">
          {/* Mode Switcher */}
          <div className="flex bg-natural-aside p-1 rounded-xl border border-natural-border text-xs">
            <button
              onClick={() => setActiveMode("guided")}
              className={`px-3 py-1.5 rounded-lg font-semibold transition cursor-pointer flex items-center gap-1.5 ${
                activeMode === "guided" ? "bg-white text-natural-primary shadow-3xs" : "text-natural-text-muted hover:text-natural-text-heading"
              }`}
            >
              <Sliders className="h-3.5 w-3.5" />
              <span>{t.modeGuided}</span>
            </button>
            <button
              onClick={() => setActiveMode("direct")}
              className={`px-3 py-1.5 rounded-lg font-semibold transition cursor-pointer flex items-center gap-1.5 ${
                activeMode === "direct" ? "bg-white text-natural-primary shadow-3xs" : "text-natural-text-muted hover:text-natural-text-heading"
              }`}
            >
              <Zap className="h-3.5 w-3.5 text-amber-600" />
              <span>{t.modeDirect}</span>
            </button>
            <button
              onClick={() => setActiveMode("ai_chat")}
              className={`px-3 py-1.5 rounded-lg font-semibold transition cursor-pointer flex items-center gap-1.5 ${
                activeMode === "ai_chat" ? "bg-natural-primary text-white shadow-3xs" : "text-natural-text-muted hover:text-natural-text-heading"
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>{t.modeAiChat}</span>
            </button>
          </div>

          {/* Integrated Language Selector */}
          <LanguageSelector variant="modal" />

          {!isStandaloneTab && (
            <button
              onClick={onClose}
              className="p-2 rounded-xl text-natural-text-muted hover:text-natural-text-heading hover:bg-natural-aside transition cursor-pointer"
              title="Stäng storleksväljaren"
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </div>
      </div>

      {/* 🥾 SKOMODELL-VÄLJARE / AKTIV SKO STRIP */}
      <div className="bg-natural-bg/70 px-5 sm:px-7 py-3 border-b border-natural-border flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2">
          <span className="font-semibold text-natural-text-muted uppercase font-mono text-[11px]">{t.selectedShoeModel}:</span>
          <select
            value={selectedShoe?.handle || ""}
            onChange={(e) => {
              const s = shoes.find(x => x.handle === e.target.value);
              if (s) setSelectedShoe(s);
            }}
            className="font-bold text-natural-primary bg-white border border-natural-border rounded-xl px-3 py-1.5 text-xs outline-none focus:border-natural-primary shadow-3xs cursor-pointer"
          >
            {shoes.map((shoe, idx) => (
              <option key={`${shoe.productId || shoe.handle}-${idx}`} value={shoe.handle}>
                {shoe.productName} ({shoe.category})
              </option>
            ))}
          </select>
        </div>

        {selectedShoe && (
          <div className="flex items-center gap-2 text-[11px] text-natural-text-secondary flex-wrap">
            <span className="flex items-center gap-1 bg-white px-2.5 py-1 rounded-lg border border-natural-border">
              <span className="font-semibold text-natural-text-dark">{t.lastWidth}:</span> {selectedShoe.lastWidthDescription}
            </span>
            <span className={`flex items-center gap-1 px-2.5 py-1 rounded-lg border font-mono font-medium ${
              selectedShoe.dropMm === 0 
                ? "bg-emerald-50 text-emerald-900 border-emerald-200" 
                : "bg-amber-50 text-amber-900 border-amber-200"
            }`}>
              <span className="font-bold">Drop:</span> {selectedShoe.dropMm} mm {selectedShoe.dropMm === 0 ? "(Zero-Drop)" : "(Klassisk klack)"}
            </span>
            {selectedShoe.heelHeightMm !== undefined && (
              <span className="flex items-center gap-1 bg-white px-2.5 py-1 rounded-lg border border-natural-border font-mono">
                <span className="font-medium text-natural-text-dark">Klackhöjd:</span> {selectedShoe.heelHeightMm} mm
              </span>
            )}
            {selectedShoe.materialDescription && (
              <span className="flex items-center gap-1 bg-white px-2.5 py-1 rounded-lg border border-natural-border max-w-[280px] truncate" title={selectedShoe.materialDescription}>
                <span className="font-medium text-natural-text-dark">Material:</span> {selectedShoe.materialDescription}
              </span>
            )}
            <button
              onClick={() => setShowMeasureHelp(true)}
              className="text-natural-primary hover:underline font-semibold flex items-center gap-1 cursor-pointer ml-auto"
            >
              <HelpCircle className="h-3.5 w-3.5" />
              <span>{t.howToMeasureFoot}</span>
            </button>
          </div>
        )}
      </div>

      {/* 📦 BODY STAGE */}
      <div className="flex-1 overflow-y-auto p-5 sm:p-7 space-y-6">

        {/* ----------------- MODE 1: GRAFISK GUIDE ----------------- */}
        {activeMode === "guided" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start animate-fade-in">
            
            {/* VÄNSTER KOLUMN: GRAFISKA VAL & ANATOMI (7 cols) */}
            <div className="lg:col-span-7 space-y-5">

              {/* 📏 FRÅGA 1: FOTLÄNGD / LINJAL */}
              <div className="bg-natural-card rounded-2xl border border-natural-border p-4 sm:p-5 shadow-3xs space-y-3.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="h-6 w-6 rounded-full bg-natural-primary text-white text-xs font-bold flex items-center justify-center">1</span>
                    <h4 className="font-bold text-sm text-natural-text-heading">
                      {t.step1FootLength}
                    </h4>
                  </div>
                  <span className="text-xs font-mono font-bold text-natural-primary bg-natural-primary/10 px-2.5 py-1 rounded-lg">
                    {footLengthCm} cm ({Math.round(footLengthCm * 10)} mm)
                  </span>
                </div>

                {/* Visuell Linjal Slider */}
                <div className="space-y-2 pt-1">
                  <input
                    type="range"
                    min="21.0"
                    max="30.5"
                    step="0.1"
                    value={footLengthCm}
                    onChange={(e) => setFootLengthCm(parseFloat(e.target.value))}
                    className="w-full accent-natural-primary cursor-pointer h-2.5 bg-natural-border rounded-lg"
                  />
                  <div className="flex justify-between text-[10px] text-natural-text-muted font-mono px-1">
                    <span>21.0 cm (Stl 35)</span>
                    <span>24.5 cm (Stl 38/39)</span>
                    <span>27.0 cm (Stl 42)</span>
                    <span>30.5 cm (Stl 46)</span>
                  </div>
                </div>

                {/* Snabbval & Manuella knappar */}
                <div className="pt-2 flex flex-wrap items-center gap-2 border-t border-natural-border text-xs">
                  <span className="text-natural-text-muted text-[11px]">{t.quickSelectCommonFoot}:</span>
                  {[23.5, 24.2, 25.0, 25.8, 26.5, 27.2, 28.0, 28.8].map((cm) => (
                    <button
                      key={cm}
                      onClick={() => setFootLengthCm(cm)}
                      className={`px-2 py-1 rounded-md text-[11px] font-mono transition cursor-pointer ${
                        footLengthCm === cm
                          ? "bg-natural-primary text-white font-bold"
                          : "bg-white border border-natural-border text-natural-text-dark hover:bg-natural-aside"
                      }`}
                    >
                      {cm} cm
                    </button>
                  ))}
                </div>
              </div>

              {/* 🦶 FRÅGA 2: TÅFORM & BREDD MED TYDLIGA ANATOMISKA BILDER */}
              <div className="bg-natural-card rounded-2xl border border-natural-border p-4 sm:p-5 shadow-3xs space-y-4">
                <div className="flex items-center gap-2">
                  <span className="h-6 w-6 rounded-full bg-natural-primary text-white text-xs font-bold flex items-center justify-center">2</span>
                  <h4 className="font-bold text-sm text-natural-text-heading">
                    {t.step2ToeShapeAndWidth}
                  </h4>
                </div>

                {/* Tåform-kort med bilder */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-[11px] font-bold text-natural-text-muted uppercase tracking-wider">
                      {t.toeShapeClickPrompt}
                    </label>
                    <span className="text-[10px] text-natural-primary font-semibold">{t.liveFitUpdates}</span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2 sm:gap-2.5">
                    {[
                      {
                        id: "egyptian" as ToeShapeOption,
                        label: t.egyptian,
                        badge: t.egyptianBadge,
                        desc: t.egyptianDesc
                      },
                      {
                        id: "roman" as ToeShapeOption,
                        label: t.roman,
                        badge: t.romanBadge,
                        desc: t.romanDesc
                      },
                      {
                        id: "greek" as ToeShapeOption,
                        label: t.greek,
                        badge: t.greekBadge,
                        desc: t.greekDesc
                      },
                      {
                        id: "germanic" as ToeShapeOption,
                        label: t.germanic,
                        badge: t.germanicBadge,
                        desc: t.germanicDesc
                      },
                      {
                        id: "celtic" as ToeShapeOption,
                        label: t.celtic,
                        badge: t.celticBadge,
                        desc: t.celticDesc
                      }
                    ].map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setToeShape(item.id)}
                        className={`p-2.5 rounded-2xl text-left border-2 transition cursor-pointer flex flex-col justify-between relative overflow-hidden ${
                          toeShape === item.id
                            ? "border-emerald-600 bg-emerald-50/80 shadow-xs"
                            : "border-natural-border bg-white text-natural-text-dark hover:border-natural-primary/50 hover:bg-natural-aside/40"
                        }`}
                      >
                        {/* Selected Check Pill */}
                        {toeShape === item.id && (
                          <div className="absolute top-2 right-2 h-4 w-4 rounded-full bg-emerald-600 text-white flex items-center justify-center shadow-3xs">
                            <Check className="h-3 w-3 stroke-[3]" />
                          </div>
                        )}

                        {/* Anatomical Illustration SVG */}
                        <div className="w-full mb-1.5">
                          <ToeShapeIllustration shape={item.id} isSelected={toeShape === item.id} />
                        </div>

                        <div>
                          <span className="text-xs font-bold block text-natural-text-heading">{item.label}</span>
                          <span className="text-[9.5px] text-emerald-800 font-semibold block mt-0.5">{item.badge}</span>
                          <p className="text-[10.5px] text-natural-text-secondary font-normal mt-1 leading-tight">
                            {item.desc}
                          </p>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Bredd-kort */}
                <div className="pt-3 border-t border-natural-border">
                  <label className="text-[11px] font-bold text-natural-text-muted uppercase tracking-wider block mb-1.5">
                    {t.footWidthLabel}:
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {[
                      { id: "narrow", label: t.widthNarrow, desc: t.widthNarrowDesc },
                      { id: "normal", label: t.widthNormal, desc: t.widthNormalDesc },
                      { id: "wide", label: t.widthWide, desc: t.widthWideDesc },
                      { id: "extra_wide", label: t.widthExtraWide, desc: t.widthExtraWideDesc }
                    ].map((w) => (
                      <button
                        key={w.id}
                        type="button"
                        onClick={() => setFootWidth(w.id as FootWidthOption)}
                        className={`p-2.5 rounded-xl text-left border transition cursor-pointer flex flex-col justify-between ${
                          footWidth === w.id
                            ? "border-emerald-600 bg-emerald-50 text-emerald-950 font-bold shadow-3xs"
                            : "border-natural-border bg-white text-natural-text-dark hover:bg-natural-aside"
                        }`}
                      >
                        <span className="text-xs">{w.label}</span>
                        <span className="text-[10px] text-natural-text-muted font-normal mt-0.5">{w.desc}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Specialtillstånd (Hallux valgus, Hög vrist) */}
                <div className="flex flex-wrap gap-4 pt-2 border-t border-natural-border text-xs">
                  <label className="flex items-center gap-2 cursor-pointer select-none bg-white px-3 py-1.5 rounded-xl border border-natural-border">
                    <input
                      type="checkbox"
                      checked={hasHalluxValgus}
                      onChange={(e) => setHasHalluxValgus(e.target.checked)}
                      className="rounded text-emerald-600 accent-emerald-600 h-4 w-4"
                    />
                    <span className="text-natural-text-dark font-semibold">{t.halluxValgusCheck}</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer select-none bg-white px-3 py-1.5 rounded-xl border border-natural-border">
                    <input
                      type="checkbox"
                      checked={hasHighInstep}
                      onChange={(e) => setHasHighInstep(e.target.checked)}
                      className="rounded text-emerald-600 accent-emerald-600 h-4 w-4"
                    />
                    <span className="text-natural-text-dark font-semibold">{t.highInstepCheck}</span>
                  </label>
                </div>
              </div>

              {/* 🧦 FRÅGA 3: STRUMPORTYP & ANVÄNDNING (GRAFISKA VAL) */}
              <div className="bg-natural-card rounded-2xl border border-natural-border p-4 sm:p-5 shadow-3xs space-y-3.5">
                <div className="flex items-center gap-2">
                  <span className="h-6 w-6 rounded-full bg-natural-primary text-white text-xs font-bold flex items-center justify-center">3</span>
                  <h4 className="font-bold text-sm text-natural-text-heading">
                    {t.step3SocksAndInsoles}
                  </h4>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {[
                    { id: "barefoot_thin", icon: "🩴", label: t.sockThin, extra: "+0 mm" },
                    { id: "regular", icon: "🧦", label: t.sockRegular, extra: "+2 mm" },
                    { id: "wool_hiking", icon: "🐑", label: t.sockWool, extra: "+4 mm" },
                    { id: "thick_winter", icon: "❄️", label: t.sockWinter, extra: "+6 mm" }
                  ].map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setSockType(s.id as SockTypeOption)}
                      className={`p-2.5 rounded-xl text-left border transition cursor-pointer flex flex-col justify-between ${
                        sockType === s.id
                          ? "border-emerald-600 bg-emerald-50 text-emerald-950 font-bold shadow-3xs"
                          : "border-natural-border bg-white text-natural-text-dark hover:bg-natural-aside"
                      }`}
                    >
                      <div className="flex items-center gap-1.5 text-xs">
                        <span>{s.icon}</span>
                        <span>{s.label}</span>
                      </div>
                      <span className="text-[10px] text-natural-text-muted font-mono mt-1">{s.extra}</span>
                    </button>
                  ))}
                </div>

                {/* Sula & Passformskänsla */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-natural-border">
                  <div>
                    <label className="text-[11px] font-bold text-natural-text-muted uppercase tracking-wider block mb-1">
                      {t.insoleLabel}:
                    </label>
                    <select
                      value={insoleType}
                      onChange={(e) => setInsoleType(e.target.value as InsoleTypeOption)}
                      className="w-full bg-white border border-natural-border rounded-xl p-2 text-xs font-medium text-natural-text-dark outline-none cursor-pointer"
                    >
                      <option value="original">{t.insoleOriginal}</option>
                      <option value="thick_orthopedic">{t.insoleOrthopedic}</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-[11px] font-bold text-natural-text-muted uppercase tracking-wider block mb-1">
                      {t.fitPreferenceLabel}:
                    </label>
                    <select
                      value={fitPreference}
                      onChange={(e) => setFitPreference(e.target.value as FitPreferenceOption)}
                      className="w-full bg-white border border-natural-border rounded-xl p-2 text-xs font-medium text-natural-text-dark outline-none cursor-pointer"
                    >
                      <option value="standard_barefoot">{t.fitStandardBarefoot}</option>
                      <option value="snug">{t.fitSnug}</option>
                      <option value="roomy_boots">{t.fitRoomyBoots}</option>
                    </select>
                  </div>
                </div>
              </div>

            </div>

            {/* HÖGER KOLUMN: VISUELL PASSFORMSILLUSTRATÖR & RESULTATKORT (5 cols) */}
            <div className="lg:col-span-5 space-y-5">
              
              {/* 🎨 DYNAMISK PASSFORMS-ILLUSTRATÖR (Interactive Morphing SVG) */}
              <div className="bg-natural-card rounded-2xl border border-natural-border p-4 sm:p-5 shadow-3xs space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-xs uppercase tracking-wider text-natural-text-heading flex items-center gap-1.5">
                    <Footprints className="h-4 w-4 text-emerald-700" />
                    {t.fitVisualizationTitle}
                  </h4>
                  {recommendation && (
                    <span className="text-[11px] font-mono font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded border border-emerald-300">
                      +{recommendation.toeRoomMarginMm} mm {t.toeRoomMarginText}
                    </span>
                  )}
                </div>

                {/* SVG Visualizer Canvas */}
                <div className="bg-stone-50/95 rounded-2xl p-4 border border-natural-border flex flex-col items-center justify-center relative overflow-hidden h-60 shadow-inner">
                  <svg viewBox="0 0 310 180" className="w-full h-full max-w-[300px]">
                    {/* Skons yttersula / Lästprofil (Anatomisk bred tåbox) */}
                    <path
                      d="M 32,90 C 32,46 55,26 115,24 C 175,22 235,24 268,52 C 286,66 286,114 268,128 C 235,156 175,158 115,156 C 55,154 32,134 32,90 Z"
                      fill="#ffffff"
                      stroke="#354238"
                      strokeWidth="2.5"
                    />

                    {/* Skons innersula / Innersulans kantlinje */}
                    <path
                      d="M 36,90 C 36,50 58,30 115,28 C 170,26 230,28 262,55 C 278,68 278,112 262,125 C 230,152 170,154 115,152 C 58,150 36,130 36,90 Z"
                      fill="none"
                      stroke="#cbd5e1"
                      strokeWidth="1"
                      strokeDasharray="2,2"
                    />

                    {/* Tåboxens framkant / Referenslinje för maximalt innermått */}
                    <line x1="268" y1="36" x2="268" y2="144" stroke="#94a3b8" strokeWidth="1" strokeDasharray="3,3" />

                    {/* FOTENS KONTUR INUTI SKON (DYNAMISKT ANATOMISKT MORFAD EFTER DE 5 TÅTYPERNA) */}
                    {recommendation && (
                      <g transform="translate(4, 0)">
                        
                        {/* Strumplager (om tjockare socka vald) */}
                        {dynamicFoot.sockOffset > 0 && (
                          <path
                            d={dynamicFoot.footPathD}
                            fill="none"
                            stroke="#94a3b8"
                            strokeWidth={dynamicFoot.sockOffset * 2.8}
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            opacity="0.4"
                          />
                        )}

                        {/* Fotens faktiska anatomiska kropp */}
                        <path
                          d={dynamicFoot.footPathD}
                          fill="rgba(53, 66, 56, 0.16)"
                          stroke="#1e293b"
                          strokeWidth="2.2"
                          strokeLinejoin="round"
                        />

                        {/* Tårnas naglar (Horisontell orientering för alla 5 tår) */}
                        <g fill="#f1f5f9" stroke="#334155" strokeWidth="0.8">
                          {/* Stortånagel (Tå 1) */}
                          <path d={`M ${dynamicFoot.x1 - 2},${dynamicFoot.y1 - 5} Q ${dynamicFoot.x1 - 9},${dynamicFoot.y1} ${dynamicFoot.x1 - 2},${dynamicFoot.y1 + 5} Q ${dynamicFoot.x1 - 1},${dynamicFoot.y1} ${dynamicFoot.x1 - 2},${dynamicFoot.y1 - 5} Z`} />
                          {/* Pektånagel (Tå 2) */}
                          <path d={`M ${dynamicFoot.x2 - 2},${dynamicFoot.y2 - 3.5} Q ${dynamicFoot.x2 - 7},${dynamicFoot.y2} ${dynamicFoot.x2 - 2},${dynamicFoot.y2 + 3.5} Q ${dynamicFoot.x2 - 1},${dynamicFoot.y2} ${dynamicFoot.x2 - 2},${dynamicFoot.y2 - 3.5} Z`} />
                          {/* Långtånagel (Tå 3) */}
                          <path d={`M ${dynamicFoot.x3 - 2},${dynamicFoot.y3 - 3.5} Q ${dynamicFoot.x3 - 7},${dynamicFoot.y3} ${dynamicFoot.x3 - 2},${dynamicFoot.y3 + 3.5} Q ${dynamicFoot.x3 - 1},${dynamicFoot.y3} ${dynamicFoot.x3 - 2},${dynamicFoot.y3 - 3.5} Z`} />
                          {/* Fjärde tånagel (Tå 4) */}
                          <path d={`M ${dynamicFoot.x4 - 2},${dynamicFoot.y4 - 3} Q ${dynamicFoot.x4 - 6},${dynamicFoot.y4} ${dynamicFoot.x4 - 2},${dynamicFoot.y4 + 3} Q ${dynamicFoot.x4 - 1},${dynamicFoot.y4} ${dynamicFoot.x4 - 2},${dynamicFoot.y4 - 3} Z`} />
                          {/* Lilltånagel (Tå 5) */}
                          <path d={`M ${dynamicFoot.x5 - 2},${dynamicFoot.y5 - 2.5} Q ${dynamicFoot.x5 - 5},${dynamicFoot.y5} ${dynamicFoot.x5 - 2},${dynamicFoot.y5 + 2.5} Q ${dynamicFoot.x5 - 1},${dynamicFoot.y5} ${dynamicFoot.x5 - 2},${dynamicFoot.y5 - 2.5} Z`} />
                        </g>

                        {/* Tåledsstreck / Knuckle creases */}
                        <g stroke="#334155" strokeWidth="0.8" strokeLinecap="round" fill="none">
                          <path d={`M ${dynamicFoot.x1 - 16},${dynamicFoot.y1 - 4} Q ${dynamicFoot.x1 - 14},${dynamicFoot.y1} ${dynamicFoot.x1 - 16},${dynamicFoot.y1 + 4}`} />
                          <path d={`M ${dynamicFoot.x2 - 14},${dynamicFoot.y2 - 3} Q ${dynamicFoot.x2 - 12},${dynamicFoot.y2} ${dynamicFoot.x2 - 14},${dynamicFoot.y2 + 3}`} />
                        </g>

                        {/* TÅPROFIL-REFERENSLINJE (Horisontell representation av tåformen från bilderna) */}
                        {toeShape === "egyptian" && (
                          <line
                            x1={dynamicFoot.x1 + 3}
                            y1={dynamicFoot.y1}
                            x2={dynamicFoot.x5 + 3}
                            y2={dynamicFoot.y5}
                            stroke="#059669"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeDasharray="2,2"
                          />
                        )}
                        {toeShape === "roman" && (
                          <g>
                            <line
                              x1={dynamicFoot.x1 + 3}
                              y1={dynamicFoot.y1 - 4}
                              x2={dynamicFoot.x1 + 3}
                              y2={dynamicFoot.y3 + 4}
                              stroke="#059669"
                              strokeWidth="2.2"
                              strokeLinecap="round"
                            />
                            <line
                              x1={dynamicFoot.x1 + 3}
                              y1={dynamicFoot.y3 + 4}
                              x2={dynamicFoot.x5 + 3}
                              y2={dynamicFoot.y5}
                              stroke="#059669"
                              strokeWidth="1.5"
                              strokeDasharray="2,2"
                            />
                          </g>
                        )}
                        {toeShape === "greek" && (
                          <polyline
                            points={`${dynamicFoot.x1 + 3},${dynamicFoot.y1} ${dynamicFoot.x2 + 4},${dynamicFoot.y2} ${dynamicFoot.x5 + 3},${dynamicFoot.y5}`}
                            stroke="#059669"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            fill="none"
                          />
                        )}
                        {toeShape === "germanic" && (
                          <polyline
                            points={`${dynamicFoot.x1 + 3},${dynamicFoot.y1 - 3} ${dynamicFoot.x1 + 3},${dynamicFoot.y1 + 5} ${dynamicFoot.x2 + 3},${dynamicFoot.y1 + 5} ${dynamicFoot.x2 + 3},${dynamicFoot.y5 + 2}`}
                            stroke="#059669"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            fill="none"
                          />
                        )}
                        {toeShape === "celtic" && (
                          <polyline
                            points={`${dynamicFoot.x1 + 3},${dynamicFoot.y1} ${dynamicFoot.x1 + 3},${dynamicFoot.y1 + 7} ${dynamicFoot.x2 + 4},${dynamicFoot.y1 + 7} ${dynamicFoot.x2 + 4},${dynamicFoot.y2 + 6} ${dynamicFoot.x3 + 3},${dynamicFoot.y2 + 6} ${dynamicFoot.x3 + 3},${dynamicFoot.y3 + 6} ${dynamicFoot.x4 + 3},${dynamicFoot.y3 + 6} ${dynamicFoot.x4 + 3},${dynamicFoot.y4 + 6} ${dynamicFoot.x5 + 3},${dynamicFoot.y4 + 6} ${dynamicFoot.x5 + 3},${dynamicFoot.y5 + 3}`}
                            stroke="#059669"
                            strokeWidth="1.8"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            fill="none"
                          />
                        )}

                        {/* Hallux Valgus Relief Highlight (om vald) */}
                        {hasHalluxValgus && (
                          <g>
                            <circle cx="120" cy={dynamicFoot.topY - 4} r="7" fill="rgba(239, 68, 68, 0.2)" stroke="#ef4444" strokeWidth="1.2" strokeDasharray="2,2" />
                            <text x="120" y={dynamicFoot.topY - 14} fill="#dc2626" fontSize="7" fontWeight="bold" textAnchor="middle">
                              {t.halluxValgusJointRelief}
                            </text>
                          </g>
                        )}

                        {/* Hög Vrist Markör */}
                        {hasHighInstep && (
                          <path d={`M 90,${dynamicFoot.topY + 12} Q 110,${dynamicFoot.topY + 28} 90,${dynamicFoot.botY - 12}`} fill="none" stroke="#6366f1" strokeWidth="1.5" strokeDasharray="2,2" />
                        )}

                        {/* Tåbox fri zon (grön zon framför längsta tån) */}
                        <rect
                          x={dynamicFoot.baseTipX + 4}
                          y="42"
                          width={Math.max(10, recommendation.toeRoomMarginMm * 2.2)}
                          height="96"
                          fill="rgba(16, 185, 129, 0.25)"
                          stroke="#059669"
                          strokeWidth="1.5"
                          strokeDasharray="2,2"
                          rx="4"
                        />

                        {/* Text: Fri tåmarginal */}
                        <text
                          x={dynamicFoot.baseTipX + 4 + Math.max(10, recommendation.toeRoomMarginMm * 1.1)}
                          y="90"
                          fill="#065f46"
                          fontSize="9"
                          fontWeight="bold"
                          textAnchor="middle"
                          transform={`rotate(90 ${dynamicFoot.baseTipX + 4 + Math.max(10, recommendation.toeRoomMarginMm * 1.1)} 90)`}
                        >
                          +{recommendation.toeRoomMarginMm} mm {t.freeToeMarginShort}
                        </text>
                      </g>
                    )}
                  </svg>

                  <div className="absolute bottom-2 left-3 right-3 flex items-center justify-between text-[10.5px] text-natural-text-muted bg-white/95 backdrop-blur-xs px-2.5 py-1 rounded-lg border border-natural-border">
                    <span className="font-mono font-bold text-natural-text-heading">
                      {t.shapeLabel}: {toeShape === "egyptian" ? t.egyptian : toeShape === "roman" ? t.roman : toeShape === "greek" ? t.greek : toeShape === "germanic" ? t.germanic : t.celtic}
                    </span>
                    <span className="font-bold text-emerald-800 flex items-center gap-1">
                      <span className="h-2 w-2 rounded-full bg-emerald-500 inline-block" />
                      {t.greenZoneLabel}
                    </span>
                  </div>
                </div>
              </div>

              {/* 🏆 REKOMMENDATIONSKORT */}
              {recommendation ? (
                <div className="bg-emerald-50/70 border-2 border-emerald-300 rounded-2xl p-5 shadow-xs space-y-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded">
                        {t.recommendedSize}
                      </span>
                      <div className="flex items-baseline gap-2 mt-1">
                        <span className="font-display font-black text-3xl text-emerald-950">
                          {t.sizePrefix} {recommendation.recommendedSize}
                        </span>
                        <span className="text-xs text-emerald-800 font-medium">
                          ({(recommendation.recommendedSizeEntry.innerLengthMm / 10).toFixed(1)} cm {t.innerMeasureSuffix})
                        </span>
                      </div>
                    </div>

                    <div className="h-10 w-10 rounded-full bg-emerald-600 text-white flex items-center justify-center shadow-xs">
                      <Check className="h-6 w-6" />
                    </div>
                  </div>

                  <p className="text-xs text-emerald-950 leading-relaxed">
                    {recommendation.detailedAnalysis}
                  </p>

                  <div className="p-3 bg-white/80 rounded-xl border border-emerald-200 text-xs space-y-1.5">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-natural-text-secondary">{t.yourFootMeasure}:</span>
                      <span className="font-mono font-bold text-natural-text-dark">{footLengthCm} cm ({Math.round(footLengthCm * 10)} mm)</span>
                    </div>
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-natural-text-secondary">{t.shoeInnerMeasure}:</span>
                      <span className="font-mono font-bold text-natural-text-dark">{(recommendation.recommendedSizeEntry.innerLengthMm / 10).toFixed(1)} cm ({recommendation.recommendedSizeEntry.innerLengthMm} mm)</span>
                    </div>
                    <div className="flex items-center justify-between text-[11px] font-bold text-emerald-900 border-t border-emerald-100 pt-1">
                      <span>{t.toeRoomMargin}:</span>
                      <span className="font-mono">{recommendation.toeRoomMarginMm} mm ({recommendation.toeRoomMarginCm} cm)</span>
                    </div>
                  </div>

                  {/* Storleksjämförelse tabell (Grannstorlekar) */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-emerald-900 uppercase tracking-wider block">
                      {t.neighborSizeComparison}:
                    </label>
                    <div className="space-y-1">
                      {recommendation.comparisons.slice(
                        Math.max(0, recommendation.comparisons.findIndex(c => c.size === recommendation.recommendedSize) - 1),
                        recommendation.comparisons.findIndex(c => c.size === recommendation.recommendedSize) + 2
                      ).map((comp) => (
                        <div
                          key={comp.size}
                          className={`p-2 rounded-lg text-xs flex items-center justify-between gap-2 border ${
                            comp.size === recommendation.recommendedSize
                              ? "bg-white border-emerald-400 font-bold text-emerald-950 shadow-3xs"
                              : "bg-white/60 border-emerald-100 text-natural-text-secondary"
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            <span className="font-mono font-bold text-xs">{t.sizePrefix} {comp.size}</span>
                            <span className="text-[11px] text-natural-text-muted">({comp.innerLengthMm} mm)</span>
                          </div>
                          <span className={`text-[10px] px-2 py-0.5 rounded font-medium ${
                            comp.size === recommendation.recommendedSize
                              ? "bg-emerald-100 text-emerald-800 font-bold"
                              : "bg-natural-aside text-natural-text-dark"
                          }`}>
                            {comp.fitVerdict} ({comp.marginMm > 0 ? `+${comp.marginMm}` : comp.marginMm} mm)
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Köp / Välj storlek knapp */}
                  <div className="pt-2 flex items-center gap-2">
                    <button
                      onClick={() => {
                        if (onSelectSize && selectedShoe) {
                          onSelectSize(selectedShoe, recommendation.recommendedSize);
                        } else {
                          window.open(`https://tjakko.se/products/${selectedShoe?.handle}`, "_blank");
                        }
                      }}
                      className="flex-1 bg-emerald-800 hover:bg-emerald-900 text-white font-bold py-2.5 px-4 rounded-xl text-xs flex items-center justify-center gap-1.5 shadow-xs transition cursor-pointer"
                    >
                      <ShoppingBag className="h-4 w-4" />
                      <span>{t.selectSizeAndCheckout} {t.sizePrefix} {recommendation.recommendedSize}</span>
                    </button>

                    <button
                      onClick={handleCopyRecommendation}
                      className="p-2.5 bg-white border border-emerald-300 hover:bg-emerald-50 text-emerald-900 rounded-xl text-xs flex items-center justify-center transition cursor-pointer"
                      title={t.copyRecommendation}
                    >
                      {copiedLink ? <Check className="h-4 w-4 text-emerald-700" /> : <Copy className="h-4 w-4" />}
                    </button>
                  </div>
                </div>
              ) : null}

            </div>

          </div>
        )}

        {/* ----------------- MODE 2: SNABBKALKYLATOR (DIREKT INMATNING & TABELL) ----------------- */}
        {activeMode === "direct" && (
          <div className="space-y-6 animate-fade-in">
            <div className="bg-amber-50/60 border border-amber-200/80 rounded-2xl p-4 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-amber-500 text-white flex items-center justify-center shrink-0">
                  <Zap className="h-5 w-5" />
                </div>
                <div>
                  <h4 className="font-bold text-sm text-stone-900">{t.quickCalcFor} {selectedShoe?.productName}</h4>
                  <p className="text-xs text-stone-600">
                    {t.quickCalcDesc}
                  </p>
                </div>
              </div>

              {/* Toggle Input Type */}
              <div className="flex bg-white p-1 rounded-xl border border-amber-200 text-xs shrink-0">
                <button
                  onClick={() => setDirectInputType("foot_mm")}
                  className={`px-3 py-1.5 rounded-lg font-bold transition cursor-pointer ${
                    directInputType === "foot_mm" ? "bg-amber-500 text-white shadow-3xs" : "text-stone-600 hover:text-stone-900"
                  }`}
                >
                  {t.inputFootMm}
                </button>
                <button
                  onClick={() => setDirectInputType("regular_shoe_size")}
                  className={`px-3 py-1.5 rounded-lg font-bold transition cursor-pointer ${
                    directInputType === "regular_shoe_size" ? "bg-amber-500 text-white shadow-3xs" : "text-stone-600 hover:text-stone-900"
                  }`}
                >
                  {t.inputRegularSize}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              
              {/* Vänster: Inmatningspanel */}
              <div className="lg:col-span-6 bg-white border border-natural-border rounded-2xl p-5 shadow-xs space-y-4">
                {directInputType === "foot_mm" ? (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-bold text-natural-text-heading uppercase tracking-wider">
                        {t.enterExactFootMeasure}
                      </label>
                      <span className="text-xs font-mono font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded">
                        {Math.round(footLengthCm * 10)} mm ({footLengthCm} cm)
                      </span>
                    </div>

                    <div className="flex items-center gap-3">
                      <input
                        type="number"
                        step="0.1"
                        min="15"
                        max="33"
                        value={footLengthCm}
                        onChange={(e) => setFootLengthCm(parseFloat(e.target.value) || 25)}
                        className="w-32 text-center text-xl font-mono font-black text-natural-primary bg-natural-aside border-2 border-natural-border rounded-xl p-2.5 outline-none focus:border-natural-primary"
                      />
                      <span className="text-sm font-bold text-natural-text-secondary">cm</span>
                      
                      <div className="flex-1">
                        <input
                          type="range"
                          min="21.0"
                          max="30.5"
                          step="0.1"
                          value={footLengthCm}
                          onChange={(e) => setFootLengthCm(parseFloat(e.target.value))}
                          className="w-full accent-natural-primary cursor-pointer h-2.5 bg-natural-border rounded-lg"
                        />
                      </div>
                    </div>

                    {/* Snabbtryck knappar */}
                    <div>
                      <span className="text-[11px] text-natural-text-muted block mb-2 font-medium">{t.commonFootSizes}:</span>
                      <div className="grid grid-cols-4 gap-1.5">
                        {[23.5, 24.2, 25.0, 25.8, 26.5, 27.2, 28.0, 28.8].map((cm) => (
                          <button
                            key={cm}
                            onClick={() => setFootLengthCm(cm)}
                            className={`p-2 rounded-lg text-xs font-mono font-bold transition cursor-pointer ${
                              footLengthCm === cm
                                ? "bg-emerald-700 text-white shadow-3xs"
                                : "bg-natural-aside hover:bg-natural-card border border-natural-border text-natural-text-dark"
                            }`}
                          >
                            {cm} cm ({Math.round(cm * 10)}mm)
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <label className="text-xs font-bold text-natural-text-heading uppercase tracking-wider block">
                      {t.selectRegularSizePrompt}
                    </label>

                    <div className="grid grid-cols-4 gap-2">
                      {["36", "37", "38", "39", "40", "41", "42", "43", "44", "45", "46", "47"].map((sz) => (
                        <button
                          key={sz}
                          onClick={() => handleRegularSizeChange(sz)}
                          className={`p-3 rounded-xl text-center font-mono font-bold text-sm transition cursor-pointer border ${
                            regularSizeInput === sz
                              ? "bg-natural-primary text-white border-natural-primary shadow-xs"
                              : "bg-natural-aside border-natural-border text-natural-text-dark hover:bg-natural-card"
                          }`}
                        >
                          {t.sizePrefix} {sz}
                        </button>
                      ))}
                    </div>

                    <p className="text-[11px] text-natural-text-secondary leading-relaxed pt-1">
                      💡 <strong>{t.tjakkoTipTitle}:</strong> {t.tjakkoTipBody}
                    </p>
                  </div>
                )}
              </div>

              {/* Höger: Omedelbart beräkningsresultat */}
              <div className="lg:col-span-6 space-y-4">
                {recommendation && (
                  <div className="bg-emerald-50 border-2 border-emerald-300 rounded-2xl p-5 shadow-xs space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-emerald-800 bg-emerald-100 px-2.5 py-1 rounded-full border border-emerald-300">
                        {t.quickCalcRecommendation}
                      </span>
                      <span className="text-xs font-mono font-bold text-emerald-900">
                        +{recommendation.toeRoomMarginMm} mm {t.marginSuffix}
                      </span>
                    </div>

                    <div className="flex items-baseline gap-3">
                      <span className="font-display font-black text-4xl text-emerald-950">
                        {t.sizePrefix} {recommendation.recommendedSize}
                      </span>
                      <span className="text-sm font-medium text-emerald-800">
                        ({(recommendation.recommendedSizeEntry.innerLengthMm / 10).toFixed(1)} cm / {recommendation.recommendedSizeEntry.innerLengthMm} mm {t.innerMeasureSuffix})
                      </span>
                    </div>

                    <p className="text-xs text-emerald-950 leading-relaxed font-medium">
                      {t.quickCalcSummaryText} <strong>{recommendation.recommendedSize}</strong>, <strong>{recommendation.toeRoomMarginMm} mm</strong> {t.freeToeMarginShort}.
                    </p>

                    {/* Välj och Gå till kassan */}
                    <button
                      onClick={() => {
                        if (onSelectSize && selectedShoe) {
                          onSelectSize(selectedShoe, recommendation.recommendedSize);
                        } else {
                          window.open(`https://tjakko.se/products/${selectedShoe?.handle}`, "_blank");
                        }
                      }}
                      className="w-full bg-emerald-800 hover:bg-emerald-900 text-white font-bold py-3 px-5 rounded-xl text-sm flex items-center justify-center gap-2 shadow-xs transition cursor-pointer"
                    >
                      <ShoppingBag className="h-4 w-4" />
                      <span>{t.selectSizeAndCheckout} {t.sizePrefix} {recommendation.recommendedSize} ({selectedShoe?.productName})</span>
                    </button>
                  </div>
                )}

                {/* Exakta Innermåttstabell för vald modell */}
                {selectedShoe && (
                  <div className="bg-white border border-natural-border rounded-2xl p-4 shadow-3xs">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-bold text-natural-text-heading uppercase tracking-wider">
                        {t.tableTitle}: {selectedShoe.productName}
                      </span>
                      <span className="text-[10px] text-natural-text-muted font-mono">{t.lastWidth}: {selectedShoe.lastWidthDescription}</span>
                    </div>

                    <div className="overflow-x-auto max-h-48 overflow-y-auto">
                      <table className="w-full text-xs text-left">
                        <thead className="bg-natural-aside text-[10px] font-mono uppercase text-natural-text-muted sticky top-0">
                          <tr>
                            <th className="p-2">{t.sizePrefix}</th>
                            <th className="p-2">{t.innerMeasureSuffix}</th>
                            <th className="p-2">{t.fitsFootLength}</th>
                            <th className="p-2 text-right">{t.statusCol}</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-natural-border">
                          {selectedShoe.sizes.map((s) => {
                            const isRec = recommendation?.recommendedSize === s.size;
                            return (
                              <tr key={s.size} className={isRec ? "bg-emerald-50/80 font-bold text-emerald-950" : "hover:bg-natural-bg/50"}>
                                <td className="p-2 font-mono flex items-center gap-1.5">
                                  {isRec && <Check className="h-3.5 w-3.5 text-emerald-700" />}
                                  {t.sizePrefix} {s.size}
                                </td>
                                <td className="p-2 font-mono">{s.innerLengthMm} mm ({(s.innerLengthMm / 10).toFixed(1)} cm)</td>
                                <td className="p-2 font-mono text-natural-text-secondary">{s.footLengthRangeMm.min} – {s.footLengthRangeMm.max} mm</td>
                                <td className="p-2 text-right">
                                  {isRec ? (
                                    <span className="text-[10px] bg-emerald-200 text-emerald-900 px-2 py-0.5 rounded font-bold">{t.yourChoice}</span>
                                  ) : (
                                    <span className="text-[10px] text-natural-text-muted">{t.inStock}</span>
                                  )}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>

            </div>
          </div>
        )}

        {/* ----------------- MODE 3: FRÅGA AI CHAT ----------------- */}
        {activeMode === "ai_chat" && (
          <div className="bg-natural-card rounded-2xl border border-natural-border p-5 space-y-4 animate-fade-in">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-2xl bg-natural-primary text-white flex items-center justify-center shadow-xs">
                <Sparkles className="h-5 w-5" />
              </div>
              <div>
                <h4 className="font-bold text-sm text-natural-text-heading">
                  {t.aiChatAdvisorTitle}
                </h4>
                <p className="text-xs text-natural-text-secondary">
                  {t.aiChatAdvisorSubtitle}
                </p>
              </div>
            </div>

            {/* Chat Box */}
            <div className="bg-white border border-natural-border rounded-2xl p-4 h-72 overflow-y-auto space-y-3 shadow-inner">
              {chatMessages.map((msg, i) => (
                <div
                  key={i}
                  className={`flex items-start gap-2.5 ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  {msg.role === "assistant" && (
                    <div className="h-6 w-6 rounded-full bg-natural-primary text-white flex items-center justify-center text-xs shrink-0 mt-0.5">
                      🌲
                    </div>
                  )}
                  <div
                    className={`p-3 rounded-2xl text-xs max-w-[80%] leading-relaxed ${
                      msg.role === "user"
                        ? "bg-natural-primary text-white rounded-tr-none"
                        : "bg-natural-aside text-natural-text-dark rounded-tl-none border border-natural-border/60"
                    }`}
                  >
                    {msg.content}
                  </div>
                </div>
              ))}
              {chatLoading && (
                <div className="flex items-center gap-2 text-xs text-natural-text-muted italic">
                  <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                  <span>{t.analyzingFitWait}</span>
                </div>
              )}
            </div>

            {/* Preset Questions */}
            <div className="flex flex-wrap gap-1.5 text-xs">
              <span className="text-[11px] text-natural-text-muted self-center">{t.suggestionLabel}:</span>
              {[
                t.chatPrompt1,
                t.chatPrompt2,
                t.chatPrompt3
              ].map((q, i) => (
                <button
                  key={i}
                  onClick={() => handleSendChatMessage(q)}
                  className="px-2.5 py-1 rounded-lg bg-white border border-natural-border hover:bg-natural-aside text-natural-text-secondary hover:text-natural-text-heading text-[11px] transition cursor-pointer"
                >
                  {q}
                </button>
              ))}
            </div>

            {/* Chat Input */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendChatMessage();
              }}
              className="flex items-center gap-2"
            >
              <input
                type="text"
                placeholder={t.chatPlaceholder}
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                className="flex-1 bg-white border border-natural-border rounded-xl px-3.5 py-2.5 text-xs text-natural-text-dark outline-none focus:border-natural-primary"
              />
              <button
                type="submit"
                disabled={!chatInput.trim() || chatLoading}
                className="bg-natural-primary hover:bg-natural-primary-hover disabled:opacity-50 text-white px-4 py-2.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-3xs"
              >
                <Send className="h-3.5 w-3.5" />
                <span>{t.askButton}</span>
              </button>
            </form>
          </div>
        )}

      </div>

      {/* 📏 HOW TO MEASURE FOOT HELP MODAL OVERLAY */}
      <AnimatePresence>
        {showMeasureHelp && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50"
            onClick={() => setShowMeasureHelp(false)}
          >
            <motion.div
              initial={{ scale: 0.95 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.95 }}
              className="bg-white rounded-3xl p-6 max-w-lg w-full border border-natural-border shadow-2xl space-y-4"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between border-b border-natural-border pb-3">
                <div className="flex items-center gap-2 text-natural-primary">
                  <Ruler className="h-5 w-5" />
                  <h4 className="font-display font-extrabold text-base text-natural-text-heading">
                    {t.howToMeasureTitle}
                  </h4>
                </div>
                <button
                  onClick={() => setShowMeasureHelp(false)}
                  className="p-1 rounded-lg text-natural-text-muted hover:bg-natural-aside cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="space-y-3 text-xs text-natural-text-secondary leading-relaxed">
                <div className="flex items-start gap-2.5 bg-natural-aside p-3 rounded-xl border border-natural-border">
                  <span className="font-bold text-natural-primary font-mono text-sm">1.</span>
                  <div>
                    <strong className="text-natural-text-heading block">{t.step1HeelWallTitle}:</strong>
                    {t.step1HeelWallDesc}
                  </div>
                </div>

                <div className="flex items-start gap-2.5 bg-natural-aside p-3 rounded-xl border border-natural-border">
                  <span className="font-bold text-natural-primary font-mono text-sm">2.</span>
                  <div>
                    <strong className="text-natural-text-heading block">{t.step2MarkToeTitle}:</strong>
                    {t.step2MarkToeDesc}
                  </div>
                </div>

                <div className="flex items-start gap-2.5 bg-natural-aside p-3 rounded-xl border border-natural-border">
                  <span className="font-bold text-natural-primary font-mono text-sm">3.</span>
                  <div>
                    <strong className="text-natural-text-heading block">{t.step3MeasureMmTitle}:</strong>
                    {t.step3MeasureMmDesc}
                  </div>
                </div>
              </div>

              <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200 text-xs text-emerald-950 font-medium">
                🌲 <strong>{t.tjakkoRuleTitle}:</strong> {t.tjakkoRuleBody}
              </div>

              <button
                onClick={() => setShowMeasureHelp(false)}
                className="w-full bg-natural-primary text-white font-bold py-2.5 rounded-xl text-xs transition cursor-pointer"
              >
                {t.measuredContinueBtn}
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );

  if (isStandaloneTab) {
    return modalContent;
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 animate-fade-in overflow-y-auto">
      {modalContent}
    </div>
  );
}
