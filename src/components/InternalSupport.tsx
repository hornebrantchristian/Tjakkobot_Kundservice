import React, { useState } from "react";
import { motion } from "motion/react";
import { Mail, MessageSquare, Share2, HelpCircle, AlertCircle, Clock, Zap, ArrowRight, User, FolderKanban } from "lucide-react";
import EmailInbox from "./EmailInbox";
import SupportChatInbox from "./SupportChatInbox";
import KnowledgeFilesBank from "./KnowledgeFilesBank";

export default function InternalSupport() {
  const [activeChannel, setActiveChannel] = useState<"email" | "chat" | "knowledge_bank" | "social">("email");

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 min-h-[600px]">
      {/* Left channel picker panel */}
      <div className="xl:col-span-3 flex flex-col space-y-4">
        <div className="bg-white rounded-3xl border border-natural-border p-5 shadow-xs space-y-4">
          <div>
            <h2 className="font-display font-extrabold text-base tracking-tight text-natural-text-heading flex items-center gap-1.5">
              <span>Intern Kundsupport</span>
              <span className="text-[9px] uppercase font-mono bg-natural-primary text-white px-1.5 py-0.5 rounded-full font-bold animate-pulse">Live</span>
            </h2>
            <p className="text-xs text-natural-text-secondary leading-relaxed mt-1.5 font-sans">
              Detta är operatörens interna kundtjänstpanel. Här samlas alla inkommande kundärenden, frågor, returbegäran och meddelanden.
            </p>
          </div>

          {/* Channels list */}
          <div className="space-y-2 pt-2 border-t border-natural-border">
            <button
              onClick={() => setActiveChannel("email")}
              className={`w-full text-left px-3.5 py-3 rounded-2xl border text-xs font-semibold flex items-center justify-between transition outline-none cursor-pointer ${
                activeChannel === "email"
                  ? "bg-natural-primary text-white border-natural-primary shadow-xs"
                  : "bg-natural-aside hover:bg-natural-card border-natural-border text-natural-text-secondary hover:text-natural-text-heading"
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Mail className="h-4.5 w-4.5 shrink-0" />
                <span>E-post & AI-inkorg</span>
              </div>
              <span className={`h-2 w-2 rounded-full bg-green-500 ${activeChannel === "email" ? "bg-white" : ""}`}></span>
            </button>

            <button
              onClick={() => setActiveChannel("chat")}
              className={`w-full text-left px-3.5 py-3 rounded-2xl border text-xs font-semibold flex items-center justify-between transition outline-none cursor-pointer ${
                activeChannel === "chat"
                  ? "bg-natural-primary text-white border-natural-primary shadow-xs"
                  : "bg-natural-aside hover:bg-natural-card border-natural-border text-natural-text-secondary hover:text-natural-text-heading"
              }`}
            >
              <div className="flex items-center gap-2.5">
                <MessageSquare className="h-4.5 w-4.5 shrink-0" />
                <span>Direktchatt & Handover</span>
              </div>
              <span className={`px-1.5 py-0.5 rounded text-[9px] font-mono font-bold uppercase ${activeChannel === "chat" ? "bg-white text-natural-primary" : "bg-emerald-100 text-emerald-800 border border-emerald-300"}`}>Live</span>
            </button>

            <button
              onClick={() => setActiveChannel("knowledge_bank")}
              className={`w-full text-left px-3.5 py-3 rounded-2xl border text-xs font-semibold flex items-center justify-between transition outline-none cursor-pointer ${
                activeChannel === "knowledge_bank"
                  ? "bg-natural-primary text-white border-natural-primary shadow-xs"
                  : "bg-natural-aside hover:bg-natural-card border-natural-border text-natural-text-secondary hover:text-natural-text-heading"
              }`}
            >
              <div className="flex items-center gap-2.5">
                <FolderKanban className="h-4.5 w-4.5 shrink-0 text-amber-500" />
                <span>Fildropp & Kunskapsbank</span>
              </div>
              <span className={`px-1.5 py-0.5 rounded text-[9px] font-mono font-bold uppercase ${activeChannel === "knowledge_bank" ? "bg-white text-natural-primary" : "bg-amber-100 text-amber-900 border border-amber-300"}`}>Ny</span>
            </button>

            <button
              onClick={() => setActiveChannel("social")}
              className={`w-full text-left px-3.5 py-3 rounded-2xl border text-xs font-semibold flex items-center justify-between transition outline-none cursor-pointer ${
                activeChannel === "social"
                  ? "bg-natural-primary text-white border-natural-primary shadow-xs"
                  : "bg-natural-aside hover:bg-natural-card border-natural-border text-natural-text-secondary hover:text-natural-text-heading"
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Share2 className="h-4.5 w-4.5 shrink-0" />
                <span>Sociala medier</span>
              </div>
              <span className="text-[9px] font-mono font-bold uppercase bg-stone-200/60 text-stone-600 px-1.5 py-0.5 rounded">v2</span>
            </button>
          </div>
        </div>

        {/* Operational Guidelines Card */}
        <div className="bg-natural-aside/50 border border-natural-border/60 rounded-3xl p-5 space-y-3 hidden xl:block">
          <div className="flex items-center gap-1.5 text-natural-primary text-xs font-bold uppercase tracking-wider font-sans">
            <Zap className="h-4 w-4" />
            <span>Operatörsmanual</span>
          </div>
          <p className="text-[11px] text-natural-text-secondary leading-relaxed font-sans">
            Gå igenom de inkommande mejlen regelbundet. AI:n genererar automatiskt färdiga utkast baserat på era FAQ- och returregler.
          </p>
          <div className="space-y-1.5 text-[11px] pt-1 text-natural-text-dark font-sans font-medium">
            <div className="flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-natural-primary"></span>
              <span>Granska utkast</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-natural-primary"></span>
              <span>Klicka på Godkänn för att skicka</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-natural-primary"></span>
              <span>Eller redigera svaret manuellt</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main active workspace panel */}
      <div className="xl:col-span-9 flex flex-col">
        {activeChannel === "email" && (
          <EmailInbox />
        )}

        {activeChannel === "chat" && (
          <SupportChatInbox />
        )}

        {activeChannel === "knowledge_bank" && (
          <KnowledgeFilesBank />
        )}

        {activeChannel === "social" && (
          <div className="flex-1 bg-white rounded-3xl border border-natural-border p-8 flex flex-col items-center justify-center text-center space-y-4 animate-fade-in shadow-xs">
            <div className="h-14 w-14 rounded-full bg-natural-aside flex items-center justify-center text-natural-primary">
              <Share2 className="h-7 w-7" />
            </div>
            <div className="max-w-md space-y-2">
              <h3 className="font-display font-extrabold text-base text-natural-text-heading">Integrationer med Sociala Medier</h3>
              <p className="text-xs text-natural-text-secondary leading-relaxed">
                Centralisera alla meddelanden från Meta Business Suite (Facebook Messenger & Instagram DMs) direkt här. Svara på kundförfrågningar med hjälp av samma kraftfulla AI-kunskapsmotor.
              </p>
            </div>
            <div className="px-3 py-1 bg-amber-50 text-amber-800 border border-amber-200 rounded-full font-mono text-[10px] font-bold">
              UNDER UTVECKLING / v2 UTGÅVA
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
