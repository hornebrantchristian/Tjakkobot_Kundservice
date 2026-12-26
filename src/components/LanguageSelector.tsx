import React, { useState, useRef, useEffect } from "react";
import { Globe, ChevronDown, Check, Sparkles } from "lucide-react";
import { useLanguage, SupportedLanguage } from "../context/LanguageContext";

interface LanguageSelectorProps {
  variant?: "header" | "compact" | "admin" | "modal";
  className?: string;
  showLabel?: boolean;
}

export default function LanguageSelector({
  variant = "header",
  className = "",
  showLabel = true
}: LanguageSelectorProps) {
  const { language, setLanguage, supportedLanguages, currentLanguageOption, isShopifySynced, t } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSelectLanguage = (code: SupportedLanguage) => {
    setLanguage(code);
    setIsOpen(false);
  };

  if (variant === "compact" || variant === "modal") {
    return (
      <div className={`relative inline-block text-left ${className}`} ref={dropdownRef}>
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white/90 border border-natural-border text-xs font-semibold text-natural-text-dark hover:bg-natural-aside/60 transition shadow-3xs cursor-pointer"
          title={t.switchLanguage}
        >
          <span className="text-sm leading-none">{currentLanguageOption.flag}</span>
          <span className="font-mono text-[11px] uppercase tracking-wide">{currentLanguageOption.code}</span>
          <ChevronDown className={`h-3 w-3 text-natural-text-muted transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`} />
        </button>

        {isOpen && (
          <div className="absolute right-0 mt-1.5 w-44 rounded-xl bg-white border border-natural-border shadow-xl z-50 py-1.5 animate-in fade-in duration-150">
            <div className="px-3 py-1 text-[10px] font-bold text-natural-text-muted uppercase tracking-wider border-b border-natural-border/60 mb-1 flex items-center justify-between">
              <span>{t.switchLanguage}</span>
              {isShopifySynced && <span className="text-[9px] text-emerald-700 font-mono">Shopify Auto</span>}
            </div>
            {supportedLanguages.map((lang) => (
              <button
                key={lang.code}
                type="button"
                onClick={() => handleSelectLanguage(lang.code)}
                className={`w-full px-3 py-1.5 text-left text-xs flex items-center justify-between hover:bg-natural-aside transition cursor-pointer ${
                  language === lang.code ? "bg-emerald-50 text-emerald-900 font-bold" : "text-natural-text-dark font-medium"
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className="text-sm">{lang.flag}</span>
                  <span>{lang.nativeName}</span>
                </div>
                {language === lang.code && <Check className="h-3.5 w-3.5 text-emerald-600 stroke-[3]" />}
              </button>
            ))}
          </div>
        )}
      </div>
    );
  }

  if (variant === "admin") {
    return (
      <div className={`relative inline-block text-left ${className}`} ref={dropdownRef}>
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-natural-primary/90 text-white border border-natural-border-muted/30 text-xs font-semibold hover:bg-natural-primary transition shadow-xs cursor-pointer"
        >
          <Globe className="h-3.5 w-3.5 text-emerald-300" />
          <span className="text-sm">{currentLanguageOption.flag}</span>
          <span className="font-sans">{currentLanguageOption.nativeName}</span>
          <ChevronDown className={`h-3 w-3 text-emerald-200 transition-transform ${isOpen ? "rotate-180" : ""}`} />
        </button>

        {isOpen && (
          <div className="absolute right-0 mt-2 w-52 rounded-xl bg-white border border-natural-border shadow-xl z-50 py-1.5 text-natural-text-dark animate-in fade-in duration-150">
            <div className="px-3 py-1.5 text-[10px] font-bold text-natural-text-muted uppercase tracking-wider border-b border-natural-border/60 flex items-center justify-between">
              <span>{t.adminLanguageSetting}</span>
              <span className="text-[9px] text-emerald-600 font-mono">6 språk</span>
            </div>
            <div className="py-1">
              {supportedLanguages.map((lang) => (
                <button
                  key={lang.code}
                  type="button"
                  onClick={() => handleSelectLanguage(lang.code)}
                  className={`w-full px-3 py-2 text-left text-xs flex items-center justify-between hover:bg-natural-aside transition cursor-pointer ${
                    language === lang.code ? "bg-emerald-50 text-emerald-900 font-bold" : "text-natural-text-dark font-medium"
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <span className="text-base">{lang.flag}</span>
                    <div>
                      <span className="block font-semibold leading-tight">{lang.nativeName}</span>
                      <span className="block text-[10px] text-natural-text-muted font-normal">{lang.country}</span>
                    </div>
                  </div>
                  {language === lang.code && <Check className="h-4 w-4 text-emerald-600 stroke-[3]" />}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  // Default "header" variant
  return (
    <div className={`relative inline-block text-left ${className}`} ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-natural-aside hover:bg-natural-aside/80 border border-natural-border/80 text-xs font-semibold text-natural-text-heading transition shadow-3xs cursor-pointer"
        aria-label="Välj språk"
      >
        <Globe className="h-3.5 w-3.5 text-natural-primary" />
        <span className="text-sm leading-none">{currentLanguageOption.flag}</span>
        {showLabel && <span className="hidden sm:inline font-sans text-xs">{currentLanguageOption.nativeName}</span>}
        <ChevronDown className={`h-3 w-3 text-natural-text-muted transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`} />
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-48 rounded-2xl bg-white border border-natural-border shadow-2xl z-50 py-2 animate-in fade-in duration-150">
          <div className="px-3 py-1.5 text-[10px] font-bold text-natural-text-muted uppercase tracking-wider border-b border-natural-border/60 flex items-center justify-between">
            <span>{t.switchLanguage}</span>
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
          </div>

          <div className="py-1">
            {supportedLanguages.map((lang) => (
              <button
                key={lang.code}
                type="button"
                onClick={() => handleSelectLanguage(lang.code)}
                className={`w-full px-3.5 py-2 text-left text-xs flex items-center justify-between hover:bg-natural-aside transition cursor-pointer ${
                  language === lang.code ? "bg-emerald-50 text-emerald-950 font-bold" : "text-natural-text-dark font-medium"
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <span className="text-base">{lang.flag}</span>
                  <div>
                    <span className="block font-semibold leading-tight">{lang.nativeName}</span>
                    <span className="block text-[10px] text-natural-text-muted font-normal">{lang.name}</span>
                  </div>
                </div>
                {language === lang.code && <Check className="h-3.5 w-3.5 text-emerald-600 stroke-[3]" />}
              </button>
            ))}
          </div>

          {isShopifySynced && (
            <div className="mt-1 pt-1.5 px-3 border-t border-natural-border/60 text-[10px] text-emerald-800 flex items-center gap-1 font-mono">
              <Sparkles className="h-3 w-3 text-emerald-600" />
              <span>Shopify Storefront Auto-synced</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
