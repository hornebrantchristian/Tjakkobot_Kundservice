import React, { createContext, useContext, useState, useEffect } from "react";

export type SupportedLanguage = "sv" | "en" | "no" | "da" | "de" | "fi";

export interface LanguageOption {
  code: SupportedLanguage;
  name: string;
  nativeName: string;
  flag: string;
  country: string;
}

export const SUPPORTED_LANGUAGES: LanguageOption[] = [
  { code: "sv", name: "Svenska", nativeName: "Svenska", flag: "🇸🇪", country: "Sverige" },
  { code: "en", name: "English", nativeName: "English", flag: "🇬🇧", country: "International" },
  { code: "no", name: "Norska", nativeName: "Norsk", flag: "🇳🇴", country: "Norge" },
  { code: "da", name: "Danska", nativeName: "Dansk", flag: "🇩🇰", country: "Danmark" },
  { code: "de", name: "Tyska", nativeName: "Deutsch", flag: "🇩🇪", country: "Deutschland" },
  { code: "fi", name: "Finska", nativeName: "Suomi", flag: "🇫🇮", country: "Suomi" }
];

export interface Translations {
  // Common & Navigation
  topBannerDelivery: string;
  topBannerReturns: string;
  topBannerShoes: string;
  portalSubtitle: string;
  tabAiChat: string;
  tabReturns: string;
  tabCatalog: string;
  tabSizeAdvisor: string;
  tabInternalSupport: string;
  tabKnowledgeBank: string;
  tabOptimizer: string;
  tabAdmin: string;

  // Language switcher
  switchLanguage: string;
  languageDetectedFromShopify: string;

  // Size Advisor Header & Tabs
  sizeAdvisorTitle: string;
  sizeAdvisorSubtitle: string;
  advisorTitle: string;
  advisorSubtitle: string;
  exactInnerMeasure: string;
  modeGuided: string;
  modeDirect: string;
  modeAiChat: string;
  selectedShoeModel: string;
  howToMeasureFoot: string;

  // Guided Steps
  step1Title: string;
  step1Desc: string;
  step1FootLength: string;
  quickSelectCommonFoot: string;
  step2Title: string;
  step2Desc: string;
  step2ToeShapeAndWidth: string;
  toeShapeClickPrompt: string;
  liveFitUpdates: string;
  step3Title: string;
  step3Desc: string;
  step3SocksAndInsoles: string;
  
  // Step 1: Foot Length & Brand
  footLengthLabel: string;
  measureGuideBtn: string;
  measureGuideModalTitle: string;
  measureGuideStep1: string;
  measureGuideStep2: string;
  measureGuideStep3: string;
  measureGuideStep4: string;
  knownBrandLabel: string;
  knownBrandPlaceholder: string;
  knownSizeLabel: string;
  sockLabel: string;
  sockBarefoot: string;
  sockThin: string;
  sockRegular: string;
  sockWool: string;
  sockWinter: string;
  sockDouble: string;
  insoleLabel: string;
  insoleOriginal: string;
  insoleOrthopedic: string;
  fitPreferenceLabel: string;
  fitStandardBarefoot: string;
  fitSnug: string;
  fitRoomyBoots: string;
  halluxValgusLabel: string;
  halluxValgusDesc: string;
  halluxValgusCheck: string;
  highInstepCheck: string;
  
  // Step 2: 5 Toe Shapes & Width
  toeShapeSectionTitle: string;
  toeShapeLiveNotice: string;
  toeShapeEgyptian: string;
  toeShapeEgyptianBadge: string;
  toeShapeEgyptianDesc: string;
  toeShapeRoman: string;
  toeShapeRomanBadge: string;
  toeShapeRomanDesc: string;
  toeShapeGreek: string;
  toeShapeGreekBadge: string;
  toeShapeGreekDesc: string;
  toeShapeGermanic: string;
  toeShapeGermanicBadge: string;
  toeShapeGermanicDesc: string;
  toeShapeCeltic: string;
  toeShapeCelticBadge: string;
  toeShapeCelticDesc: string;

  shapeLabel: string;
  egyptian: string;
  egyptianBadge: string;
  egyptianDesc: string;
  roman: string;
  romanBadge: string;
  romanDesc: string;
  greek: string;
  greekBadge: string;
  greekDesc: string;
  germanic: string;
  germanicBadge: string;
  germanicDesc: string;
  celtic: string;
  celticBadge: string;
  celticDesc: string;
  
  footWidthLabel: string;
  footWidthNarrow: string;
  widthNarrow: string;
  widthNarrowDesc: string;
  footWidthNormal: string;
  widthNormal: string;
  widthNormalDesc: string;
  footWidthWide: string;
  widthWide: string;
  widthWideDesc: string;
  footWidthExtraWide: string;
  widthExtraWide: string;
  widthExtraWideDesc: string;
  
  archLabel: string;
  archLow: string;
  archNormal: string;
  archHigh: string;

  // Step 3: Recommendation & Visualizer
  selectShoeModel: string;
  viewDetails: string;
  recommendedSize: string;
  innerLength: string;
  toeMargin: string;
  toeRoomMargin: string;
  toeRoomMarginText: string;
  greenZoneMargin: string;
  greenZoneLabel: string;
  footShapeSummary: string;
  comfortFitAnalysis: string;
  optimalToeFreedom: string;
  selectThisSizeBtn: string;
  sizeSelectedConfirmed: string;
  copiedToClipboard: string;
  copySummaryBtn: string;
  recalculateBtn: string;
  backBtn: string;
  nextBtn: string;
  closeBtn: string;
  sizePrefix: string;
  innerMeasureSuffix: string;
  marginSuffix: string;
  yourFootMeasure: string;
  shoeInnerMeasure: string;
  neighborSizeComparison: string;
  selectSizeAndCheckout: string;
  copyRecommendation: string;
  freeToeMarginShort: string;
  fitVisualizationTitle: string;
  halluxValgusJointRelief: string;
  
  // Quick Calculator Mode
  quickCalcFor: string;
  quickCalcDesc: string;
  inputFootMm: string;
  inputRegularSize: string;
  enterExactFootMeasure: string;
  commonFootSizes: string;
  selectRegularSizePrompt: string;
  tjakkoTipTitle: string;
  tjakkoTipBody: string;
  quickCalcRecommendation: string;
  quickCalcSummaryText: string;
  tableTitle: string;
  lastWidth: string;
  fitsFootLength: string;
  statusCol: string;
  yourChoice: string;
  inStock: string;

  // AI Chat Mode
  chatInitialMsg: string;
  aiChatAdvisorTitle: string;
  aiChatAdvisorSubtitle: string;
  analyzingFitWait: string;
  suggestionLabel: string;
  chatPrompt1: string;
  chatPrompt2: string;
  chatPrompt3: string;
  chatPlaceholder: string;
  askButton: string;

  // How to Measure Modal
  howToMeasureTitle: string;
  step1HeelWallTitle: string;
  step1HeelWallDesc: string;
  step2MarkToeTitle: string;
  step2MarkToeDesc: string;
  step3MeasureMmTitle: string;
  step3MeasureMmDesc: string;
  tjakkoRuleTitle: string;
  tjakkoRuleBody: string;
  measuredContinueBtn: string;

  // Brand & Model Information
  barefootGuarantee: string;
  naturalFootMovement: string;
  exactMeasurementsBadge: string;

  // Admin & Portal Extras
  adminHeaderTitle: string;
  adminHeaderSubtitle: string;
  adminShopifyConnected: string;
  adminLiveStatus: string;
  adminLanguageSetting: string;
}

export const translations: Record<SupportedLanguage, Translations> = {
  sv: {
    topBannerDelivery: "SNABB LEVERANS 1-2 DAGAR FRÅN LAGER TJÅKKO",
    topBannerReturns: "FRIA RETURER VID BYTEN",
    topBannerShoes: "ÄKTA BARFOTASKOR & KÄNGOR FRÅN TJÅKKO",
    portalSubtitle: "tjakko.se | Shopify Agent Portal",
    tabAiChat: "AI Kundsupport",
    tabReturns: "Returer & Byten",
    tabCatalog: "Lagersaldo & Skor",
    tabSizeAdvisor: "Storleksväljare",
    tabInternalSupport: "Intern Kundsupport",
    tabKnowledgeBank: "Kunskapsbank & Filer",
    tabOptimizer: "Produktsides-Optimerare",
    tabAdmin: "Merchant Admin",

    switchLanguage: "Välj språk",
    languageDetectedFromShopify: "Följer butikens språk automatiskt",

    sizeAdvisorTitle: "Tjåkko 3D Storleks- & Passformsrådgivare",
    sizeAdvisorSubtitle: "Hitta din perfekta barfotastorlek baserat på dina unika fötter och exakta millimetermått",
    advisorTitle: "Tjåkko 3D Storleks- & Passformsrådgivare",
    advisorSubtitle: "Hitta din perfekta barfotastorlek baserat på dina unika fötter och exakta millimetermått",
    exactInnerMeasure: "Exakta Innermått",
    modeGuided: "Grafisk Guide",
    modeDirect: "Snabbkalkylator",
    modeAiChat: "Fråga AI",
    selectedShoeModel: "Vald modell",
    howToMeasureFoot: "Hur mäter jag foten?",

    step1Title: "Fotlängd & Kända storlekar",
    step1Desc: "Ange ditt fotmått i cm eller din vanliga storlek i andra märken",
    step1FootLength: "Steg 1: Fotlängd",
    quickSelectCommonFoot: "Vanliga fotmått:",
    step2Title: "Tåform & Fotbredd",
    step2Desc: "Välj din anatomiska tåprofil för optimal tåbox-passform",
    step2ToeShapeAndWidth: "Steg 2: Tåform & Bredd",
    toeShapeClickPrompt: "Klicka på den form som bäst motsvarar din fot:",
    liveFitUpdates: "Uppdaterar 3D-vyn direkt",
    step3Title: "Rekommendation & Sko-vy",
    step3Desc: "Se hur foten sitter i skon och välj din rekommenderade storlek",
    step3SocksAndInsoles: "Steg 3: Strumpor & Preferens",

    footLengthLabel: "Din exakta fotlängd i centimeter (hälen till längsta tån):",
    measureGuideBtn: "Hur mäter jag rätt?",
    measureGuideModalTitle: "Så mäter du din fot korrekt i 4 steg",
    measureGuideStep1: "1. Lägg ett papper mot en vägg på ett hårt golv.",
    measureGuideStep2: "2. Ställ dig med hälen dikt an mot väggen och lägg full kroppsvikt på foten.",
    measureGuideStep3: "3. Dra ett rakt streck framför din längsta tå.",
    measureGuideStep4: "4. Mät avståndet från papprets kant till strecket i centimeter med linjal eller måttband.",
    knownBrandLabel: "Eller utgå från ett märke du har idag:",
    knownBrandPlaceholder: "Välj ett skomärke...",
    knownSizeLabel: "Din storlek (EU):",
    sockLabel: "Vilken typ av strumpa kommer du använda?",
    sockBarefoot: "Tunn barfotasocka (0 mm)",
    sockThin: "Tunn strumpa (0 mm)",
    sockRegular: "Vanlig bomullsstrumpa (+2 mm)",
    sockWool: "Tjock ullsocka / Vandring (+4 mm)",
    sockWinter: "Tjock ullsocka (+4 mm)",
    sockDouble: "Dubbla sockor / Vinter (+6 mm)",
    insoleLabel: "Innersula:",
    insoleOriginal: "Originalsula (2 mm dämpning)",
    insoleOrthopedic: "Ortopedisk / Egen sula",
    fitPreferenceLabel: "Passformspreferens:",
    fitStandardBarefoot: "Standard Barfota (+8-12 mm)",
    fitSnug: "Tätare (+5-7 mm)",
    fitRoomyBoots: "Rymlig / Kängor (+12-15 mm)",
    halluxValgusLabel: "Jag har Hallux Valgus (snedställd stortå / knöl vid stortåleden)",
    halluxValgusDesc: "Ger extra rymd och mjukare sidosömmar vid insidan av fotbladet.",
    halluxValgusCheck: "Hallux Valgus (snedställd stortå/knöl)",
    highInstepCheck: "Hög vrist / bred fotrygg",

    toeShapeSectionTitle: "Hur ser dina tår ut och vilken form har din fot?",
    toeShapeLiveNotice: "Uppdaterar skovyn direkt",
    toeShapeEgyptian: "Egyptiska",
    toeShapeEgyptianBadge: "Vanligast (~70%)",
    toeShapeEgyptianDesc: "Stortån är längst, tårna sluttar mjukt i 45° ned mot lilltån.",
    toeShapeRoman: "Romerska",
    toeShapeRomanBadge: "Raka tår (~10%)",
    toeShapeRomanDesc: "De tre första tårna är lika långa och bildar en plan, rak linje.",
    toeShapeGreek: "Grekiska",
    toeShapeGreekBadge: "Pektå längst (~15%)",
    toeShapeGreekDesc: "Andra tån sticker ut längst fram och bildar en spets / tak-form.",
    toeShapeGermanic: "Germanska",
    toeShapeGermanicBadge: "Stortå + rak rad (~3%)",
    toeShapeGermanicDesc: "Stortån är längst och övriga 4 tår ligger i en rak jämn rad.",
    toeShapeCeltic: "Keltiska",
    toeShapeCelticBadge: "Trappsteg (~2%)",
    toeShapeCelticDesc: "Trappstegsform med pektån som högsta punkt framför stortån.",

    shapeLabel: "Form",
    egyptian: "Egyptisk",
    egyptianBadge: "Vanligast (~70%)",
    egyptianDesc: "Stortån är längst, tårna sluttar mjukt i 45°.",
    roman: "Romersk",
    romanBadge: "Raka tår (~10%)",
    romanDesc: "Tre första tårna lika långa i en rak linje.",
    greek: "Grekisk",
    greekBadge: "Pektå längst (~15%)",
    greekDesc: "Andra tån längst fram.",
    germanic: "Germansk",
    germanicBadge: "Rak rad (~3%)",
    germanicDesc: "Stortån längst, tår 2–5 i en rak rad.",
    celtic: "Keltisk",
    celticBadge: "Trappsteg (~2%)",
    celticDesc: "Trappsteg med andra tån som högsta punkt.",

    footWidthLabel: "Fotbredd över trampdynan:",
    footWidthNarrow: "Smal (smalare läst)",
    widthNarrow: "Smal",
    widthNarrowDesc: "Smalare läst & tightare passform",
    footWidthNormal: "Standard / Normal",
    widthNormal: "Normal / Standard",
    widthNormalDesc: "Tjåkkos standard breda barfotaläst",
    footWidthWide: "Bred (extra volym)",
    widthWide: "Bred",
    widthWideDesc: "Extra volym för spretande tår",
    footWidthExtraWide: "Extra bred (maximal vidd)",
    widthExtraWide: "Extra bred",
    widthExtraWideDesc: "Maximal volym & tåfrihet",

    archLabel: "Hålfot / Fotvalv:",
    archLow: "Låg (Plattfot)",
    archNormal: "Normalt fotvalv",
    archHigh: "Hög hålfot (kräver instegsvolym)",

    selectShoeModel: "Välj Tjåkko-modell att prova:",
    viewDetails: "Visa detaljer",
    recommendedSize: "Rekommenderad storlek",
    innerLength: "Skons innermått",
    toeMargin: "Fri tåmarginal",
    toeRoomMargin: "Tåmarginal",
    toeRoomMarginText: "Tåmarginal framför längsta tån",
    greenZoneMargin: "Grön zon: Tårnas rörelsemarginal",
    greenZoneLabel: "Grön zon: Rekommenderat rörelseutrymme (8–12 mm)",
    footShapeSummary: "Fotform:",
    comfortFitAnalysis: "Passformsanalys för din fot:",
    optimalToeFreedom: "Perfekt tåfrihet utan klämning. 0 mm drop främjar naturlig hållning.",
    selectThisSizeBtn: "Välj denna storlek & gå vidare",
    sizeSelectedConfirmed: "Storlek vald och applicerad!",
    copiedToClipboard: "Kopierat till urklipp!",
    copySummaryBtn: "Kopiera måttsammanfattning",
    recalculateBtn: "Börja om",
    backBtn: "Tillbaka",
    nextBtn: "Nästa steg",
    closeBtn: "Stäng",
    sizePrefix: "Stl",
    innerMeasureSuffix: "innermått",
    marginSuffix: "marginal",
    yourFootMeasure: "Ditt fotmått",
    shoeInnerMeasure: "Skons innermått",
    neighborSizeComparison: "Jämförelse med närliggande storlekar",
    selectSizeAndCheckout: "Välj & Gå till kassan",
    copyRecommendation: "Kopiera rekommendation",
    freeToeMarginShort: "fri rörelsemarginal framför tårna",
    fitVisualizationTitle: "Passformsvisualisering i skon",
    halluxValgusJointRelief: "Extra avlastning vid stortåleden (Hallux Valgus aktiv)",

    quickCalcFor: "Snabbkalkylator för",
    quickCalcDesc: "Fyll i ditt fotmått i mm/cm eller välj din vanliga skostorlek för att få fram rätt barfotastorlek på sekunden.",
    inputFootMm: "Fotmått (mm/cm)",
    inputRegularSize: "Vanlig Skostorlek",
    enterExactFootMeasure: "Ange ditt exakta fotmått:",
    commonFootSizes: "Vanliga fotmått",
    selectRegularSizePrompt: "Välj din vanliga storlek i standard/konventionella skor:",
    tjakkoTipTitle: "Tips från Tjåkko",
    tjakkoTipBody: "Konventionella skor tränger ofta ihop tårna. I barfotaskor väljer man ofta samma EU-storlek eller en halv storlek större för att tårna ska få spreta fritt utan att slå i framkanten.",
    quickCalcRecommendation: "Snabbkalkyl Rekommendation",
    quickCalcSummaryText: "Med ditt valda fotmått ger storlek",
    tableTitle: "Innermåttstabell",
    lastWidth: "Läst",
    fitsFootLength: "Passar fotlängd",
    statusCol: "Status",
    yourChoice: "Ditt val",
    inStock: "I lager",

    chatInitialMsg: "Hej! Jag är Tjåkkos AI-passformsrådgivare. Berätta om dina fötter eller fråga om innermått, tåboxar och modeller så hjälper jag dig hitta perfekt storlek!",
    aiChatAdvisorTitle: "AI Passformsrådgivare för Tjåkko Barfotaskor",
    aiChatAdvisorSubtitle: "Ställ frågor om specifik modell, bredd, tåbox eller övergång till barfotaskor.",
    analyzingFitWait: "Analyserar passform och innermått...",
    suggestionLabel: "Förslag",
    chatPrompt1: "Hur mycket rörelsemarginal behöver jag i en barfotasko?",
    chatPrompt2: "Jag har breda fötter och Hallux Valgus, passar denna modell?",
    chatPrompt3: "Hur skiljer sig Tjåkko Holm från konventionella sneakers?",
    chatPlaceholder: "Skriv din fråga om storlekar, innermått eller tåform...",
    askButton: "Fråga",

    howToMeasureTitle: "Så mäter du foten exakt i millimeter",
    step1HeelWallTitle: "Ställ hälen mot en vägg",
    step1HeelWallDesc: "Lägg ett papper mot golvet intill en rak vägg eller sockel. Ställ foten på pappret med hälen lätt vilande mot väggen.",
    step2MarkToeTitle: "Dra ett streck vid längsta tån",
    step2MarkToeDesc: "Håll en penna lodrätt och markera framför den längsta tån (observera om det är stortån eller pektån!).",
    step3MeasureMmTitle: "Mät avståndet i millimeter",
    step3MeasureMmDesc: "Mät från papperskanten till strecket. Mät gärna båda fötterna och välj den längsta fotens mått.",
    tjakkoRuleTitle: "Tjåkko-regeln",
    tjakkoRuleBody: "Vi rekommenderar alltid att lägga till 8–12 mm på ditt uppmätta fotmått i barfotaskor (12–15 mm för vinterkängor med tjocka ullsockor).",
    measuredContinueBtn: "Jag har mätt min fot – fortsätt",

    barefootGuarantee: "100% Äkta Barfotaskor | Breda Tåboxar | Noll Drop",
    naturalFootMovement: "Designad för att låta dina fötter sprida sig naturligt och röra sig fritt.",
    exactMeasurementsBadge: "EXAKTA INNERMÅTT",

    adminHeaderTitle: "TJÅKKO SHOES & ADVENTURE",
    adminHeaderSubtitle: "Shopify Agent Admin Portal",
    adminShopifyConnected: "Kopplad till tjakko.se",
    adminLiveStatus: "Shopify MCP Online",
    adminLanguageSetting: "Systemspråk & Butiksspråk"
  },
  en: {
    topBannerDelivery: "FAST 1-2 DAYS DELIVERY FROM TJÅKKO NORDIC WAREHOUSE",
    topBannerReturns: "FREE EXCHANGES & EASY RETURNS",
    topBannerShoes: "AUTHENTIC BAREFOOT SHOES & BOOTS FROM TJÅKKO",
    portalSubtitle: "tjakko.se | Shopify Agent Portal",
    tabAiChat: "AI Customer Support",
    tabReturns: "Returns & Exchanges",
    tabCatalog: "Stock & Shoes",
    tabSizeAdvisor: "Size & Fit Advisor",
    tabInternalSupport: "Internal Support Inbox",
    tabKnowledgeBank: "Knowledge Bank & Files",
    tabOptimizer: "Product Page Optimizer",
    tabAdmin: "Merchant Admin",

    switchLanguage: "Select language",
    languageDetectedFromShopify: "Synced with Shopify storefront language",

    sizeAdvisorTitle: "Tjåkko 3D Size & Fit Advisor",
    sizeAdvisorSubtitle: "Find your perfect barefoot shoe size based on your unique feet and exact millimeter measurements",
    advisorTitle: "Tjåkko 3D Size & Fit Advisor",
    advisorSubtitle: "Find your perfect barefoot shoe size based on your unique feet and exact millimeter measurements",
    exactInnerMeasure: "Exact Inner Measurements",
    modeGuided: "Visual Guide",
    modeDirect: "Quick Calculator",
    modeAiChat: "Ask AI",
    selectedShoeModel: "Selected model",
    howToMeasureFoot: "How to measure foot?",

    step1Title: "Foot Length & Known Sizes",
    step1Desc: "Enter your foot measurement in cm or your usual size in other brands",
    step1FootLength: "Step 1: Foot Length",
    quickSelectCommonFoot: "Common foot lengths:",
    step2Title: "Toe Shape & Foot Width",
    step2Desc: "Select your anatomical toe profile for optimal wide toe-box fit",
    step2ToeShapeAndWidth: "Step 2: Toe Shape & Width",
    toeShapeClickPrompt: "Click the shape that best matches your foot:",
    liveFitUpdates: "Updates 3D visualizer live",
    step3Title: "Recommendation & Fit View",
    step3Desc: "Visualize how your foot fits inside the shoe and select your recommended size",
    step3SocksAndInsoles: "Step 3: Socks & Insole Preference",

    footLengthLabel: "Your exact foot length in centimeters (heel to longest toe):",
    measureGuideBtn: "How to measure correctly?",
    measureGuideModalTitle: "How to measure your foot correctly in 4 simple steps",
    measureGuideStep1: "1. Place a sheet of paper against a wall on a hard floor.",
    measureGuideStep2: "2. Stand with your heel firmly against the wall, putting full body weight on the foot.",
    measureGuideStep3: "3. Draw a line right in front of your longest toe.",
    measureGuideStep4: "4. Measure the distance from the paper edge to the line in cm using a ruler.",
    knownBrandLabel: "Or convert from a brand you currently wear:",
    knownBrandPlaceholder: "Select a shoe brand...",
    knownSizeLabel: "Your EU Size:",
    sockLabel: "What type of socks will you wear with these shoes?",
    sockBarefoot: "Thin barefoot socks (0 mm)",
    sockThin: "Thin socks (0 mm)",
    sockRegular: "Standard cotton socks (+2 mm)",
    sockWool: "Thick merino wool / hiking socks (+4 mm)",
    sockWinter: "Thick winter socks (+4 mm)",
    sockDouble: "Double socks / winter insulation (+6 mm)",
    insoleLabel: "Insole choice:",
    insoleOriginal: "Original insole (2 mm cushion)",
    insoleOrthopedic: "Custom / Orthopedic insole",
    fitPreferenceLabel: "Fit preference:",
    fitStandardBarefoot: "Standard Barefoot (+8-12 mm)",
    fitSnug: "Snug (+5-7 mm)",
    fitRoomyBoots: "Roomy / Boots (+12-15 mm)",
    halluxValgusLabel: "I have Hallux Valgus (bunion on big toe joint)",
    halluxValgusDesc: "Accounts for extra medial room and flexible side seams.",
    halluxValgusCheck: "Hallux Valgus (bunion on big toe joint)",
    highInstepCheck: "High instep / high arch volume",

    toeShapeSectionTitle: "What is your natural toe shape and foot profile?",
    toeShapeLiveNotice: "Updates shoe visualizer in real time",
    toeShapeEgyptian: "Egyptian",
    toeShapeEgyptianBadge: "Most Common (~70%)",
    toeShapeEgyptianDesc: "Big toe is longest, toes slope smoothly at 45° down to the pinky.",
    toeShapeRoman: "Roman",
    toeShapeRomanBadge: "Square / Flat (~10%)",
    toeShapeRomanDesc: "First three toes are equal in length and form a flat, horizontal line.",
    toeShapeGreek: "Greek (Morton's)",
    toeShapeGreekBadge: "Second Toe Longest (~15%)",
    toeShapeGreekDesc: "Second toe projects furthest forward, forming a peaked roof shape.",
    toeShapeGermanic: "Germanic",
    toeShapeGermanicBadge: "Big Toe + Straight Row (~3%)",
    toeShapeGermanicDesc: "Big toe is longest while toes 2-5 align in an even, straight row.",
    toeShapeCeltic: "Celtic",
    toeShapeCelticBadge: "Staircase (~2%)",
    toeShapeCelticDesc: "Staircase profile with second toe highest above the big toe.",

    shapeLabel: "Shape",
    egyptian: "Egyptian",
    egyptianBadge: "Most Common (~70%)",
    egyptianDesc: "Big toe longest, gentle slope.",
    roman: "Roman",
    romanBadge: "Square (~10%)",
    romanDesc: "First three toes equal length in a straight line.",
    greek: "Greek",
    greekBadge: "Second Toe Longest (~15%)",
    greekDesc: "Second toe projects furthest forward.",
    germanic: "Germanic",
    germanicBadge: "Straight Row (~3%)",
    germanicDesc: "Big toe longest, toes 2-5 in straight line.",
    celtic: "Celtic",
    celticBadge: "Staircase (~2%)",
    celticDesc: "Staircase with second toe highest point.",

    footWidthLabel: "Foot width across the ball / metatarsals:",
    footWidthNarrow: "Narrow (slim volume)",
    widthNarrow: "Narrow",
    widthNarrowDesc: "Slimmer last & snugger volume",
    footWidthNormal: "Standard / Medium",
    widthNormal: "Normal / Standard",
    widthNormalDesc: "Tjåkko anatomical wide barefoot last",
    footWidthWide: "Wide (extra volume)",
    widthWide: "Wide",
    widthWideDesc: "Extra volume for natural toe splay",
    footWidthExtraWide: "Extra Wide (maximum spread)",
    widthExtraWide: "Extra Wide",
    widthExtraWideDesc: "Maximum volume & freedom",

    archLabel: "Arch / Instep Height:",
    archLow: "Low (Flat feet)",
    archNormal: "Normal arch",
    archHigh: "High arch (needs instep volume)",

    selectShoeModel: "Select Tjåkko barefoot model to test:",
    viewDetails: "View details",
    recommendedSize: "Recommended Size",
    innerLength: "Shoe Inner Length",
    toeMargin: "Free Toe Room",
    toeRoomMargin: "Toe Margin",
    toeRoomMarginText: "Toe room margin in front of longest toe",
    greenZoneMargin: "Green zone: Dynamic toe wiggle room",
    greenZoneLabel: "Green zone: Recommended wiggle room (8–12 mm)",
    footShapeSummary: "Foot Shape:",
    comfortFitAnalysis: "Fit Analysis for your foot profile:",
    optimalToeFreedom: "Optimal toe splay freedom with zero pinch points. 0 mm drop ensures natural posture.",
    selectThisSizeBtn: "Select this size & continue",
    sizeSelectedConfirmed: "Size selected and applied!",
    copiedToClipboard: "Copied to clipboard!",
    copySummaryBtn: "Copy fit summary",
    recalculateBtn: "Start over",
    backBtn: "Back",
    nextBtn: "Next step",
    closeBtn: "Close",
    sizePrefix: "Size",
    innerMeasureSuffix: "inner length",
    marginSuffix: "margin",
    yourFootMeasure: "Your foot length",
    shoeInnerMeasure: "Shoe inner length",
    neighborSizeComparison: "Comparison with adjacent sizes",
    selectSizeAndCheckout: "Select & Checkout",
    copyRecommendation: "Copy recommendation",
    freeToeMarginShort: "free dynamic toe room in front of toes",
    fitVisualizationTitle: "In-Shoe Fit Visualization",
    halluxValgusJointRelief: "Extra medial relief for bunion (Hallux Valgus active)",

    quickCalcFor: "Quick Calculator for",
    quickCalcDesc: "Enter your foot measurement in mm/cm or select your standard shoe size to get the right barefoot size in seconds.",
    inputFootMm: "Foot length (mm/cm)",
    inputRegularSize: "Standard Shoe Size",
    enterExactFootMeasure: "Enter your exact foot length:",
    commonFootSizes: "Common foot lengths",
    selectRegularSizePrompt: "Select your usual size in standard/conventional shoes:",
    tjakkoTipTitle: "Tjåkko Fit Advice",
    tjakkoTipBody: "Conventional shoes taper inward and compress toes. In barefoot shoes, choose the same EU size or half a size larger so your toes can splay naturally.",
    quickCalcRecommendation: "Quick Calculator Recommendation",
    quickCalcSummaryText: "With your chosen foot measurement, size",
    tableTitle: "Inner Length Chart",
    lastWidth: "Last width",
    fitsFootLength: "Fits foot length",
    statusCol: "Status",
    yourChoice: "Your match",
    inStock: "In stock",

    chatInitialMsg: "Hello! I am Tjåkko's AI Fit Advisor. Tell me about your feet or ask about internal dimensions, toe boxes, and models to find your perfect barefoot size!",
    aiChatAdvisorTitle: "AI Fit & Size Advisor for Tjåkko Barefoot Shoes",
    aiChatAdvisorSubtitle: "Ask anything about shoe models, widths, toe box room, or transitioning to barefoot footwear.",
    analyzingFitWait: "Analyzing foot fit and internal dimensions...",
    suggestionLabel: "Suggestions",
    chatPrompt1: "How much wiggle room do I need in a barefoot shoe?",
    chatPrompt2: "I have wide feet and bunions (Hallux Valgus), will this shoe fit?",
    chatPrompt3: "How does Tjåkko Holm differ from conventional sneakers?",
    chatPlaceholder: "Ask a question about sizing, inner length, or toe box fit...",
    askButton: "Ask",

    howToMeasureTitle: "How to measure your foot accurately in millimeters",
    step1HeelWallTitle: "Place heel against a flat wall",
    step1HeelWallDesc: "Place a sheet of paper on a hard floor against a straight wall. Stand on the paper with your heel lightly touching the wall.",
    step2MarkToeTitle: "Mark in front of the longest toe",
    step2MarkToeDesc: "Hold a pencil vertically and draw a line at the tip of your longest toe (check whether it's your big toe or second toe!).",
    step3MeasureMmTitle: "Measure the distance in millimeters",
    step3MeasureMmDesc: "Measure from the edge of the paper to the marked line. Measure both feet and use the larger number.",
    tjakkoRuleTitle: "The Tjåkko Golden Rule",
    tjakkoRuleBody: "We recommend adding 8–12 mm to your measured foot length for standard barefoot shoes (12–15 mm for winter boots with thick socks).",
    measuredContinueBtn: "I have measured my foot – continue",

    barefootGuarantee: "100% Authentic Barefoot Shoes | Wide Toe Box | Zero Drop",
    naturalFootMovement: "Engineered to allow full natural toe splay and healthy gait mechanics.",
    exactMeasurementsBadge: "EXACT INNER MEASUREMENTS",

    adminHeaderTitle: "TJÅKKO SHOES & ADVENTURE",
    adminHeaderSubtitle: "Shopify Agent Admin Portal",
    adminShopifyConnected: "Connected to tjakko.se",
    adminLiveStatus: "Shopify MCP Online",
    adminLanguageSetting: "System & Storefront Language"
  },
  no: {
    topBannerDelivery: "RASK LEVERING 1-2 DAGER FRA TJÅKKO LAGER",
    topBannerReturns: "GRATIS RETUR VED BYTTE",
    topBannerShoes: "EKTE BARFOTSKO & STØVLER FRA TJÅKKO",
    portalSubtitle: "tjakko.se | Shopify Agent Portal",
    tabAiChat: "AI Kundeservice",
    tabReturns: "Retur & Bytte",
    tabCatalog: "Lagerstatus & Sko",
    tabSizeAdvisor: "Størrelsesguide",
    tabInternalSupport: "Intern Kundeservice",
    tabKnowledgeBank: "Kunnskapsbank & Filer",
    tabOptimizer: "Produktside-Optimalisering",
    tabAdmin: "Merchant Admin",

    switchLanguage: "Velg språk",
    languageDetectedFromShopify: "Følger butikkens språk automatisk",

    sizeAdvisorTitle: "Tjåkko 3D Størrelses- & Passformguide",
    sizeAdvisorSubtitle: "Finn din perfekte barfotstørrelse basert på dine unike føtter og nøyaktige millimetermål",
    advisorTitle: "Tjåkko 3D Størrelses- & Passformguide",
    advisorSubtitle: "Finn din perfekte barfotstørrelse basert på dine unike føtter og nøyaktige millimetermål",
    exactInnerMeasure: "Nøyaktige Innermål",
    modeGuided: "Grafisk Guide",
    modeDirect: "Hurtigkalkulator",
    modeAiChat: "Spør AI",
    selectedShoeModel: "Valgt modell",
    howToMeasureFoot: "Hvordan måle foten?",

    step1Title: "Fotlengde & Kjente størrelser",
    step1Desc: "Oppgi fotmålet ditt i cm eller din vanlige størrelse i andre merker",
    step1FootLength: "Trinn 1: Fotlengde",
    quickSelectCommonFoot: "Vanlige fotmål:",
    step2Title: "Tåform & Fotbredde",
    step2Desc: "Velg din anatomiske tåprofil for optimal tåboks-passform",
    step2ToeShapeAndWidth: "Trinn 2: Tåform & Bredde",
    toeShapeClickPrompt: "Klikk på formen som passer foten din best:",
    liveFitUpdates: "Oppdaterer 3D-visningen direkte",
    step3Title: "Anbefaling & Skovisning",
    step3Desc: "Se hvordan foten sitter i skoen og velg din anbefalte størrelse",
    step3SocksAndInsoles: "Trinn 3: Sokker & Innleggssåle",

    footLengthLabel: "Din nøyaktige fotlengde i centimeter (hæl til lengste tå):",
    measureGuideBtn: "Hvordan måle riktig?",
    measureGuideModalTitle: "Slik måler du foten din riktig i 4 trinn",
    measureGuideStep1: "1. Legg et ark inntil en vegg på et hardt gulv.",
    measureGuideStep2: "2. Still deg med hælen helt inntil veggen med full kroppsvekt.",
    measureGuideStep3: "3. Tegn en strek rett foran din lengste tå.",
    measureGuideStep4: "4. Mål avstanden fra kanten av arket til streken i cm med linjal.",
    knownBrandLabel: "Eller ta utgangspunkt i et merke du bruker i dag:",
    knownBrandPlaceholder: "Velg et skomerke...",
    knownSizeLabel: "Din størrelse (EU):",
    sockLabel: "Hva slags sokker skal du bruke i skoene?",
    sockBarefoot: "Tynn barfotsokk (0 mm)",
    sockThin: "Tynn sokk (0 mm)",
    sockRegular: "Vanlig bomullssokk (+2 mm)",
    sockWool: "Tykke ullsokker / tursokker (+4 mm)",
    sockWinter: "Tykke ullsokker (+4 mm)",
    sockDouble: "Doble sokker / vinter (+6 mm)",
    insoleLabel: "Innersåle:",
    insoleOriginal: "Originalsåle (2 mm demping)",
    insoleOrthopedic: "Ortopedisk / Egen såle",
    fitPreferenceLabel: "Passformpreferanse:",
    fitStandardBarefoot: "Standard Barfot (+8-12 mm)",
    fitSnug: "Tettere (+5-7 mm)",
    fitRoomyBoots: "Romslig / Støvler (+12-15 mm)",
    halluxValgusLabel: "Jeg har Hallux Valgus (skjev stortå / kul ved stortåleddet)",
    halluxValgusDesc: "Gir ekstra bredde og mykere sidesømmer på innsiden.",
    halluxValgusCheck: "Hallux Valgus (skjev stortå/kul)",
    highInstepCheck: "Høy vrist / volum over fotbladet",

    toeShapeSectionTitle: "Hvordan ser tærne dine ut og hvilken form har foten din?",
    toeShapeLiveNotice: "Oppdaterer skovisningen direkte",
    toeShapeEgyptian: "Egyptisk",
    toeShapeEgyptianBadge: "Vanligst (~70%)",
    toeShapeEgyptianDesc: "Stortåen er lengst, tærne skrår mykt i 45° ned mot lilletåen.",
    toeShapeRoman: "Romersk",
    toeShapeRomanBadge: "Rette tær (~10%)",
    toeShapeRomanDesc: "De tre første tærne er like lange og danner en rett linje.",
    toeShapeGreek: "Gresk (Mortons)",
    toeShapeGreekBadge: "Peketå lengst (~15%)",
    toeShapeGreekDesc: "Andre tå stikker lengst fram og danner en takform / spiss.",
    toeShapeGermanic: "Germansk",
    toeShapeGermanicBadge: "Stortå + rett rad (~3%)",
    toeShapeGermanicDesc: "Stortåen er lengst og tærne 2-5 ligger på en rett, jevn linje.",
    toeShapeCeltic: "Keltisk",
    toeShapeCelticBadge: "Trappetrinn (~2%)",
    toeShapeCelticDesc: "Trappetrinnsform med peketåen som høyeste punkt.",

    shapeLabel: "Form",
    egyptian: "Egyptisk",
    egyptianBadge: "Vanligst (~70%)",
    egyptianDesc: "Stortåen er lengst.",
    roman: "Romersk",
    romanBadge: "Rette tær (~10%)",
    romanDesc: "Tre første tær like lange.",
    greek: "Gresk",
    greekBadge: "Peketå lengst (~15%)",
    greekDesc: "Andre tå lengst frem.",
    germanic: "Germansk",
    germanicBadge: "Rett rad (~3%)",
    germanicDesc: "Stortå lengst, tær 2-5 i rett rad.",
    celtic: "Keltisk",
    celticBadge: "Trappetrinn (~2%)",
    celticDesc: "Trappetrinn med peketå på topp.",

    footWidthLabel: "Fotbredde over tåballene:",
    footWidthNarrow: "Smal (smalere lest)",
    widthNarrow: "Smal",
    widthNarrowDesc: "Smalere lest & tettere passform",
    footWidthNormal: "Standard / Normal",
    widthNormal: "Normal / Standard",
    widthNormalDesc: "Tjåkkos standard brede barfotlest",
    footWidthWide: "Bred (ekstra volum)",
    widthWide: "Bred",
    widthWideDesc: "Ekstra volum for tær som spriker",
    footWidthExtraWide: "Ekstra bred (maksimal vidde)",
    widthExtraWide: "Ekstra bred",
    widthExtraWideDesc: "Maksimalt volum & tåfrihet",

    archLabel: "Fotbue / Hulfot:",
    archLow: "Lav (Plattfot)",
    archNormal: "Normal fotbue",
    archHigh: "Høy fotbue (krever vristvolum)",

    selectShoeModel: "Velg Tjåkko-modell å prøve:",
    viewDetails: "Vis detaljer",
    recommendedSize: "Anbefalt størrelse",
    innerLength: "Skoens innvendige mål",
    toeMargin: "Fri tåmargin",
    toeRoomMargin: "Tåmargin",
    toeRoomMarginText: "Tåmargin foran lengste tå",
    greenZoneMargin: "Grønn sone: Tærnes bevegelsesrom",
    greenZoneLabel: "Grønn sone: Anbefalt bevegelsesrom (8–12 mm)",
    footShapeSummary: "Fotform:",
    comfortFitAnalysis: "Passformanalyse for din fot:",
    optimalToeFreedom: "Perfekt tåfrihet uten klemming. 0 mm drop gir naturlig holdning.",
    selectThisSizeBtn: "Velg denne størrelsen & fortsett",
    sizeSelectedConfirmed: "Størrelse valgt og overført!",
    copiedToClipboard: "Kopiert til utklippstavle!",
    copySummaryBtn: "Kopier mål-sammendrag",
    recalculateBtn: "Start på nytt",
    backBtn: "Tilbake",
    nextBtn: "Neste steg",
    closeBtn: "Lukk",
    sizePrefix: "Str",
    innerMeasureSuffix: "innermål",
    marginSuffix: "margin",
    yourFootMeasure: "Ditt fotmål",
    shoeInnerMeasure: "Skoens innermål",
    neighborSizeComparison: "Sammenligning med nærliggende størrelser",
    selectSizeAndCheckout: "Velg & Gå til kassen",
    copyRecommendation: "Kopier anbefaling",
    freeToeMarginShort: "fri tåbevegelse foran tærne",
    fitVisualizationTitle: "Passformsvisning i skoen",
    halluxValgusJointRelief: "Ekstra avlastning ved stortåleddet (Hallux Valgus aktiv)",

    quickCalcFor: "Hurtigkalkulator for",
    quickCalcDesc: "Fyll inn ditt fotmål i mm/cm eller velg din vanlige skostørrelse for å finne riktig barfotstørrelse på sekunder.",
    inputFootMm: "Fotmål (mm/cm)",
    inputRegularSize: "Vanlig Skostørrelse",
    enterExactFootMeasure: "Oppgi ditt nøyaktige fotmål:",
    commonFootSizes: "Vanlige fotmål",
    selectRegularSizePrompt: "Velg din vanlige størrelse i konvensjonelle sko:",
    tjakkoTipTitle: "Tips fra Tjåkko",
    tjakkoTipBody: "Konvensjonelle sko klemmer ofte tærne sammen. I barfotsko velger man ofte samme EU-størrelse eller en halv størrelse større for at tærne skal kunne spre seg fritt.",
    quickCalcRecommendation: "Hurtigkalkulator Anbefaling",
    quickCalcSummaryText: "Med ditt oppgitte fotmål gir størrelse",
    tableTitle: "Innermålstabell",
    lastWidth: "Lest",
    fitsFootLength: "Passer fotlengde",
    statusCol: "Status",
    yourChoice: "Ditt valg",
    inStock: "På lager",

    chatInitialMsg: "Hei! Jeg er Tjåkkos AI-passformguide. Fortell meg om føttene dine eller spør om innermål, tåbokser og modeller!",
    aiChatAdvisorTitle: "AI Passformguide for Tjåkko Barfotsko",
    aiChatAdvisorSubtitle: "Still spørsmål om spesifikke modeller, bredder, tåbokser eller overgang til barfotsko.",
    analyzingFitWait: "Analyserer passform og innermål...",
    suggestionLabel: "Forslag",
    chatPrompt1: "Hvor mye tåmargin trenger jeg i en barfotsko?",
    chatPrompt2: "Jeg har brede føtter og Hallux Valgus, passer denne modellen?",
    chatPrompt3: "Hvordan skiller Tjåkko Holm seg fra vanlige sneakers?",
    chatPlaceholder: "Still et spørsmål om størrelser, innermål eller tåform...",
    askButton: "Spør",

    howToMeasureTitle: "Slik måler du foten nøyaktig i millimeter",
    step1HeelWallTitle: "Sett hælen mot en vegg",
    step1HeelWallDesc: "Legg et papirark inntil en rett vegg på et hardt gulv. Sett foten på papiret med hælen lett mot veggen.",
    step2MarkToeTitle: "Tegn en strek foran lengste tå",
    step2MarkToeDesc: "Hold blyanten loddrett og tegn en strek foran din lengste tå (sjekk om det er stortåen eller peketåen!).",
    step3MeasureMmTitle: "Mål avstanden i millimeter",
    step3MeasureMmDesc: "Mål fra kanten av papiret til streken. Mål gjerne begge føttene og velg den lengste fotens mål.",
    tjakkoRuleTitle: "Tjåkko-regelen",
    tjakkoRuleBody: "Vi anbefaler alltid å legge til 8–12 mm på fotmålet ditt i barfotsko (12–15 mm for vinterstøvler med tykke ullsokker).",
    measuredContinueBtn: "Jeg har målt foten min – fortsett",

    barefootGuarantee: "100% Ekte Barfotsko | Brede Tåbokser | Null Drop",
    naturalFootMovement: "Konstruert for å la tærne spre seg naturlig og bevege seg fritt.",
    exactMeasurementsBadge: "NØYAKTIGE INNERMÅL",

    adminHeaderTitle: "TJÅKKO SHOES & ADVENTURE",
    adminHeaderSubtitle: "Shopify Agent Admin Portal",
    adminShopifyConnected: "Koblet til tjakko.se",
    adminLiveStatus: "Shopify MCP Online",
    adminLanguageSetting: "System- & Butikkspråk"
  },
  da: {
    topBannerDelivery: "HURTIG LEVERING 1-2 DAGE FRA TJÅKKO LAGER",
    topBannerReturns: "GRATIS RETUR VED OMBYTNING",
    topBannerShoes: "ÆGTE BARFODSSKO & STØVLER FRA TJÅKKO",
    portalSubtitle: "tjakko.se | Shopify Agent Portal",
    tabAiChat: "AI Kundeservice",
    tabReturns: "Retur & Ombytning",
    tabCatalog: "Lagerstatus & Sko",
    tabSizeAdvisor: "Størrelsesguide",
    tabInternalSupport: "Intern Kundeservice",
    tabKnowledgeBank: "Vidensbank & Filer",
    tabOptimizer: "Produktside-Optimering",
    tabAdmin: "Merchant Admin",

    switchLanguage: "Vælg sprog",
    languageDetectedFromShopify: "Følger automatisk butikkens sprog",

    sizeAdvisorTitle: "Tjåkko 3D Størrelses- & Pasformsguide",
    sizeAdvisorSubtitle: "Find din perfekte barfodsstørrelse baseret på dine unikke fødder og præcise millimetermål",
    advisorTitle: "Tjåkko 3D Størrelses- & Pasformsguide",
    advisorSubtitle: "Find din perfekte barfodsstørrelse baseret på dine unikke fødder og præcise millimetermål",
    exactInnerMeasure: "Præcise Indermål",
    modeGuided: "Grafisk Guide",
    modeDirect: "Hurtigberegner",
    modeAiChat: "Spørg AI",
    selectedShoeModel: "Valgt model",
    howToMeasureFoot: "Hvordan måler jeg foden?",

    step1Title: "Fodlængde & Kendte størrelser",
    step1Desc: "Indtast dit fodmål i cm eller din normale størrelse i andre mærker",
    step1FootLength: "Trin 1: Fodlængde",
    quickSelectCommonFoot: "Almindelige fodmål:",
    step2Title: "Tåform & Fodbredde",
    step2Desc: "Vælg din anatomiske tåprofil for optimal tåboks-pasform",
    step2ToeShapeAndWidth: "Trin 2: Tåform & Bredde",
    toeShapeClickPrompt: "Klik på den form, der passer bedst til din fod:",
    liveFitUpdates: "Opdaterer 3D-visningen med det samme",
    step3Title: "Anbefaling & Skovisning",
    step3Desc: "Se hvordan foden sidder i skoen og vælg din anbefalede størrelse",
    step3SocksAndInsoles: "Trin 3: Strømper & Indlægssål",

    footLengthLabel: "Din præcise fodlængde i centimeter (hæl til længste tå):",
    measureGuideBtn: "Hvordan måler jeg rigtigt?",
    measureGuideModalTitle: "Sådan måler du din fod korrekt i 4 trin",
    measureGuideStep1: "1. Læg et stykke papir mod en væg på et hårdt gulv.",
    measureGuideStep2: "2. Stil dig med hælen helt mod væggen med fuld kropsvægt.",
    measureGuideStep3: "3. Tegn en streg lige foran din længste tå.",
    measureGuideStep4: "4. Mål afstanden fra papirets kant til stregen i cm med en lineal.",
    knownBrandLabel: "Eller tag udgangspunkt i et mærke du bruger i dag:",
    knownBrandPlaceholder: "Vælg et skomærke...",
    knownSizeLabel: "Din størrelse (EU):",
    sockLabel: "Hvilken type strømpe skal du bruge i skoene?",
    sockBarefoot: "Tynd barfodsstrømpe (0 mm)",
    sockThin: "Tynd strømpe (0 mm)",
    sockRegular: "Almindelig bomuldsstrømpe (+2 mm)",
    sockWool: "Tyk uldstrømpe / vandrestol (+4 mm)",
    sockWinter: "Tyk uldstrømpe (+4 mm)",
    sockDouble: "Dobbelte strømper / vinter (+6 mm)",
    insoleLabel: "Indersål:",
    insoleOriginal: "Originalsål (2 mm dæmpning)",
    insoleOrthopedic: "Ortopædisk / Egen sål",
    fitPreferenceLabel: "Pasformpræference:",
    fitStandardBarefoot: "Standard Barfod (+8-12 mm)",
    fitSnug: "Tættere (+5-7 mm)",
    fitRoomyBoots: "Rummelig / Støvler (+12-15 mm)",
    halluxValgusLabel: "Jeg har Hallux Valgus (skæv storetå / knyst ved storetåled)",
    halluxValgusDesc: "Giver ekstra plads og blødere sidesømme på indersiden.",
    halluxValgusCheck: "Hallux Valgus (skæv storetå/knyst)",
    highInstepCheck: "Høj vrist / ekstra volumen",

    toeShapeSectionTitle: "Hvordan ser dine tæer ud, og hvilken form har din fod?",
    toeShapeLiveNotice: "Opdaterer skovisningen med det samme",
    toeShapeEgyptian: "Egyptisk",
    toeShapeEgyptianBadge: "Mest almindelig (~70%)",
    toeShapeEgyptianDesc: "Storetåen er længst, tæerne skråner blødt i 45° ned mod lilletåen.",
    toeShapeRoman: "Romersk",
    toeShapeRomanBadge: "Lige tæer (~10%)",
    toeShapeRomanDesc: "De tre første tæer er lige lange og danner en lige linje.",
    toeShapeGreek: "Græsk (Mortons)",
    toeShapeGreekBadge: "Pegefinger-tå længst (~15%)",
    toeShapeGreekDesc: "Anden tå stikker længst frem og danner en spids tag-form.",
    toeShapeGermanic: "Germansk",
    toeShapeGermanicBadge: "Storetå + lige række (~3%)",
    toeShapeGermanicDesc: "Storetåen er længst og tæerne 2-5 ligger i en lige række.",
    toeShapeCeltic: "Keltisk",
    toeShapeCelticBadge: "Trappetrin (~2%)",
    toeShapeCelticDesc: "Trappetrinsform med anden tå som højeste punkt.",

    shapeLabel: "Form",
    egyptian: "Egyptisk",
    egyptianBadge: "Mest almindelig (~70%)",
    egyptianDesc: "Storetåen er længst.",
    roman: "Romersk",
    romanBadge: "Lige tæer (~10%)",
    romanDesc: "Tre første tæer lige lange.",
    greek: "Græsk",
    greekBadge: "Pegefinger-tå længst (~15%)",
    greekDesc: "Anden tå længst fremme.",
    germanic: "Germansk",
    germanicBadge: "Lige række (~3%)",
    germanicDesc: "Storetå længst, tæer 2-5 i række.",
    celtic: "Keltisk",
    celticBadge: "Trappetrin (~2%)",
    celticDesc: "Trappetrin med anden tå øverst.",

    footWidthLabel: "Fodbredde over trædepuden:",
    footWidthNarrow: "Smal (slankere læst)",
    widthNarrow: "Smal",
    widthNarrowDesc: "Slankere læst & tættere pasform",
    footWidthNormal: "Standard / Normal",
    widthNormal: "Normal / Standard",
    widthNormalDesc: "Tjåkkos standard brede barfodslæst",
    footWidthWide: "Bred (ekstra volumen)",
    widthWide: "Bred",
    widthWideDesc: "Ekstra volumen til tæer der spreder sig",
    footWidthExtraWide: "Ekstra bred (maksimal vidde)",
    widthExtraWide: "Ekstra bred",
    widthExtraWideDesc: "Maksimal volumen & tåfrihed",

    archLabel: "Fodhvælving / Svang:",
    archLow: "Lav (Platfod)",
    archNormal: "Normal svang",
    archHigh: "Høj svang (kræver vristplads)",

    selectShoeModel: "Vælg Tjåkko-model at prøve:",
    viewDetails: "Vis detaljer",
    recommendedSize: "Anbefalet størrelse",
    innerLength: "Skoens indvendige mål",
    toeMargin: "Fri tåmargin",
    toeRoomMargin: "Tåmargin",
    toeRoomMarginText: "Tåmargin foran længste tå",
    greenZoneMargin: "Grøn zone: Tæernes bevægelsesrum",
    greenZoneLabel: "Grøn zone: Anbefalet bevægelsesrum (8–12 mm)",
    footShapeSummary: "Fodform:",
    comfortFitAnalysis: "Pasformsanalyse for din fod:",
    optimalToeFreedom: "Perfekt tåfrihed uden klemning. 0 mm drop giver naturlig kropsholdning.",
    selectThisSizeBtn: "Vælg denne størrelse & fortsæt",
    sizeSelectedConfirmed: "Størrelse valgt og anvendt!",
    copiedToClipboard: "Kopieret til udklipsholder!",
    copySummaryBtn: "Kopier målresumé",
    recalculateBtn: "Start forfra",
    backBtn: "Tilbage",
    nextBtn: "Næste trin",
    closeBtn: "Luk",
    sizePrefix: "Str",
    innerMeasureSuffix: "indvendigt mål",
    marginSuffix: "margin",
    yourFootMeasure: "Dit fodmål",
    shoeInnerMeasure: "Skoens indermål",
    neighborSizeComparison: "Sammenligning med tilstødende størrelser",
    selectSizeAndCheckout: "Vælg & Gå til kassen",
    copyRecommendation: "Kopier anbefaling",
    freeToeMarginShort: "fri tåbevægelse foran tæerne",
    fitVisualizationTitle: "Pasformsvisning i skoen",
    halluxValgusJointRelief: "Ekstra aflastning ved storetåleddet (Hallux Valgus aktiv)",

    quickCalcFor: "Hurtigberegner for",
    quickCalcDesc: "Indtast dit fodmål i mm/cm eller vælg din almindelige skostørrelse for at finde den rette barfodsstørrelse med det samme.",
    inputFootMm: "Fodmål (mm/cm)",
    inputRegularSize: "Almindelig skostørrelse",
    enterExactFootMeasure: "Indtast dit nøjagtige fodmål:",
    commonFootSizes: "Almindelige fodmål",
    selectRegularSizePrompt: "Vælg din normale størrelse i standard/konventionelle sko:",
    tjakkoTipTitle: "Tip fra Tjåkko",
    tjakkoTipBody: "Konventionelle sko klemmer ofte tæerne sammen. I barfodssko vælger man ofte samme EU-størrelse eller et halvt nummer større, så tæerne kan sprede sig frit.",
    quickCalcRecommendation: "Hurtigberegner Anbefaling",
    quickCalcSummaryText: "Med dit valgte fodmål giver størrelse",
    tableTitle: "Indvendig måltabel",
    lastWidth: "Læst",
    fitsFootLength: "Passer til fodlængde",
    statusCol: "Status",
    yourChoice: "Dit valg",
    inStock: "På lager",

    chatInitialMsg: "Hej! Jeg er Tjåkkos AI-pasformsrådgiver. Fortæl mig om dine fødder eller stil spørgsmål om indvendige mål, tåbokse og modeller!",
    aiChatAdvisorTitle: "AI Pasformsrådgiver for Tjåkko Barfodssko",
    aiChatAdvisorSubtitle: "Stil spørgsmål om specifikke modeller, vidde, tåboks eller overgang til barfodssko.",
    analyzingFitWait: "Analyserer pasform og indvendige mål...",
    suggestionLabel: "Forslag",
    chatPrompt1: "Hvor meget tåmargin har jeg brug for i en barfodssko?",
    chatPrompt2: "Jeg har brede fødder og knyst (Hallux Valgus), passer denne model?",
    chatPrompt3: "Hvordan adskiller Tjåkko Holm sig fra almindelige sneakers?",
    chatPlaceholder: "Skriv dit spørgsmål om størrelser, mål eller tåform...",
    askButton: "Spørg",

    howToMeasureTitle: "Sådan måler du foden præcist i millimeter",
    step1HeelWallTitle: "Sæt hælen mod en væg",
    step1HeelWallDesc: "Læg et stykke papir på gulvet mod en lige væg. Stil foden på papiret med hælen let mod væggen.",
    step2MarkToeTitle: "Sæt en streg ved længste tå",
    step2MarkToeDesc: "Hold en blyant lodret og markér foran den længste tå (bemærk om det er storetåen eller pegetåen!).",
    step3MeasureMmTitle: "Mål afstanden i millimeter",
    step3MeasureMmDesc: "Mål fra papirkanten til stregen. Mål gerne begge fødder og vælg den længste fods mål.",
    tjakkoRuleTitle: "Tjåkko-reglen",
    tjakkoRuleBody: "Vi anbefaler altid at lægge 8–12 mm til dit mål i barfodssko (12–15 mm til vinterstøvler med tykke uldsokker).",
    measuredContinueBtn: "Jeg har målt min fod – fortsæt",

    barefootGuarantee: "100% Ægte Barfodssko | Brede Tåbokse | Nul Drop",
    naturalFootMovement: "Designet til at lade dine tæer sprede sig naturligt og bevæge sig frit.",
    exactMeasurementsBadge: "PRÆCISE INNERMÅL",

    adminHeaderTitle: "TJÅKKO SHOES & ADVENTURE",
    adminHeaderSubtitle: "Shopify Agent Admin Portal",
    adminShopifyConnected: "Forbundet til tjakko.se",
    adminLiveStatus: "Shopify MCP Online",
    adminLanguageSetting: "System- & Butikssprog"
  },
  de: {
    topBannerDelivery: "SCHNELLER VERSAND 1-2 TAGE VOM TJÅKKO NORDISCHEN LAGER",
    topBannerReturns: "KOSTENLOSER UMTAUSCH & EINFACHE RÜCKSENDUNG",
    topBannerShoes: "ECHTE BARFUSSSCHUHE & STIEFEL VON TJÅKKO",
    portalSubtitle: "tjakko.se | Shopify Agent Portal",
    tabAiChat: "KI Kundenservice",
    tabReturns: "Retouren & Umtausch",
    tabCatalog: "Lagerbestand & Schuhe",
    tabSizeAdvisor: "Größen- & Passformberater",
    tabInternalSupport: "Interner Support-Posteingang",
    tabKnowledgeBank: "Wissensdatenbank & Dateien",
    tabOptimizer: "Produktseiten-Optimierer",
    tabAdmin: "Merchant Admin",

    switchLanguage: "Sprache wählen",
    languageDetectedFromShopify: "Automatisch mit Shopify-Shop synchronisiert",

    sizeAdvisorTitle: "Tjåkko 3D Größen- & Passformberater",
    sizeAdvisorSubtitle: "Finden Sie Ihre perfekte Barfußschuh-Größe basierend auf Ihren individuellen Füßen und exakten Millimetermaßen",
    advisorTitle: "Tjåkko 3D Größen- & Passformberater",
    advisorSubtitle: "Finden Sie Ihre perfekte Barfußschuh-Größe basierend auf Ihren individuellen Füßen und exakten Millimetermaßen",
    exactInnerMeasure: "Exakte Innenmaße",
    modeGuided: "Visueller Guide",
    modeDirect: "Schnellrechner",
    modeAiChat: "KI Fragen",
    selectedShoeModel: "Ausgewähltes Modell",
    howToMeasureFoot: "Wie messe ich den Fuß?",

    step1Title: "Fußlänge & Bekannte Größen",
    step1Desc: "Geben Sie Ihr Fußmaß in cm oder Ihre gewohnte Größe anderer Marken ein",
    step1FootLength: "Schritt 1: Fußlänge",
    quickSelectCommonFoot: "Typische Fußlängen:",
    step2Title: "Zehenform & Fußbreite",
    step2Desc: "Wählen Sie Ihr anatomisches Zehenprofil für eine optimale Zehenbox-Passform",
    step2ToeShapeAndWidth: "Schritt 2: Zehenform & Breite",
    toeShapeClickPrompt: "Wählen Sie die Form, die Ihrem Fuß am besten entspricht:",
    liveFitUpdates: "Aktualisiert 3D-Ansicht in Echtzeit",
    step3Title: "Empfehlung & Schuhansicht",
    step3Desc: "Sehen Sie, wie der Fuß im Schuh sitzt, und wählen Sie Ihre empfohlene Größe",
    step3SocksAndInsoles: "Schritt 3: Socken & Einlegesohle",

    footLengthLabel: "Ihre genaue Fußlänge in Zentimetern (Ferse bis längste Zehe):",
    measureGuideBtn: "Wie messe ich richtig?",
    measureGuideModalTitle: "So messen Sie Ihren Fuß in 4 einfachen Schritten richtig",
    measureGuideStep1: "1. Legen Sie ein Blatt Papier an eine Wand auf einen harten Boden.",
    measureGuideStep2: "2. Stellen Sie sich mit der Ferse fest an die Wand und belasten Sie den Fuß voll.",
    measureGuideStep3: "3. Zeichnen Sie eine Linie direkt vor Ihrer längsten Zehe.",
    measureGuideStep4: "4. Messen Sie den Abstand von der Papierkante bis zur Linie in cm mit einem Lineal.",
    knownBrandLabel: "Oder orientieren Sie sich an einer Marke, die Sie bereits tragen:",
    knownBrandPlaceholder: "Schuhmarke auswählen...",
    knownSizeLabel: "Ihre EU-Größe:",
    sockLabel: "Welche Socken werden Sie in den Schuhen tragen?",
    sockBarefoot: "Dünne Barfußsocken (0 mm)",
    sockThin: "Dünne Socken (0 mm)",
    sockRegular: "Normale Baumwollsocken (+2 mm)",
    sockWool: "Dicke Merinowoll- / Wandersocken (+4 mm)",
    sockWinter: "Dicke Wintersocken (+4 mm)",
    sockDouble: "Doppelte Socken / Winter (+6 mm)",
    insoleLabel: "Einlegesohle:",
    insoleOriginal: "Originalsohle (2 mm Dämpfung)",
    insoleOrthopedic: "Orthopädische / Eigene Sohle",
    fitPreferenceLabel: "Passformpräferenz:",
    fitStandardBarefoot: "Standard Barfuß (+8-12 mm)",
    fitSnug: "Enger (+5-7 mm)",
    fitRoomyBoots: "Geräumig / Stiefel (+12-15 mm)",
    halluxValgusLabel: "Ich habe Hallux Valgus (Schiefzehe / Ballenzeh am Großzehengrundgelenk)",
    halluxValgusDesc: "Sorgt für zusätzliche Breite und flexible Seitennähte an der Innenseite.",
    halluxValgusCheck: "Hallux Valgus (Schiefzehe/Ballenzeh)",
    highInstepCheck: "Hoher Spann / kräftiger Rist",

    toeShapeSectionTitle: "Wie sehen Ihre Zehen aus und welche Form hat Ihr Fuß?",
    toeShapeLiveNotice: "Aktualisiert die Schuhansicht in Echtzeit",
    toeShapeEgyptian: "Ägyptisch",
    toeShapeEgyptianBadge: "Am häufigsten (~70%)",
    toeShapeEgyptianDesc: "Großer Zeh ist am längsten, Zehen fallen im 45°-Winkel zum kleinen Zeh ab.",
    toeShapeRoman: "Römisch",
    toeShapeRomanBadge: "Gerade Zehen (~10%)",
    toeShapeRomanDesc: "Die ersten drei Zehen sind gleich lang und bilden eine gerade Linie.",
    toeShapeGreek: "Griechisch (Morton)",
    toeShapeGreekBadge: "Zweiter Zeh am längsten (~15%)",
    toeShapeGreekDesc: "Der zweite Zeh ragt am weitesten hervor und bildet eine Dachform / Spitze.",
    toeShapeGermanic: "Germanisch",
    toeShapeGermanicBadge: "Großer Zeh + gerade Reihe (~3%)",
    toeShapeGermanicDesc: "Großer Zeh ist am längsten, Zehen 2–5 bilden eine gerade, gleichmäßige Reihe.",
    toeShapeCeltic: "Keltisch",
    toeShapeCelticBadge: "Treppenform (~2%)",
    toeShapeCelticDesc: "Treppenförmiges Profil mit dem zweiten Zeh als höchstem Punkt.",

    shapeLabel: "Form",
    egyptian: "Ägyptisch",
    egyptianBadge: "Am häufigsten (~70%)",
    egyptianDesc: "Großer Zeh am längsten.",
    roman: "Römisch",
    romanBadge: "Gerade Zehen (~10%)",
    romanDesc: "Erste drei Zehen gleich lang.",
    greek: "Griechisch",
    greekBadge: "Zweiter Zeh am längsten (~15%)",
    greekDesc: "Zweiter Zeh ragt hervor.",
    germanic: "Germanisch",
    germanicBadge: "Gerade Reihe (~3%)",
    germanicDesc: "Großer Zeh am längsten, Zehen 2-5 in Reihe.",
    celtic: "Keltisch",
    celticBadge: "Treppenform (~2%)",
    celticDesc: "Zweiter Zeh als höchster Punkt.",

    footWidthLabel: "Fußbreite über den Ballen:",
    footWidthNarrow: "Schmal (geringeres Volumen)",
    widthNarrow: "Schmal",
    widthNarrowDesc: "Schmalerer Leisten & anliegendere Passform",
    footWidthNormal: "Standard / Normal",
    widthNormal: "Normal / Standard",
    widthNormalDesc: "Tjåkkos anatomischer breiter Barfußleisten",
    footWidthWide: "Breit (zusätzliches Volumen)",
    widthWide: "Breit",
    widthWideDesc: "Zusätzliches Volumen für Zehenauffächerung",
    footWidthExtraWide: "Extra Breit (maximale Zehenfreiheit)",
    widthExtraWide: "Extra Breit",
    widthExtraWideDesc: "Maximales Volumen & Zehenfreiheit",

    archLabel: "Fußgewölbe / Spannhöhe:",
    archLow: "Niedrig (Plattfuß)",
    archNormal: "Normales Fußgewölbe",
    archHigh: "Hoher Spann (benötigt Einstiegsvolumen)",

    selectShoeModel: "Wählen Sie ein Tjåkko-Modell zum Anprobieren:",
    viewDetails: "Details anzeigen",
    recommendedSize: "Empfohlene Größe",
    innerLength: "Schuh-Innenlänge",
    toeMargin: "Freiraum der Zehen",
    toeRoomMargin: "Zehenfreiraum",
    toeRoomMarginText: "Zehenfreiraum vor dem längsten Zeh",
    greenZoneMargin: "Grüne Zone: Zehenbewegungsspielraum",
    greenZoneLabel: "Grüne Zone: Empfohlener Bewegungsspielraum (8–12 mm)",
    footShapeSummary: "Fußform:",
    comfortFitAnalysis: "Passformanalyse für Ihren Fuß:",
    optimalToeFreedom: "Perfekte Zehenfreiheit ohne Einengen. 0 mm Sprengung (Zero Drop) fördert eine natürliche Haltung.",
    selectThisSizeBtn: "Diese Größe wählen & fortfahren",
    sizeSelectedConfirmed: "Größe ausgewählt und übernommen!",
    copiedToClipboard: "In die Zwischenablage kopiert!",
    copySummaryBtn: "Zusammenfassung kopieren",
    recalculateBtn: "Neu beginnen",
    backBtn: "Zurück",
    nextBtn: "Nächster Schritt",
    closeBtn: "Schließen",
    sizePrefix: "Größe",
    innerMeasureSuffix: "Innenmaß",
    marginSuffix: "Freiraum",
    yourFootMeasure: "Ihr Fußmaß",
    shoeInnerMeasure: "Schuh-Innenmaß",
    neighborSizeComparison: "Vergleich mit Nachbargrößen",
    selectSizeAndCheckout: "Wählen & Zur Kasse",
    copyRecommendation: "Empfehlung kopieren",
    freeToeMarginShort: "freier Zehenbewegungsspielraum vor den Zehen",
    fitVisualizationTitle: "Passform-Visualisierung im Schuh",
    halluxValgusJointRelief: "Zusätzliche Entlastung am Großzehengrundgelenk (Hallux Valgus aktiv)",

    quickCalcFor: "Schnellrechner für",
    quickCalcDesc: "Geben Sie Ihre Fußlänge in mm/cm ein oder wählen Sie Ihre gewohnte Schuhgröße, um in Sekundenschnelle die passende Barfußschuh-Größe zu berechnen.",
    inputFootMm: "Fußmaß (mm/cm)",
    inputRegularSize: "Gewohnte Schuhgröße",
    enterExactFootMeasure: "Geben Sie Ihr genaues Fußmaß ein:",
    commonFootSizes: "Typische Fußlängen",
    selectRegularSizePrompt: "Wählen Sie Ihre normale Größe in Standard-/Konventionsschuhen:",
    tjakkoTipTitle: "Tipp von Tjåkko",
    tjakkoTipBody: "Konventionelle Schuhe engen die Zehen oft ein. Bei Barfußschuhen wählt man dieselbe EU-Größe oder eine halbe Nummer größer, damit sich die Zehen natürlich auffächern können.",
    quickCalcRecommendation: "Schnellrechner Empfehlung",
    quickCalcSummaryText: "Mit Ihrer angegebenen Fußlänge bietet Größe",
    tableTitle: "Innenmaß-Tabelle",
    lastWidth: "Leistenbreite",
    fitsFootLength: "Passend für Fußlänge",
    statusCol: "Status",
    yourChoice: "Ihre Wahl",
    inStock: "Auf Lager",

    chatInitialMsg: "Hallo! Ich bin Tjåkkos KI-Passformberater. Erzählen Sie mir von Ihren Füßen oder stellen Sie Fragen zu Innenmaßen und Zehenboxen!",
    aiChatAdvisorTitle: "KI Passform- & Größenberater für Tjåkko Barfußschuhe",
    aiChatAdvisorSubtitle: "Stellen Sie Fragen zu Modellen, Leisten, Zehenboxen oder der Umstellung auf Barfußschuhe.",
    analyzingFitWait: "Analysiere Passform und Innenmaße...",
    suggestionLabel: "Vorschläge",
    chatPrompt1: "Wie viel Zehenspielraum benötige ich in Barfußschuhen?",
    chatPrompt2: "Ich habe breite Füße und Hallux Valgus, passt dieses Modell?",
    chatPrompt3: "Wie unterscheidet sich der Tjåkko Holm von normalen Sneakers?",
    chatPlaceholder: "Frage zu Größen, Innenmaßen oder Zehenform eingeben...",
    askButton: "Fragen",

    howToMeasureTitle: "So messen Sie Ihren Fuß millimetergenau",
    step1HeelWallTitle: "Ferse an die Wand stellen",
    step1HeelWallDesc: "Legen Sie ein Blatt Papier an eine gerade Wand auf harten Boden. Stellen Sie den Fuß darauf, die Ferse leicht an der Wand.",
    step2MarkToeTitle: "Linie vor der längsten Zehe ziehen",
    step2MarkToeDesc: "Halten Sie den Stift senkrecht und markieren Sie vor der längsten Zehe (prüfen Sie, ob es der große Zeh oder der zweite Zeh ist!).",
    step3MeasureMmTitle: "Abstand in Millimetern messen",
    step3MeasureMmDesc: "Messen Sie von der Papierkante bis zur Markierung. Messen Sie am besten beide Füße und wählen Sie den größeren Wert.",
    tjakkoRuleTitle: "Die Tjåkko-Regel",
    tjakkoRuleBody: "Wir empfehlen, zur gemessenen Fußlänge 8–12 mm hinzuzurechnen (12–15 mm für Winterstiefel mit dicken Wollsocken).",
    measuredContinueBtn: "Ich habe meinen Fuß gemessen – weiter",

    barefootGuarantee: "100% Echte Barfußschuhe | Breite Zehenbox | Zero Drop",
    naturalFootMovement: "Entwickelt, damit sich Ihre Zehen natürlich spreizen und frei bewegen können.",
    exactMeasurementsBadge: "EXAKTE INNENMASSE",

    adminHeaderTitle: "TJÅKKO SHOES & ADVENTURE",
    adminHeaderSubtitle: "Shopify Agent Admin Portal",
    adminShopifyConnected: "Verbunden mit tjakko.se",
    adminLiveStatus: "Shopify MCP Online",
    adminLanguageSetting: "System- & Shop-Sprache"
  },
  fi: {
    topBannerDelivery: "NOPEA TOIMITUS 1-2 PÄIVÄSSÄ TJÅKKON POHJOISMAISELTA VARASTOLTA",
    topBannerReturns: "ILMAINEN VAIHTO & HELPPO PALAUTUS",
    topBannerShoes: "AIDOT PALJASJALKAKENGÄT & VAELLUSKENGÄT TJÅKKOLTA",
    portalSubtitle: "tjakko.se | Shopify Agent Portal",
    tabAiChat: "AI Asiakaspalvelu",
    tabReturns: "Palautukset & Vaihdot",
    tabCatalog: "Varastosaldo & Kengät",
    tabSizeAdvisor: "Koko- & Istuvuusopas",
    tabInternalSupport: "Sisäinen Asiakastuki",
    tabKnowledgeBank: "Tietopankki & Tiedostot",
    tabOptimizer: "Tuotesivun Optimointi",
    tabAdmin: "Merchant Admin",

    switchLanguage: "Valitse kieli",
    languageDetectedFromShopify: "Synkronoitu automaattisesti Shopify-kaupan kielen mukaan",

    sizeAdvisorTitle: "Tjåkko 3D Koko- & Istuvuusneuvonta",
    sizeAdvisorSubtitle: "Löydä täydellinen paljasjalkakenkäkokosi jalkojesi muodon ja tarkkojen millimetrimittojen perusteella",
    advisorTitle: "Tjåkko 3D Koko- & Istuvuusneuvonta",
    advisorSubtitle: "Löydä täydellinen paljasjalkakenkäkokosi jalkojesi muodon ja tarkkojen millimetrimittojen perusteella",
    exactInnerMeasure: "Tarkat Sisämitat",
    modeGuided: "Visuaalinen Opas",
    modeDirect: "Pikalaskuri",
    modeAiChat: "Kysy AI:lta",
    selectedShoeModel: "Valittu malli",
    howToMeasureFoot: "Kuinka mittaan jalan?",

    step1Title: "Jalan pituus & Tunnetut koot",
    step1Desc: "Syötä jalkasi pituus senttimetreinä tai kokosi muissa kenkämerkeissä",
    step1FootLength: "Vaihe 1: Jalan pituus",
    quickSelectCommonFoot: "Yleisiä mittoja:",
    step2Title: "Varvasmuoto & Jalan leveys",
    step2Desc: "Valitse anatominen varvasprofiilisi parhaan varvastilan saavuttamiseksi",
    step2ToeShapeAndWidth: "Vaihe 2: Varvasmuoto & Leveys",
    toeShapeClickPrompt: "Klikkaa muotoa, joka parhaiten vastaa jalkaasi:",
    liveFitUpdates: "Päivittää 3D-näkymää reaaliajassa",
    step3Title: "Suositus & Kenkänäkymä",
    step3Desc: "Näe miten jalka asettuu kenkään ja valitse suositeltu koko",
    step3SocksAndInsoles: "Vaihe 3: Sukat & Pohjallinen",

    footLengthLabel: "Jalkasi tarkka pituus senttimetreinä (kantapäästä pisimpään varpaaseen):",
    measureGuideBtn: "Kuinka mittaan oikein?",
    measureGuideModalTitle: "Näin mittaat jalkasi oikein 4 askeleessa",
    measureGuideStep1: "1. Aseta paperiarkki seinää vasten kovalle lattialle.",
    measureGuideStep2: "2. Seiso kantapää tiukasti seinää vasten koko kehon painolla.",
    measureGuideStep3: "3. Piirrä viiva pisimmän varpaasi eteen.",
    measureGuideStep4: "4. Mittaa etäisyys paperin reunasta viivaan senttimetreinä viivaimella.",
    knownBrandLabel: "Tai vertaa nykyisin käyttämääsi kenkämerkkiin:",
    knownBrandPlaceholder: "Valitse kenkämerkki...",
    knownSizeLabel: "Kokosi (EU):",
    sockLabel: "Minkälaisia sukkia käytät kengissä?",
    sockBarefoot: "Ohut paljasjalkasukka (0 mm)",
    sockThin: "Ohut sukka (0 mm)",
    sockRegular: "Tavallinen puuvillasukka (+2 mm)",
    sockWool: "Paksu villasukka / vaellussukka (+4 mm)",
    sockWinter: "Paksu talvisukka (+4 mm)",
    sockDouble: "Tuplasukat / talvieristys (+6 mm)",
    insoleLabel: "Pohjallinen:",
    insoleOriginal: "Alkuperäinen pohjallinen (2 mm vaimennus)",
    insoleOrthopedic: "Ortopedinen / Oma pohjallinen",
    fitPreferenceLabel: "Istuvuustoive:",
    fitStandardBarefoot: "Standardi Paljasjalka (+8-12 mm)",
    fitSnug: "Istuva (+5-7 mm)",
    fitRoomyBoots: "Tilava / Vaelluskengät (+12-15 mm)",
    halluxValgusLabel: "Minulla on Vaivaisenluu (Hallux Valgus / isovarpaan tyven luuuloke)",
    halluxValgusDesc: "Huomioi lisätilan ja joustavammat sivusaumat jalan sisäsyrjällä.",
    halluxValgusCheck: "Vaivaisenluu (Hallux Valgus)",
    highInstepCheck: "Korkea rintavuus / holvi",

    toeShapeSectionTitle: "Miltä varpaasi näyttävät ja mikä on jalkasi muoto?",
    toeShapeLiveNotice: "Päivittää kenkänäkymää reaaliajassa",
    toeShapeEgyptian: "Egyptiläinen",
    toeShapeEgyptianBadge: "Yleisin (~70%)",
    toeShapeEgyptianDesc: "Isovarvas on pisin, varpaat laskevat loivasti 45° kohti pikkuvarvasta.",
    toeShapeRoman: "Roomalainen",
    toeShapeRomanBadge: "Suorat varpaat (~10%)",
    toeShapeRomanDesc: "Ensimmäiset kolme varvasta ovat yhtä pitkiä ja muodostavat suoran linjan.",
    toeShapeGreek: "Kreikkalainen (Morton)",
    toeShapeGreekBadge: "Kakkosvarvas pisin (~15%)",
    toeShapeGreekDesc: "Toinen varvas on pisin ja muodostaa harjamaisen kärjen.",
    toeShapeGermanic: "Germaaninen",
    toeShapeGermanicBadge: "Isovarvas + suora rivi (~3%)",
    toeShapeGermanicDesc: "Isovarvas on pisin ja varpaat 2–5 ovat tasaisessa suorassa rivissä.",
    toeShapeCeltic: "Kelttiläinen",
    toeShapeCelticBadge: "Porrasmuoto (~2%)",
    toeShapeCelticDesc: "Porrasmainen muoto, jossa kakkosvarvas on korkein kohta.",

    shapeLabel: "Muoto",
    egyptian: "Egyptiläinen",
    egyptianBadge: "Yleisin (~70%)",
    egyptianDesc: "Isovarvas on pisin.",
    roman: "Roomalainen",
    romanBadge: "Suorat varpaat (~10%)",
    romanDesc: "Kolme ensimmäistä varvasta yhtä pitkiä.",
    greek: "Kreikkalainen",
    greekBadge: "Kakkosvarvas pisin (~15%)",
    greekDesc: "Toinen varvas pisin.",
    germanic: "Germaaninen",
    germanicBadge: "Suora rivi (~3%)",
    germanicDesc: "Isovarvas pisin, varpaat 2-5 rivissä.",
    celtic: "Kelttiläinen",
    celticBadge: "Porrasmuoto (~2%)",
    celticDesc: "Toinen varvas korkein kohta.",

    footWidthLabel: "Jalan leveys päkiän kohdalta:",
    footWidthNarrow: "Kapea (kapeampi lesti)",
    widthNarrow: "Kapea",
    widthNarrowDesc: "Kapeampi lesti & istuvampi tila",
    footWidthNormal: "Normaali / Standardi",
    widthNormal: "Normaali / Standardi",
    widthNormalDesc: "Tjåkkon anatominen leveä paljasjalkalesti",
    footWidthWide: "Leveä (lisätilaa)",
    widthWide: "Leveä",
    widthWideDesc: "Lisätilaa luonnolliselle varpaiden leviämiselle",
    footWidthExtraWide: "Erittäin leveä (maksimaalinen tila)",
    widthExtraWide: "Erittäin leveä",
    widthExtraWideDesc: "Maksimaalinen tila & vapaus",

    archLabel: "Jalkaholvin korkeus:",
    archLow: "Matala (Lattajalka)",
    archNormal: "Normaali holvi",
    archHigh: "Korkea holvi (vaatii rintavuutta)",

    selectShoeModel: "Valitse sovitettava Tjåkko-malli:",
    viewDetails: "Näytä tiedot",
    recommendedSize: "Suositeltu koko",
    innerLength: "Kengän sisäpituus",
    toeMargin: "Vapaa varvastila",
    toeRoomMargin: "Varvastila",
    toeRoomMarginText: "Varpaiden liikkumavara pisimmän varpaan edessä",
    greenZoneMargin: "Vihreä alue: Varpaiden liikkumavara",
    greenZoneLabel: "Vihreä alue: Suositeltu liikkumavara (8–12 mm)",
    footShapeSummary: "Jalan muoto:",
    comfortFitAnalysis: "Istuvuusanalyysi jalallesi:",
    optimalToeFreedom: "Täydellinen varvastila ilman puristusta. 0 mm droppi tukee luonnollista ryhtiä.",
    selectThisSizeBtn: "Valitse tämä koko & jatka",
    sizeSelectedConfirmed: "Koko valittu ja viety eteenpäin!",
    copiedToClipboard: "Kopioitu leikepöydälle!",
    copySummaryBtn: "Kopioi mittayhteenveto",
    recalculateBtn: "Aloita alusta",
    backBtn: "Takaisin",
    nextBtn: "Seuraava vaihe",
    closeBtn: "Sulje",
    sizePrefix: "Koko",
    innerMeasureSuffix: "sisämitta",
    marginSuffix: "liikkumavara",
    yourFootMeasure: "Jalkasi mitta",
    shoeInnerMeasure: "Kengän sisämitta",
    neighborSizeComparison: "Vertailu vierekkäisiin kokoihin",
    selectSizeAndCheckout: "Valitse & Siirry kassalle",
    copyRecommendation: "Kopioi suositus",
    freeToeMarginShort: "vapaata varvastilaa varpaiden edessä",
    fitVisualizationTitle: "Istuvuuden visualisointi kengässä",
    halluxValgusJointRelief: "Lisätilaa vaivaisenluulle (Hallux Valgus aktivoitu)",

    quickCalcFor: "Pikalaskuri mallille",
    quickCalcDesc: "Syötä jalkasi mitta millimetreinä/senttimetreinä tai valitse tavallinen kengänkokosi saadaksesi oikean paljasjalkakenkäkoon sekunneissa.",
    inputFootMm: "Jalan mitta (mm/cm)",
    inputRegularSize: "Tavallinen kengänkoko",
    enterExactFootMeasure: "Syötä tarkka jalan mittasi:",
    commonFootSizes: "Yleisiä mittoja",
    selectRegularSizePrompt: "Valitse tavallinen kokosi perinteisissä kengissä:",
    tjakkoTipTitle: "Vinkki Tjåkkolta",
    tjakkoTipBody: "Perinteiset kengät usein puristavat varpaita yhteen. Paljasjalkakengissä valitaan usein sama EU-koko tai puoli numeroa suurempi, jotta varpaat pääsevät leviämään vapaasti.",
    quickCalcRecommendation: "Pikalaskurin suositus",
    quickCalcSummaryText: "Valitsemallasi jalan mitalla koko",
    tableTitle: "Sisämittataulukko",
    lastWidth: "Lesti",
    fitsFootLength: "Sopii jalan pituudelle",
    statusCol: "Tila",
    yourChoice: "Valintasi",
    inStock: "Varastossa",

    chatInitialMsg: "Hei! Olen Tjåkkon AI-istuvuusneuvoja. Kerro jaloistasi tai kysy sisämitoista ja malleista löytääksesi täydellisen koon!",
    aiChatAdvisorTitle: "AI Koko- & Istuvuusneuvoja Tjåkko Paljasjalkakengille",
    aiChatAdvisorSubtitle: "Kysy mistä tahansa kenkämallista, lestin leveydestä, varvastilasta tai siirtymisestä paljasjalkakenkiin.",
    analyzingFitWait: "Analysoidaan istuvuutta ja sisämittoja...",
    suggestionLabel: "Ehdotukset",
    chatPrompt1: "Kuinka paljon liikkumavaraa tarvitsen paljasjalkakenkään?",
    chatPrompt2: "Minulla on leveät jalat ja vaivaisenluu, sopiiko tämä malli?",
    chatPrompt3: "Miten Tjåkko Holm eroaa tavallisista tennareista?",
    chatPlaceholder: "Kirjoita kysymys koosta, sisämitasta tai varvasmuodosta...",
    askButton: "Kysy",

    howToMeasureTitle: "Näin mittaat jalkasi tarkasti millimetreinä",
    step1HeelWallTitle: "Aseta kantapää seinää vasten",
    step1HeelWallDesc: "Aseta paperiarkki lattialle suoraa seinää vasten. Aseta jalka paperille niin, että kantapää koskettaa kevyesti seinää.",
    step2MarkToeTitle: "Piirrä viiva pisimmän varpaan eteen",
    step2MarkToeDesc: "Pidä kynää pystysuorassa ja merkitse pisimmän varpaan kärki (huomaa, onko se isovarvas vai kakkosvarvas!).",
    step3MeasureMmTitle: "Mittaa etäisyys millimetreinä",
    step3MeasureMmDesc: "Mittaa etäisyys paperin reunasta merkittyyn viivaan. Mittaa molemmat jalat ja valitse pidemmän jalan mitta.",
    tjakkoRuleTitle: "Tjåkko-sääntö",
    tjakkoRuleBody: "Suosittelemme aina lisäämään 8–12 mm jalkasi mittaan paljasjalkakengissä (12–15 mm talvikengille paksujen villasukkien kanssa).",
    measuredContinueBtn: "Olen mitannut jalkani – jatka",

    barefootGuarantee: "100% Aidot Paljasjalkakengät | Leveä Varvastila | Nolladroppi",
    naturalFootMovement: "Suunniteltu sallimaan varpaiden luonnollinen leviäminen ja vapaa liike.",
    exactMeasurementsBadge: "TARKAT SISÄMITAT",

    adminHeaderTitle: "TJÅKKO SHOES & ADVENTURE",
    adminHeaderSubtitle: "Shopify Agent Admin Portal",
    adminShopifyConnected: "Yhdistetty kauppaan tjakko.se",
    adminLiveStatus: "Shopify MCP Online",
    adminLanguageSetting: "Järjestelmä- & Kauppakieli"
  }
};

interface LanguageContextType {
  language: SupportedLanguage;
  setLanguage: (lang: SupportedLanguage) => void;
  t: Translations;
  supportedLanguages: LanguageOption[];
  currentLanguageOption: LanguageOption;
  isShopifySynced: boolean;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<SupportedLanguage>(() => {
    // 1. Check URL parameters (?lang=... or ?locale=...)
    if (typeof window !== "undefined") {
      try {
        const urlParams = new URLSearchParams(window.location.search);
        const urlLang = urlParams.get("lang") || urlParams.get("locale");
        if (urlLang) {
          const cleanCode = urlLang.toLowerCase().substring(0, 2) as SupportedLanguage;
          if (SUPPORTED_LANGUAGES.some(l => l.code === cleanCode)) {
            return cleanCode;
          }
        }

        // 2. Check localStorage
        const savedLang = localStorage.getItem("tjakko_language") as SupportedLanguage;
        if (savedLang && SUPPORTED_LANGUAGES.some(l => l.code === savedLang)) {
          return savedLang;
        }

        // 3. Check document.documentElement.lang or navigator.language
        const htmlLang = document.documentElement.lang?.toLowerCase().substring(0, 2) as SupportedLanguage;
        if (htmlLang && SUPPORTED_LANGUAGES.some(l => l.code === htmlLang)) {
          return htmlLang;
        }

        const navLang = navigator.language?.toLowerCase().substring(0, 2) as SupportedLanguage;
        if (navLang && SUPPORTED_LANGUAGES.some(l => l.code === navLang)) {
          return navLang;
        }
      } catch (e) {}
    }
    return "sv";
  });

  const [isShopifySynced, setIsShopifySynced] = useState<boolean>(false);

  useEffect(() => {
    // Listen for Shopify language postMessage from parent storefront if embedded
    const handleMessage = (event: MessageEvent) => {
      try {
        if (event.data && (event.data.type === "TJAKKO_SET_LANGUAGE" || event.data.type === "SHOPIFY_LOCALE_CHANGE")) {
          const newLang = (event.data.language || event.data.locale || "").toLowerCase().substring(0, 2) as SupportedLanguage;
          if (SUPPORTED_LANGUAGES.some(l => l.code === newLang)) {
            setLanguageState(newLang);
            setIsShopifySynced(true);
          }
        }
      } catch (e) {}
    };

    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, []);

  const setLanguage = (newLang: SupportedLanguage) => {
    setLanguageState(newLang);
    try {
      localStorage.setItem("tjakko_language", newLang);
      document.documentElement.lang = newLang;
    } catch (e) {}
  };

  const currentLanguageOption = SUPPORTED_LANGUAGES.find(l => l.code === language) || SUPPORTED_LANGUAGES[0];
  const t = translations[language] || translations.sv;

  return (
    <LanguageContext.Provider
      value={{
        language,
        setLanguage,
        t,
        supportedLanguages: SUPPORTED_LANGUAGES,
        currentLanguageOption,
        isShopifySynced
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return context;
};
