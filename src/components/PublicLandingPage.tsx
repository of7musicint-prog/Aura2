import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Cpu, TrendingUp, Calendar, ShieldCheck, Check, ShoppingCart, 
  UserPlus, Unlock, Lock, Fingerprint, CheckCircle2, Sparkles, 
  ShieldAlert, RefreshCw, AlertTriangle, ChevronDown, Mail, 
  Globe, Activity, Database, Users, Info, ChevronLeft, ChevronRight, X
} from "lucide-react";
import { AuraMiningLogo } from "./AuraMiningLogo";

interface PublicLandingPageProps {
  currentView: string;
  setCurrentView: (view: any) => void;
  authTab: 'register' | 'login';
  handleSetAuthTab: (tab: 'register' | 'login') => void;
  registerForm: any;
  setRegisterForm: React.Dispatch<React.SetStateAction<any>>;
  registerStatus: any;
  setRegisterStatus: React.Dispatch<React.SetStateAction<any>>;
  handleVerifyCode: () => void;
  isScanning: boolean;
  verifiedCodeDetails: any;
  handleRegister: (e: React.FormEvent) => void;
  userEmail: string;
  setUserEmail: (val: string) => void;
  userPassword: string;
  setUserPassword: (val: string) => void;
  isLoggingInUser: boolean;
  userLoginError: string;
  handleUserLogin: (e: React.FormEvent) => void;
  t: (key: string) => string;
  VIP_PLANS: any[];
  profitabilitySettings: any;
  setSelectedBuyPlan: (plan: any) => void;
  setBuyPlanModalOpen: (open: boolean) => void;
  currentLanguage: string;
  getSectionText: (key: string) => string;
  isAuthModalOpen: boolean;
  setIsAuthModalOpen: (open: boolean) => void;
}

const slideVariants = {
  enter: (dir: number) => ({
    x: dir > 0 ? "100%" : "-100%",
    opacity: 0
  }),
  center: {
    x: 0,
    opacity: 1,
    transition: {
      x: { type: "spring", stiffness: 300, damping: 30 },
      opacity: { duration: 0.3 }
    }
  },
  exit: (dir: number) => ({
    x: dir < 0 ? "100%" : "-100%",
    opacity: 0,
    transition: {
      x: { type: "spring", stiffness: 300, damping: 30 },
      opacity: { duration: 0.3 }
    }
  })
};

export function PublicLandingPage({
  authTab,
  handleSetAuthTab,
  registerForm,
  setRegisterForm,
  registerStatus,
  setRegisterStatus,
  handleVerifyCode,
  isScanning,
  verifiedCodeDetails,
  handleRegister,
  userEmail,
  setUserEmail,
  userPassword,
  setUserPassword,
  isLoggingInUser,
  userLoginError,
  handleUserLogin,
  t,
  VIP_PLANS,
  profitabilitySettings,
  setSelectedBuyPlan,
  setBuyPlanModalOpen,
  currentLanguage,
  getSectionText,
  isAuthModalOpen,
  setIsAuthModalOpen
}: PublicLandingPageProps) {
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(null);
  const [activePlatformTab, setActivePlatformTab] = useState<'governance' | 'security' | 'tech'>('governance');
  const [buyPlanWarningPlanId, setBuyPlanWarningPlanId] = useState<string | null>(null);
  const [showAuthRequiredModal, setShowAuthRequiredModal] = useState(false);
  const [hoveredPlanId, setHoveredPlanId] = useState<string | null>(null);

  const [activeSection, setActiveSection] = useState<number>(0);
  const [direction, setDirection] = useState<number>(0);

  const [liveHashrate, setLiveHashrate] = useState(942.85);
  const [liveBlock, setLiveBlock] = useState(845912);
  const [liveNodes, setLiveNodes] = useState(148);

  React.useEffect(() => {
    const interval = setInterval(() => {
      setLiveHashrate(prev => +(prev + (Math.random() - 0.5) * 0.4).toFixed(2));
      if (Math.random() > 0.85) {
        setLiveBlock(prev => prev + 1);
      }
      if (Math.random() > 0.9) {
        setLiveNodes(prev => prev + (Math.random() > 0.5 ? 1 : -1));
      }
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  const goToSection = (nextIndex: number) => {
    if (nextIndex < 0 || nextIndex > 4) return;
    setDirection(nextIndex > activeSection ? 1 : -1);
    setActiveSection(nextIndex);
  };

  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const activeEl = document.activeElement;
      if (activeEl && (activeEl.tagName === 'INPUT' || activeEl.tagName === 'TEXTAREA' || (activeEl as HTMLElement).isContentEditable)) {
        return;
      }
      if (e.key === 'ArrowRight') {
        goToSection(activeSection + 1);
      } else if (e.key === 'ArrowLeft') {
        goToSection(activeSection - 1);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeSection]);

  React.useEffect(() => {
    const handleCustomEvent = (e: Event) => {
      const customEvent = e as CustomEvent<{ sectionId: string }>;
      const sectionId = customEvent.detail?.sectionId;
      if (sectionId === 'inicio') {
        goToSection(0);
      } else if (sectionId === 'planes') {
        goToSection(1);
      } else if (sectionId === 'plataforma') {
        goToSection(2);
      }
    };
    window.addEventListener('change-landing-section', handleCustomEvent);
    return () => window.removeEventListener('change-landing-section', handleCustomEvent);
  }, [activeSection]);

  React.useEffect(() => {
    const handleDocClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (target && (target.tagName === 'BUTTON' || target.closest('button'))) {
        const btn = target.tagName === 'BUTTON' ? target : target.closest('button');
        const text = btn?.textContent?.toLowerCase() || '';
        if (text.includes('inicio') || text.includes('home')) {
          goToSection(0);
        } else if (text.includes('planes') || text.includes('vip') || text.includes('plans')) {
          goToSection(1);
        } else if (text.includes('plataforma') || text.includes('platform') || text.includes('plateforme')) {
          goToSection(2);
        }
      }
    };
    document.addEventListener('click', handleDocClick);
    return () => document.removeEventListener('click', handleDocClick);
  }, [activeSection]);

  const labels = {
    es: {
      governance: "Gobernanza",
      security: "Seguridad",
      tech: "Tecnología",
      faq: "Preguntas Frecuentes",
      corporate: "Información Corporativa",
      contact: "Contacto",
      warningMsg: "Debes registrarte o iniciar sesión para adquirir un plan VIP.",
      consortiumStatus: "Estado del Consorcio",
      netStatus: "Estado de la Red",
      netActive: "🟢 ACTIVA Y SINCRONIZADA",
      activeNodes: "Nodos Activos",
      blockchainSec: "Seguridad Blockchain",
      highAvail: "Alta Disponibilidad"
    },
    en: {
      governance: "Governance",
      security: "Security",
      tech: "Technology",
      faq: "FAQs",
      corporate: "Corporate Info",
      contact: "Contact",
      warningMsg: "You must register or log in to purchase a VIP plan.",
      consortiumStatus: "Consortium Status",
      netStatus: "Network Status",
      netActive: "🟢 ACTIVE & SYNCED",
      activeNodes: "Active Nodes",
      blockchainSec: "Blockchain Security",
      highAvail: "High Availability"
    },
    fr: {
      governance: "Gouvernance",
      security: "Sécurité",
      tech: "Technologie",
      faq: "FAQs",
      corporate: "Info Corporative",
      contact: "Contact",
      warningMsg: "Vous devez vous inscrire ou vous connecter pour acheter un plan VIP.",
      consortiumStatus: "Statut du Consortium",
      netStatus: "État du Réseau",
      netActive: "🟢 ACTIF & SYNCHRONISÉ",
      activeNodes: "Nœuds Actifs",
      blockchainSec: "Sécurité Blockchain",
      highAvail: "Haute Disponibilité"
    }
  };

  const currentLabels = labels[currentLanguage as 'es' | 'en' | 'fr'] || labels.es;

  return (
    <div className="flex-1 h-[calc(100vh-76px)] overflow-hidden bg-black relative flex flex-col" id="inicio">
      
      {/* Background Matrix Grid and Floating Glows */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(217,4,41,0.02)_1px,_transparent_1px),_linear-gradient(90deg,_rgba(217,4,41,0.02)_1px,_transparent_1px)] bg-[size:40px_40px] pointer-events-none" />
      <div className="absolute top-0 right-0 w-96 h-96 bg-[#D90429]/8 rounded-full filter blur-[120px] pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-[#D90429]/6 rounded-full filter blur-[120px] pointer-events-none" />

      {/* Main Slide Carousel Area */}
      <div className="flex-1 relative overflow-hidden w-full h-full flex flex-col justify-center">
        <AnimatePresence initial={false} custom={direction} mode="wait">
          <motion.div
            key={activeSection}
            custom={direction}
            variants={slideVariants}
            initial="enter"
            animate="center"
            exit="exit"
            className="absolute inset-0 w-full h-full overflow-y-auto px-6 py-6 md:py-10 flex flex-col justify-center items-center"
          >
            
            {/* ==================== SECTION 0: PRESENTACIÓN E IDENTIDAD ==================== */}
            {activeSection === 0 && (
              <div className="w-full max-w-4xl mx-auto flex flex-col items-center justify-center text-center gap-6 my-auto">
                {/* Left: Brand Identity & Compact Stats Grid */}
                <div className="w-full text-center flex flex-col items-center justify-center">
                  <AuraMiningLogo size={120} className="mb-4" t={t} />
                  <span className="text-[#D90429] text-xs font-bold uppercase tracking-widest font-mono block mb-2">
                    {t("aura_mining_vip")}
                  </span>
                  <h1 className="font-bebas text-4xl md:text-6xl text-white tracking-widest uppercase leading-none">
                    {t("title_platform")}
                  </h1>
                  <p className="text-gray-400 text-xs md:text-sm max-w-2xl mt-3 leading-relaxed font-sans">
                    {t("desc_platform")}
                  </p>

                  {/* Compact Consortium Status Grid */}
                  <div className="w-full max-w-md mt-6">
                    <span className="text-[#D90429] text-[9px] font-bold uppercase tracking-widest font-mono block mb-2">
                      // {currentLabels.consortiumStatus}
                    </span>
                    <div className="grid grid-cols-2 gap-3 text-left font-mono bg-[#050505]/95 border border-[#D90429]/20 rounded-2xl p-4 shadow-lg">
                      <div>
                        <span className="text-[9px] uppercase text-gray-500 block">{t("hashrate_consortium_label")}</span>
                        <span className="text-white text-xs font-extrabold flex items-center space-x-1.5 mt-0.5 font-sans">
                          <TrendingUp className="w-3.5 h-3.5 text-[#D90429]" />
                          <span>{liveHashrate} TH/s</span>
                        </span>
                      </div>
                      <div>
                        <span className="text-[9px] uppercase text-gray-500 block">{currentLabels.activeNodes}</span>
                        <span className="text-[#D90429] text-xs font-extrabold flex items-center space-x-1.5 mt-0.5 font-sans">
                          <Cpu className="w-3.5 h-3.5 text-red-500 animate-pulse" />
                          <span>{liveNodes} Nodes</span>
                        </span>
                      </div>
                      <div>
                        <span className="text-[9px] uppercase text-gray-500 block">{t("block_height")}</span>
                        <span className="text-white text-xs font-extrabold flex items-center space-x-1.5 mt-0.5 font-sans">
                          <Activity className="w-3.5 h-3.5 text-[#D90429]" />
                          <span>#{liveBlock.toLocaleString()}</span>
                        </span>
                      </div>
                      <div>
                        <span className="text-[9px] uppercase text-gray-500 block">{t("partner_capacity_label")}</span>
                        <span className="text-[#D90429] text-xs font-extrabold flex items-center space-x-1.5 mt-0.5 font-sans">
                          <Users className="w-3.5 h-3.5 text-red-400" />
                          <span>{t("limit_500_vip")}</span>
                        </span>
                      </div>
                      <div className="col-span-2 pt-2 border-t border-white/5">
                        <span className="text-[9px] uppercase text-gray-500 block">{currentLabels.netStatus}</span>
                        <span className="text-emerald-400 text-xs font-extrabold flex items-center space-x-1.5 mt-0.5 font-sans">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                          <span>{currentLabels.netActive}</span>
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Security Indicators */}
                  <div className="mt-5 flex flex-wrap items-center justify-center gap-y-2 gap-x-4 text-[10px] text-gray-400 font-bold uppercase tracking-wider font-mono">
                    <div className="flex items-center space-x-1.5">
                      <ShieldCheck className="w-3.5 h-3.5 text-[#D90429]" />
                      <span>{t("encryption_aes_256")}</span>
                    </div>
                    <div className="flex items-center space-x-1.5">
                      <Database className="w-3.5 h-3.5 text-[#D90429]" />
                      <span>{t("base_decentralized")}</span>
                    </div>
                    <div className="flex items-center space-x-1.5">
                      <Lock className="w-3.5 h-3.5 text-[#D90429]" />
                      <span>{currentLabels.blockchainSec}</span>
                    </div>
                    <div className="flex items-center space-x-1.5">
                      <Activity className="w-3.5 h-3.5 text-[#D90429]" />
                      <span>{currentLabels.highAvail}</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* ==================== SECTION 1: PLANES VIP ==================== */}
            {activeSection === 1 && (
              <div className="w-full max-w-7xl mx-auto flex flex-col justify-center my-auto">
                {/* Section Header Matching Screenshot */}
                <div className="text-center mb-4">
                  <span className="text-[#D90429] text-[10px] font-bold uppercase tracking-widest font-mono block mb-1">
                    {t("high_performance_infra") || "INFRAESTRUCTURA DE ALTO RENDIMIENTO"}
                  </span>
                  <h2 className="font-bebas text-2xl md:text-3xl text-white tracking-widest uppercase">
                    {t("our_vip_plans_title") || "NUESTROS PLANES VIP ASIC"}
                  </h2>
                  <div className="w-14 h-[3.5px] bg-[#D90429] mx-auto mt-2 rounded-full shadow-[0_0_8px_#D90429]" />
                </div>

                <div className="flex flex-col gap-4 max-h-[62vh] overflow-y-auto pr-2 pb-3 w-full max-w-[400px] mx-auto scroll-smooth snap-y snap-mandatory scrollbar-thin scrollbar-track-[#050505] scrollbar-thumb-[#D90429]">
                  {VIP_PLANS.map((plan) => {
                    const isGold = plan.id === 'oro';
                    const isLegendary = plan.id === 'legendario';

                    // Realistic modern ASIC yield calculation corresponding to App.tsx engine
                    const valuePerTh = profitabilitySettings?.valuePerTh ?? 0.031;
                    const blockReward = profitabilitySettings?.blockReward ?? 3.125;
                    const difficultyAdjustment = profitabilitySettings?.difficultyAdjustment ?? 1.0;
                    const platformFee = profitabilitySettings?.platformFee ?? 2.0;
                    const dailyProfitability = profitabilitySettings?.dailyProfitability ?? 1.0;
                    
                    const progressiveFactor = plan.hashrate * plan.hashrate * 0.000018;
                    const baseReward = (plan.hashrate * valuePerTh + progressiveFactor);
                    const dailyYield = baseReward * (blockReward / 3.125) / (difficultyAdjustment || 1.0) * (1 - platformFee / 100) * dailyProfitability * 1.06 * 1.14;
                    const monthlyYield = dailyYield * 30 * 1.10;

                    return (
                      <motion.div 
                        key={plan.id}
                        onMouseEnter={() => setHoveredPlanId(plan.id)}
                        onMouseLeave={() => setHoveredPlanId(null)}
                        whileHover={{ y: -2, scale: 1.01 }}
                        transition={{ type: "spring", stiffness: 300, damping: 20 }}
                        className="relative rounded-[20px] bg-gradient-to-b from-[#0e0d10] to-[#040404] p-4 transition-all duration-300 flex flex-col justify-between overflow-hidden border border-white/10 cursor-default shrink-0 snap-start snap-always w-full"
                        style={{
                          borderColor: hoveredPlanId === plan.id ? plan.color : `${plan.color}25`,
                          boxShadow: hoveredPlanId === plan.id 
                            ? `0 0 25px -5px ${plan.color}35, inset 0 0 12px -5px ${plan.color}15` 
                            : `0 8px 20px -8px rgba(0,0,0,0.95), 0 0 0 1px ${plan.color}08`,
                        }}
                      >
                        <div 
                          className="absolute -top-10 -right-10 w-28 h-28 rounded-full blur-[40px] opacity-10 pointer-events-none transition-transform duration-500"
                          style={{
                            backgroundColor: plan.color,
                            transform: hoveredPlanId === plan.id ? 'scale(1.2)' : 'scale(1)'
                          }}
                        />

                        <div className="text-left relative z-10 flex flex-col space-y-3">
                          {/* Plan Badge & Title Matching Screenshot */}
                          <div>
                            <div className="flex items-center space-x-2">
                              <span 
                                className="w-2.5 h-2.5 rounded-full shadow-inner shrink-0"
                                style={{ backgroundColor: plan.color }}
                              />
                              <h3 className="font-bebas text-lg md:text-xl text-white tracking-widest uppercase leading-none">
                                VIP {plan.name}
                              </h3>
                            </div>

                            {/* Verification Pill and Sub Badges immediately below Title */}
                            <div className="mt-1.5 h-5 flex items-center space-x-1.5">
                              <span className="text-[7.5px] font-bold font-mono tracking-widest uppercase border border-white/10 bg-white/5 px-2 py-0.5 rounded-full text-gray-400 flex items-center">
                                <Check className="w-2.5 h-2.5 mr-1 text-emerald-500 shrink-0" />
                                {t("verified_mining_node") || "VERIFIED MINING NODE"}
                              </span>
                              {isGold && (
                                <span className="bg-gradient-to-r from-yellow-600 to-amber-400 text-black text-[7.5px] font-extrabold uppercase px-2 py-0.5 rounded-full tracking-wider font-mono shadow-md animate-pulse">
                                  🔥 {t("badge_best_seller") || "MÁS VENDIDO"}
                                </span>
                              )}
                              {isLegendary && (
                                <span className="bg-gradient-to-r from-red-600 to-[#D90429] text-white text-[7.5px] font-extrabold uppercase px-2 py-0.5 rounded-full tracking-wider font-mono shadow-md">
                                  👑 {t("badge_exclusive") || "LIMITADO"}
                                </span>
                              )}
                            </div>
                          </div>

                          <p className="text-gray-400 text-[10px] leading-normal min-h-[20px] font-sans">
                            {plan.description}
                          </p>

                          {/* Reorganized Price & Daily Profitability Row Block - Matching Screenshot perfectly */}
                          <div className="bg-[#050507] border border-white/5 p-3 rounded-xl flex items-center justify-between gap-1 w-full overflow-hidden">
                            {/* Price (Left side) */}
                            <div className="flex flex-col min-w-0">
                              <span className="text-[8px] text-gray-500 font-mono uppercase tracking-widest block whitespace-nowrap">
                                {t("infrastructure_cost") || "INFRASTRUCTURE COST"}
                              </span>
                              <div className="flex items-baseline space-x-1 mt-0.5 whitespace-nowrap">
                                <span className="text-white text-lg sm:text-xl font-black font-sans tracking-tight">
                                  ${(plan.price ?? 0).toLocaleString('en-US')}
                                </span>
                                <span className="text-gray-400 text-[9px] font-semibold font-mono">USD</span>
                              </div>
                              <span className="text-[7.5px] text-[#D90429] font-mono font-bold block mt-0.5 uppercase tracking-wider whitespace-nowrap">
                                {t("single_payment_no_fees") || "SINGLE PAYMENT NO FEES"}
                              </span>
                            </div>

                            {/* Center elegant separator with trend arrow */}
                            <div className="flex items-center space-x-1.5 shrink-0 mx-1">
                              <div className="h-7 w-px bg-white/10" />
                              <TrendingUp className="w-3.5 h-3.5 text-emerald-500 animate-pulse" />
                            </div>

                            {/* Rentabilidad diaria (Right side) - Right aligned, compact, RENTABILIDAD DIARIA +$ value DAILY */}
                            <div className="flex flex-col items-end text-right min-w-0">
                              <span className="text-[8px] text-emerald-500 font-bold uppercase tracking-widest font-mono block whitespace-nowrap">
                                {t("estimated_daily_yield") || "DAILY YIELD"}
                              </span>
                              <div className="text-emerald-400 text-xs sm:text-sm font-extrabold font-sans mt-0.5 whitespace-nowrap">
                                +${dailyYield.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} DAILY
                              </div>
                            </div>
                          </div>

                          {/* Plan Benefits List (Compact) */}
                          <div className="space-y-1">
                            <span className="text-[8px] uppercase tracking-wider font-bold text-gray-500 block font-mono">
                              {t("technical_specifications") || "TECHNICAL SPECIFICATIONS"}
                            </span>
                            
                            <div className="flex items-center justify-between text-[10px] py-0.5">
                              <span className="text-gray-400 flex items-center">
                                <Cpu className="w-3 h-3 text-[#D90429] mr-1.5 shrink-0" />
                                {t("dedicated_hashrate") || "dedicated hashrate"}
                              </span>
                              <span className="text-white font-extrabold font-mono">{plan.hashrate} TH/s</span>
                            </div>

                            <div className="flex items-center justify-between text-[10px] py-0.5">
                              <span className="text-gray-400 flex items-center">
                                <TrendingUp className="w-3 h-3 text-emerald-500 mr-1.5 shrink-0" />
                                {t("detailed_daily_yield") || "Ganancia diaria estimada"}
                              </span>
                              <span className="text-emerald-400 font-extrabold font-mono">
                                +${dailyYield.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USD
                              </span>
                            </div>

                            <div className="flex items-center justify-between text-[10px] py-0.5">
                              <span className="text-gray-400 flex items-center">
                                <Calendar className="w-3 h-3 text-emerald-500 mr-1.5 shrink-0" />
                                {t("detailed_monthly_yield") || "Ganancia mensual estimada"}
                              </span>
                              <span className="text-emerald-400 font-extrabold font-mono">
                                +${monthlyYield.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USD
                              </span>
                            </div>

                            <div className="flex items-center justify-between text-[10px] py-0.5">
                              <span className="text-gray-400 flex items-center">
                                <Calendar className="w-3 h-3 text-blue-400 mr-1.5 shrink-0" />
                                {t("contract_duration") || "contract duration"}
                              </span>
                              <span className="text-white font-extrabold font-mono">{t("contract_indefinite") || "contract indefinite"}</span>
                            </div>

                            <div className="flex items-center justify-between text-[10px] py-0.5">
                              <span className="text-gray-400 flex items-center">
                                <ShieldCheck className="w-3 h-3 text-yellow-500 mr-1.5 shrink-0" />
                                {t("active_payouts_guaranteed") || "active payouts guaranteed"}
                              </span>
                              <span className="text-yellow-400 font-extrabold flex items-center font-mono">
                                <Check className="w-2.5 h-2.5 mr-0.5 shrink-0" /> {t("instant_24_7") || "instant 24/7"}
                              </span>
                            </div>
                          </div>

                          {/* Visual Power Progress Bar matching Screenshot styling */}
                          <div className="p-2.5 bg-black/40 backdrop-blur-md rounded-xl border border-white/5">
                            <div className="flex justify-between text-[8px] uppercase tracking-wider font-mono font-bold text-gray-500 mb-1">
                              <span>{t("asic_status") || "ESTADO ASIC"}</span>
                              <span className="text-[#00D8F6] text-[8px]">
                                {plan.id === 'bronce' ? '20%' : plan.id === 'plata' ? '50%' : plan.id === 'oro' ? '70%' : '90%'} {t("completed") || "COMPLETADO"}
                              </span>
                            </div>
                            <div className="w-full bg-neutral-900 h-1.5 rounded-full overflow-hidden mb-1.5">
                              <motion.div 
                                initial={{ width: 0 }}
                                animate={{ width: `${plan.id === 'bronce' ? 20 : plan.id === 'plata' ? 50 : plan.id === 'oro' ? 70 : 90}%` }}
                                transition={{ duration: 1, ease: "easeOut" }}
                                className="h-full rounded-full" 
                                style={{ 
                                  backgroundColor: '#00D8F6',
                                  boxShadow: '0 0 8px #00D8F6'
                                }} 
                              />
                            </div>
                            {/* Professional Disclaimer for ASIC mining variations */}
                            <p className="text-[7px] text-gray-500 leading-tight font-sans text-center select-none uppercase tracking-wide">
                              {currentLanguage === 'es' 
                                ? "*Estimaciones sujetas a dificultad de red, precio de BTC, costos de electricidad y mantenimiento." 
                                : currentLanguage === 'fr'
                                ? "*Estimations sujettes au cours du BTC, à la difficulté du réseau et aux coûts de maintenance."
                                : "*Estimates subject to network difficulty, BTC price, electricity and maintenance costs."}
                            </p>
                          </div>
                        </div>

                        {/* Comprar Plan CTA & Warning */}
                        <div className="mt-3 pt-0.5 relative z-10">
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedBuyPlan(plan);
                              setShowAuthRequiredModal(true);
                            }}
                            className="w-full py-2 rounded-xl text-[10px] font-bold uppercase tracking-widest cursor-pointer text-center flex items-center justify-center space-x-1.5 transition-all duration-300 bg-[#120204] border border-[#D90429]/60 hover:bg-[#D90429] hover:border-[#D90429] text-white hover:scale-[1.01] hover:shadow-[0_0_12px_#D9042940]"
                          >
                            <ShoppingCart className="w-3.5 h-3.5" />
                            <span>{t("acquire_vip_plan") || "ADQUIRIR PLAN VIP"}</span>
                          </button>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* ==================== SECTION 2: PLATAFORMA DEL CONSORCIO ==================== */}
            {activeSection === 2 && (
              <div className="w-full max-w-7xl mx-auto flex flex-col justify-center my-auto">
                <div className="text-center mb-5">
                  <span className="text-[#D90429] text-xs font-bold uppercase tracking-widest font-mono block mb-1">
                    {t("transparency_governance") || "Transparencia & Gobernanza"}
                  </span>
                  <h2 className="font-bebas text-3xl md:text-4xl text-white tracking-widest uppercase">
                    {currentLanguage === 'es' ? 'Plataforma del Consorcio' : currentLanguage === 'fr' ? 'Plateforme de Consortium' : 'Consortium Platform'}
                  </h2>
                  <div className="w-16 h-1 bg-[#D90429] mx-auto my-2 rounded" />
                </div>

                <div className="w-full max-w-4xl mx-auto bg-[#050505]/95 border-2 border-[#D90429]/30 rounded-3xl overflow-hidden shadow-2xl backdrop-blur-xl">
                  {/* Horizontal Tab List (Gobernanza, Seguridad, Tecnología) */}
                  <div className="flex border-b border-white/5 bg-[#0a0a0a]/90 overflow-x-auto scrollbar-none divide-x divide-white/5">
                    {(['governance', 'security', 'tech'] as const).map((tabKey) => {
                      const isActive = activePlatformTab === tabKey;
                      const tabLabel = currentLabels[tabKey];
                      
                      let Icon = Globe;
                      if (tabKey === 'governance') Icon = Activity;
                      else if (tabKey === 'security') Icon = ShieldCheck;
                      else if (tabKey === 'tech') Icon = Cpu;

                      return (
                        <button
                          key={tabKey}
                          type="button"
                          onClick={() => {
                            setActivePlatformTab(tabKey);
                            setOpenFaqIndex(null);
                          }}
                          className={`flex-1 min-w-[120px] py-4 px-2 flex items-center justify-center space-x-2 text-[11px] font-extrabold uppercase tracking-wider transition-all cursor-pointer ${
                            isActive ? 'bg-black text-[#D90429] border-b-2 border-b-[#D90429]' : 'text-gray-400 hover:text-white'
                          }`}
                        >
                          <Icon className="w-4 h-4 shrink-0" />
                          <span className="whitespace-nowrap">{tabLabel}</span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Active Panel View */}
                  <div className="p-6 text-left max-h-[42vh] overflow-y-auto">
                    <AnimatePresence mode="wait">
                      
                      {activePlatformTab === 'governance' && (
                        <motion.div
                          key="gov"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          className="space-y-4"
                        >
                          <div>
                            <h3 className="font-bebas text-xl text-white mb-1 uppercase flex items-center space-x-1.5">
                              <Activity className="w-4 h-4 text-[#D90429]" />
                              <span>{getSectionText('how_it_works_title')}</span>
                            </h3>
                            <p className="text-[11px] text-gray-400 leading-relaxed font-sans">
                              {getSectionText('how_it_works_subtitle')}
                            </p>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 pt-1">
                            <div className="p-3 bg-black rounded-xl border border-white/5">
                              <div className="w-6 h-6 rounded-full bg-[#D90429]/10 border border-[#D90429]/35 flex items-center justify-center text-white text-[10px] font-bold font-mono mb-2">1</div>
                              <h4 className="text-white text-[11px] font-bold uppercase mb-1">{getSectionText('step_1_title')}</h4>
                              <p className="text-[10px] text-gray-400 leading-relaxed">{getSectionText('step_1_desc')}</p>
                            </div>
                            <div className="p-3 bg-black rounded-xl border border-white/5">
                              <div className="w-6 h-6 rounded-full bg-[#D90429]/10 border border-[#D90429]/35 flex items-center justify-center text-white text-[10px] font-bold font-mono mb-2">2</div>
                              <h4 className="text-white text-[11px] font-bold uppercase mb-1">{getSectionText('step_2_title')}</h4>
                              <p className="text-[10px] text-gray-400 leading-relaxed">{getSectionText('step_2_desc')}</p>
                            </div>
                            <div className="p-3 bg-black rounded-xl border border-white/5">
                              <div className="w-6 h-6 rounded-full bg-[#D90429]/10 border border-[#D90429]/35 flex items-center justify-center text-white text-[10px] font-bold font-mono mb-2">3</div>
                              <h4 className="text-white text-[11px] font-bold uppercase mb-1">{getSectionText('step_3_title')}</h4>
                              <p className="text-[10px] text-gray-400 leading-relaxed">{getSectionText('step_3_desc')}</p>
                            </div>
                          </div>

                          <div className="border-t border-white/5 pt-3">
                            <h4 className="text-white text-[11px] font-bold uppercase mb-2 flex items-center space-x-1.5">
                              <Sparkles className="w-3.5 h-3.5 text-yellow-500" />
                              <span>{getSectionText('benefits_title')}</span>
                            </h4>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                              <div className="p-2.5 rounded-xl bg-black border border-white/5 flex space-x-2">
                                <TrendingUp className="w-3.5 h-3.5 text-[#D90429] shrink-0 mt-0.5" />
                                <div>
                                  <h5 className="text-white text-[10px] font-bold uppercase">{getSectionText('benefit_1_title')}</h5>
                                  <p className="text-[9px] text-gray-400 mt-0.5 leading-normal">{getSectionText('benefit_1_desc')}</p>
                                </div>
                              </div>
                              <div className="p-2.5 rounded-xl bg-black border border-white/5 flex space-x-2">
                                <Sparkles className="w-3.5 h-3.5 text-yellow-500 shrink-0 mt-0.5" />
                                <div>
                                  <h5 className="text-white text-[10px] font-bold uppercase">{getSectionText('benefit_2_title')}</h5>
                                  <p className="text-[9px] text-gray-400 mt-0.5 leading-normal">{getSectionText('benefit_2_desc')}</p>
                                </div>
                              </div>
                            </div>
                          </div>
                        </motion.div>
                      )}

                      {activePlatformTab === 'security' && (
                        <motion.div
                          key="sec"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          className="space-y-4"
                        >
                          <div>
                            <h3 className="font-bebas text-xl text-white mb-1 uppercase flex items-center space-x-1.5">
                              <ShieldCheck className="w-4 h-4 text-[#D90429]" />
                              <span>{getSectionText('security_title')}</span>
                            </h3>
                            <p className="text-[11px] text-gray-400 leading-relaxed font-sans">
                              {getSectionText('security_desc')}
                            </p>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-1">
                            <div className="p-3 bg-black rounded-xl border border-white/5 flex flex-col space-y-1">
                              <Lock className="w-4 h-4 text-[#D90429]" />
                              <h4 className="text-white text-[10px] font-bold uppercase">{getSectionText('sec_item_1_title')}</h4>
                              <p className="text-[10px] text-gray-400 leading-relaxed">{getSectionText('sec_item_1_desc')}</p>
                            </div>
                            <div className="p-3 bg-black rounded-xl border border-white/5 flex flex-col space-y-1">
                              <Fingerprint className="w-4 h-4 text-red-500" />
                              <h4 className="text-white text-[10px] font-bold uppercase">{getSectionText('sec_item_2_title')}</h4>
                              <p className="text-[10px] text-gray-400 leading-relaxed">{getSectionText('sec_item_2_desc')}</p>
                            </div>
                            <div className="p-3 bg-black rounded-xl border border-white/5 flex flex-col space-y-1">
                              <Globe className="w-4 h-4 text-gray-400" />
                              <h4 className="text-white text-[10px] font-bold uppercase">{getSectionText('sec_item_3_title')}</h4>
                              <p className="text-[10px] text-gray-400 leading-relaxed">{getSectionText('sec_item_3_desc')}</p>
                            </div>
                          </div>
                        </motion.div>
                      )}

                      {activePlatformTab === 'tech' && (
                        <motion.div
                          key="tech"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          className="space-y-4"
                        >
                          <div>
                            <h3 className="font-bebas text-xl text-white mb-1 uppercase flex items-center space-x-1.5">
                              <Cpu className="w-4 h-4 text-red-500" />
                              <span>{getSectionText('asic_title')}</span>
                            </h3>
                            <p className="text-[11px] text-gray-400 leading-relaxed font-sans">
                              {getSectionText('asic_desc')}
                            </p>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-1">
                            <div className="bg-black p-3 rounded-xl border border-white/5">
                              <div className="flex justify-between text-[10px] font-mono font-bold text-gray-400 mb-1.5">
                                <span>{getSectionText('asic_item_1')}</span>
                                <span className="text-[#D90429]">94% Max</span>
                              </div>
                              <div className="w-full bg-neutral-900 h-1.5 rounded-full overflow-hidden">
                                <div className="bg-gradient-to-r from-[#D90429] to-red-500 h-full w-[94%]" />
                              </div>
                            </div>
                            <div className="bg-black p-3 rounded-xl border border-white/5">
                              <div className="flex justify-between text-[10px] font-mono font-bold text-gray-400 mb-1.5">
                                <span>{getSectionText('asic_item_2')}</span>
                                <span className="text-blue-400">18°C Stable</span>
                              </div>
                              <div className="w-full bg-neutral-900 h-1.5 rounded-full overflow-hidden">
                                <div className="bg-gradient-to-r from-blue-600 to-blue-400 h-full w-[85%]" />
                              </div>
                            </div>
                            <div className="bg-black p-3 rounded-xl border border-white/5">
                              <div className="flex justify-between text-[10px] font-mono font-bold text-gray-400 mb-1.5">
                                <span>{getSectionText('asic_item_3')}</span>
                                <span className="text-emerald-400">0 ms Delay</span>
                              </div>
                              <div className="w-full bg-neutral-900 h-1.5 rounded-full overflow-hidden">
                                <div className="bg-gradient-to-r from-emerald-600 to-emerald-400 h-full w-full" />
                              </div>
                            </div>
                          </div>
                        </motion.div>
                      )}

                    </AnimatePresence>
                  </div>
                </div>
              </div>
            )}

            {/* ==================== SECTION 3: FAQ & CORPORATIVO ==================== */}
            {activeSection === 3 && (
              <div className="w-full max-w-7xl mx-auto flex flex-col justify-center my-auto font-sans">
                <div className="text-center mb-6">
                  <span className="text-[#D90429] text-xs font-bold uppercase tracking-widest font-mono block mb-1">
                    {t("aura_mining_vip") || "Soporte Institucional"}
                  </span>
                  <h2 className="font-bebas text-3xl md:text-4xl text-white tracking-widest uppercase">
                    {getSectionText('faq_section_title') || "Preguntas & Corporativo"}
                  </h2>
                  <div className="w-16 h-1 bg-[#D90429] mx-auto my-2 rounded" />
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-5xl mx-auto w-full items-start">
                  {/* FAQ Accordion block */}
                  <div className="bg-[#050505]/95 border-2 border-[#D90429]/35 rounded-3xl p-5 shadow-2xl backdrop-blur-xl">
                    <h3 className="font-bebas text-xl text-white mb-3 uppercase flex items-center space-x-2 border-b border-white/5 pb-2">
                      <Info className="w-4 h-4 text-[#D90429]" />
                      <span>{getSectionText('faq_section_title') || "F.A.Q."}</span>
                    </h3>
                    <div className="space-y-2.5 max-h-[38vh] overflow-y-auto pr-2">
                      {[
                        { q: getSectionText('faq_1_q'), a: getSectionText('faq_1_a') },
                        { q: getSectionText('faq_2_q'), a: getSectionText('faq_2_a') },
                        { q: getSectionText('faq_3_q'), a: getSectionText('faq_3_a') },
                        { q: getSectionText('faq_4_q'), a: getSectionText('faq_4_a') }
                      ].map((item, index) => {
                        const isOpen = openFaqIndex === index;
                        return (
                          <div key={index} className="bg-black border border-white/5 rounded-xl overflow-hidden">
                            <button
                              type="button"
                              onClick={() => setOpenFaqIndex(isOpen ? null : index)}
                              className="w-full px-4 py-3 text-left flex items-center justify-between gap-2 text-[11px] font-bold uppercase text-white hover:text-[#D90429] cursor-pointer"
                            >
                              <span className="font-sans leading-relaxed">{item.q}</span>
                              <ChevronDown className={`w-4 h-4 text-[#D90429] transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                            </button>
                            
                            {isOpen && (
                              <div className="px-4 pb-3.5 pt-1 text-[10px] leading-relaxed text-gray-400 border-t border-white/5 font-sans">
                                {item.a}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Corporate Info Block */}
                  <div className="bg-[#050505]/95 border-2 border-[#D90429]/35 rounded-3xl p-5 shadow-2xl backdrop-blur-xl h-full flex flex-col justify-between">
                    <div>
                      <h3 className="font-bebas text-xl text-white mb-3 uppercase flex items-center space-x-2 border-b border-white/5 pb-2">
                        <Globe className="w-4 h-4 text-red-500" />
                        <span>{getSectionText('corp_title') || "Información Corporativa"}</span>
                      </h3>
                      <div className="bg-black/50 p-4 rounded-2xl border border-white/5 text-left max-h-[35vh] overflow-y-auto pr-1">
                        <p className="text-[11px] text-gray-400 leading-relaxed font-sans">
                          {getSectionText('corp_desc')}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* ==================== SECTION 4: CONTACTO, ESTADÍSTICAS Y FOOTER ==================== */}
            {activeSection === 4 && (
              <div className="w-full max-w-7xl mx-auto flex flex-col justify-between h-full my-auto text-center font-sans">
                <div className="flex-1 flex flex-col justify-center max-h-[60vh] overflow-y-auto py-2">
                  <div className="text-center mb-4">
                    <span className="text-[#D90429] text-xs font-bold uppercase tracking-widest font-mono block mb-1">
                      {t("global_stats_heading") || "Estadísticas Globales & Soporte"}
                    </span>
                    <h2 className="font-bebas text-3xl md:text-5xl text-white tracking-widest uppercase">
                      {getSectionText('contact_title') || "Contacto de Élite"}
                    </h2>
                    <div className="w-16 h-1 bg-[#D90429] mx-auto my-2 rounded" />
                  </div>

                  <div className="max-w-md mx-auto text-center mb-6">
                    <div className="flex justify-center mb-3">
                      <div className="w-11 h-11 bg-[#D90429]/10 border border-[#D90429]/30 rounded-full flex items-center justify-center text-red-500 shadow-lg">
                        <Mail className="w-5 h-5 text-[#D90429]" />
                      </div>
                    </div>
                    <p className="text-[11px] md:text-xs text-gray-400 leading-relaxed font-sans px-4">
                      {getSectionText('contact_desc')}
                    </p>
                    <div className="mt-4">
                      <a
                        href="https://t.me/AuraMiningOfficial"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center space-x-2 bg-[#D90429] hover:bg-red-500 active:scale-95 text-white font-bold text-xs uppercase tracking-wider px-6 py-3 rounded-xl transition-all shadow-lg hover:shadow-[#D90429]/30 hover:scale-[1.02]"
                      >
                        <span>📩</span>
                        <span>{currentLanguage === 'es' ? 'Contactar por Telegram' : currentLanguage === 'fr' ? 'Contacter par Telegram' : 'Contact via Telegram'}</span>
                      </a>
                    </div>
                  </div>

                  {/* Global Stats Counter Block */}
                  <div className="w-full max-w-4xl mx-auto mb-2">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 font-mono text-center">
                      <div className="bg-[#050505] border border-white/5 hover:border-[#D90429]/30 rounded-xl p-4 transition-all shadow-md">
                        <span className="text-[8px] uppercase tracking-wider text-gray-500 block mb-0.5">{t("global_hashrate_label")}</span>
                        <span className="text-xs font-bold text-white block font-sans text-sm">12.8 EH/s</span>
                      </div>
                      <div className="bg-[#050505] border border-white/5 hover:border-[#D90429]/30 rounded-xl p-4 transition-all shadow-md">
                        <span className="text-[8px] uppercase tracking-wider text-gray-500 block mb-0.5">{t("vip_users_label")}</span>
                        <span className="text-xs font-bold text-[#D90429] block font-sans text-sm">3M+</span>
                      </div>
                      <div className="bg-[#050505] border border-white/5 hover:border-[#D90429]/30 rounded-xl p-4 transition-all shadow-md">
                        <span className="text-[8px] uppercase tracking-wider text-gray-500 block mb-0.5">{t("elite_nodes_label")}</span>
                        <span className="text-xs font-bold text-white block font-sans text-sm">3.2M+</span>
                      </div>
                      <div className="bg-[#050505] border border-white/5 hover:border-[#D90429]/30 rounded-xl p-4 transition-all shadow-md">
                        <span className="text-[8px] uppercase tracking-wider text-gray-500 block mb-0.5">{t("global_uptime_label")}</span>
                        <span className="text-xs font-bold text-emerald-400 block font-sans text-sm">99.99%</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Footer Section */}
                <div className="w-full mx-auto border-t border-white/5 pt-4 pb-2 text-center font-mono shrink-0">
                  <p className="text-[10px] text-gray-500">{t("footer_text")}</p>
                  <p className="text-[8px] text-gray-600 mt-0.5 uppercase tracking-wider">{t("footer_compliance")}</p>
                </div>
              </div>
            )}

          </motion.div>
        </AnimatePresence>
      </div>

      {/* Left / Right floating navigation arrows */}
      {activeSection > 0 && (
        <button
          type="button"
          onClick={() => goToSection(activeSection - 1)}
          className="absolute left-2 md:left-6 top-1/2 -translate-y-1/2 z-30 w-11 h-11 rounded-full bg-black/60 border border-[#D90429]/40 text-gray-300 hover:text-white hover:bg-black/95 hover:border-[#D90429] hover:scale-105 active:scale-95 transition-all flex items-center justify-center cursor-pointer shadow-xl backdrop-blur-md hover:shadow-[0_0_15px_rgba(217,4,41,0.4)]"
          title={currentLanguage === 'es' ? "Anterior" : "Previous"}
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
      )}
      {activeSection < 4 && (
        <button
          type="button"
          onClick={() => goToSection(activeSection + 1)}
          className="absolute right-2 md:right-6 top-1/2 -translate-y-1/2 z-30 w-11 h-11 rounded-full bg-black/60 border border-[#D90429]/40 text-gray-300 hover:text-white hover:bg-black/95 hover:border-[#D90429] hover:scale-105 active:scale-95 transition-all flex items-center justify-center cursor-pointer shadow-xl backdrop-blur-md hover:shadow-[0_0_15px_rgba(217,4,41,0.4)]"
          title={currentLanguage === 'es' ? "Siguiente" : "Next"}
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      )}

      {/* ---------------------------------------------------------------------------
          MODAL DE AUTENTICACIÓN (LOGIN / REGISTRO UNIFICADO)
          --------------------------------------------------------------------------- */}
      <AnimatePresence>
        {showAuthRequiredModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowAuthRequiredModal(false)}
              className="absolute inset-0 bg-black/85 backdrop-blur-md"
            />

            {/* Modal Content */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ type: "spring", duration: 0.4 }}
              className="relative w-full max-w-md bg-[#050505]/95 backdrop-blur-xl border-2 border-[#D90429]/30 rounded-3xl p-6 md:p-8 shadow-2xl overflow-hidden z-10 font-sans"
            >
              <button
                type="button"
                onClick={() => setShowAuthRequiredModal(false)}
                className="absolute top-4 right-4 p-1.5 rounded-lg bg-black/50 hover:bg-[#D90429]/10 border border-gray-800 hover:border-[#D90429]/30 text-gray-400 hover:text-white transition-all cursor-pointer z-10"
                title="Cerrar"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="text-center mb-6">
                <div className="w-14 h-14 mx-auto mb-4 bg-[#D90429]/10 border border-[#D90429]/35 rounded-full flex items-center justify-center shadow-inner animate-pulse">
                  <ShieldAlert className="w-7 h-7 text-[#D90429]" />
                </div>
                <h3 className="font-bebas text-2xl tracking-widest text-white uppercase leading-snug">
                  {currentLanguage === 'es' ? 'Debes registrarte o iniciar sesión para adquirir el Plan VIP.' :
                   currentLanguage === 'fr' ? 'Vous devez vous inscrire ou vous connecter pour acquérir le Plan VIP.' :
                   'You must register or log in to acquire the VIP Plan.'}
                </h3>
                <p className="text-gray-400 text-xs mt-3 leading-relaxed">
                  {currentLanguage === 'es' ? 'Regístrate o inicia sesión para continuar con el proceso de compra y activar todos los beneficios del Plan VIP.' :
                   currentLanguage === 'fr' ? 'Inscrivez-vous ou connectez-vous pour continuer le processus d\'achat et activer tous les avantages du Plan VIP.' :
                   'Register or log in to continue with the purchase process and activate all the benefits of the VIP Plan.'}
                </p>
              </div>

              <div className="flex flex-col space-y-3">
                <button
                  type="button"
                  onClick={() => {
                    setShowAuthRequiredModal(false);
                    handleSetAuthTab('register');
                    setIsAuthModalOpen(true);
                  }}
                  className="w-full bg-[#D90429] hover:bg-red-500 text-white text-xs font-black uppercase tracking-widest py-3.5 rounded-2xl transition-all cursor-pointer shadow-lg shadow-red-500/10 text-center flex items-center justify-center space-x-2 active:scale-[0.98]"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>{currentLanguage === 'es' ? 'Registrarme' : currentLanguage === 'fr' ? 'M\'inscrire' : 'Register'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setShowAuthRequiredModal(false);
                    handleSetAuthTab('login');
                    setIsAuthModalOpen(true);
                  }}
                  className="w-full bg-[#111] border border-[#222] hover:bg-[#1a1a1a] text-white text-xs font-black uppercase tracking-widest py-3.5 rounded-2xl transition-all cursor-pointer text-center flex items-center justify-center space-x-2 active:scale-[0.98]"
                >
                  <Unlock className="w-4 h-4 text-gray-400" />
                  <span>{currentLanguage === 'es' ? 'Iniciar sesión' : currentLanguage === 'fr' ? 'Se connecter' : 'Log In'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowAuthRequiredModal(false)}
                  className="w-full bg-transparent hover:bg-white/5 text-gray-400 hover:text-white text-xs font-bold uppercase tracking-wider py-3 rounded-2xl transition-all cursor-pointer text-center"
                >
                  {currentLanguage === 'es' ? 'Cancelar' : currentLanguage === 'fr' ? 'Annuler' : 'Cancel'}
                </button>
              </div>
            </motion.div>
          </div>
        )}

        {isAuthModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsAuthModalOpen(false)}
              className="absolute inset-0 bg-black/85 backdrop-blur-md"
            />

            {/* Modal Content */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ type: "spring", duration: 0.4 }}
              className="relative w-full max-w-md bg-[#050505]/95 backdrop-blur-xl border-2 border-[#D90429]/30 rounded-3xl p-6 md:p-8 shadow-2xl overflow-hidden z-10"
            >
              {isScanning && <div className="scan-line" />}

              {/* Close Button */}
              <button
                type="button"
                onClick={() => setIsAuthModalOpen(false)}
                className="absolute top-4 right-4 text-gray-400 hover:text-white transition-colors cursor-pointer z-20"
                aria-label="Cerrar"
              >
                <X className="w-5 h-5" />
              </button>

              {/* Left Badge */}
              <div className="absolute top-0 left-0 transform -translate-x-1 -translate-y-1 bg-gradient-to-r from-[#800010] to-[#D90429] text-white text-[9px] uppercase font-black tracking-widest px-4 py-1.5 rounded-br-2xl rounded-tl-xl font-mono">
                {authTab === 'register' ? t("private_badge") : t("vip_badge")}
              </div>

              {/* Selector Tabs Inside Modal */}
              <div className="bg-black/80 border border-[#D90429]/25 p-1 rounded-xl flex items-center space-x-1 mb-6 mt-4">
                <button
                  type="button"
                  onClick={() => handleSetAuthTab('register')}
                  className={`flex-1 py-2 rounded-lg text-[10px] font-extrabold uppercase tracking-wider transition-all cursor-pointer ${
                    authTab === 'register' ? 'bg-[#D90429] text-white shadow-md' : 'text-gray-400 hover:text-white'
                  }`}
                >
                  {t("nav_register") || "Registro"}
                </button>
                <button
                  type="button"
                  onClick={() => handleSetAuthTab('login')}
                  className={`flex-1 py-2 rounded-lg text-[10px] font-extrabold uppercase tracking-wider transition-all cursor-pointer ${
                    authTab === 'login' ? 'bg-[#D90429] text-white shadow-md' : 'text-gray-400 hover:text-white'
                  }`}
                >
                  {t("btn_login") || "Acceso"}
                </button>
              </div>

              <AnimatePresence mode="wait">
                {authTab === 'register' ? (
                  <motion.div
                    key="reg-tab"
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -5 }}
                    transition={{ duration: 0.15 }}
                  >
                    <div className="text-center mb-5">
                      <h3 className="font-bebas text-xl tracking-widest text-white uppercase">{t("nav_register")}</h3>
                      <p className="text-[11px] text-gray-400 mt-1">{t("auth_desc")}</p>
                    </div>

                    {registerStatus.type !== 'idle' && (
                      <div className={`mb-4 p-3 rounded-xl border text-[11px] flex items-start space-x-2.5 ${
                        registerStatus.type === 'error' ? 'bg-red-950/35 border-red-900/50 text-red-300' :
                        registerStatus.type === 'checking' ? 'bg-red-950/20 border-red-900/40 text-red-300' :
                        registerStatus.type === 'verified' ? 'bg-[#D90429]/15 border-[#D90429]/40 text-red-100' :
                        'bg-green-950/45 border-green-500/50 text-white'
                      }`}>
                        {registerStatus.type === 'checking' && <RefreshCw className="w-3.5 h-3.5 animate-spin text-[#D90429] mt-0.5 shrink-0" />}
                        {registerStatus.type === 'error' && <ShieldAlert className="w-3.5 h-3.5 text-red-400 mt-0.5 shrink-0" />}
                        {registerStatus.type === 'verified' && <CheckCircle2 className="w-3.5 h-3.5 text-green-400 mt-0.5 shrink-0" />}
                        
                        <div className="flex-1 text-left">
                          <p className="font-bold uppercase text-[9px]">{
                            registerStatus.type === 'error' ? t("auth_access_denied_colon") :
                            registerStatus.type === 'checking' ? t("auth_validating_credential_colon") :
                            registerStatus.type === 'verified' ? t("auth_invitation_validated_colon") :
                            t("register_completed_success")
                          }</p>
                          <p className="mt-0.5 opacity-90 leading-normal text-[10px]">{registerStatus.message}</p>
                        </div>
                      </div>
                    )}

                    <form onSubmit={handleRegister} className="space-y-3.5 font-sans">
                      <div className="bg-black border border-[#D90429]/20 p-3 rounded-2xl text-left">
                        <label className="block text-[8px] uppercase tracking-widest font-black text-gray-500 mb-1 font-mono">{t("auth_invite_code")}</label>
                        <div className="flex space-x-2">
                          <div className="relative flex-1">
                            <Lock className="w-3.5 h-3.5 text-gray-500 absolute left-3 top-2.5" />
                            <input 
                               type="text" 
                               placeholder="AURA-XXXX-XXXX" 
                               value={registerForm.code}
                               onChange={e => {
                                 const val = e.target.value;
                                 setRegisterForm((prev: any) => ({ ...prev, code: val }));
                                 if (registerStatus.type === 'verified' && val !== (verifiedCodeDetails?.code || '')) {
                                   setRegisterStatus({ type: 'idle', message: "" });
                                 }
                               }}
                               className="w-full bg-[#0a0a0a] border border-[#2c2c2c] rounded-xl pl-9 pr-2 py-1.5 text-xs font-mono tracking-widest uppercase outline-none text-white font-mono"
                            />
                          </div>
                          <button
                            type="button"
                            disabled={isScanning}
                            onClick={handleVerifyCode}
                            className="bg-[#D90429] hover:bg-red-500 text-white text-[10px] font-bold px-3 py-1.5 rounded-xl transition-all cursor-pointer flex items-center space-x-1 shrink-0"
                          >
                            <ShieldCheck className="w-3.5 h-3.5" />
                            <span>{t("btn_validate")}</span>
                          </button>
                        </div>
                      </div>

                      <AnimatePresence>
                        {registerStatus.type === 'verified' && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            exit={{ opacity: 0, height: 0 }}
                            className="space-y-2.5 text-left overflow-hidden"
                          >
                            <div>
                              <label className="block text-[8px] uppercase tracking-widest text-gray-500 mb-0.5 font-mono">{t("field_name")}</label>
                              <input 
                                type="text" 
                                required
                                placeholder="Carlos Mendoza" 
                                value={registerForm.name}
                                onChange={e => setRegisterForm((prev: any) => ({ ...prev, name: e.target.value }))}
                                className="w-full bg-black border border-[#2c2c2c] rounded-xl px-3 py-1.5 text-xs text-white outline-none"
                              />
                            </div>
                            <div>
                              <label className="block text-[8px] uppercase tracking-widest text-gray-500 mb-0.5 font-mono">{t("field_email")}</label>
                              <input 
                                type="email" 
                                required
                                placeholder="name@company.com" 
                                value={registerForm.email}
                                onChange={e => setRegisterForm((prev: any) => ({ ...prev, email: e.target.value }))}
                                className="w-full bg-black border border-[#2c2c2c] rounded-xl px-3 py-1.5 text-xs text-white outline-none"
                              />
                            </div>
                            <div>
                              <label className="block text-[8px] uppercase tracking-widest text-gray-500 mb-0.5 font-mono">{t("field_phone")}</label>
                              <input 
                                type="tel" 
                                required
                                placeholder="+34 600 000 000" 
                                value={registerForm.phone}
                                onChange={e => setRegisterForm((prev: any) => ({ ...prev, phone: e.target.value }))}
                                className="w-full bg-black border border-[#2c2c2c] rounded-xl px-3 py-1.5 text-xs text-white outline-none"
                              />
                            </div>
                            <div className="grid grid-cols-2 gap-2">
                              <div>
                                <label className="block text-[8px] uppercase tracking-widest text-gray-500 mb-0.5 font-mono">{t("field_pass")}</label>
                                <input 
                                  type="password" 
                                  required
                                  placeholder="••••••" 
                                  value={registerForm.password}
                                  onChange={e => setRegisterForm((prev: any) => ({ ...prev, password: e.target.value }))}
                                  className="w-full bg-black border border-[#2c2c2c] rounded-xl px-3 py-1.5 text-xs text-white font-mono"
                                />
                              </div>
                              <div>
                                <label className="block text-[8px] uppercase tracking-widest text-gray-500 mb-0.5 font-mono">{t("field_confirm_pass")}</label>
                                <input 
                                  type="password" 
                                  required
                                  placeholder="••••••" 
                                  value={registerForm.confirmPassword}
                                  onChange={e => setRegisterForm((prev: any) => ({ ...prev, confirmPassword: e.target.value }))}
                                  className="w-full bg-black border border-[#2c2c2c] rounded-xl px-3 py-1.5 text-xs text-white font-mono"
                                />
                              </div>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>

                      <button
                        type="submit"
                        disabled={registerStatus.type !== 'verified'}
                        className={`w-full py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider transition-all flex items-center justify-center space-x-1.5 ${
                          registerStatus.type === 'verified' 
                            ? 'bg-[#D90429] hover:bg-red-500 text-white cursor-pointer shadow-lg' 
                            : 'bg-[#121212] text-gray-600 border border-[#222] cursor-not-allowed'
                        }`}
                      >
                        <UserPlus className="w-3.5 h-3.5" />
                        <span>{t("btn_register")} &rarr;</span>
                      </button>
                    </form>

                    <div className="mt-4 text-center">
                      <button
                        type="button"
                        onClick={() => handleSetAuthTab('login')}
                        className="text-[10px] text-gray-500 hover:text-[#D90429] font-mono tracking-wider transition-colors cursor-pointer"
                      >
                        ¿Ya tienes cuenta? Iniciar Sesión
                      </button>
                    </div>
                  </motion.div>
                ) : (
                  <motion.div
                    key="log-tab"
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -5 }}
                    transition={{ duration: 0.15 }}
                  >
                    <div className="text-center mb-5">
                      <h3 className="font-bebas text-xl tracking-widest text-white uppercase">{t("nav_login")}</h3>
                      <p className="text-[11px] text-gray-400 mt-1">{t("auth_desc")}</p>
                    </div>

                    <div className="mb-4 p-2.5 rounded-xl border border-red-950/50 bg-red-950/15 text-red-400/90 text-[10px] leading-relaxed text-left font-sans">
                      <div className="flex items-center space-x-1 font-bold uppercase mb-1 text-[#D90429]">
                        <ShieldAlert className="w-3.5 h-3.5" />
                        <span>{t("private_registration_closed")}</span>
                      </div>
                      {t("register_invitation_required_desc")}
                    </div>

                    {userLoginError && (
                      <div className="mb-4 bg-red-950/20 border border-red-900/50 text-red-300 text-xs p-3 rounded-xl flex items-center space-x-2 font-sans">
                        <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
                        <span>{userLoginError}</span>
                      </div>
                    )}

                    <form onSubmit={handleUserLogin} className="space-y-4 text-left font-sans">
                      <div>
                        <label className="block text-[8px] uppercase tracking-widest text-gray-500 mb-1 font-mono">{t("field_email")}</label>
                        <input 
                          type="email" 
                          required
                          placeholder={t("placeholder_corporate_email")} 
                          value={userEmail}
                          onChange={e => setUserEmail(e.target.value)}
                          className="w-full bg-[#0a0a0a] border border-[#2c2c2c] rounded-xl px-3 py-2 text-xs text-white"
                        />
                      </div>
                      <div>
                        <label className="block text-[8px] uppercase tracking-widest text-gray-500 mb-1 font-mono">{t("field_pass")}</label>
                        <input 
                          type="password" 
                          required
                          placeholder="••••••••" 
                          value={userPassword}
                          onChange={e => setUserPassword(e.target.value)}
                          className="w-full bg-[#0a0a0a] border border-[#2c2c2c] rounded-xl px-3 py-2 text-xs text-white"
                        />
                      </div>

                      <button
                        type="submit"
                        disabled={isLoggingInUser}
                        className="w-full bg-[#D90429] hover:bg-red-500 text-white py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider transition-all flex items-center justify-center space-x-1.5 cursor-pointer"
                      >
                        {isLoggingInUser ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Unlock className="w-3.5 h-3.5" />}
                        <span>{isLoggingInUser ? "..." : `${t("nav_login")} →`}</span>
                      </button>
                    </form>

                    <div className="mt-4 text-center">
                      <button
                        type="button"
                        onClick={() => handleSetAuthTab('register')}
                        className="text-[10px] text-gray-500 hover:text-[#D90429] font-mono tracking-wider transition-colors cursor-pointer"
                      >
                        ¿No tienes cuenta? Registrarse
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
