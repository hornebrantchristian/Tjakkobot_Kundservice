export interface InventoryItem {
  size: string;
  stock: number;
  location: "TJÅKKO" | "Fjärrlager";
}

export interface Product {
  id: string;
  name: string;
  handle?: string;
  description: string;
  price: number;
  image: string;
  category: string;
  inventory: InventoryItem[];
  variantsData?: any[];
  options?: any[];
  dropMm?: number;
  heelHeightMm?: number;
  soleThicknessMm?: number;
  materialDescription?: string;
  toeBoxType?: "anatomical_barefoot" | "classic_round_nordic" | "extra_wide_barefoot" | "traditional";
}

export interface OrderItem {
  productName: string;
  size: string;
  quantity: number;
  price: number;
}

export interface Order {
  orderNumber: string;
  email: string;
  customerName: string;
  items: OrderItem[];
  status: "Behandlas" | "Skickad" | "Levererad" | "Annan";
  shippingLocation: "TJÅKKO" | "Fjärrlager";
  trackingNumber?: string;
  createdAt: string;
}

export interface ReturnItem {
  productName: string;
  size: string;
  quantity: number;
  reason: string;
  action: "return" | "exchange";
  exchangeSize?: string;
}

export interface ReturnRequest {
  id: string;
  orderNumber: string;
  email: string;
  customerName: string;
  items: ReturnItem[];
  status: "Skapad" | "Mottagen och granskas" | "Godkänd" | "Paket Mottaget" | "Återbetald" | "Byte Skickat";
  createdAt: string;
}

export interface ChatFeedback {
  rating: "thumbs_up" | "thumbs_down" | null;
  comment?: string;
  createdAt?: string;
}

export interface ChatSession {
  id: string;
  title?: string;
  createdAt: string;
  updatedAt: string;
  messages: {
    id: string;
    role: "user" | "assistant" | "system";
    content: string;
    timestamp: string;
  }[];
  feedback?: ChatFeedback;
  handover?: {
    status: "none" | "requested" | "in_progress" | "resolved";
    customerName?: string;
    customerEmail?: string;
    requestedAt?: string;
  };
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
  isToolCall?: boolean;
  toolDetails?: string;
}

export interface ChatHandoverMessage {
  id: string;
  sender: "user" | "assistant" | "agent";
  senderName?: string;
  content: string;
  timestamp: string;
}

export interface ChatHandover {
  id: string;
  sessionId?: string;
  customerName: string;
  customerEmail?: string;
  summary: string;
  reason?: string;
  status: "pending" | "active" | "resolved";
  createdAt: string;
  updatedAt: string;
  lastMessageAt: string;
  assignedAgent?: string;
  unreadCountForAgent?: number;
  unreadCountForUser?: number;
  messages: ChatHandoverMessage[];
}

export interface ShopifyConfig {
  storeDomain: string;
  adminAccessToken: string;
  storefrontAccessToken: string;
  isLive: boolean;
  widgetTitle?: string;
  primaryColor?: string;
  greetingMessage?: string;
  returnflowsUrl?: string;
  productFetchMethod?: "public_feed" | "storefront_api";
  linkTarget?: "new_tab" | "parent_window";
  allowLiveSupport?: boolean;
}

// ==========================================
// KUNDSERVICEAGENT EMAIL TYPES
// ==========================================

export interface EmailAccountConfig {
  imapHost: string;
  imapPort: number;
  smtpHost: string;
  smtpPort: number;
  username: string;
  password?: string; // Kept secure, loaded/saved in server
  lastStatus?: "not_configured" | "connecting" | "connected" | "error";
  lastError?: string;
  lastCheckedAt?: string;
}

export type EmailThreadStatus = "unread" | "read" | "in_progress" | "needs_review" | "drafted" | "approved" | "replied" | "pending_customer" | "resolved" | "closed" | "ignored" | "manual";

export interface MailThread {
  id: string;
  subject: string;
  externalSender: string;
  customerName: string;
  language: string; // detected_language
  category: string; // intent_category (retur, byte, leverans, storlek och passform, etc.)
  sentiment: string; // customer_sentiment (lugn, neutral, arg, etc.)
  status: EmailThreadStatus;
  urgency: "low" | "medium" | "high" | "urgent"; // urgency_level / priority
  lastMessageAt: string;
  requiresHumanReview: boolean;
  humanReviewReason?: string;
  suggestedTags?: string[];
  shortInternalSummary?: string;
  policySourcesUsed?: string[];
  historicalExamplesUsed?: string[];
  needsOrderLookup?: boolean;
  orderNumber?: string;
  confidence?: number;
  assignedAgent?: string;
  slaDueDate?: string;
}

export interface EmailMessage {
  id: string;
  threadId: string;
  role: "user" | "assistant";
  sender: string;
  content: string;
  timestamp: string;
}

export interface EmailDraft {
  id: string;
  threadId: string;
  content: string;
  createdAt: string;
  updatedAt: string;
  status: "pending" | "approved" | "rejected" | "sent";
  approvedBy?: string;
  approvedAt?: string;
  versions: string[];
}

export interface PolicyText {
  id: string;
  title: string;
  content: string;
  category: string;
}

export interface FAQEntry {
  id: string;
  question: string;
  answer: string;
  category: string;
}

export interface FaqArticle {
  id: string;
  category: string;
  title: string;
  content: string;
  views?: number;
  source?: "manual" | "shopify_policy" | "shopify_page" | "shopify_metaobject";
  updatedAt?: string;
}

export interface HistoricalReply {
  id: string;
  customerQuery: string;
  approvedReply: string;
  language: string;
  category: string;
}

export interface AuditLog {
  id: string;
  timestamp: string;
  threadId?: string;
  action: string;
  operator: string;
  details: string;
}

export interface InternalNote {
  id: string;
  threadId: string;
  content: string;
  author: string;
  createdAt: string;
}

// ==========================================
// AI PRODUCT PAGE OPTIMIZER TYPES
// ==========================================

export interface PrioritizedFixItem {
  id: string;
  category: "Känsla & Målbild" | "Bevis & Material" | "SEO & Schema" | "Prestanda & DOM";
  title: string;
  description: string;
  revenueImpact: "Hög (+10-25% sales)" | "Medium (+5-10% sales)" | "Låg (+1-5% sales)";
  effort: "Enkel (1-klick)" | "Medel" | "Manuell";
  actionableRecommendation: string;
}

export interface CompetitorBenchmark {
  brandName: string;
  highlightedEmotions: string[];
  highlightedProofs: string[];
  priceRange: string;
}

export interface FeatureProofItem {
  feature: string; // E.g., "100% Vattentätt Gore-Tex membran"
  proofWhyItWorks: string; // E.g., "Håller dina fötter helt torra i regn och snöslask"
}

export interface OptimizedCopyItem {
  seoTitle: string;
  metaDescription: string;
  headlineTagline: string;
  emotionalOutcomeBody: string;
  featureProofList: FeatureProofItem[];
  callToAction: string;
}

export interface MultilingualCopy {
  sv: OptimizedCopyItem;
  en: OptimizedCopyItem;
  da: OptimizedCopyItem;
}

export interface ProductOptimizationReport {
  id: string;
  productId: string;
  productName: string;
  productHandle?: string;
  urlAnalyzed?: string;
  price?: number;
  image?: string;
  timestamp: string;
  version?: number;
  
  overallScore: number; // 0-100
  potentialScore: number; // 0-100
  estimatedConversionLiftPercent: number; // e.g. 18.5
  estimatedMonthlyRevenueImpactSek: number; // e.g. 14200
  
  pipelineState: {
    technicalAudit: {
      status: "completed" | "in_progress" | "failed";
      score: number;
      coreWebVitals: {
        lcp: string;
        cls: string;
        imageWeightScore: number;
      };
      schemaOrgStatus: "Giltig JSON-LD" | "Saknar beskrivning/betyg" | "Saknas";
      technicalBlockers: string[];
    };
    competitorAnalysis: {
      status: "completed" | "in_progress" | "failed";
      googleShoppingRank: string;
      topCompetitorsAnalyzed: CompetitorBenchmark[];
      keywordGaps: string[];
      missedSellingPoints: string[];
    };
    copywritingReflector: {
      status: "completed" | "in_progress" | "failed";
      factualAccuracyScore: number;
      brandToneMatchScore: number;
      aiClicheScore: number;
      originalCopy: string;
      optimizedCopy: OptimizedCopyItem;
      multilingualCopy?: MultilingualCopy;
      reflectorNotes: string[];
    };
    prioritizationRoi: {
      status: "completed" | "in_progress" | "failed";
      prioritizedFixes: PrioritizedFixItem[];
    };
    hitlStatus: "pending_review" | "applied_to_shopify" | "rejected";
  };
}

// ==========================================
// BRAND LOGISTICS & INVENTORY RULES
// ==========================================

export interface BrandShippingRule {
  id: string;
  brand: string;
  primaryLocation: string; // e.g. "TJÅKKO", "Direkt från fabriken i Estland", "Saltic Fabrik (Made-to-Order)", etc.
  transitDaysToTjakko: number;
  deliveryTimeToCustomer: string; // e.g. "1-2 arbetsdagar", "4-7 veckor", "14-16 arbetsdagar"
  isLocalOnly: boolean; // true for Oddlysocks, KEEN, OmaKing
  canCoShipWithTjakko: boolean; // false for Samelin (direkt från fabriken i Estland)
  upsellProducts?: string[]; // e.g. ["M77 Innersocka"]
  specialNotes?: string;
  keepWarmFlowActive?: boolean;
  bundleRestrictions?: string;
  updatedAt?: string;
}

export interface KeepWarmEmailStep {
  id: string;
  stepNumber: number;
  timingDays: number;
  timingLabel: string;
  subject: string;
  previewText: string;
  headerTitle: string;
  content: string;
  keyHighlights: string[];
  callToAction?: {
    text: string;
    url: string;
  };
  suggestedUpsells?: {
    name: string;
    description: string;
    price: number;
    image: string;
    link: string;
  }[];
  purpose: "order_confirmation_reassurance" | "production_progress_upsell" | "quality_inspection" | "shipping_prep";
}

// ==========================================
// 📏 STORLEKSVÄLJARE / SIZE ADVISOR TYPES
// ==========================================

export interface ShoeSizeEntry {
  size: string;
  innerLengthMm: number;
  innerWidthMm: number;
  footLengthRangeMm: { min: number; max: number };
  footWidthRangeMm: { min: number; max: number };
}

export interface ShoeSizingProfile {
  productId: string;
  productName: string;
  handle: string;
  category: string;
  image?: string;
  price?: number;
  lastWidthDescription: string;
  dropMm: number;
  heelHeightMm?: number;
  soleThicknessMm: number;
  isZeroDrop?: boolean;
  toeBoxType?: "anatomical_barefoot" | "classic_round_nordic" | "extra_wide_barefoot" | "traditional";
  materialDescription?: string;
  cushioningRating: "Minimalist" | "Medium" | "High Cushion (Asphalt Friendly)";
  isVegan: boolean;
  footSuitability: string[];
  sizes: ShoeSizeEntry[];
  brand?: string;
  location?: string;
}

export type FootWidthOption = "narrow" | "normal" | "wide" | "extra_wide";
export type ToeShapeOption = "egyptian" | "greek" | "roman" | "germanic" | "celtic";
export type SockTypeOption = "barefoot_thin" | "regular" | "wool_hiking" | "thick_winter";
export type InsoleTypeOption = "original" | "thick_orthopedic";
export type FitPreferenceOption = "snug" | "standard_barefoot" | "roomy_boots";

export interface SizeAdvisorInput {
  shoeHandle?: string;
  footLengthCm?: number;
  footLengthMm?: number;
  currentEuroSize?: string;
  footWidth: FootWidthOption;
  toeShape: ToeShapeOption;
  sockType: SockTypeOption;
  insoleType: InsoleTypeOption;
  fitPreference: FitPreferenceOption;
  hasHalluxValgus?: boolean;
  hasHighInstep?: boolean;
  hasHeelSlipHistory?: boolean;
}

export interface SizeComparisonEntry {
  size: string;
  innerLengthMm: number;
  innerWidthMm: number;
  marginMm: number;
  fitVerdict: "För trång" | "Perfekt / Rekommenderad" | "Rymlig" | "För stor";
  fitExplanation: string;
  inStock: boolean;
  stockCount: number;
  stockLocation: string;
}

export interface SizeRecommendationResult {
  shoe: ShoeSizingProfile;
  recommendedSize: string;
  recommendedSizeEntry: ShoeSizeEntry;
  footLengthMm: number;
  footWidthMmApprox: number;
  toeRoomMarginMm: number;
  toeRoomMarginCm: number;
  effectiveMarginEvaluation: "ideal" | "snug" | "roomy" | "custom_fit";
  headline: string;
  detailedAnalysis: string;
  whyThisSize: string;
  sockAdjustmentExplanation: string;
  lastWidthEvaluation: string;
  comparisons: SizeComparisonEntry[];
  recommendedAccessories?: {
    name: string;
    price: number;
    reason: string;
  }[];
  directShopifyAddToCartUrl?: string;
}

// ==========================================
// 📚 KUNSKAPSBANK, BRAND FIT & FOOT SHAPE TYPES
// ==========================================

export interface BrandFitProfile {
  id: string;
  brand: string;
  segment: string;
  nordicRelevance: string;
  isBarefoot: boolean;
  lengthFit: "runs_small" | "true_to_size" | "runs_large";
  widthProfile: "narrow" | "standard" | "wide" | "multi_width" | "comfort";
  widthOptions: string;
  notes: string;
  confidence: "high" | "medium" | "low";
  sizeTablesStored: string[];
  updatedAt?: string;
}

export interface SizeConversionEntry {
  id: string;
  brand: string;
  category: "men" | "women" | "kids" | "unisex";
  regionScale: "EU" | "US" | "UK";
  euSize: string;
  usSize?: string;
  ukSize?: string;
  footLengthCm: number;
  innerLengthCm?: number;
  widthOption?: string;
  fitNotes: string;
}

export interface KnowledgeFileDocument {
  id: string;
  fileName: string;
  fileSize: number;
  fileType: string;
  category: "brand_fit_report" | "foot_shape_guide" | "sizing_chart" | "research_paper" | "general_doc";
  title: string;
  summary: string;
  uploadedAt: string;
  extractedText: string;
  extractedBrandsCount?: number;
  extractedRulesCount?: number;
  tags: string[];
  status: "processed" | "processing" | "error";
  appliedToAgent: boolean;
}

export interface FootShapeGuideDetail {
  id: string;
  shapeType: "egyptian" | "greek" | "roman" | "germanic" | "celtic";
  title: string;
  tagline: string;
  description: string;
  characteristics: string[];
  idealShoeShape: string;
  toeBoxRequirement: string;
  commonPitfalls: string;
  tjakkoRecommendedModels: string[];
  illustrationType: string;
}


