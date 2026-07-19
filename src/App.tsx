import React, { useState, useEffect, useRef } from "react";
import { 
  KeyRound, 
  UserPlus, 
  Users, 
  Settings, 
  FileText, 
  LogOut, 
  Plus, 
  Edit, 
  Trash2, 
  Copy, 
  Check, 
  RefreshCw, 
  ShieldCheck, 
  Calendar,
  ShoppingCart, 
  Search, 
  SlidersHorizontal, 
  Info, 
  Database, 
  Smartphone, 
  Laptop, 
  Globe, 
  Eye, 
  Sparkles,
  Unlock,
  AlertTriangle,
  Crown,
  Lock,
  ShieldAlert,
  Terminal,
  Coins,
  Cpu,
  TrendingUp,
  Compass,
  Gift,
  Hourglass,
  CheckCircle2,
  Fingerprint,
  Shield,
  Activity,
  Server,
  Flame,
  QrCode,
  Thermometer,
  Zap,
  ArrowRightLeft,
  Pause,
  Play,
  BarChart2,
  Wrench,
  Bell,
  Megaphone,
  MessageSquare,
  Send,
  X,
  ChevronDown,
  ArrowLeft,
  Mail
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { InviteCode, User, SystemLog, Announcement, ProfitabilitySettings } from "./types";
import { AuraMiningLogo } from "./components/AuraMiningLogo";
import { MiningPerformanceChart } from "./components/MiningPerformanceChart";
import { DailyEarningsChart } from "./components/DailyEarningsChart";
import { supabase } from "./supabaseClient";
import { DEFAULT_LANGUAGES, DEFAULT_TRANSLATIONS, calculateCompletionPercentage } from "./translations";
import { PublicLandingPage } from "./components/PublicLandingPage";
import EnterpriseAdminDashboard from "./components/EnterpriseAdminDashboard";

export interface VipPlan {
  id: string;
  level: string;
  name: string;
  price: number;
  hashrate: number;
  benefits: string[];
  color: string;
  borderColor: string;
  textColor: string;
}

export const VIP_PLANS: VipPlan[] = [
  {
    id: "bronze",
    level: "plan_level_bronze",
    name: "MICRO NODE CORE",
    price: 50,
    hashrate: 15,
    color: "#CD7F32",
    borderColor: "border-[#CD7F32]/30 hover:border-[#CD7F32]",
    textColor: "text-[#CD7F32]",
    benefits: [
      "plan_benefit_bronze_0",
      "plan_benefit_bronze_1",
      "plan_benefit_bronze_2",
      "plan_benefit_bronze_3"
    ]
  },
  {
    id: "plata",
    level: "plan_level_plata",
    name: "MEGA NODE CORE",
    price: 120,
    hashrate: 35,
    color: "#C0C0C0",
    borderColor: "border-[#C0C0C0]/30 hover:border-[#C0C0C0]",
    textColor: "text-[#C0C0C0]",
    benefits: [
      "plan_benefit_plata_0",
      "plan_benefit_plata_1",
      "plan_benefit_plata_2",
      "plan_benefit_plata_3"
    ]
  },
  {
    id: "oro",
    level: "plan_level_oro",
    name: "GOLD QUANTUM HARVESTER",
    price: 250,
    hashrate: 75,
    color: "#FFD700",
    borderColor: "border-yellow-500/30 hover:border-yellow-500",
    textColor: "text-yellow-500",
    benefits: [
      "plan_benefit_oro_0",
      "plan_benefit_oro_1",
      "plan_benefit_oro_2",
      "plan_benefit_oro_3"
    ]
  },
  {
    id: "diamante",
    level: "plan_level_diamante",
    name: "DIAMOND NODE MAX",
    price: 400,
    hashrate: 150,
    color: "#B9F2FF",
    borderColor: "border-cyan-500/30 hover:border-cyan-500",
    textColor: "text-cyan-400",
    benefits: [
      "plan_benefit_diamante_0",
      "plan_benefit_diamante_1",
      "plan_benefit_diamante_2",
      "plan_benefit_diamante_3"
    ]
  },
  {
    id: "elite",
    level: "plan_level_elite",
    name: "TITANIUM NODE PRO",
    price: 550,
    hashrate: 300,
    color: "#E5E4E2",
    borderColor: "border-slate-300/30 hover:border-slate-300",
    textColor: "text-slate-300",
    benefits: [
      "plan_benefit_elite_0",
      "plan_benefit_elite_1",
      "plan_benefit_elite_2",
      "plan_benefit_elite_3"
    ]
  },
  {
    id: "legendario",
    level: "plan_level_legendario",
    name: "SUPREME NODE LEGEND",
    price: 700,
    hashrate: 500,
    color: "#D90429",
    borderColor: "border-[#D90429]/30 hover:border-[#D90429]",
    textColor: "text-[#D90429]",
    benefits: [
      "plan_benefit_legendario_0",
      "plan_benefit_legendario_1",
      "plan_benefit_legendario_2",
      "plan_benefit_legendario_3"
    ]
  }
];

interface AnimatedCounterProps {
  value: number;
  duration?: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
}

function AnimatedCounter({
  value,
  duration = 2500,
  decimals = 0,
  prefix = "",
  suffix = ""
}: AnimatedCounterProps) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let startTimestamp: number | null = null;
    let animationFrameId: number;

    const step = (timestamp: number) => {
      if (!startTimestamp) startTimestamp = timestamp;
      const progress = Math.min((timestamp - startTimestamp) / duration, 1);
      
      // Gentle easeOutQuad easing
      const easeProgress = progress * (2 - progress);
      
      const currentVal = easeProgress * value;
      setCount(currentVal);
      
      if (progress < 1) {
        animationFrameId = window.requestAnimationFrame(step);
      }
    };

    animationFrameId = window.requestAnimationFrame(step);

    return () => {
      if (animationFrameId) {
        window.cancelAnimationFrame(animationFrameId);
      }
    };
  }, [value, duration]);

  const formatted = count.toLocaleString("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  });

  return (
    <span>
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
}

const getAbsoluteUrl = (path: string): string => {
  if (path.startsWith("http://") || path.startsWith("https://") || path.startsWith("//")) {
    return path;
  }
  try {
    if (window.location && window.location.origin && window.location.origin !== "null" && window.location.origin.startsWith("http")) {
      return `${window.location.origin}${path}`;
    }
    if (window.location && window.location.href && window.location.href.startsWith("http")) {
      return new URL(path, window.location.href).toString();
    }
  } catch (e) {}
  return path;
};


const SECTION_INFO: Record<string, Record<string, string>> = {
  es: {
    how_it_works_title: "Cómo Funciona Aura Mining",
    how_it_works_subtitle: "Procesamiento de hashrate descentralizado en tres sencillos pasos.",
    step_1_title: "1. Obtén tu Código de Invitación",
    step_1_desc: "Aura Mining es una plataforma privada y exclusiva. Regístrate usando un código de invitación verificado.",
    step_2_title: "2. Activa tu Plan VIP ASIC",
    step_2_desc: "Elige entre nuestra gama de nodos de alto rendimiento, desde Bronze hasta Supreme, para iniciar el procesamiento.",
    step_3_title: "3. Recibe Dividendos en Tiempo Real",
    step_3_desc: "Monitorea tu hashrate, reclama dividendos acumulados y gestiona tus ganancias desde tu terminal seguro.",

    benefits_title: "Beneficios de la Plataforma",
    benefit_1_title: "Rendimiento Garantizado",
    benefit_1_desc: "Equipos ASIC de última generación con optimización de hashrate en la nube.",
    benefit_2_title: "Soporte Técnico Premium",
    benefit_2_desc: "Asistencia especializada 24/7 y nuestro Asistente Inteligente Aura AI integrado.",
    benefit_3_title: "Retiros Rápidos",
    benefit_3_desc: "Procesamiento eficiente de transacciones a través de redes criptográficas seguras.",
    benefit_4_title: "Transparencia Total",
    benefit_4_desc: "Monitorea la actividad de tus nodos y estadísticas corporativas en tiempo real.",

    security_title: "Seguridad de Grado Militar",
    security_desc: "La seguridad es nuestro pilar fundamental. Protegemos su capital e información con protocolos de cifrado y contingencia avanzados.",
    sec_item_1_title: "Cifrado AES-256",
    sec_item_1_desc: "Todos los datos de transacciones e información de usuarios están cifrados de extremo a extremo.",
    sec_item_2_title: "Bóveda de Seguridad Activa",
    sec_item_2_desc: "Infraestructura aislada para proteger el saldo y asegurar pagos constantes.",
    sec_item_3_title: "Red Mitigada contra DDoS",
    sec_item_3_desc: "Servidores distribuidos globalmente con mitigación activa frente a amenazas de red.",

    asic_title: "Tecnología ASIC de Vanguardia",
    asic_desc: "Utilizamos racks centrales de minería de hardware ASIC (como el S21 Hyd de enfriamiento líquido) ubicados en instalaciones optimizadas para lograr la máxima eficiencia energética y hashrate del mercado.",
    asic_item_1: "Eficiencia Energética",
    asic_item_2: "Enfriamiento Líquido Activo",
    asic_item_3: "Sincronización Blockchain",

    faq_section_title: "Preguntas Frecuentes (FAQ)",
    faq_1_q: "¿Cómo compro un plan de hashrate?",
    faq_1_a: "Seleccione el plan VIP que mejor se adapte a sus objetivos en la sección de Planes. Siga las instrucciones para coordinar el pago de forma segura y obtenga su código único de activación.",
    faq_2_q: "¿Qué red debo usar para depósitos?",
    faq_2_a: "Aceptamos depósitos a través de redes criptográficas principales como TRON (USDT-TRC20) para asegurar transacciones rápidas y con comisiones mínimas.",
    faq_3_q: "¿Cómo se verifican los pagos?",
    faq_3_a: "Cada depósito es verificado criptográficamente en la blockchain por nuestro sistema automatizado de auditoría y se acredita inmediatamente a su cuenta.",
    faq_4_q: "¿Cómo retiro mis ganancias de minado?",
    faq_4_a: "Puede solicitar retiros directamente desde su terminal privado hacia su billetera personal de forma segura y veloz.",

    corp_title: "Información Corporativa",
    corp_desc: "Aura Mining es un consorcio tecnológico líder en minería en la nube de alta eficiencia. Ofrecemos a socios VIP acceso exclusivo a poder de cómputo optimizado, respaldado por hardware real de grado industrial.",
    contact_title: "Contacto y Soporte",
    contact_desc: "Para consultas corporativas, soporte de cuentas o solicitudes de códigos de invitación, envíe un correo electrónico a nuestro equipo de soporte VIP o use el chat interactivo.",
  },
  en: {
    how_it_works_title: "How Aura Mining Works",
    how_it_works_subtitle: "Decentralized hashrate processing in three simple steps.",
    step_1_title: "1. Obtain Your Invitation Code",
    step_1_desc: "Aura Mining is private and exclusive. Register using a verified partner invitation code.",
    step_2_title: "2. Activate Your VIP ASIC Plan",
    step_2_desc: "Choose from our range of high-performance mining nodes, from Bronze to Supreme, to start hashing.",
    step_3_title: "3. Receive Real-Time Dividends",
    step_3_desc: "Monitor your hashrate, claim accumulated mining rewards, and manage earnings from your secure terminal.",

    benefits_title: "Platform Benefits",
    benefit_1_title: "Guaranteed Performance",
    benefit_1_desc: "Latest generation ASIC mining equipment with state-of-the-art cloud optimization.",
    benefit_2_title: "Premium Tech Support",
    benefit_2_desc: "Specialized 24/7 expert assistance and our integrated Aura AI Smart Assistant.",
    benefit_3_title: "Fast Withdrawals",
    benefit_3_desc: "Efficient transaction processing through highly secure decentralized crypto networks.",
    benefit_4_title: "Total Transparency",
    benefit_4_desc: "Monitor your node activity and live corporate infrastructure metrics in real time.",

    security_title: "Military-Grade Security",
    security_desc: "Security is our core foundation. We protect your assets and private keys with advanced encryption and fail-safe protocols.",
    sec_item_1_title: "AES-256 Encryption",
    sec_item_1_desc: "All transaction records and personal profiles are encrypted end-to-end.",
    sec_item_2_title: "Active Security Vault",
    sec_item_2_desc: "Isolate infrastructure layers to protect user balances and secure constant payouts.",
    sec_item_3_title: "DDoS Mitigation Layer",
    sec_item_3_desc: "Global network distribution with active firewalls repelling network threats.",

    asic_title: "Cutting-Edge ASIC Technology",
    asic_desc: "We deploy industrial-grade ASIC mining hardware (such as S21 Hyd liquid-cooled systems) in premium data centers optimized for maximum energy efficiency and market-leading hashrate.",
    asic_item_1: "Energy Efficiency",
    asic_item_2: "Active Liquid Cooling",
    asic_item_3: "Blockchain Syncing",

    faq_section_title: "Frequently Asked Questions (FAQ)",
    faq_1_q: "How do I buy a hashrate plan?",
    faq_1_a: "Choose the VIP plan that best suits your goals. Follow the instructions to securely coordinate the transaction and obtain your unique activation code.",
    faq_2_q: "What network should I use for deposits?",
    faq_2_a: "We accept deposits through major crypto networks such as TRON (USDT-TRC20) to guarantee rapid processing and minimal network fees.",
    faq_3_q: "How are payments verified?",
    faq_3_a: "Each deposit is verified cryptographically on the blockchain by our automated audit system and immediately credited to your account.",
    faq_4_q: "How do I withdraw my mining earnings?",
    faq_4_a: "You can request withdrawals directly from your secure terminal to your personal crypto wallet securely and instantly.",

    corp_title: "Corporate Information",
    corp_desc: "Aura Mining is a leading technology consortium in high-efficiency cloud mining. We offer VIP partners exclusive access to optimized processing power, backed by real industrial hardware.",
    contact_title: "Contact and Support",
    contact_desc: "For corporate inquiries, partner accounts, or invitation code requests, contact our VIP support team or interact with our support chat.",
  },
  fr: {
    how_it_works_title: "Comment fonctionne Aura Mining",
    how_it_works_subtitle: "Traitement décentralisé du hashrate en trois étapes simples.",
    step_1_title: "1. Obtenez votre code d'invitation",
    step_1_desc: "Aura Mining est privé et exclusif. Inscrivez-vous avec un code d'invitation de partenaire vérifié.",
    step_2_title: "2. Activez votre plan VIP ASIC",
    step_2_desc: "Choisissez parmi notre gamme de nœuds miniers haute performance, de Bronze à Supreme, pour commencer.",
    step_3_title: "3. Recevez des dividendes en temps réel",
    step_3_desc: "Suivez votre hashrate, réclamez vos récompenses de minage accumulées et gérez vos gains depuis votre terminal.",

    benefits_title: "Avantages de la plateforme",
    benefit_1_title: "Performance garantie",
    benefit_1_desc: "Équipements de minage ASIC de dernière génération optimisés dans le cloud.",
    benefit_2_title: "Support technique de premier ordre",
    benefit_2_desc: "Assistance d'experts 24/7 et notre assistant intelligent Aura AI intégré.",
    benefit_3_title: "Retraits rapides",
    benefit_3_desc: "Traitement efficace des transactions via des réseaux cryptographiques hautement sécurisés.",
    benefit_4_title: "Transparence totale",
    benefit_4_desc: "Supervisez l'activité de vos nœuds et les statistiques de l'infrastructure en temps réel.",

    security_title: "Sécurité de niveau militaire",
    security_desc: "La sécurité est notre pilier fondamental. Nous protégeons votre capital et vos clés privées grâce à des protocoles de chiffrement avancés.",
    sec_item_1_title: "Chiffrement AES-256",
    sec_item_1_desc: "Toutes les données de transaction et les profils utilisateurs sont chiffrés de bout en bout.",
    sec_item_2_title: "Coffre de sécurité actif",
    sec_item_2_desc: "Infrastructure isolée pour protéger le solde des membres et garantir des paiements constants.",
    sec_item_3_title: "Atténuation des attaques DDoS",
    sec_item_3_desc: "Serveurs distribués mondialement avec atténuation active des menaces réseau.",

    asic_title: "Technologie ASIC de pointe",
    asic_desc: "Nous déployons du matériel de minage ASIC de qualité industrielle (comme les systèmes refroidis par liquide S21 Hyd) dans des centres de données optimisés pour une efficacité énergétique maximale.",
    asic_item_1: "Efficacité Énergétique",
    asic_item_2: "Refroidissement Liquide Actif",
    asic_item_3: "Synchronisation Blockchain",

    faq_section_title: "Foire Aux Questions (FAQ)",
    faq_1_q: "Comment acheter un plan de hashrate ?",
    faq_1_a: "Choisissez le plan VIP le mieux adapté à vos objectifs. Suivez les instructions pour finaliser la transaction en toute sécurité et obtenir votre code d'activation.",
    faq_2_q: "Quel réseau utiliser pour les dépôts ?",
    faq_2_a: "Nous acceptons les dépôts via les principaux réseaux de crypto-monnaies tels que TRON (USDT-TRC20) pour garantir un traitement rapide et des frais minimaux.",
    faq_3_q: "Comment les paiements sont-ils vérifiés ?",
    faq_3_a: "Chaque dépôt est verifié de manière cryptographique sur la blockchain par notre système d'audit automatisé et crédité immédiatement.",
    faq_4_q: "Comment retirer mes gains de minage ?",
    faq_4_a: "Vous pouvez demander des retraits directement depuis votre terminal sécurisé vers votre portefeuille personnel de manière rapide et sécurisée.",

    corp_title: "Informations sur l'entreprise",
    corp_desc: "Aura Mining est un consortium technologique de premier plan dans le domaine du minage cloud à haute efficacité. Nous offrons à nos partenaires VIP un accès exclusif à une puissance de traitement optimisée.",
    contact_title: "Contact et support",
    contact_desc: "Pour les demandes d'informations, la création de comptes ou les demandes de codes d'invitation, contactez notre équipe de support VIP.",
  }
};

const safeFetch = async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
  return window.fetch(input, init);
};

export default function App() {
  const fetch = safeFetch;

  // Navigation / View State
  // 'register' | 'admin-login' | 'admin-dashboard' | 'user-login' | 'user-dashboard'
  const [currentView, setCurrentView] = useState<'register' | 'admin-login' | 'admin-dashboard' | 'user-login' | 'user-dashboard'>('register');
  const [authTab, setAuthTab] = useState<'register' | 'login'>('register');
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(null);

  const getSectionText = (key: string): string => {
    const lang = (currentLanguage === "es" || currentLanguage === "en" || currentLanguage === "fr") ? currentLanguage : "es";
    return SECTION_INFO[lang][key] || SECTION_INFO["es"][key] || key;
  };

  // Sync authTab with currentView when currentView changes
  useEffect(() => {
    if (currentView === 'register') {
      setAuthTab('register');
    } else if (currentView === 'user-login') {
      setAuthTab('login');
    }
  }, [currentView]);

  // Sync currentView with authTab when authTab is toggled
  const handleSetAuthTab = (tab: 'register' | 'login') => {
    setAuthTab(tab);
    if (tab === 'register') {
      setCurrentView('register');
    } else {
      setCurrentView('user-login');
    }
  };

  const handleScrollToSection = (sectionId: string) => {
    // Dispatch custom event for sliding carousel
    window.dispatchEvent(new CustomEvent('change-landing-section', { detail: { sectionId } }));

    if (currentView !== 'register' && currentView !== 'user-login') {
      setCurrentView('register');
      // Allow state transition to complete before scrolling
      setTimeout(() => {
        window.dispatchEvent(new CustomEvent('change-landing-section', { detail: { sectionId } }));
        const element = document.getElementById(sectionId);
        if (element) {
          element.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 100);
    } else {
      const element = document.getElementById(sectionId);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  };

  const [adminTab, setAdminTab] = useState<'codes' | 'users' | 'settings' | 'logs' | 'network' | 'analytics' | 'support_sug' | 'activation_codes' | 'languages'>('codes');
  const [userTab, setUserTab] = useState<'overview' | 'mining' | 'transfer' | 'convert' | 'profile' | 'settings' | 'history' | 'contracts' | 'notifications' | 'support'>('overview');
  const [userTabHistory, setUserTabHistory] = useState<string[]>([]);
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  // Global Navigation History System
  const [globalHistory, setGlobalHistory] = useState<Array<{ view: string; tab?: string }>>([]);
  const isNavigatingBack = useRef(false);

  useEffect(() => {
    if (isNavigatingBack.current) {
      isNavigatingBack.current = false;
      return;
    }
    setGlobalHistory(prev => {
      const last = prev[prev.length - 1];
      const currentTab = currentView === 'user-dashboard' ? userTab : undefined;
      if (last && last.view === currentView && last.tab === currentTab) {
        return prev;
      }
      return [...prev, { view: currentView, tab: currentTab }];
    });
  }, [currentView, userTab]);

  useEffect(() => {
    if (currentUser) {
      setIsAuthModalOpen(false);
    }
  }, [currentUser]);

  const goBack = () => {
    if (globalHistory.length > 1) {
      const targetState = globalHistory[globalHistory.length - 2];
      isNavigatingBack.current = true;
      setGlobalHistory(prev => prev.slice(0, -1));
      setCurrentView(targetState.view as any);
      if (targetState.tab) {
        setUserTab(targetState.tab as any);
      }
    } else {
      isNavigatingBack.current = true;
      if (currentView === 'user-dashboard' && userTab !== 'overview') {
        setUserTab('overview');
      } else if (currentView === 'user-dashboard' && userTab === 'overview') {
        setCurrentView('register');
      } else if (currentView === 'user-login' || currentView === 'admin-login') {
        setCurrentView('register');
      }
    }
  };

  const getViewLabel = (view: string, tab?: string) => {
    switch (view) {
      case 'register':
        return t("Inicio") || "Inicio";
      case 'user-login':
        return t("Acceso Socio") || "Acceso Socio";
      case 'admin-login':
        return t("Acceso Admin") || "Acceso Admin";
      case 'admin-dashboard':
        return "Consola Admin";
      case 'user-dashboard':
        if (!tab || tab === 'overview') {
          return t("Terminal Socio") || "Terminal Socio";
        }
        switch (tab) {
          case 'mining': return t("tab_mining") || "Minería ASIC";
          case 'transfer': return t("Transferencias") || "Transferencias";
          case 'convert': return t("Conversión") || "Conversión";
          case 'contracts': return t("Contratos") || "Contratos";
          case 'profile': return t("Perfil") || "Perfil";
          case 'settings': return t("Ajustes") || "Ajustes";
          case 'history': return t("Historial") || "Historial";
          case 'notifications': return t("Notificaciones") || "Notificaciones";
          case 'support': return t("Soporte Técnico") || "Soporte Técnico";
          default: return tab;
        }
      default:
        return view;
    }
  };

  // Multi-Language State
  const [languagesList, setLanguagesList] = useState<any[]>(DEFAULT_LANGUAGES);
  const [allTranslations, setAllTranslations] = useState<any>(DEFAULT_TRANSLATIONS);
  const [currentLanguage, setCurrentLanguage] = useState<string>("es");
  const [isLanguagesLoading, setIsLanguagesLoading] = useState(false);

  // Admin Multi-Language Management States
  const [selectedAdminLanguage, setSelectedAdminLanguage] = useState<string>("en");
  const [translationSearchQuery, setTranslationSearchQuery] = useState<string>("");
  const [showAddLanguageModal, setShowAddLanguageModal] = useState<boolean>(false);
  const [newLanguageName, setNewLanguageName] = useState<string>("");
  const [newLanguageCode, setNewLanguageCode] = useState<string>("");
  const [newLanguageFlag, setNewLanguageFlag] = useState<string>("");
  const [isSavingTranslations, setIsSavingTranslations] = useState<boolean>(false);
  const [isAddingLanguage, setIsAddingLanguage] = useState<boolean>(false);
  const [localTranslationsState, setLocalTranslationsState] = useState<Record<string, string>>({});

  useEffect(() => {
    if (allTranslations && allTranslations[selectedAdminLanguage]) {
      setLocalTranslationsState({ ...allTranslations[selectedAdminLanguage] });
    }
  }, [selectedAdminLanguage, allTranslations]);

  // Translation helper function t(key)
  const t = (key: string): string => {
    const rawVal = (
      allTranslations?.[currentLanguage]?.[key] ||
      allTranslations?.["es"]?.[key] ||
      DEFAULT_TRANSLATIONS?.[currentLanguage]?.[key] ||
      DEFAULT_TRANSLATIONS?.["es"]?.[key] ||
      key
    );
    return typeof rawVal === 'string' ? rawVal.replace(/_/g, ' ') : rawVal;
  };

  const getBrowserLang = () => {
    try {
      const l = navigator.language || (navigator as any).userLanguage || "es";
      const code = l.substring(0, 2).toLowerCase();
      if (["es", "en", "fr"].includes(code)) {
        return code;
      }
    } catch (e) {}
    return "es";
  };

  // Change language dynamically and sync to local storage & account
  const changeLanguage = async (langCode: string) => {
    setCurrentLanguage(langCode);
    localStorage.setItem("language", langCode);
    localStorage.setItem("preferred_language", langCode);

    // Dynamic document title & hreflang metadata update for SEO
    try {
      document.documentElement.lang = langCode;
      
      // Update browser tab title
      const pageTitle = t("title_platform") || "Aura Mining VIP";
      document.title = pageTitle + " | " + (langCode === "es" ? "Consorcio VIP" : langCode === "fr" ? "Consortium VIP" : "VIP Consortium");
      
      // Add or update hreflang meta links dynamically
      let head = document.head;
      ["es", "en", "fr"].forEach((l) => {
        let link = document.querySelector(`link[hreflang="${l}"]`) as HTMLLinkElement;
        if (!link) {
          link = document.createElement("link");
          link.rel = "alternate";
          link.hreflang = l;
          head.appendChild(link);
        }
        link.href = window.location.origin + "/" + l + window.location.search;
      });

      // Update URL search parameters/routing for SEO
      const url = new URL(window.location.href);
      url.searchParams.set("lang", langCode);
      window.history.pushState({}, "", url.toString());
    } catch (e) {
      console.warn("SEO dynamic update failed:", e);
    }

    if (currentUser) {
      try {
        const headers: Record<string, string> = { "Content-Type": "application/json" };
        if (supabase) {
          const { data: { session } } = await supabase.auth.getSession();
          if (session?.access_token) {
            headers["Authorization"] = `Bearer ${session.access_token}`;
          }
        }
        headers["X-User-Id"] = currentUser.id;

        await fetch("/api/user/language", {
          method: "PUT",
          headers,
          body: JSON.stringify({ language: langCode })
        });
        
        const updatedUser = { ...currentUser, language: langCode };
        setCurrentUser(updatedUser);
        localStorage.setItem("aura_user", JSON.stringify(updatedUser));
      } catch (error) {
        console.error("Error saving language preference to user account:", error);
      }
    }
  };

  // Fetch languages on mount
  useEffect(() => {
    const fetchLanguages = async () => {
      setIsLanguagesLoading(true);
      try {
        const res = await fetch("/api/languages");
        const data = await res.json();
        if (data.success) {
          setLanguagesList(data.languages);
          setAllTranslations(data.translations);
        }
      } catch (error) {
        console.error("Error fetching active languages:", error);
      } finally {
        setIsLanguagesLoading(false);
      }
    };
    fetchLanguages();
  }, []);

  // Admin Language Management Handlers
  const handleToggleLanguageActive = async (langCode: string, currentActiveStatus: boolean) => {
    try {
      const res = await adminFetch(`/api/admin/languages/${langCode}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ active: !currentActiveStatus })
      });
      const data = await res.json();
      if (data.success) {
        setLanguagesList(data.languages);
        setAllTranslations(data.translations);
      } else {
        alert(data.error || t("err_toggle_lang"));
      }
    } catch (err) {
      console.error("Error toggling language active status:", err);
      alert(t("network_error"));
    }
  };

  const handleSaveTranslations = async () => {
    setIsSavingTranslations(true);
    try {
      const res = await adminFetch(`/api/admin/languages/${selectedAdminLanguage}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ translations: localTranslationsState })
      });
      const data = await res.json();
      if (data.success) {
        setLanguagesList(data.languages);
        setAllTranslations(data.translations);
        alert(t("alert_translations_saved"));
      } else {
        alert(data.error || t("err_save_translations"));
      }
    } catch (err) {
      console.error("Error saving translations:", err);
      alert(t("network_error"));
    } finally {
      setIsSavingTranslations(false);
    }
  };

  const handleAddLanguage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLanguageName || !newLanguageCode || !newLanguageFlag) {
      alert(t("alert_fill_all_fields"));
      return;
    }
    setIsAddingLanguage(true);
    try {
      const res = await adminFetch("/api/admin/languages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: newLanguageCode.toLowerCase().trim(),
          name: newLanguageName.trim(),
          flag: newLanguageFlag.trim()
        })
      });
      const data = await res.json();
      if (data.success) {
        setLanguagesList(data.languages);
        setAllTranslations(data.translations);
        setSelectedAdminLanguage(newLanguageCode.toLowerCase().trim());
        setShowAddLanguageModal(false);
        setNewLanguageName("");
        setNewLanguageCode("");
        setNewLanguageFlag("");
        alert(t("alert_lang_added"));
      } else {
        alert(data.error || t("err_add_language"));
      }
    } catch (err) {
      console.error("Error adding language:", err);
      alert(t("network_error"));
    } finally {
      setIsAddingLanguage(false);
    }
  };

  const handleDeleteLanguage = async (langCode: string) => {
    if (langCode === "es") {
      alert(t("alert_cant_delete_es"));
      return;
    }
    if (!confirm(t("confirm_delete_language").replace("{code}", langCode.toUpperCase()))) {
      return;
    }
    try {
      const res = await adminFetch(`/api/admin/languages/${langCode}`, {
        method: "DELETE"
      });
      const data = await res.json();
      if (data.success) {
        setLanguagesList(data.languages);
        setAllTranslations(data.translations);
        if (selectedAdminLanguage === langCode) {
          setSelectedAdminLanguage("es");
        }
        alert(t("alert_lang_deleted_success"));
      } else {
        alert(data.error || t("err_delete_language"));
      }
    } catch (err) {
      console.error("Error deleting language:", err);
      alert(t("network_error"));
    }
  };

  // Sync initial language setting
  useEffect(() => {
    const savedLang = localStorage.getItem("language") || localStorage.getItem("preferred_language");
    
    // Check url search parameter first
    try {
      const urlParams = new URLSearchParams(window.location.search);
      const urlLang = urlParams.get("lang");
      if (urlLang && ["es", "en", "fr"].includes(urlLang)) {
        setCurrentLanguage(urlLang);
        return;
      }
    } catch (e) {}

    if (currentUser && currentUser.language) {
      setCurrentLanguage(currentUser.language);
    } else if (savedLang) {
      setCurrentLanguage(savedLang);
    } else {
      const browserLang = getBrowserLang();
      setCurrentLanguage(browserLang);
      localStorage.setItem("language", browserLang);
      localStorage.setItem("preferred_language", browserLang);
    }
  }, [currentUser]);

  // Support, Suggestions, and Premium Chat States
  const [supportEmail, setSupportEmail] = useState('soporte@auramining.io');
  const [supportSubject, setSupportSubject] = useState('');
  const [supportMessage, setSupportMessage] = useState('');
  const [isSendingSupport, setIsSendingSupport] = useState(false);
  const [supportStatus, setSupportStatus] = useState<{ type: 'idle' | 'success' | 'error', message: string }>({ type: 'idle', message: '' });

  const [suggestionText, setSuggestionText] = useState('');
  const [isSendingSuggestion, setIsSendingSuggestion] = useState(false);
  const [suggestionStatus, setSuggestionStatus] = useState<{ type: 'idle' | 'success' | 'error', message: string }>({ type: 'idle', message: '' });

  // Premium Chat States (Preloaded with greeting)
  const [chatMessages, setChatMessages] = useState<Array<{ sender: 'user' | 'assistant', text: string, timestamp: string }>>([
    { sender: 'assistant', text: t("ai_support_welcome_message"), timestamp: new Date().toLocaleTimeString() }
  ]);
  const [currentChatMessage, setCurrentChatMessage] = useState('');
  const [isTypingChat, setIsTypingChat] = useState(false);

  // Admin lists for suggestions & support messages
  const [adminSuggestions, setAdminSuggestions] = useState<Array<{ id: string, userId: string, userName: string, userEmail: string, text: string, createdAt: string }>>([]);
  const [adminSupportMessages, setAdminSupportMessages] = useState<Array<{ id: string, userId: string, userName: string, userEmail: string, subject: string, message: string, createdAt: string, status: string }>>([]);
  const [newSupportEmailInput, setNewSupportEmailInput] = useState('');
  const [isUpdatingSupportEmail, setIsUpdatingSupportEmail] = useState(false);

  const changeUserTab = (newTab: typeof userTab) => {
    setUserTabHistory(prev => [...prev, userTab]);
    setUserTab(newTab);
  };

  const handleBackUserTab = () => {
    if (userTabHistory.length > 0) {
      const prevTab = userTabHistory[userTabHistory.length - 1];
      setUserTabHistory(prev => prev.slice(0, -1));
      setUserTab(prevTab as any);
    } else {
      setUserTab('overview');
    }
  };

  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState<boolean>(false);
  const [adminToken, setAdminToken] = useState<string | null>(null);

  // Sincronizador Dinámico de Título de Pestaña del Navegador
  useEffect(() => {
    switch (currentView) {
      case 'register':
        document.title = "AURA MINING | " + t("nav_register");
        break;
      case 'admin-login':
      case 'user-login':
        document.title = "AURA MINING | " + t("nav_login");
        break;
      case 'admin-dashboard':
        document.title = "AURA MINING | " + t("nav_admin");
        break;
      case 'user-dashboard':
        document.title = "AURA MINING | " + t("tab_overview");
        break;
      default:
        document.title = "AURA MINING";
    }
  }, [currentView]);



  // Coinbase Conversion Form States
  const [convertType, setConvertType] = useState<'buy_hashrate' | 'mined_to_usd' | 'usd_to_mined'>('buy_hashrate');
  const [convertAmount, setConvertAmount] = useState('');
  const [isConverting, setIsConverting] = useState(false);
  const [convertStatus, setConvertStatus] = useState<{ type: 'idle' | 'success' | 'error', message: string }>({ type: 'idle', message: '' });

  // Deep User Editing States
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [editUserName, setEditUserName] = useState("");
  const [editUserEmail, setEditUserEmail] = useState("");
  const [editUserPhone, setEditUserPhone] = useState("");
  const [editUserPassword, setEditUserPassword] = useState("");
  const [editUserBalance, setEditUserBalance] = useState("");
  const [editUserHashrate, setEditUserHashrate] = useState("");
  const [editUserMinedBalance, setEditUserMinedBalance] = useState("");
  const [editUserMiningActive, setEditUserMiningActive] = useState(true);
  const [editUserRole, setEditUserRole] = useState("user");
  const [editUserError, setEditUserError] = useState("");
  const [isSavingUser, setIsSavingUser] = useState(false);

  // User Management Extension States
  const [userSearchQuery, setUserSearchQuery] = useState("");
  const [deletingUser, setDeletingUser] = useState<User | null>(null);
  const [deleteConfirmStep, setDeleteConfirmStep] = useState(0); // 0 = closed, 1 = first confirmation, 2 = second confirmation
  const [isDeletingUser, setIsDeletingUser] = useState(false);
  const [isBlockingUser, setIsBlockingUser] = useState<string | null>(null);

  // Injected logs form states
  const [injectLogAction, setInjectLogAction] = useState("");
  const [injectLogDetails, setInjectLogDetails] = useState("");
  const [injectLogType, setInjectLogType] = useState<'success' | 'error' | 'info' | 'warning'>('info');
  const [isInjectingLog, setIsInjectingLog] = useState(false);

  // ASIC network speed multipliers
  const [isTriggeringNetworkBoost, setIsTriggeringNetworkBoost] = useState(false);
  const [boostMultiplier, setBoostMultiplier] = useState("1.5");

  // Stats State
  const [stats, setStats] = useState({
    totalUsers: 0,
    activeCodesCount: 0,
    totalUsesCount: 0,
    expiredCodesCount: 0
  });

  // Data States
  const [codes, setCodes] = useState<InviteCode[]>([]);
  const [activationCodes, setActivationCodes] = useState<any[]>([]);
  const [showCreateActivationModal, setShowCreateActivationModal] = useState(false);
  const [showEditActivationModal, setShowEditActivationModal] = useState(false);
  const [selectedActivationCode, setSelectedActivationCode] = useState<any | null>(null);
  const [newActivationCodeForm, setNewActivationCodeForm] = useState({ code: "", planLevel: "bronze" });
  const [editActivationCodeForm, setEditActivationCodeForm] = useState({ id: "", code: "", planLevel: "bronze", status: "active" });

  const [buyPlanModalOpen, setBuyPlanModalOpen] = useState(false);
  const [selectedBuyPlan, setSelectedBuyPlan] = useState<VipPlan | null>(null);
  const [activationCodeInput, setActivationCodeInput] = useState("");
  const [activationStatus, setActivationStatus] = useState<{ type: 'idle' | 'loading' | 'success' | 'error', message: string }>({ type: 'idle', message: "" });

  const [users, setUsers] = useState<User[]>([]);
  const [logs, setLogs] = useState<SystemLog[]>([]);

  // Search & Filters for codes
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [sortBy, setSortBy] = useState<'date' | 'uses' | 'code'>('date');

  // Registration Form State
  const [registerForm, setRegisterForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
    code: ""
  });
  const [registerStatus, setRegisterStatus] = useState<{
    type: 'success' | 'error' | 'idle' | 'checking' | 'verified';
    message: string;
  }>({ type: 'idle', message: "" });

  // P2P Transfer State
  const [transferRecipientEmail, setTransferRecipientEmail] = useState("");
  const [transferAmount, setTransferAmount] = useState("");
  const [transferStatus, setTransferStatus] = useState<{
    type: 'idle' | 'success' | 'error' | 'loading';
    message: string;
  }>({ type: 'idle', message: "" });

  // Cloud Mining State
  const [liveMinedBalance, setLiveMinedBalance] = useState(0);
  const [isClaimingMining, setIsClaimingMining] = useState(false);
  const [isTogglingMining, setIsTogglingMining] = useState(false);
  const [verifiedCodeDetails, setVerifiedCodeDetails] = useState<{
    code: string;
    description: string;
    usesRemaining: number;
    expiresAt: string | null;
  } | null>(null);

  // Admin Login State
  const [adminPassword, setAdminPassword] = useState("");
  const [loginError, setLoginError] = useState("");

  // Modals & Forms State
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDuplicateModal, setShowDuplicateModal] = useState(false);
  const [showUserDetailModal, setShowUserDetailModal] = useState<InviteCode | null>(null);

  // Create Code Form State
  const [newCodeForm, setNewCodeForm] = useState({
    code: "",
    description: "",
    expiresAt: "",
    maxUses: "1",
    referredUserId: ""
  });

  // Edit Code Form State
  const [editCodeForm, setEditCodeForm] = useState<InviteCode | null>(null);

  // Elite security validation state
  const [isScanning, setIsScanning] = useState(false);

  // Duplicate Code Form State
  const [duplicateCodeForm, setDuplicateCodeForm] = useState({
    originalCode: "",
    newCode: ""
  });

  // Admin Security Form State
  const [passwordChange, setPasswordChange] = useState({
    currentPassword: "",
    newPassword: "",
    status: { type: 'idle' as 'idle' | 'success' | 'error', message: "" }
  });

  // Copy success animation state (code -> bool)
  const [copiedCodes, setCopiedCodes] = useState<{ [key: string]: boolean }>({});

  // Balance Adjustment Modal State
  const [balanceModalUser, setBalanceModalUser] = useState<User | null>(null);
  const [balanceAmount, setBalanceAmount] = useState<string>("");
  const [balanceAction, setBalanceAction] = useState<'add' | 'subtract' | 'set'>('add');
  const [isUpdatingBalance, setIsUpdatingBalance] = useState<boolean>(false);
  const [balanceError, setBalanceError] = useState<string>("");

  // User Authentication & Dashboard States
  const [userEmail, setUserEmail] = useState("");
  const [userPassword, setUserPassword] = useState("");
  const [userLoginError, setUserLoginError] = useState("");
  const [isLoggingInUser, setIsLoggingInUser] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  // Real-time Crypto Statistics State
  interface CryptoStats {
    prices: {
      BTC: number;
      BTC_change: number;
      ETH: number;
      ETH_change: number;
      USDT: number;
      USDT_change: number;
      SOL: number;
      SOL_change: number;
    };
    difficulty: string;
    globalHashrate: string;
    nextHalvingBlock: number;
  }
  const [cryptoStats, setCryptoStats] = useState<CryptoStats | null>(null);
  const [isFetchingCrypto, setIsFetchingCrypto] = useState(false);

  // Dynamic Payment Settings State
  interface PaymentSettings {
    qrCode: string;
    walletAddress: string;
    walletName: string;
    networkUsed: string;
    currency: string;
    instructions: string;
  }
  const [paymentSettings, setPaymentSettings] = useState<PaymentSettings | null>(null);
  const [isFetchingPaymentSettings, setIsFetchingPaymentSettings] = useState(false);
  const [isSavingPaymentSettings, setIsSavingPaymentSettings] = useState(false);
  const [paymentSettingsError, setPaymentSettingsError] = useState("");
  const [paymentSettingsSuccess, setPaymentSettingsSuccess] = useState("");

  // Global Profitability Settings State
  const [profitabilitySettings, setProfitabilitySettings] = useState<ProfitabilitySettings>({
    valuePerTh: 0.031,
    dailyProfitability: 1.0,
    monthlyProfitability: 30.0,
    platformFee: 2.0,
    difficultyAdjustment: 1.0,
    blockReward: 3.125,
    displayCurrency: "USD"
  });
  const [isFetchingProfitability, setIsFetchingProfitability] = useState(false);

  const [formQrCode, setFormQrCode] = useState("");
  const [formWalletAddress, setFormWalletAddress] = useState("");
  const [formWalletName, setFormWalletName] = useState("");
  const [formNetworkUsed, setFormNetworkUsed] = useState("");
  const [formCurrency, setFormCurrency] = useState("");
  const [formInstructions, setFormInstructions] = useState("");

  useEffect(() => {
    if (paymentSettings) {
      setFormQrCode(paymentSettings.qrCode || "");
      setFormWalletAddress(paymentSettings.walletAddress || "");
      setFormWalletName(paymentSettings.walletName || "");
      setFormNetworkUsed(paymentSettings.networkUsed || "");
      setFormCurrency(paymentSettings.currency || "");
      setFormInstructions(paymentSettings.instructions || "");
    }
  }, [paymentSettings]);

  // Notifications, Announcements and Smart Assistant States
  const [activeAnnouncements, setActiveAnnouncements] = useState<Announcement[]>([]);
  const [allAnnouncements, setAllAnnouncements] = useState<Announcement[]>([]);
  const [readAnnouncements, setReadAnnouncements] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem("aura_read_announcements");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [showNotificationsDropdown, setShowNotificationsDropdown] = useState(false);
  const [isFetchingAnnouncements, setIsFetchingAnnouncements] = useState(false);

  // Push notifications states
  const [pushPermission, setPushPermission] = useState<NotificationPermission>(() => {
    if (typeof window !== "undefined" && "Notification" in window) {
      return Notification.permission;
    }
    return "default";
  });
  const seenAnnouncementsRef = useRef<string[]>([]);

  // Assistant Chat States
  const [showAssistant, setShowAssistant] = useState(false);
  const [assistantInput, setAssistantInput] = useState("");
  const [isAssistantTyping, setIsAssistantTyping] = useState(false);
  const [aiConversations, setAiConversations] = useState<any[]>([]);
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);
  const [isFetchingConversations, setIsFetchingConversations] = useState(false);
  const [isFetchingMessages, setIsFetchingMessages] = useState(false);
  const [assistantMessages, setAssistantMessages] = useState<{
    id: string;
    text: string;
    sender: 'user' | 'assistant';
    timestamp: string;
  }[]>([
    {
      id: "init",
      text: t("chat_welcome_message"),
      sender: "assistant",
      timestamp: new Date().toISOString()
    }
  ]);

  // Synchronize dynamic welcome messages on language change
  useEffect(() => {
    setChatMessages(prev => 
      prev.map((msg, index) => {
        if (index === 0 && msg.sender === 'assistant') {
          return { ...msg, text: t("ai_support_welcome_message") };
        }
        return msg;
      })
    );
    setAssistantMessages(prev => 
      prev.map(msg => {
        if (msg.id === 'init' && msg.sender === 'assistant') {
          return { ...msg, text: t("chat_welcome_message") };
        }
        return msg;
      })
    );
  }, [currentLanguage, allTranslations]);

  // Admin Announcement Form States
  const [announcementForm, setAnnouncementForm] = useState<{
    id?: string;
    title: string;
    message: string;
    priority: 'normal' | 'important' | 'urgent';
    active: boolean;
  }>({
    title: "",
    message: "",
    priority: "normal",
    active: true
  });
  const [isSavingAnnouncement, setIsSavingAnnouncement] = useState(false);
  const [announcementError, setAnnouncementError] = useState("");
  const [announcementSuccess, setAnnouncementSuccess] = useState("");
  const [isEditingAnnouncement, setIsEditingAnnouncement] = useState(false);

  // Luxury Deposit Modal & Package Configuration
  const [showDepositModal, setShowDepositModal] = useState(false);
  const [selectedDepositPackage, setSelectedDepositPackage] = useState<{price: number, hashrate: number} | null>(null);
  const [selectedDepositCrypto, setSelectedDepositCrypto] = useState<'BTC' | 'USDT' | 'ETH'>('BTC');
  const [isVerifyingDeposit, setIsVerifyingDeposit] = useState(false);
  const [depositStep, setDepositStep] = useState<'selection' | 'checkout' | 'verifying' | 'success'>('selection');
  const [depositTxHash, setDepositTxHash] = useState("");
  const [verificationProgress, setVerificationProgress] = useState(0);

  // ---------------------------------------------------------------------------
  // SIDE EFFECTS & FETCHES
  // ---------------------------------------------------------------------------
  
  // Auto-fill browser and device information
  const getClientMetadata = () => {
    const ua = navigator.userAgent;
    let device = "Desktop";
    if (/Mobi|Android|iPhone|iPad/i.test(ua)) {
      device = "Mobile";
    } else if (/Tablet/i.test(ua)) {
      device = "Tablet";
    }

    let browser = "Desconocido";
    if (ua.indexOf("Chrome") > -1) browser = "Chrome";
    else if (ua.indexOf("Safari") > -1) browser = "Safari";
    else if (ua.indexOf("Firefox") > -1) browser = "Firefox";
    else if (ua.indexOf("MSIE") > -1 || !!(document as any).documentMode) browser = "IE";
    else if (ua.indexOf("Edge") > -1) browser = "Edge";

    return { device, browser };
  };

  // Centralized helper for administrative requests to inject adminToken/authorization
  const adminFetch = async (url: string, options: RequestInit = {}) => {
    const token = adminToken || localStorage.getItem("aura_admin_token");
    const headers = {
      ...(options.headers || {}),
    } as Record<string, string>;

    if (token) {
      headers["x-admin-token"] = token;
      headers["Authorization"] = `Bearer ${token}`;
    }

    return fetch(url, {
      ...options,
      headers,
    });
  };

  // Fetch admin dashboard details
  const fetchAdminData = async () => {
    try {
      const [codesRes, usersRes, logsRes, statsRes, annRes, sugRes, supRes, actRes] = await Promise.all([
        adminFetch("/api/admin/codes"),
        adminFetch("/api/admin/users"),
        adminFetch("/api/admin/logs"),
        adminFetch("/api/admin/stats"),
        adminFetch("/api/admin/announcements"),
        adminFetch("/api/admin/suggestions"),
        adminFetch("/api/admin/support-messages"),
        adminFetch("/api/admin/activation-codes")
      ]);

      if (codesRes.ok && usersRes.ok && logsRes.ok && statsRes.ok) {
        const codesData = await codesRes.json();
        const usersData = await usersRes.json();
        const logsData = await logsRes.json();
        const statsData = await statsRes.json();
        const annData = annRes && annRes.ok ? await annRes.json() : { success: true, announcements: [] };
        const sugData = sugRes && sugRes.ok ? await sugRes.json() : { success: true, suggestions: [] };
        const supData = supRes && supRes.ok ? await supRes.json() : { success: true, supportMessages: [] };
        const actData = actRes && actRes.ok ? await actRes.json() : [];

        setCodes(codesData);
        setUsers(usersData);
        setLogs(logsData);
        setStats(statsData);
        setActivationCodes(actData);
        if (annData.success) {
          setAllAnnouncements(annData.announcements);
        }
        if (sugData.success) {
          setAdminSuggestions(sugData.suggestions);
        }
        if (supData.success) {
          setAdminSupportMessages(supData.supportMessages);
        }
      }
    } catch (err) {
      console.error("Error fetching admin data:", err);
    }
  };

  // Keep admin dashboard updated periodically
  useEffect(() => {
    if (isAdminAuthenticated) {
      fetchAdminData();
      const interval = setInterval(fetchAdminData, 8000);
      return () => clearInterval(interval);
    }
  }, [isAdminAuthenticated]);

  // Listen for secret #admin, #AuraAdmin, or #aura-admin hash navigation to open admin view
  useEffect(() => {
    const checkHash = () => {
      const hash = window.location.hash.toLowerCase();
      if (hash === '#admin' || hash === '#auraadmin' || hash === '#aura-admin') {
        if (isAdminAuthenticated) {
          setCurrentView('admin-dashboard');
        } else {
          setCurrentView('admin-login');
        }
        // Clear hash to keep URL pristine
        window.history.replaceState(null, "", window.location.pathname + window.location.search);
      }
    };

    checkHash();
    window.addEventListener('hashchange', checkHash);
    return () => window.removeEventListener('hashchange', checkHash);
  }, [isAdminAuthenticated]);



  // Fetch latest authenticated user profile
  const fetchUserProfile = async () => {
    try {
      const headers: Record<string, string> = {
        "Content-Type": "application/json"
      };
      
      if (supabase) {
        try {
          const { data: { session } } = await supabase.auth.getSession();
          if (session?.access_token) {
            headers["Authorization"] = `Bearer ${session.access_token}`;
          }
        } catch (se) {
          console.warn("[AUTH] Error getting session for fetchUserProfile:", se);
        }
      }
      
      const savedUser = localStorage.getItem("aura_user");
      if (savedUser) {
        try {
          const parsed = JSON.parse(savedUser);
          if (parsed?.id) {
            headers["X-User-Id"] = parsed.id;
          }
        } catch (e) {}
      }

      const res = await fetch("/api/user/profile", { headers });
      const data = await res.json();
      if (res.ok && data.success && data.user) {
        setCurrentUser(data.user);
        localStorage.setItem("aura_user", JSON.stringify(data.user));
      }
    } catch (err) {
      console.error("Error updating user profile from cloud:", err);
    }
  };

  // Fetch list of conversations for active user
  const fetchAiConversations = async () => {
    setIsFetchingConversations(true);
    try {
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      if (supabase) {
        try {
          const { data: { session } } = await supabase.auth.getSession();
          if (session?.access_token) headers["Authorization"] = `Bearer ${session.access_token}`;
        } catch (e) {}
      }
      const savedUser = localStorage.getItem("aura_user");
      if (savedUser) {
        try {
          const parsed = JSON.parse(savedUser);
          if (parsed?.id) headers["X-User-Id"] = parsed.id;
        } catch (e) {}
      }

      const res = await fetch("/api/user/ai-conversations", { headers });
      const data = await res.json();
      if (res.ok && data.success) {
        setAiConversations(data.conversations || []);
      }
    } catch (err) {
      console.error("Error fetching AI conversations:", err);
    } finally {
      setIsFetchingConversations(false);
    }
  };

  // Fetch messages for a specific conversation thread
  const fetchConversationMessages = async (convId: string) => {
    setIsFetchingMessages(true);
    try {
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      if (supabase) {
        try {
          const { data: { session } } = await supabase.auth.getSession();
          if (session?.access_token) headers["Authorization"] = `Bearer ${session.access_token}`;
        } catch (e) {}
      }
      const savedUser = localStorage.getItem("aura_user");
      if (savedUser) {
        try {
          const parsed = JSON.parse(savedUser);
          if (parsed?.id) headers["X-User-Id"] = parsed.id;
        } catch (e) {}
      }

      const res = await fetch(`/api/user/ai-conversations/${convId}/messages`, { headers });
      const data = await res.json();
      if (res.ok && data.success) {
        setAssistantMessages(data.messages || []);
        setActiveConversationId(convId);
      }
    } catch (err) {
      console.error("Error fetching conversation messages:", err);
    } finally {
      setIsFetchingMessages(false);
    }
  };

  // Create a brand new conversation thread
  const createNewConversation = async (title?: string) => {
    try {
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      if (supabase) {
        try {
          const { data: { session } } = await supabase.auth.getSession();
          if (session?.access_token) headers["Authorization"] = `Bearer ${session.access_token}`;
        } catch (e) {}
      }
      const savedUser = localStorage.getItem("aura_user");
      if (savedUser) {
        try {
          const parsed = JSON.parse(savedUser);
          if (parsed?.id) headers["X-User-Id"] = parsed.id;
        } catch (e) {}
      }

      const res = await fetch("/api/user/ai-conversations", {
        method: "POST",
        headers,
        body: JSON.stringify({ title: title || `Consulta ${new Date().toLocaleDateString()}` })
      });
      const data = await res.json();
      if (res.ok && data.success && data.conversation) {
        setAiConversations(prev => [data.conversation, ...prev]);
        setActiveConversationId(data.conversation.id);
        setAssistantMessages([]); // Reset messages for new conversation
        return data.conversation.id;
      }
    } catch (err) {
      console.error("Error creating new AI conversation:", err);
    }
    return null;
  };

  // Fetch real-time cryptocurrency metrics from backend proxy
  const fetchCryptoData = async () => {
    setIsFetchingCrypto(true);
    try {
      const res = await fetch("/api/crypto-stats");
      const data = await res.json();
      if (res.ok && data.success) {
        setCryptoStats(data);
      }
    } catch (err) {
      console.error("Error fetching crypto statistics:", err);
    } finally {
      setIsFetchingCrypto(false);
    }
  };

  // Fetch payment settings from backend
  const fetchPaymentSettings = async () => {
    setIsFetchingPaymentSettings(true);
    try {
      const res = await fetch("/api/payment-settings");
      const data = await res.json();
      if (res.ok && data.success) {
        setPaymentSettings(data.paymentSettings);
      }
    } catch (err) {
      console.error("Error fetching payment settings:", err);
    } finally {
      setIsFetchingPaymentSettings(false);
    }
  };

  // Fetch profitability settings from backend
  const fetchProfitabilitySettings = async () => {
    setIsFetchingProfitability(true);
    try {
      const res = await fetch("/api/profitability-settings");
      const data = await res.json();
      if (res.ok && data.success) {
        setProfitabilitySettings(data.profitabilitySettings);
      }
    } catch (err) {
      console.error("Error fetching profitability settings:", err);
    } finally {
      setIsFetchingProfitability(false);
    }
  };

  // Fetch active announcements from backend
  const fetchActiveAnnouncements = async () => {
    setIsFetchingAnnouncements(true);
    try {
      const res = await fetch("/api/announcements");
      const data = await res.json();
      if (res.ok && data.success) {
        setActiveAnnouncements(data.announcements);
      }
    } catch (err) {
      console.error("Error fetching active announcements:", err);
    } finally {
      setIsFetchingAnnouncements(false);
    }
  };

  // Fetch support email from backend settings
  const fetchSupportEmail = async () => {
    try {
      const res = await fetch("/api/settings/support-email");
      const data = await res.json();
      if (res.ok && data.success) {
        setSupportEmail(data.supportEmail);
        setNewSupportEmailInput(data.supportEmail);
      }
    } catch (err) {
      console.error("Error fetching support email:", err);
    }
  };

  // Load active sessions on mount and poll cryptocurrency metrics
  useEffect(() => {
    const savedToken = localStorage.getItem("aura_admin_token");
    const savedUser = localStorage.getItem("aura_user");

    if (savedToken) {
      setIsAdminAuthenticated(true);
      setAdminToken(savedToken);
      setCurrentView("admin-dashboard");
    } else if (savedUser) {
      try {
        const parsed = JSON.parse(savedUser);
        setCurrentUser(parsed);
        setCurrentView("user-dashboard");
        fetchUserProfile();
      } catch (e) {}
    }

    // Initial fetch of real-time crypto markets and payment settings
    fetchCryptoData();
    fetchPaymentSettings();
    fetchProfitabilitySettings();
    fetchActiveAnnouncements();
    fetchSupportEmail();
    const interval = setInterval(fetchCryptoData, 12000);
    return () => clearInterval(interval);
  }, []);

  // Push Notifications Permission Requester
  const requestPushPermission = async () => {
    if (!("Notification" in window)) {
      console.warn(t("err_browser_notifications"));
      return;
    }
    try {
      const permission = await Notification.requestPermission();
      setPushPermission(permission);
      if (permission === "granted") {
        new Notification("Aura Mining • Alertas Activas 🔔", {
          body: t("notification_body_desc"),
          icon: "https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=AuraMining"
        });
      }
    } catch (err) {
      console.error("Error al solicitar permisos de notificación:", err);
    }
  };

  // Auto-request push notifications permission on dashboard entry
  useEffect(() => {
    if (currentUser && currentView === "user-dashboard") {
      if ("Notification" in window && Notification.permission === "default") {
        requestPushPermission();
      }
    }
  }, [currentUser?.id, currentView]);

  // Trigger desktop notifications for new announcements
  useEffect(() => {
    if (activeAnnouncements.length > 0) {
      if (seenAnnouncementsRef.current.length === 0) {
        // First load: mark all existing as seen so we don't spam the user
        seenAnnouncementsRef.current = activeAnnouncements.map(a => a.id);
      } else {
        const newAnns = activeAnnouncements.filter(a => !seenAnnouncementsRef.current.includes(a.id));
        if (newAnns.length > 0) {
          newAnns.forEach(ann => {
            if ("Notification" in window && Notification.permission === "granted") {
              try {
                new Notification(ann.title, {
                  body: ann.message,
                  icon: "https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=Aura"
                });
              } catch (err) {
                console.error("Error displaying notification:", err);
              }
            }
          });
          seenAnnouncementsRef.current = [
            ...seenAnnouncementsRef.current,
            ...newAnns.map(a => a.id)
          ];
        }
      }
    }
  }, [activeAnnouncements]);

  // Poll user profile when logged in to guarantee cloud balance synchronicity
  useEffect(() => {
    if (currentUser && currentView === 'user-dashboard') {
      const userInterval = setInterval(() => {
        fetchUserProfile();
        fetchActiveAnnouncements();
      }, 10000);
      return () => clearInterval(userInterval);
    }
  }, [currentUser?.id, currentView]);

  // Real-time Cloud Mining Clock Synchronizer
  useEffect(() => {
    if (currentView !== 'user-dashboard' || !currentUser) {
      return;
    }

    const calculateLiveEarnings = () => {
      // If no plan is active or hashrate is 0, earnings are locked to 0
      if (!currentUser.planActive || (currentUser.hashrate || 0) <= 0) {
        setLiveMinedBalance(0);
        return;
      }

      // If mining is paused, earnings are frozen at the saved minedBalance
      if (currentUser.miningActive === false) {
        setLiveMinedBalance(currentUser.minedBalance || 0);
        return;
      }

      const now = new Date();
      const lastUpdate = currentUser.lastMiningUpdate 
        ? new Date(currentUser.lastMiningUpdate) 
        : new Date(currentUser.registrationDate || now);
      
      const elapsedSeconds = Math.max(0, (now.getTime() - lastUpdate.getTime()) / 1000);
      const hashrate = currentUser.hashrate || 0;
      
      const valuePerTh = profitabilitySettings?.valuePerTh ?? 0.031;
      const blockReward = profitabilitySettings?.blockReward ?? 3.125;
      const difficultyAdjustment = profitabilitySettings?.difficultyAdjustment ?? 1.0;
      const platformFee = profitabilitySettings?.platformFee ?? 2.0;
      const dailyProfitability = profitabilitySettings?.dailyProfitability ?? 1.0;
      
      const progressiveFactor = hashrate * hashrate * 0.000018;
      const baseReward = (hashrate * valuePerTh + progressiveFactor);
      const dailyEarning = baseReward * (blockReward / 3.125) / (difficultyAdjustment || 1.0) * (1 - platformFee / 100) * dailyProfitability * 1.06 * 1.14;
      
      const earningsPerHour = dailyEarning / 24;
      const earningsPerSecond = earningsPerHour / 3600;
      const sessionEarnings = elapsedSeconds * earningsPerSecond;
      
      const totalLive = (currentUser.minedBalance || 0) + sessionEarnings;
      setLiveMinedBalance(totalLive);
    };

    // Calculate immediately
    calculateLiveEarnings();

    // Run clock loop every 200ms for ultra-responsive ticking effect
    const interval = setInterval(calculateLiveEarnings, 200);
    return () => clearInterval(interval);
  }, [currentUser, currentView]);

  // Claim Mining Earnings
  const handleClaimMining = async () => {
    if (!currentUser) return;
    setIsClaimingMining(true);
    try {
      const res = await fetch("/api/user/claim-mining", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: currentUser.id })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        const updatedUser = {
          ...currentUser,
          balance: data.balance,
          minedBalance: 0,
          lastMiningUpdate: data.user.lastMiningUpdate
        };
        setCurrentUser(updatedUser);
        localStorage.setItem("aura_user", JSON.stringify(updatedUser));
        setLiveMinedBalance(0);
      } else {
        alert(data.error || t("alert_claim_error"));
      }
    } catch (err) {
      console.error("Error claiming mining:", err);
    } finally {
      setIsClaimingMining(false);
    }
  };

  // Toggle Mining State (Play / Pause)
  const handleToggleMining = async () => {
    if (!currentUser) return;
    const nextState = !currentUser.miningActive;
    setIsTogglingMining(true);
    try {
      const res = await fetch("/api/user/toggle-mining", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: currentUser.id, active: nextState })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        const updatedUser = {
          ...currentUser,
          miningActive: data.miningActive,
          minedBalance: data.minedBalance,
          lastMiningUpdate: data.lastMiningUpdate
        };
        setCurrentUser(updatedUser);
        localStorage.setItem("aura_user", JSON.stringify(updatedUser));
      } else {
        alert(data.error || t("err_toggle_miner"));
      }
    } catch (err) {
      console.error("Error toggling mining:", err);
    } finally {
      setIsTogglingMining(false);
    }
  };

  // P2P Balance Transfer Handler
  const handleP2PTransfer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;

    if (!transferRecipientEmail || !transferAmount) {
      setTransferStatus({ type: 'error', message: t("transfer_status_required_fields") });
      return;
    }

    const amount = parseFloat(transferAmount);
    if (isNaN(amount) || amount <= 0) {
      setTransferStatus({ type: 'error', message: t("transfer_status_invalid_amount") });
      return;
    }

    if (currentUser.balance < amount) {
      setTransferStatus({ type: 'error', message: t("transfer_status_insufficient_balance") });
      return;
    }

    if (transferRecipientEmail.trim().toLowerCase() === currentUser.email.toLowerCase()) {
      setTransferStatus({ type: 'error', message: t("transfer_status_self_transfer") });
      return;
    }

    setTransferStatus({ type: 'loading', message: t("processing_secure_transfer") });

    try {
      const res = await fetch("/api/user/transfer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          senderId: currentUser.id,
          recipientEmail: transferRecipientEmail,
          amount
        })
      });
      const data = await res.json();

      if (res.ok && data.success) {
        setTransferStatus({
          type: 'success',
          message: t("transfer_status_success").replace("${amount}", String(amount)).replace("{email}", transferRecipientEmail)
        });
        
        // Update local user state
        const updatedUser = {
          ...currentUser,
          balance: data.senderBalance
        };
        setCurrentUser(updatedUser);
        localStorage.setItem("aura_user", JSON.stringify(updatedUser));
        
        // Reset form fields
        setTransferRecipientEmail("");
        setTransferAmount("");
      } else {
        setTransferStatus({ type: 'error', message: data.error || t("transfer_status_error") });
      }
    } catch (err) {
      setTransferStatus({ type: 'error', message: t("transfer_server_error") });
    }
  };

  // Handle Coinbase-style Crypto Swap and Hashrate Purchase
  const handleCryptoConvert = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;
    
    const numAmount = Number(convertAmount);
    if (!convertAmount || isNaN(numAmount) || numAmount <= 0) {
      setConvertStatus({ type: 'error', message: t("convert_invalid_amount") });
      return;
    }

    setIsConverting(true);
    setConvertStatus({ type: 'idle', message: '' });

    try {
      const res = await fetch("/api/user/convert", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: currentUser.id, type: convertType, amount: numAmount })
      });
      const data = await res.json();

      if (res.ok && data.success) {
        setConvertStatus({
          type: 'success',
          message: data.message || t("convert_success")
        });
        
        // Update user state globally and locally
        setCurrentUser(data.user);
        localStorage.setItem("aura_user", JSON.stringify(data.user));
        
        // Reset form input
        setConvertAmount("");
      } else {
        setConvertStatus({ type: 'error', message: data.error || t("convert_error") });
      }
    } catch (err) {
      setConvertStatus({ type: 'error', message: t("convert_server_error") });
    } finally {
      setIsConverting(false);
    }
  };

  // Handle User Login
  const handleUserLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userEmail || !userPassword) {
      setUserLoginError(t("login_required_fields"));
      return;
    }

    setIsLoggingInUser(true);
    setUserLoginError("");

    try {
      const res = await fetch("/api/user/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: userEmail, password: userPassword })
      });
      const data = await res.json();

      if (res.ok && data.success) {
        // Direct successful login
        setCurrentUser(data.user);
        localStorage.setItem("aura_user", JSON.stringify(data.user));
        setCurrentView("user-dashboard");
        setUserEmail("");
        setUserPassword("");
      } else {
        setUserLoginError(data.error || t("login_invalid_credentials"));
      }
    } catch (err) {
      setUserLoginError(t("login_server_error"));
    } finally {
      setIsLoggingInUser(false);
    }
  };

  // Handle User Logout
  const handleUserLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem("aura_user");
    setCurrentView("register");
  };

  // Handle Luxury Cryptocurrency Deposit Completion
  const handleVerifyBlockchainDeposit = async () => {
    if (!currentUser || !selectedDepositPackage) return;
    setIsVerifyingDeposit(true);
    setDepositStep('verifying');
    setVerificationProgress(0);

    // Dynamic step progress with telemetry details
    const interval = setInterval(() => {
      setVerificationProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          return 100;
        }
        return prev + Math.floor(Math.random() * 8) + 3;
      });
    }, 150);

    // Wait for the full blockchain confirmation simulation to conclude (around 4.5 seconds)
    await new Promise(resolve => setTimeout(resolve, 4500));
    clearInterval(interval);

    try {
      const res = await fetch("/api/user/deposit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: currentUser.id,
          packagePrice: selectedDepositPackage.price,
          cryptoCurrency: paymentSettings?.currency || "USDT",
          txHash: depositTxHash || "0x" + Array.from({length: 40}, () => Math.floor(Math.random()*16).toString(16)).join("")
        })
      });
      const data = await res.json();

      if (res.ok && data.success) {
        const updatedUser = { ...currentUser, balance: data.balance, hashrate: data.hashrate };
        setCurrentUser(updatedUser);
        localStorage.setItem("aura_user", JSON.stringify(updatedUser));
        setDepositStep('success');
      } else {
        alert(data.error || t("alert_deposit_error"));
        setDepositStep('checkout');
      }
    } catch (err) {
      alert(t("network_error"));
      setDepositStep('checkout');
    } finally {
      setIsVerifyingDeposit(false);
    }
  };

  // ---------------------------------------------------------------------------
  // USER ACTIONS
  // ---------------------------------------------------------------------------

  // Copy code utility
  const handleCopyCode = (codeText: string) => {
    navigator.clipboard.writeText(codeText);
    setCopiedCodes(prev => ({ ...prev, [codeText]: true }));
    setTimeout(() => {
      setCopiedCodes(prev => ({ ...prev, [codeText]: false }));
    }, 2000);
  };

  // Validate Invitation Code
  const handleVerifyCode = async () => {
    if (!registerForm.code.trim()) {
      setRegisterStatus({ type: 'error', message: t("register_enter_code") });
      return;
    }

    setIsScanning(true);
    setRegisterStatus({ type: 'checking', message: t("register_checking_message") });
    setVerifiedCodeDetails(null);

    // Simulate scanning for a spectacular high-end sensory feedback
    await new Promise(resolve => setTimeout(resolve, 1500));

    try {
      const res = await fetch("/api/check-code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: registerForm.code.trim() })
      });
      const data = await res.json();

      if (res.ok && data.valid) {
        setRegisterStatus({ type: 'verified', message: t("register_verified_message") });
        setVerifiedCodeDetails(data);
      } else {
        setRegisterStatus({ type: 'error', message: data.error || t("register_invalid_code") });
      }
    } catch (err) {
      setRegisterStatus({ type: 'error', message: t("register_verify_error") });
    } finally {
      setIsScanning(false);
    }
  };

  // Register User
  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!registerForm.name || !registerForm.email || !registerForm.phone || !registerForm.password || !registerForm.confirmPassword || !registerForm.code) {
      setRegisterStatus({ type: 'error', message: t("register_fields_required") });
      return;
    }

    if (registerForm.password !== registerForm.confirmPassword) {
      setRegisterStatus({ type: 'error', message: t("register_passwords_mismatch") });
      return;
    }

    if (registerForm.password.length < 6) {
      setRegisterStatus({ type: 'error', message: t("register_password_min_length") });
      return;
    }

    setRegisterStatus({ type: 'checking', message: t("processing_secure_registration") });

    const clientMeta = getClientMetadata();

    try {
      const res = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...registerForm,
          device: clientMeta.device,
          browser: clientMeta.browser
        })
      });
      const data = await res.json();

      if (res.ok && data.success) {
        setRegisterStatus({
          type: 'success',
          message: t("register_success_msg").replace("{name}", data.user.name)
        });
        // Clear form
        setRegisterForm({
          name: "",
          email: "",
          phone: "",
          password: "",
          confirmPassword: "",
          code: ""
        });
        setVerifiedCodeDetails(null);
      } else {
        setRegisterStatus({ type: 'error', message: data.error || t("register_complete_error") });
      }
    } catch (err) {
      setRegisterStatus({ type: 'error', message: t("register_server_error") });
    }
  };

  // Update User Balance (Add / Subtract / Set Balance)
  const handleUpdateBalance = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!balanceModalUser) return;

    const amount = parseFloat(balanceAmount);
    if (isNaN(amount) || amount < 0) {
      setBalanceError(t("balance_invalid_amount"));
      return;
    }

    setIsUpdatingBalance(true);
    setBalanceError("");

    try {
      const res = await adminFetch(`/api/admin/users/${balanceModalUser.id}/balance`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount, action: balanceAction })
      });
      const data = await res.json();

      if (res.ok && data.success) {
        // Update user locally
        setUsers(prev => prev.map(u => u.id === balanceModalUser.id ? { ...u, balance: data.balance } : u));
        setBalanceModalUser(null);
        setBalanceAmount("");
        // Reload Stats/Logs
        fetchAdminData();
      } else {
        setBalanceError(data.error || t("balance_modify_error"));
      }
    } catch (err) {
      setBalanceError(t("balance_server_error"));
    } finally {
      setIsUpdatingBalance(false);
    }
  };

  // Update Full User Profile, Hashrate, password and state
  const handleUpdateUserProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;

    setIsSavingUser(true);
    setEditUserError("");

    try {
      const res = await adminFetch(`/api/admin/users/${editingUser.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: editUserName,
          email: editUserEmail,
          phone: editUserPhone,
          password: editUserPassword,
          balance: parseFloat(editUserBalance) || 0,
          hashrate: parseFloat(editUserHashrate) || 0,
          minedBalance: parseFloat(editUserMinedBalance) || 0,
          miningActive: editUserMiningActive,
          role: editUserRole
        })
      });
      const data = await res.json();

      if (res.ok && data.success) {
        // Update state locally
        setUsers(prev => prev.map(u => u.id === editingUser.id ? { ...u, ...data.user } : u));
        setEditingUser(null);
        fetchAdminData();
      } else {
        setEditUserError(data.error || t("edit_user_profile_error"));
      }
    } catch (err) {
      setEditUserError(t("edit_user_server_error"));
    } finally {
      setIsSavingUser(false);
    }
  };

  // Toggle Block/Unblock Status of a User
  const handleToggleBlockUser = async (user: User) => {
    setIsBlockingUser(user.id);
    const newRole = user.role === 'blocked' ? 'user' : 'blocked';
    try {
      const res = await adminFetch(`/api/admin/users/${user.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role: newRole })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setUsers(prev => prev.map(u => u.id === user.id ? { ...u, role: newRole } : u));
        if (currentUser && currentUser.id === user.id) {
          // If blocking themselves, sign out
          handleUserLogout();
        }
        fetchAdminData();
      } else {
        alert(data.error || t("err_toggle_user_status"));
      }
    } catch (err) {
      alert(t("network_error"));
    } finally {
      setIsBlockingUser(null);
    }
  };

  // Delete User with confirmation
  const handleDeleteUser = async () => {
    if (!deletingUser) return;
    setIsDeletingUser(true);
    try {
      const res = await adminFetch(`/api/admin/users/${deletingUser.id}`, {
        method: "DELETE"
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setUsers(prev => prev.filter(u => u.id !== deletingUser.id));
        setDeletingUser(null);
        setDeleteConfirmStep(0);
        fetchAdminData();
      } else {
        alert(data.error || t("err_delete_user"));
      }
    } catch (err) {
      alert(t("network_error"));
    } finally {
      setIsDeletingUser(false);
    }
  };

  // Inject Custom Log to system
  const handleInjectLog = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!injectLogAction || !injectLogDetails) return;

    setIsInjectingLog(true);
    try {
      const res = await adminFetch("/api/admin/logs/inject", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: injectLogAction,
          details: injectLogDetails,
          type: injectLogType
        })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setLogs(data.logs);
        setInjectLogAction("");
        setInjectLogDetails("");
      }
    } catch (err) {
      console.error("Error al inyectar log:", err);
    } finally {
      setIsInjectingLog(false);
    }
  };

  // Trigger global ASIC network boost
  const handleTriggerNetworkBoost = async () => {
    setIsTriggeringNetworkBoost(true);
    try {
      const res = await adminFetch("/api/admin/system/network-boost", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ multiplier: parseFloat(boostMultiplier) || 1.5 })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setUsers(data.users);
        fetchAdminData();
      }
    } catch (err) {
      console.error("Error al activar boost de red:", err);
    } finally {
      setIsTriggeringNetworkBoost(false);
    }
  };

  // Admin Login
  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError("");

    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: adminPassword })
      });
      const data = await res.json();

      if (res.ok && data.success) {
        setIsAdminAuthenticated(true);
        setAdminToken(data.token);
        localStorage.setItem("aura_admin_token", data.token);
        setCurrentView("admin-dashboard");
        setAdminPassword("");
        fetchAdminData();
      } else {
        setLoginError(data.error || t("login_invalid_password"));
      }
    } catch (err) {
      setLoginError(t("login_comm_error"));
    }
  };

  // Admin Logout
  const handleAdminLogout = () => {
    setIsAdminAuthenticated(false);
    setAdminToken(null);
    localStorage.removeItem("aura_admin_token");
    setCurrentView("register");
  };

  // ---------------------------------------------------------------------------
  // ADMINISTRATIVE METHODS
  // ---------------------------------------------------------------------------

  // Create Code
  const handleCreateCode = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await adminFetch("/api/admin/codes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newCodeForm)
      });

      if (res.ok) {
        setShowCreateModal(false);
        setNewCodeForm({
          code: "",
          description: "",
          expiresAt: "",
          maxUses: "50",
          referredUserId: ""
        });
        fetchAdminData();
      } else {
        const errData = await res.json();
        alert(t("alert_err_create_code") + errData.error);
      }
    } catch (err) {
      alert(t("network_error"));
    }
  };

  // Edit Code Action
  const handleUpdateCode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editCodeForm) return;

    try {
      const res = await adminFetch(`/api/admin/codes/${editCodeForm.code}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editCodeForm)
      });

      if (res.ok) {
        setShowEditModal(false);
        setEditCodeForm(null);
        fetchAdminData();
      } else {
        const errData = await res.json();
        alert(t("alert_err_update_code") + errData.error);
      }
    } catch (err) {
      alert(t("network_error"));
    }
  };

  // Delete Code Action
  const handleDeleteCode = async (code: string) => {
    if (!confirm(t("confirm_delete_code").replace("{code}", code))) return;

    try {
      const res = await adminFetch(`/api/admin/codes/${code}`, {
        method: "DELETE"
      });

      if (res.ok) {
        fetchAdminData();
      } else {
        const errData = await res.json();
        alert(t("alert_err_delete_code") + errData.error);
      }
    } catch (err) {
      alert(t("network_error"));
    }
  };

  // Toggle Code Status (Active <-> Disabled)
  const handleToggleCodeStatus = async (codeItem: InviteCode) => {
    const newStatus = codeItem.status === "disabled" ? "active" : "disabled";
    try {
      const res = await adminFetch(`/api/admin/codes/${codeItem.code}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus })
      });

      if (res.ok) {
        fetchAdminData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Duplicate Code Action
  const handleDuplicateCodeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await adminFetch("/api/admin/codes/duplicate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          originalCode: duplicateCodeForm.originalCode,
          newCodeName: duplicateCodeForm.newCode
        })
      });

      if (res.ok) {
        setShowDuplicateModal(false);
        setDuplicateCodeForm({ originalCode: "", newCode: "" });
        fetchAdminData();
      } else {
        const errData = await res.json();
        alert(t("alert_err_duplicate_code") + errData.error);
      }
    } catch (err) {
      alert(t("network_error"));
    }
  };

  // Clear Logs Action
  const handleClearLogs = async () => {
    if (!confirm(t("confirm_clear_logs"))) return;
    try {
      const res = await adminFetch("/api/admin/logs/clear", { method: "POST" });
      if (res.ok) {
        fetchAdminData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // ==========================================
  // ACTIVATION CODES CLIENT HANDLERS
  // ==========================================
  const handleCreateActivationCode = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await adminFetch("/api/admin/activation-codes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newActivationCodeForm)
      });
      if (res.ok) {
        setShowCreateActivationModal(false);
        setNewActivationCodeForm({ code: "", planLevel: "bronze" });
        fetchAdminData();
      } else {
        const errData = await res.json();
        alert(t("alert_err_general") + errData.error);
      }
    } catch (err) {
      alert(t("network_error"));
    }
  };

  const handleEditActivationCode = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await adminFetch(`/api/admin/activation-codes/${editActivationCodeForm.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: editActivationCodeForm.code,
          planLevel: editActivationCodeForm.planLevel,
          status: editActivationCodeForm.status
        })
      });
      if (res.ok) {
        setShowEditActivationModal(false);
        fetchAdminData();
      } else {
        const errData = await res.json();
        alert(t("alert_err_general") + errData.error);
      }
    } catch (err) {
      alert(t("network_error"));
    }
  };

  const handleDeleteActivationCode = async (id: string) => {
    if (!confirm(t("confirm_delete_activation_code"))) return;
    try {
      const res = await adminFetch(`/api/admin/activation-codes/${id}`, {
        method: "DELETE"
      });
      if (res.ok) {
        fetchAdminData();
      } else {
        const errData = await res.json();
        alert(t("alert_err_general") + errData.error);
      }
    } catch (err) {
      alert(t("network_error"));
    }
  };

  const handleActivatePlanSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activationCodeInput.trim()) {
      setActivationStatus({ type: 'error', message: t("activation_enter_code") });
      return;
    }

    setActivationStatus({ type: 'loading', message: t("activation_checking_message") });

    try {
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      if (currentUser) {
        headers["x-user-id"] = currentUser.id;
      }

      const res = await fetch("/api/user/activate-plan", {
        method: "POST",
        headers,
        body: JSON.stringify({ code: activationCodeInput.trim() })
      });
      const data = await res.json();

      if (res.ok && data.success) {
        setActivationStatus({
          type: 'success',
          message: t("activation_plan_success").replace("{planName}", data.planName).replace("{hashrate}", String(data.hashrateAdded))
        });
        setActivationCodeInput("");
        if (data.user) {
          setCurrentUser(data.user);
        }
        fetchAdminData();
      } else {
        setActivationStatus({ type: 'error', message: data.error || t("activation_code_invalid") });
      }
    } catch (err) {
      setActivationStatus({ type: 'error', message: t("activation_server_error") });
    }
  };

  // Admin Change Password
  const handleChangePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordChange(prev => ({ ...prev, status: { type: 'idle', message: t("changing_state_msg") } }));

    try {
      const res = await adminFetch("/api/admin/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentPassword: passwordChange.currentPassword,
          newPassword: passwordChange.newPassword
        })
      });
      const data = await res.json();

      if (res.ok) {
        setPasswordChange({
          currentPassword: "",
          newPassword: "",
          status: { type: 'success', message: t("password_changed_success") }
        });
      } else {
        setPasswordChange(prev => ({
          ...prev,
          status: { type: 'error', message: data.error || t("password_change_failed") }
        }));
      }
    } catch (err) {
      setPasswordChange(prev => ({
        ...prev,
        status: { type: 'error', message: t("password_change_server_error") }
      }));
    }
  };

  // Save Payment Settings (Admin only)
  const handleSavePaymentSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingPaymentSettings(true);
    setPaymentSettingsError("");
    setPaymentSettingsSuccess("");

    try {
      const res = await adminFetch("/api/admin/payment-settings", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          qrCode: formQrCode,
          walletAddress: formWalletAddress,
          walletName: formWalletName,
          networkUsed: formNetworkUsed,
          currency: formCurrency,
          instructions: formInstructions
        })
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setPaymentSettings(data.paymentSettings);
        setPaymentSettingsSuccess(t("payment_settings_success_msg"));
        setTimeout(() => setPaymentSettingsSuccess(""), 5000);
      } else {
        setPaymentSettingsError(data.error || t("payment_settings_error_msg"));
      }
    } catch (err) {
      setPaymentSettingsError(t("payment_settings_network_error"));
    } finally {
      setIsSavingPaymentSettings(false);
    }
  };

  // ---------------------------------------------------------------------------
  // ANNOUNCEMENTS & ASSISTANT ACTIONS (CLIENT-SIDE)
  // ---------------------------------------------------------------------------

  // Save or Edit Announcement (Admin only)
  const handleSaveAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!announcementForm.title.trim() || !announcementForm.message.trim()) {
      setAnnouncementError(t("announcement_fields_required"));
      return;
    }

    setIsSavingAnnouncement(true);
    setAnnouncementError("");
    setAnnouncementSuccess("");

    try {
      const res = await adminFetch("/api/admin/announcements", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(announcementForm)
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setAllAnnouncements(data.announcements);
        setAnnouncementSuccess(
          announcementForm.id
            ? t("announcement_updated_success")
            : t("announcement_created_success")
        );
        // Reset form
        setAnnouncementForm({
          title: "",
          message: "",
          priority: "normal",
          active: true
        });
        setIsEditingAnnouncement(false);
        // Refresh active announcements for user-side concurrently
        fetchActiveAnnouncements();
        setTimeout(() => setAnnouncementSuccess(""), 4000);
      } else {
        setAnnouncementError(data.error || t("announcement_error"));
      }
    } catch (err) {
      setAnnouncementError(t("announcement_conn_error"));
    } finally {
      setIsSavingAnnouncement(false);
    }
  };

  // Toggle Announcement Active status (Admin only)
  const handleToggleAnnouncement = async (id: string) => {
    try {
      const res = await adminFetch("/api/admin/announcements/toggle", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ id })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setAllAnnouncements(data.announcements);
        fetchActiveAnnouncements();
      }
    } catch (err) {
      console.error("Error toggling announcement:", err);
    }
  };

  // Delete Announcement (Admin only)
  const handleDeleteAnnouncement = async (id: string) => {
    if (!window.confirm(t("confirm_delete_announcement"))) {
      return;
    }
    try {
      const res = await adminFetch(`/api/admin/announcements/${id}`, {
        method: "DELETE"
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setAllAnnouncements(data.announcements);
        fetchActiveAnnouncements();
      }
    } catch (err) {
      console.error("Error deleting announcement:", err);
    }
  };

  // Mark an Announcement as Read (User only)
  const handleMarkAsRead = (id: string) => {
    setReadAnnouncements(prev => {
      if (prev.includes(id)) return prev;
      const next = [...prev, id];
      localStorage.setItem("aura_read_announcements", JSON.stringify(next));
      return next;
    });
  };

  // Mark all Active Announcements as Read (User only)
  const handleMarkAllAsRead = () => {
    const allIds = activeAnnouncements.map(a => a.id);
    setReadAnnouncements(allIds);
    localStorage.setItem("aura_read_announcements", JSON.stringify(allIds));
  };

  // Support Message Submission
  const handleSendSupportMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supportSubject.trim() || !supportMessage.trim()) {
      setSupportStatus({ type: 'error', message: t("support_required_fields") });
      return;
    }
    setIsSendingSupport(true);
    setSupportStatus({ type: 'idle', message: '' });
    try {
      const res = await fetch("/api/support/message", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${currentUser?.id}`,
          "x-user-id": currentUser?.id || ""
        },
        body: JSON.stringify({ subject: supportSubject, message: supportMessage })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setSupportStatus({ type: 'success', message: data.message });
        setSupportSubject('');
        setSupportMessage('');
      } else {
        setSupportStatus({ type: 'error', message: data.error || t("support_send_failed") });
      }
    } catch (err) {
      console.error("Error sending support message:", err);
      setSupportStatus({ type: 'error', message: t("network_error") });
    } finally {
      setIsSendingSupport(false);
    }
  };

  // Suggestion Submission
  const handleSendSuggestion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!suggestionText.trim() || suggestionText.trim().length < 5) {
      setSuggestionStatus({ type: 'error', message: t("suggestion_min_length") });
      return;
    }
    setIsSendingSuggestion(true);
    setSuggestionStatus({ type: 'idle', message: '' });
    try {
      const res = await fetch("/api/suggestions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${currentUser?.id}`,
          "x-user-id": currentUser?.id || ""
        },
        body: JSON.stringify({ text: suggestionText })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setSuggestionStatus({ type: 'success', message: data.message });
        setSuggestionText('');
      } else {
        setSuggestionStatus({ type: 'error', message: data.error || t("suggestion_send_failed") });
      }
    } catch (err) {
      console.error("Error sending suggestion:", err);
      setSuggestionStatus({ type: 'error', message: t("network_error") });
    } finally {
      setIsSendingSuggestion(false);
    }
  };

  // Premium 24/7 Chat Submission
  const handleSendChatMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentChatMessage.trim()) return;

    const userMsgText = currentChatMessage.trim();
    setCurrentChatMessage('');

    // Add user message to history immediately
    const userMsg = {
      sender: 'user' as const,
      text: userMsgText,
      timestamp: new Date().toLocaleTimeString()
    };
    setChatMessages(prev => [...prev, userMsg]);
    setIsTypingChat(true);

    try {
      const formattedHistory = chatMessages.map(m => ({
        role: (m.sender === 'user' ? 'user' : 'model') as 'user' | 'model',
        parts: [{ text: m.text }]
      }));

      const res = await fetch("/api/assistant", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${currentUser?.id}`,
          "x-user-id": currentUser?.id || ""
        },
        body: JSON.stringify({
          message: userMsgText,
          history: formattedHistory
        })
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setChatMessages(prev => [...prev, {
          sender: 'assistant' as const,
          text: data.reply,
          timestamp: new Date().toLocaleTimeString()
        }]);
      } else {
        setChatMessages(prev => [...prev, {
          sender: 'assistant' as const,
          text: data.reply || data.error || t("assistant_connection_failed"),
          timestamp: new Date().toLocaleTimeString()
        }]);
      }
    } catch (err) {
      console.error("Error sending message to assistant:", err);
      setChatMessages(prev => [...prev, {
        sender: 'assistant' as const,
        text: t("assistant_processing_failed"),
        timestamp: new Date().toLocaleTimeString()
      }]);
    } finally {
      setIsTypingChat(false);
    }
  };

  // Admin: Save Support Email Settings
  const handleSaveSupportEmailSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSupportEmailInput.trim() || !newSupportEmailInput.includes("@")) {
      alert(t("alert_invalid_support_email"));
      return;
    }
    setIsUpdatingSupportEmail(true);
    try {
      const res = await adminFetch("/api/admin/settings/support-email", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ supportEmail: newSupportEmailInput.trim() })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setSupportEmail(data.supportEmail);
        alert(t("alert_support_email_saved"));
      } else {
        alert(data.error || t("err_update_support_email"));
      }
    } catch (err) {
      console.error("Error updating support email:", err);
      alert(t("network_error"));
    } finally {
      setIsUpdatingSupportEmail(false);
    }
  };

  // Admin: Delete Suggestion
  const handleDeleteSuggestion = async (id: string) => {
    if (!confirm(t("confirm_delete_suggestion"))) return;
    try {
      const res = await adminFetch(`/api/admin/suggestions/${id}`, {
        method: "DELETE"
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setAdminSuggestions(prev => prev.filter(s => s.id !== id));
      } else {
        alert(data.error || t("err_delete_suggestion"));
      }
    } catch (err) {
      console.error("Error deleting suggestion:", err);
      alert(t("network_error"));
    }
  };

  // Admin: Resolve Support Message
  const handleResolveSupportMessage = async (id: string) => {
    try {
      const res = await adminFetch(`/api/admin/support-messages/${id}/resolve`, {
        method: "POST"
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setAdminSupportMessages(prev => prev.map(m => m.id === id ? { ...m, status: 'resolved' } : m));
      } else {
        alert(data.error || t("err_resolve_message"));
      }
    } catch (err) {
      console.error("Error resolving support message:", err);
      alert(t("network_error"));
    }
  };

  // Intelligent Assistant: Send Message Action
  const handleSendAssistantMessage = async (customMessage?: string) => {
    const textToSend = customMessage !== undefined ? customMessage : assistantInput;
    if (!textToSend.trim()) return;

    // Retrieve headers with Bearer token and Fallback User ID
    const headers: Record<string, string> = {
      "Content-Type": "application/json"
    };

    if (supabase) {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (session?.access_token) {
          headers["Authorization"] = `Bearer ${session.access_token}`;
        }
      } catch (e) {}
    }

    const savedUser = localStorage.getItem("aura_user");
    if (savedUser) {
      try {
        const parsed = JSON.parse(savedUser);
        if (parsed?.id) {
          headers["X-User-Id"] = parsed.id;
        }
      } catch (e) {}
    }

    // Auto-create a conversation if none is active
    let convId = activeConversationId;
    if (!convId) {
      const title = textToSend.length > 25 ? textToSend.substring(0, 22) + "..." : textToSend;
      convId = await createNewConversation(title);
    }

    // Add user message to state
    const userMsgId = "msg_usr_" + Date.now();
    const newUserMessage = {
      id: userMsgId,
      text: textToSend.trim(),
      sender: "user" as const,
      timestamp: new Date().toISOString()
    };

    setAssistantMessages(prev => [...prev, newUserMessage]);
    if (customMessage === undefined) {
      setAssistantInput("");
    }
    setIsAssistantTyping(true);

    try {
      // Map the messages in assistantMessages along with newUserMessage to standard role/parts format
      const recentHistory = [...assistantMessages, newUserMessage]
        .filter(m => m.id !== "init") // Skip the system greeting in Gemini history
        .slice(-15)
        .map(m => ({
          role: m.sender === "user" ? "user" : "model",
          parts: [{ text: m.text }]
        }));

      const res = await fetch("/api/assistant", {
        method: "POST",
        headers,
        body: JSON.stringify({ 
          message: textToSend,
          history: recentHistory,
          conversationId: convId
        })
      });
      const data = await res.json();

      if (res.ok && data.success) {
        setAssistantMessages(prev => [
          ...prev,
          {
            id: "msg_ast_" + Date.now(),
            text: data.reply,
            sender: "assistant",
            timestamp: new Date().toISOString()
          }
        ]);
        // Refresh conversations list to update titles/times
        fetchAiConversations();
      } else {
        setAssistantMessages(prev => [
          ...prev,
          {
            id: "msg_ast_err_" + Date.now(),
            text: t("assistant_recalibrating"),
            sender: "assistant",
            timestamp: new Date().toISOString()
          }
        ]);
      }
    } catch (err) {
      setAssistantMessages(prev => [
        ...prev,
        {
          id: "msg_ast_err_" + Date.now(),
          text: t("assistant_connection_delay"),
          sender: "assistant",
          timestamp: new Date().toISOString()
        }
      ]);
    } finally {
      setIsAssistantTyping(false);
    }
  };

  // ---------------------------------------------------------------------------
  // FILTERED CODES
  // ---------------------------------------------------------------------------
  const filteredCodes = codes
    .filter(c => {
      // Search text
      const query = searchTerm.toLowerCase();
      const matchText = 
        c.code.toLowerCase().includes(query) || 
        c.description.toLowerCase().includes(query) ||
        (c.referredUserId && c.referredUserId.toLowerCase().includes(query));
      
      // Status filter
      if (statusFilter === "all") return matchText;
      return matchText && c.status === statusFilter;
    })
    .sort((a, b) => {
      if (sortBy === 'code') {
        return a.code.localeCompare(b.code);
      } else if (sortBy === 'uses') {
        return b.usesRemaining - a.usesRemaining;
      } else {
        // Default: date created (newest first)
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }
    });

  // Calculate registered users count per code helper
  const getUsersRegisteredWithCode = (code: string) => {
    return users.filter(u => u.codeUsed.toUpperCase() === code.toUpperCase());
  };

  return (
    <div className="min-h-screen max-w-full overflow-x-hidden bg-radial-luxury-glow text-white flex flex-col font-sans selection:bg-[#D90429] selection:text-white">
      
      {/* ----------------- TOP UTILITY HEADER (NAVIGATION TOGGLE) ----------------- */}
      <nav className="bg-black/95 backdrop-blur-md border-b border-[#D90429]/20 px-6 py-4 flex flex-col sm:flex-row justify-between items-center z-20 gap-4">
        <div className="flex items-center space-x-4">
          <div 
            className="flex items-center space-x-2.5 cursor-pointer group"
            onClick={() => {
              if (currentUser) {
                setCurrentView('user-dashboard');
              } else if (isAdminAuthenticated) {
                setCurrentView('admin-dashboard');
              } else {
                setCurrentView('register');
              }
            }}
          >
            <Activity className="w-5 h-5 text-[#D90429] group-hover:animate-pulse transition-all" />
            <span className="font-bebas text-3xl tracking-widest text-white group-hover:opacity-95">
              AURA <span className="text-crimson-gradient font-black">MINING</span>
            </span>
          </div>
          <span className="bg-[#1c0508] text-[#D90429] border border-[#D90429]/25 font-mono text-[9px] uppercase px-2.5 py-1 rounded tracking-widest hidden md:inline-block">
            {t("decentralized_hashrate_system")}
          </span>
        </div>

        {/* Smooth Scroll Navigation Links (Public Landing Page) */}
        {!currentUser && (currentView === 'register' || currentView === 'user-login') && (
          <div className="hidden lg:flex items-center space-x-8 text-xs uppercase tracking-widest font-mono text-gray-400 font-semibold mx-4">
            <button 
              onClick={() => handleScrollToSection('inicio')} 
              className="hover:text-[#D90429] transition-colors cursor-pointer bg-transparent border-none font-bold"
            >
              {t("Inicio") || "Inicio"}
            </button>
            <button 
              onClick={() => handleScrollToSection('planes')} 
              className="hover:text-[#D90429] transition-colors cursor-pointer bg-transparent border-none font-bold"
            >
              {t("Planes") || "Planes VIP"}
            </button>
            <button 
              onClick={() => handleScrollToSection('plataforma')} 
              className="hover:text-[#D90429] transition-colors cursor-pointer bg-transparent border-none font-bold"
            >
              {currentLanguage === 'es' ? 'Plataforma' : currentLanguage === 'fr' ? 'Plateforme' : 'Platform'}
            </button>
          </div>
        )}

        <div className="flex items-center space-x-3.5 flex-wrap justify-center">
          {/* Custom Language Selector */}
          <div className="relative inline-block text-left" id="lang-selector-top">
            <div className="flex items-center space-x-1.5 bg-[#120204]/80 border border-[#D90429]/35 hover:border-[#D90429] rounded-xl px-2.5 py-1.5 text-xs font-mono text-gray-300 transition-all shadow-md">
              <Globe className="w-3.5 h-3.5 text-[#D90429]" />
              <select
                value={currentLanguage}
                onChange={(e) => changeLanguage(e.target.value)}
                className="bg-transparent border-none text-white focus:outline-none cursor-pointer font-bold text-xs font-mono"
              >
                {languagesList.filter(l => l.active).map((lang) => (
                  <option key={lang.code} value={lang.code} className="bg-black text-white">
                    {lang.flag} {lang.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
          {/* User Socio Status in Top Bar */}
          {currentUser && currentView === 'user-dashboard' && (
            <div className="hidden lg:flex items-center space-x-4 mr-2 bg-black/40 border border-[#222] px-3.5 py-1.5 rounded-full text-xs font-mono">
              <span className="flex items-center space-x-1.5 text-gray-400">
                <span className={`w-2 h-2 rounded-full ${currentUser.planActive ? 'bg-green-500 animate-ping' : 'bg-yellow-500'}`} />
                <span>{currentUser.planActive ? t("core_active") : t("core_inactive")}</span>
              </span>
              <span className="text-gray-600">|</span>
              <span className="text-yellow-400 font-bold flex items-center space-x-1">
                <Coins className="w-3.5 h-3.5 text-yellow-500" />
                <span>${(currentUser.balance ?? 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
              </span>
              <span className="text-gray-600">|</span>
              <span className="text-red-400 font-bold flex items-center space-x-1">
                <Cpu className="w-3.5 h-3.5 text-red-500" />
                <span>{(currentUser.hashrate ?? 0).toFixed(1)} TH/s</span>
              </span>
            </div>
          )}

          {/* Navigation Action Buttons based on state */}
          {currentUser ? (
            <div className="flex items-center space-x-2">
              {currentView !== 'user-dashboard' && (
                <button
                  onClick={() => setCurrentView('user-dashboard')}
                  className="btn-shimmer flex items-center space-x-1.5 bg-[#D90429]/10 border border-[#D90429]/45 text-xs font-bold uppercase tracking-wider px-4 py-2.5 rounded-lg text-[#D90429] hover:bg-[#D90429] hover:text-white transition-all cursor-pointer"
                >
                  <Cpu className="w-3.5 h-3.5" />
                  <span>{t("tab_mining")}</span>
                </button>
              )}
              <button 
                onClick={handleUserLogout}
                className="flex items-center space-x-1.5 bg-red-950/20 border border-red-900/50 hover:bg-[#D90429] hover:border-red-600 text-xs text-red-200 hover:text-white px-4 py-2.5 rounded-lg transition-all cursor-pointer"
                title={t("nav_logout")}
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="font-bold uppercase tracking-wider">{t("nav_logout")}</span>
              </button>
            </div>
          ) : (
            <>
              {(currentView === 'register' || currentView === 'user-login') && (
                <button 
                  onClick={() => {
                    setAuthTab('login');
                    setIsAuthModalOpen(true);
                  }}
                  className="btn-shimmer flex items-center space-x-2 bg-gradient-to-r from-black via-[#1c0508] to-black border border-[#D90429]/30 hover:border-[#D90429] text-xs font-bold uppercase tracking-wider px-5 py-2.5 rounded-lg transition-all text-[#D90429] hover:text-white cursor-pointer shadow-lg shadow-black/40"
                >
                  <Unlock className="w-3.5 h-3.5 text-[#D90429]" />
                  <span>{t("nav_login")}</span>
                </button>
              )}


              {/* Admin Panel Entry - Decoupled and hidden from public views unless already authenticated */}
              {isAdminAuthenticated && currentView !== 'admin-dashboard' && (
                <button 
                  onClick={() => {
                    setCurrentView('admin-dashboard');
                  }}
                  className="flex items-center space-x-1.5 bg-[#D90429]/10 border border-[#D90429]/40 hover:bg-[#D90429] hover:border-red-600 text-xs font-bold uppercase tracking-wider px-4 py-2.5 rounded-lg text-white transition-all cursor-pointer shadow-lg shadow-[#D90429]/10"
                >
                  <KeyRound className="w-3.5 h-3.5 text-yellow-500" />
                  <span>{t("nav_admin")}</span>
                </button>
              )}
            </>
          )}

          {isAdminAuthenticated && currentView !== 'admin-dashboard' && (
            <button 
              onClick={handleAdminLogout}
              className="flex items-center space-x-1.5 bg-red-950/20 border border-red-900/50 hover:bg-[#D90429] hover:border-red-600 text-xs text-red-200 hover:text-white px-3 py-2 rounded-lg transition-all cursor-pointer"
              title={t("nav_logout")}
            >
              <LogOut className="w-3 h-3" />
              <span className="font-bold uppercase tracking-wider text-[10px]">{t("nav_logout")}</span>
            </button>
          )}
        </div>
      </nav>

      {/* ----------------- BREADCRUMBS & BACK BUTTON BAR ----------------- */}
      {currentView !== 'admin-dashboard' && currentView !== 'register' && currentView !== 'user-login' && (
        <div className="bg-black/95 backdrop-blur-md border-b border-[#222] px-6 py-3.5 flex flex-wrap items-center justify-between gap-4 text-xs z-10">
          {/* Back Button */}
          <button
            onClick={goBack}
            className="flex items-center space-x-1.5 px-3.5 py-1.5 rounded-lg bg-[#D90429]/10 hover:bg-[#D90429] border border-[#D90429]/30 text-gray-200 hover:text-white font-semibold transition-all cursor-pointer group active:scale-95"
          >
            <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-0.5 transition-transform text-[#D90429] group-hover:text-white" />
            <span>{t("Atrás") || "Atrás"}</span>
          </button>

          {/* Breadcrumbs */}
          <div className="flex items-center space-x-1.5 text-gray-400 overflow-x-auto py-1 max-w-full scrollbar-none">
            {(() => {
              const crumbs = [{ label: t("Inicio") || "Inicio", view: 'register', tab: undefined }];
              
              if (currentView === 'user-login') {
                crumbs.push({ label: t("Acceso Socio") || "Acceso Socio", view: 'user-login', tab: undefined });
              } else if (currentView === 'admin-login') {
                crumbs.push({ label: t("Acceso Admin") || "Acceso Admin", view: 'admin-login', tab: undefined });
              } else if (currentView === 'user-dashboard') {
                crumbs.push({ label: t("Terminal Socio") || "Terminal Socio", view: 'user-dashboard', tab: 'overview' as any });
                if (userTab !== 'overview') {
                  crumbs.push({ 
                    label: getViewLabel('user-dashboard', userTab), 
                    view: 'user-dashboard', 
                    tab: userTab 
                  });
                }
              }

              return crumbs.map((crumb, idx) => {
                const isLast = idx === crumbs.length - 1;
                return (
                  <div key={idx} className="flex items-center space-x-1.5 shrink-0">
                    {idx > 0 && <span className="text-gray-600 font-mono">/</span>}
                    {isLast ? (
                      <span className="text-[#D90429] font-bold tracking-wide bg-[#D90429]/10 border border-[#D90429]/30 px-2 py-0.5 rounded">
                        {crumb.label}
                      </span>
                    ) : (
                      <button
                        onClick={() => {
                          isNavigatingBack.current = true;
                          setCurrentView(crumb.view as any);
                          if (crumb.tab) {
                            setUserTab(crumb.tab as any);
                          }
                          // Truncate history to this level
                          setGlobalHistory(prev => {
                            const foundIdx = prev.findIndex(h => h.view === crumb.view && h.tab === crumb.tab);
                            if (foundIdx !== -1) {
                              return prev.slice(0, foundIdx + 1);
                            }
                            return prev;
                          });
                        }}
                        className="hover:text-white transition-colors cursor-pointer hover:underline text-gray-400 font-medium"
                      >
                        {crumb.label}
                      </button>
                    )}
                  </div>
                );
              });
            })()}
          </div>
        </div>
      )}

      {/* ---------------------------------------------------------------------------
          VIEW 1: UNIFIED PUBLIC LANDING PAGE
          --------------------------------------------------------------------------- */}
      {(currentView === 'register' || currentView === 'user-login') && (
        <PublicLandingPage
          currentView={currentView}
          setCurrentView={setCurrentView}
          authTab={authTab}
          handleSetAuthTab={handleSetAuthTab}
          registerForm={registerForm}
          setRegisterForm={setRegisterForm}
          registerStatus={registerStatus}
          setRegisterStatus={setRegisterStatus}
          handleVerifyCode={handleVerifyCode}
          isScanning={isScanning}
          verifiedCodeDetails={verifiedCodeDetails}
          handleRegister={handleRegister}
          userEmail={userEmail}
          setUserEmail={setUserEmail}
          userPassword={userPassword}
          setUserPassword={setUserPassword}
          isLoggingInUser={isLoggingInUser}
          userLoginError={userLoginError}
          handleUserLogin={handleUserLogin}
          t={t}
          VIP_PLANS={VIP_PLANS}
          profitabilitySettings={profitabilitySettings}
          setSelectedBuyPlan={setSelectedBuyPlan}
          setBuyPlanModalOpen={setBuyPlanModalOpen}
          currentLanguage={currentLanguage}
          getSectionText={getSectionText}
          isAuthModalOpen={isAuthModalOpen}
          setIsAuthModalOpen={setIsAuthModalOpen}
        />
      )}

      {/* ---------------------------------------------------------------------------
          VIEW 2: ADMIN PANEL LOGIN (CONTRASENA: aura)
          --------------------------------------------------------------------------- */}
      {currentView === 'admin-login' && (
        <div className="flex-1 flex items-center justify-center p-6 relative">
          <div className="absolute inset-0 bg-[linear-gradient(rgba(217,4,41,0.015)_1px,_transparent_1px),_linear-gradient(90deg,_rgba(217,4,41,0.015)_1px,_transparent_1px)] bg-[size:30px_30px] pointer-events-none" />

          <div className="relative w-full max-w-md bg-black/85 backdrop-blur-xl border border-[#D90429]/30 rounded-3xl p-8 md:p-10 shadow-2xl overflow-hidden">
            <div className="absolute top-0 right-0 transform translate-x-3 -translate-y-1 bg-gradient-to-r from-red-800 to-[#D90429] text-white text-[9px] uppercase font-black tracking-widest px-4 py-1.5 rounded-bl-2xl rounded-tr-xl shadow-lg">
              ADMIN CORE
            </div>

            <div className="text-center mb-8">
              <div className="w-14 h-14 bg-gradient-to-br from-[#1c0508] to-black rounded-full flex items-center justify-center mx-auto mb-4 border border-[#D90429]/30 shadow-xl shadow-black">
                <KeyRound className="w-6 h-6 text-[#D90429]" />
              </div>
              <h2 className="font-bebas text-3xl tracking-widest text-white uppercase">{t("system_control_adm")}</h2>
              <p className="text-xs text-gray-400 mt-2">
                {t("admin_auth_desc")}
              </p>
            </div>

            {loginError && (
              <div className="mb-5 bg-red-950/20 border border-red-900/50 text-red-300 text-xs p-4 rounded-xl flex items-center space-x-2.5">
                <AlertTriangle className="w-5 h-5 text-red-400 shrink-0" />
                <span>{loginError}</span>
              </div>
            )}

            <form onSubmit={handleAdminLogin} className="space-y-5">
              <div>
                <label className="block text-[10px] uppercase tracking-widest font-black text-gray-400 mb-2 font-mono">{t("admin_master_key_label")}</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#D90429] absolute left-3.5 top-3.5" />
                  <input 
                    type="password" 
                    required
                    placeholder={t("admin_master_key_placeholder")} 
                    value={adminPassword}
                    onChange={e => setAdminPassword(e.target.value)}
                    className="w-full bg-black border border-[#2c2c2c] focus:border-[#D90429] rounded-xl pl-10 pr-4 py-3 text-xs text-white outline-none transition-colors"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="btn-shimmer w-full bg-gradient-to-r from-[#FF1E43] via-[#D90429] to-[#800010] text-white py-3 rounded-xl font-extrabold text-xs uppercase tracking-widest transition-all cursor-pointer flex items-center justify-center space-x-2 shadow-lg shadow-[#D90429]/20"
              >
                <Unlock className="w-4 h-4" />
                <span>{t("unlock_terminal_btn")}</span>
              </button>
            </form>

            <div className="mt-8 pt-4 border-t border-[#111] text-center">
              <p className="text-[10px] text-gray-500 leading-relaxed">
                {t("aura_vault_hardware_desc")}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* ---------------------------------------------------------------------------
          VIEW 3: ADMIN PANEL DASHBOARD
          --------------------------------------------------------------------------- */}
      {currentView === 'admin-dashboard' && (
        <EnterpriseAdminDashboard
          users={users}
          setUsers={setUsers}
          codes={codes}
          setCodes={setCodes}
          activationCodes={activationCodes}
          setActivationCodes={setActivationCodes}
          logs={logs}
          setLogs={setLogs}
          stats={stats}
          setStats={setStats}
          allAnnouncements={allAnnouncements}
          setAllAnnouncements={setAllAnnouncements}
          adminSuggestions={adminSuggestions}
          setAdminSuggestions={setAdminSuggestions}
          adminSupportMessages={adminSupportMessages}
          setAdminSupportMessages={setAdminSupportMessages}
          languagesList={languagesList}
          setLanguagesList={setLanguagesList}
          fetchAdminData={fetchAdminData}
          adminFetch={adminFetch}
          t={t}
          handleAdminLogout={handleAdminLogout}
          onImpersonate={(user) => {
            setCurrentUser(user);
            setCurrentView("user-dashboard");
          }}
        />
      )}
      

      {/* ---------------------------------------------------------------------------
          VIEW 1.7: IMMERSIVE USER (SOCIO) MINING DASHBOARD
          --------------------------------------------------------------------------- */}
      {currentView === 'user-dashboard' && currentUser && (
        <div className="flex-1 p-6 lg:p-10 bg-black min-h-screen relative overflow-hidden">
          <div className="absolute inset-0 bg-[linear-gradient(rgba(217,4,41,0.012)_1px,_transparent_1px),_linear-gradient(90deg,_rgba(217,4,41,0.012)_1px,_transparent_1px)] bg-[size:30px_30px] pointer-events-none" />
          <div className="absolute -top-40 -left-40 w-96 h-96 bg-[#D90429]/5 rounded-full filter blur-[150px] pointer-events-none" />

          {/* User Welcome Header */}
          <div className="max-w-7xl mx-auto mb-8 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <div className="flex items-center space-x-2 text-[#D90429] mb-1.5 font-mono text-[10px] tracking-widest uppercase">
                <span className="w-2 h-2 rounded-full bg-green-500 animate-ping" />
                <span>{t("active_partner_terminal")}</span>
              </div>
              <h2 className="font-bebas text-4xl md:text-5xl tracking-wider text-white">
                {t("partner_label")} <span className="text-crimson-gradient">{currentUser.name}</span>
              </h2>
              <p className="text-gray-400 text-xs font-mono">
                {t("registration_id_label")} <span className="text-gray-300 font-bold">{currentUser.id.substring(0, 8)}</span> • {t("access_code_label")} <span className="text-red-500 font-bold">{currentUser.codeUsed}</span>
              </p>
            </div>

            {/* Quick Actions / Date */}
            <div className="flex items-center space-x-3 bg-black/40 border border-[#222] p-3 rounded-2xl relative">
              <button
                onClick={() => changeUserTab('support')}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-mono font-bold uppercase tracking-wider cursor-pointer flex items-center space-x-1.5 transition-all border ${userTab === 'support' ? 'bg-[#D90429] text-white border-[#D90429]' : 'bg-[#D90429]/10 text-gray-300 border-[#D90429]/20 hover:bg-[#D90429]/20 hover:text-white'}`}
                title={t("open_support_center_title")}
              >
                <MessageSquare className="w-3.5 h-3.5 text-[#D90429]" />
                <span>{t("support_btn")}</span>
              </button>

              <span className="text-gray-700">|</span>

              <div className="text-right">
                <span className="text-[10px] text-gray-500 block uppercase font-mono">{t("last_sync_label")}</span>
                <span className="text-white text-xs font-mono font-bold">
                  {new Date().toLocaleTimeString()}
                </span>
              </div>
              
              <span className="text-gray-700">|</span>

              {/* Notification Center Bell */}
              <div className="relative">
                <button
                  onClick={() => setShowNotificationsDropdown(!showNotificationsDropdown)}
                  className={`p-2 bg-[#120204] border ${showNotificationsDropdown ? 'border-[#D90429]' : 'border-[#222]'} rounded-xl hover:border-[#D90429] hover:bg-[#D90429]/10 text-gray-300 hover:text-white transition-all cursor-pointer relative`}
                  title={t("announcements_center_title")}
                  id="notifications_bell_btn"
                >
                  <Bell className={`w-4 h-4 ${activeAnnouncements.filter(a => !readAnnouncements.includes(a.id)).length > 0 ? 'animate-bounce text-[#D90429]' : ''}`} />
                  {activeAnnouncements.filter(a => !readAnnouncements.includes(a.id)).length > 0 && (
                    <span className="absolute -top-1 -right-1 w-4 h-4 bg-[#D90429] text-white text-[9px] font-mono font-bold rounded-full flex items-center justify-center border border-black animate-pulse">
                      {activeAnnouncements.filter(a => !readAnnouncements.includes(a.id)).length}
                    </span>
                  )}
                </button>

                {/* Notifications Modal Overlay */}
                <AnimatePresence>
                  {showNotificationsDropdown && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="fixed inset-0 bg-black/85 backdrop-blur-md z-[9999] flex items-center justify-center p-3 sm:p-4"
                      onClick={() => setShowNotificationsDropdown(false)}
                      id="notifications_modal_backdrop"
                    >
                      <motion.div
                        initial={{ opacity: 0, y: 20, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 20, scale: 0.95 }}
                        transition={{ type: "spring", damping: 25, stiffness: 350 }}
                        onClick={(e) => e.stopPropagation()}
                        className="w-[95%] max-w-[500px] max-h-[80vh] bg-black border border-[#D90429] rounded-2xl shadow-[0_0_50px_rgba(217,4,41,0.25)] flex flex-col overflow-hidden font-sans"
                        style={{ width: '95%', maxWidth: '500px', maxHeight: '80vh' }}
                        id="notifications_modal"
                      >
                        {/* Sticky Modal Header */}
                        <div className="sticky top-0 bg-black border-b border-[#D90429]/30 p-4 flex items-center justify-between z-10 shrink-0">
                          <div className="flex items-center space-x-2 shrink-0">
                            <Megaphone className="w-4 h-4 text-[#D90429]" />
                            <h4 className="text-xs sm:text-sm font-mono font-bold uppercase tracking-wider text-white">{t("notification_center_title")}</h4>
                          </div>
                          
                          <div className="flex items-center space-x-3 shrink-0">
                            {activeAnnouncements.filter(a => !readAnnouncements.includes(a.id)).length > 0 && (
                              <button
                                onClick={handleMarkAllAsRead}
                                className="text-[10px] sm:text-xs text-[#D90429] hover:text-white transition-colors cursor-pointer font-bold uppercase font-mono tracking-wider border border-[#D90429]/30 rounded-md px-2 py-1 bg-[#D90429]/5 hover:bg-[#D90429]/15"
                                id="mark_all_read_btn"
                              >
                                {t("mark_all_read_btn")}
                              </button>
                            )}
                            <button
                              onClick={() => setShowNotificationsDropdown(false)}
                              className="p-1.5 rounded-lg bg-black/50 hover:bg-[#D90429]/10 border border-gray-800 hover:border-[#D90429]/30 text-gray-400 hover:text-white transition-all cursor-pointer"
                              title={t("close_title") || ""}
                              id="close_notifications_modal_btn"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        </div>

                        {/* Modal Scrollable Body */}
                        <div className="flex-1 overflow-y-auto overflow-x-hidden divide-y divide-[#131315] scrollbar-thin scrollbar-thumb-red-600/30">
                          {activeAnnouncements.length === 0 ? (
                            <div className="p-10 text-center text-gray-500 text-xs font-mono">
                              {t("no_active_notifications")}
                            </div>
                          ) : (
                            activeAnnouncements.map((ann) => {
                              const isRead = readAnnouncements.includes(ann.id);
                              const priorityColors = {
                                urgent: {
                                  badge: 'bg-[#D90429]/10 text-[#D90429] border-[#D90429]/30',
                                  dot: 'bg-[#D90429]',
                                  border: 'border-[#D90429]/20'
                                },
                                important: {
                                  badge: 'bg-yellow-500/10 text-yellow-500 border-yellow-500/30',
                                  dot: 'bg-yellow-500',
                                  border: 'border-yellow-500/10'
                                },
                                normal: {
                                  badge: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
                                  dot: 'bg-blue-400',
                                  border: 'border-gray-800'
                                }
                              };
                              const styling = priorityColors[ann.priority] || priorityColors.normal;

                              return (
                                <div
                                  key={ann.id}
                                  className={`p-4 transition-all w-full ${isRead ? 'bg-transparent opacity-65' : 'bg-[#D90429]/5'} border-l-2 ${isRead ? 'border-transparent' : 'border-[#D90429]'} flex flex-col gap-2.5`}
                                >
                                  <div className="flex items-start justify-between gap-2">
                                    <span className={`px-2 py-0.5 rounded text-[8px] font-mono font-bold uppercase border tracking-wider ${styling.badge}`}>
                                      {ann.priority === 'urgent' ? 'Urgente' : ann.priority === 'important' ? 'Importante' : 'Normal'}
                                    </span>
                                    <span className="text-[10px] text-gray-500 font-mono">
                                      {new Date(ann.createdAt).toLocaleDateString()}
                                    </span>
                                  </div>
                                  <h5 className="text-white text-xs sm:text-sm font-bold font-mono tracking-wide leading-snug break-words">
                                    {ann.title}
                                  </h5>
                                  <p 
                                    className="text-gray-400 text-xs font-sans leading-relaxed break-words whitespace-pre-line"
                                    style={{
                                      wordWrap: 'break-word',
                                      overflowWrap: 'break-word'
                                    }}
                                  >
                                    {ann.message}
                                  </p>
                                  {!isRead && (
                                    <div className="flex justify-start mt-1">
                                      <button
                                        onClick={() => handleMarkAsRead(ann.id)}
                                        className="text-[10px] font-mono font-bold text-[#D90429] hover:text-white transition-colors cursor-pointer border border-[#D90429]/30 hover:border-[#D90429] px-3 py-1.5 rounded-lg bg-[#D90429]/5 hover:bg-[#D90429]/10 text-center"
                                        id={`mark_read_btn_${ann.id}`}
                                      >
                                        {t("mark_as_read_btn")}
                                      </button>
                                    </div>
                                  )}
                                </div>
                              );
                            })
                          )}
                        </div>
                      </motion.div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <span className="text-gray-700">|</span>
              <button 
                onClick={fetchCryptoData}
                disabled={isFetchingCrypto}
                className="p-2 bg-[#120204] border border-[#D90429]/20 rounded-xl hover:border-[#D90429] hover:bg-[#D90429]/10 text-gray-300 hover:text-white transition-all cursor-pointer"
                title={t("sync_crypto_data_title")}
              >
                <RefreshCw className={`w-4 h-4 ${isFetchingCrypto ? 'animate-spin text-[#D90429]' : ''}`} />
              </button>
            </div>
          </div>

          {/* Urgent Announcements Alerts Banner */}
          {activeAnnouncements.filter(a => a.priority === 'urgent' && !readAnnouncements.includes(a.id)).length > 0 && (
            <div className="max-w-7xl mx-auto mb-6 space-y-3">
              {activeAnnouncements.filter(a => a.priority === 'urgent' && !readAnnouncements.includes(a.id)).map((ann) => (
                <div 
                  key={ann.id}
                  className="bg-gradient-to-r from-[#D90429]/20 via-[#D90429]/5 to-transparent border border-[#D90429]/30 p-4 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-3 text-white"
                  id={`urgent_banner_${ann.id}`}
                >
                  <div className="flex items-start space-x-3">
                    <div className="p-2 bg-[#D90429]/10 rounded-xl text-[#D90429] border border-[#D90429]/20 shrink-0 mt-0.5 animate-pulse">
                      <AlertTriangle className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="flex items-center space-x-2 mb-1">
                        <span className="text-[8px] font-mono font-bold tracking-widest text-[#D90429] uppercase bg-[#D90429]/10 px-1.5 py-0.5 rounded border border-[#D90429]/20">{t("urgent_network_notice")}</span>
                        <span className="text-[9px] text-gray-500 font-mono">{new Date(ann.createdAt).toLocaleDateString()}</span>
                      </div>
                      <strong className="text-sm font-mono tracking-wide text-white">{ann.title}</strong>
                      <p className="text-xs text-gray-400 mt-1 font-sans leading-relaxed">{ann.message}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => handleMarkAsRead(ann.id)}
                    className="self-end md:self-center px-4 py-2 bg-[#D90429] hover:bg-[#ef233c] text-white rounded-xl text-xs font-mono font-bold tracking-wider transition-colors cursor-pointer"
                    id={`urgent_banner_read_${ann.id}`}
                  >
                    {t("mark_as_read_btn")}
                  </button>
                </div>
              ))}
            </div>
          )}

          {userTab !== 'overview' && (
            <div className="max-w-7xl mx-auto mb-6">
              <button
                type="button"
                onClick={handleBackUserTab}
                className="inline-flex items-center space-x-2 text-gray-400 hover:text-white text-xs font-mono font-bold uppercase tracking-wider cursor-pointer bg-white/5 hover:bg-white/10 px-3.5 py-2 rounded-xl border border-white/10 transition-all shadow-md"
              >
                <ArrowLeft className="w-3.5 h-3.5 text-[#D90429]" />
                <span>{t("nav_back_dashboard") || "Volver"}</span>
              </button>
            </div>
          )}
          
          {/* User Sub-Tabs Navigation */}
          <div className="max-w-7xl mx-auto mb-8 flex space-x-1 md:space-x-2 border-b border-[#111] pb-px overflow-x-auto scrollbar-none whitespace-nowrap scroll-smooth">
            <button
              onClick={() => changeUserTab('overview')}
              className={`pb-3 px-5 text-xs font-bold font-mono uppercase tracking-widest transition-all relative cursor-pointer shrink-0 ${userTab === 'overview' ? 'text-[#D90429]' : 'text-gray-400 hover:text-white'}`}
            >
              {t("tab_overview")}
              {userTab === 'overview' && (
                <motion.div layoutId="userTabUnderline" className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#D90429]" />
              )}
            </button>
            <button
              onClick={() => changeUserTab('mining')}
              className={`pb-3 px-5 text-xs font-bold font-mono uppercase tracking-widest transition-all relative cursor-pointer shrink-0 ${userTab === 'mining' ? 'text-[#D90429]' : 'text-gray-400 hover:text-white'}`}
            >
              {t("tab_mining")}
              {userTab === 'mining' && (
                <motion.div layoutId="userTabUnderline" className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#D90429]" />
              )}
            </button>
            <button
              onClick={() => changeUserTab('transfer')}
              className={`pb-3 px-5 text-xs font-bold font-mono uppercase tracking-widest transition-all relative cursor-pointer shrink-0 ${userTab === 'transfer' ? 'text-[#D90429]' : 'text-gray-400 hover:text-white'}`}
            >
              {t("tab_transfer")}
              {userTab === 'transfer' && (
                <motion.div layoutId="userTabUnderline" className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#D90429]" />
              )}
            </button>
            <button
              onClick={() => changeUserTab('convert')}
              className={`pb-3 px-5 text-xs font-bold font-mono uppercase tracking-widest transition-all relative cursor-pointer shrink-0 ${userTab === 'convert' ? 'text-[#D90429]' : 'text-gray-400 hover:text-white'}`}
            >
              {t("tab_convert")}
              {userTab === 'convert' && (
                <motion.div layoutId="userTabUnderline" className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#D90429]" />
              )}
            </button>
            <button
              onClick={() => changeUserTab('contracts')}
              className={`pb-3 px-5 text-xs font-bold font-mono uppercase tracking-widest transition-all relative cursor-pointer shrink-0 ${userTab === 'contracts' ? 'text-[#D90429]' : 'text-gray-400 hover:text-white'}`}
            >
              {t("tab_contracts")}
              {userTab === 'contracts' && (
                <motion.div layoutId="userTabUnderline" className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#D90429]" />
              )}
            </button>
            <button
              onClick={() => changeUserTab('profile')}
              className={`pb-3 px-5 text-xs font-bold font-mono uppercase tracking-widest transition-all relative cursor-pointer shrink-0 ${userTab === 'profile' ? 'text-[#D90429]' : 'text-gray-400 hover:text-white'}`}
            >
              {t("tab_profile")}
              {userTab === 'profile' && (
                <motion.div layoutId="userTabUnderline" className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#D90429]" />
              )}
            </button>
            <button
              onClick={() => changeUserTab('settings')}
              className={`pb-3 px-5 text-xs font-bold font-mono uppercase tracking-widest transition-all relative cursor-pointer shrink-0 ${userTab === 'settings' ? 'text-[#D90429]' : 'text-gray-400 hover:text-white'}`}
            >
              {t("tab_settings")}
              {userTab === 'settings' && (
                <motion.div layoutId="userTabUnderline" className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#D90429]" />
              )}
            </button>
            <button
              onClick={() => changeUserTab('history')}
              className={`pb-3 px-5 text-xs font-bold font-mono uppercase tracking-widest transition-all relative cursor-pointer shrink-0 ${userTab === 'history' ? 'text-[#D90429]' : 'text-gray-400 hover:text-white'}`}
            >
              {t("tab_history")}
              {userTab === 'history' && (
                <motion.div layoutId="userTabUnderline" className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#D90429]" />
              )}
            </button>
            <button
              onClick={() => changeUserTab('notifications')}
              className={`pb-3 px-5 text-xs font-bold font-mono uppercase tracking-widest transition-all relative cursor-pointer shrink-0 ${userTab === 'notifications' ? 'text-[#D90429]' : 'text-gray-400 hover:text-white'}`}
            >
              {t("tab_notifications")}
              {userTab === 'notifications' && (
                <motion.div layoutId="userTabUnderline" className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#D90429]" />
              )}
            </button>
            <button
              onClick={() => changeUserTab('support')}
              className={`pb-3 px-5 text-xs font-bold font-mono uppercase tracking-widest transition-all relative cursor-pointer shrink-0 ${userTab === 'support' ? 'text-[#D90429]' : 'text-gray-400 hover:text-white'}`}
            >
              {t("tab_support")}
              {userTab === 'support' && (
                <motion.div layoutId="userTabUnderline" className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#D90429]" />
              )}
            </button>
          </div>

          {userTab === 'overview' && (
            <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* Left Column: Real-time Stats & Crypto Prices */}
            <div className="lg:col-span-2 space-y-8">
              
              {/* Core Terminal Hud Panel */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {/* Balance Card */}
                <div className="bg-[#050505] border border-yellow-500/30 rounded-3xl p-6 relative overflow-hidden group shadow-lg shadow-yellow-950/5">
                  <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                    <Coins className="w-24 h-24 text-yellow-500" />
                  </div>
                  <div className="absolute top-3 right-3 bg-yellow-500/10 text-yellow-500 font-mono text-[9px] font-black tracking-widest px-2.5 py-1 rounded-md border border-yellow-500/25">
                    {t("vip_badge") || "SOCIOS VIP"}
                  </div>
                  <span className="text-gray-400 text-[10px] font-bold uppercase tracking-wider block mb-1 font-mono">{t("stat_balance")}</span>
                  <div className="text-yellow-400 text-3xl font-extrabold font-mono tracking-tight flex items-baseline">
                    <span className="text-sm mr-1 font-semibold">$</span>
                    <span>{(currentUser.balance ?? 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                    <span className="text-xs text-gray-400 font-sans ml-1.5 font-normal">USD</span>
                  </div>
                  <p className="text-[10px] text-gray-500 mt-2 font-mono">
                    ≈ {cryptoStats && cryptoStats.success && cryptoStats.crypto ? (currentUser.balance / cryptoStats.crypto.bitcoin.usd).toFixed(6) : "0.000000"} BTC
                  </p>
                </div>

                {/* Hashrate Card */}
                <div className="bg-[#050505] border border-[#D90429]/30 rounded-3xl p-6 relative overflow-hidden group shadow-lg shadow-red-950/5">
                  <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                    <Cpu className="w-24 h-24 text-[#D90429]" />
                  </div>
                  <div className="absolute top-3 right-3 bg-red-950/30 text-[#D90429] font-mono text-[9px] font-black tracking-widest px-2.5 py-1 rounded-md border border-[#D90429]/25">
                    {t("tab_mining") || "POOL DIRECTO"}
                  </div>
                  <span className="text-gray-400 text-[10px] font-bold uppercase tracking-wider block mb-1 font-mono">{t("stat_hashrate")}</span>
                  <div className="text-white text-3xl font-extrabold font-mono tracking-tight flex items-baseline">
                    <span>{(currentUser.hashrate ?? 0).toFixed(1)}</span>
                    <span className="text-[#D90429] text-sm ml-1.5 font-black uppercase font-mono">TH/s</span>
                  </div>
                  <p className="text-[10px] text-gray-500 mt-2 font-mono">
                    Hardware ASIC: S21 Hyd. Premium
                  </p>
                </div>

                {/* Efficiency / Yield Card */}
                <div className="bg-[#050505] border border-[#222] rounded-3xl p-6 relative overflow-hidden group shadow-lg">
                  <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                    <Activity className="w-24 h-24 text-blue-400" />
                  </div>
                  <div className="absolute top-3 right-3 bg-blue-500/10 text-blue-400 font-mono text-[9px] font-black tracking-widest px-2.5 py-1 rounded-md border border-blue-500/20">
                    24H PROFIT
                  </div>
                  <span className="text-gray-400 text-[10px] font-bold uppercase tracking-wider block mb-1 font-mono">{t("stat_mined")}</span>
                  <div className="text-green-400 text-3xl font-extrabold font-mono tracking-tight flex items-baseline">
                    <span className="text-sm mr-1 font-semibold">$</span>
                    <span>{((currentUser.hashrate ?? 0) * 0.15).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                    <span className="text-xs text-gray-400 font-sans ml-1.5 font-normal">USD</span>
                  </div>
                  <p className="text-[10px] text-gray-500 mt-2 font-mono">
                    Eficiencia: 16.5 J/TH Optimizado
                  </p>
                </div>
              </div>

              {/* Bento Quick Actions Grid */}
              <div className="bg-[#050505] border border-[#161616] rounded-3xl p-5 shadow-2xl">
                <span className="text-gray-500 text-[10px] font-bold uppercase tracking-widest block mb-4 font-mono">{t("vip_quick_access")}</span>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                  <button
                    onClick={() => changeUserTab('contracts')}
                    className="flex flex-col items-center justify-center p-4 bg-[#D90429]/5 border border-[#D90429]/20 hover:border-[#D90429] rounded-2xl transition-all duration-300 hover:-translate-y-0.5 cursor-pointer text-center group"
                  >
                    <Flame className="w-5 h-5 text-[#D90429] mb-2 group-hover:scale-110 transition-transform" />
                    <span className="text-white text-xs font-bold font-sans">{t("tab_contracts")}</span>
                    <span className="text-gray-500 text-[9px] font-mono mt-0.5 uppercase font-bold">Nodos ASIC</span>
                  </button>

                  <button
                    onClick={() => changeUserTab('profile')}
                    className="flex flex-col items-center justify-center p-4 bg-green-500/5 border border-green-500/20 hover:border-green-500 rounded-2xl transition-all duration-300 hover:-translate-y-0.5 cursor-pointer text-center group"
                  >
                    <Shield className="w-5 h-5 text-green-400 mb-2 group-hover:scale-110 transition-transform" />
                    <span className="text-white text-xs font-bold font-sans">{t("tab_profile")}</span>
                    <span className="text-gray-500 text-[9px] font-mono mt-0.5 uppercase font-bold">{t("badge_security_caps")}</span>
                  </button>

                  <button
                    onClick={() => changeUserTab('settings')}
                    className="flex flex-col items-center justify-center p-4 bg-orange-500/5 border border-orange-500/20 hover:border-orange-500 rounded-2xl transition-all duration-300 hover:-translate-y-0.5 cursor-pointer text-center group"
                  >
                    <Settings className="w-5 h-5 text-orange-400 mb-2 group-hover:scale-110 transition-transform" />
                    <span className="text-white text-xs font-bold font-sans">{t("tab_settings")}</span>
                    <span className="text-gray-500 text-[9px] font-mono mt-0.5 uppercase font-bold">{t("badge_terminal_caps")}</span>
                  </button>

                  <button
                    onClick={() => changeUserTab('history')}
                    className="flex flex-col items-center justify-center p-4 bg-teal-500/5 border border-teal-500/20 hover:border-teal-500 rounded-2xl transition-all duration-300 hover:-translate-y-0.5 cursor-pointer text-center group"
                  >
                    <FileText className="w-5 h-5 text-teal-400 mb-2 group-hover:scale-110 transition-transform" />
                    <span className="text-white text-xs font-bold font-sans">{t("tab_history")}</span>
                    <span className="text-gray-500 text-[9px] font-mono mt-0.5 uppercase font-bold">{t("badge_records_caps")}</span>
                  </button>

                  <button
                    onClick={() => changeUserTab('notifications')}
                    className="flex flex-col items-center justify-center p-4 col-span-2 sm:col-span-1 bg-yellow-500/5 border border-yellow-500/20 hover:border-yellow-500 rounded-2xl transition-all duration-300 hover:-translate-y-0.5 cursor-pointer text-center group"
                  >
                    <div className="relative">
                      <Bell className="w-5 h-5 text-yellow-400 mb-2 group-hover:scale-110 transition-transform" />
                      {activeAnnouncements.length > 0 && (
                        <span className="absolute top-0 right-0 w-2 h-2 bg-[#D90429] rounded-full animate-ping" />
                      )}
                    </div>
                    <span className="text-white text-xs font-bold font-sans">{t("tab_notifications")}</span>
                    <span className="text-gray-500 text-[9px] font-mono mt-0.5 uppercase font-bold">Notificaciones</span>
                  </button>
                </div>
              </div>

              {/* 200% Real Market Price tickers fetched from Crypto API */}
              <div className="bg-[#050505] border border-[#1a1a1a] rounded-3xl p-6">
                <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3 mb-6">
                  <div>
                    <h3 className="font-bebas text-2xl tracking-widest text-white flex items-center space-x-2">
                      <TrendingUp className="w-5 h-5 text-[#D90429]" />
                      <span>{t("real_market_monitoring")}</span>
                    </h3>
                    <p className="text-gray-400 text-[11px] font-mono">
                      {t("real_market_desc")}
                    </p>
                  </div>
                  <span className="bg-[#1c0508] text-[#D90429] border border-[#D90429]/20 font-mono text-[9px] px-2.5 py-1 rounded-md font-bold tracking-widest shrink-0 self-start sm:self-center uppercase flex items-center space-x-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
                    <span>{t("coingecko_api_active")}</span>
                  </span>
                </div>

                {cryptoStats && cryptoStats.success && cryptoStats.crypto ? (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {/* Bitcoin */}
                    <div className="bg-[#0b0b0b] border border-[#222] rounded-2xl p-4 flex items-center justify-between">
                      <div>
                        <span className="text-gray-500 text-[10px] font-bold uppercase font-mono tracking-wider block">Bitcoin (BTC)</span>
                        <span className="text-white text-lg font-mono font-extrabold tracking-tight mt-1 block">
                          ${cryptoStats.crypto.bitcoin.usd.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                        </span>
                      </div>
                      <div className="text-right">
                        <span className={`text-[11px] font-mono font-bold px-2 py-0.5 rounded ${cryptoStats.crypto.bitcoin.usd_24h_change >= 0 ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400'}`}>
                          {cryptoStats.crypto.bitcoin.usd_24h_change >= 0 ? '+' : ''}{cryptoStats.crypto.bitcoin.usd_24h_change.toFixed(2)}%
                        </span>
                        <span className="text-[9px] text-gray-500 block mt-1 font-mono">24H Trend</span>
                      </div>
                    </div>

                    {/* Ethereum */}
                    <div className="bg-[#0b0b0b] border border-[#222] rounded-2xl p-4 flex items-center justify-between">
                      <div>
                        <span className="text-gray-500 text-[10px] font-bold uppercase font-mono tracking-wider block">Ethereum (ETH)</span>
                        <span className="text-white text-lg font-mono font-extrabold tracking-tight mt-1 block">
                          ${cryptoStats.crypto.ethereum.usd.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                        </span>
                      </div>
                      <div className="text-right">
                        <span className={`text-[11px] font-mono font-bold px-2 py-0.5 rounded ${cryptoStats.crypto.ethereum.usd_24h_change >= 0 ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400'}`}>
                          {cryptoStats.crypto.ethereum.usd_24h_change >= 0 ? '+' : ''}{cryptoStats.crypto.ethereum.usd_24h_change.toFixed(2)}%
                        </span>
                        <span className="text-[9px] text-gray-500 block mt-1 font-mono">24H Trend</span>
                      </div>
                    </div>

                    {/* Tether */}
                    <div className="bg-[#0b0b0b] border border-[#222] rounded-2xl p-4 flex items-center justify-between">
                      <div>
                        <span className="text-gray-500 text-[10px] font-bold uppercase font-mono tracking-wider block">Tether (USDT)</span>
                        <span className="text-white text-lg font-mono font-extrabold tracking-tight mt-1 block">
                          ${cryptoStats.crypto.tether.usd.toFixed(4)}
                        </span>
                      </div>
                      <div className="text-right">
                        <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded bg-gray-500/10 text-gray-400">
                          Estable
                        </span>
                        <span className="text-[9px] text-gray-500 block mt-1 font-mono">Peg 1:1</span>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="py-8 text-center text-gray-500 font-mono text-xs flex items-center justify-center space-x-2">
                    <RefreshCw className="w-4 h-4 animate-spin text-[#D90429]" />
                    <span>{t("connecting_crypto_network")}</span>
                  </div>
                )}

                {/* Extra Real-time Pool Blockchain Indicators */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6 pt-6 border-t border-[#111] text-xs font-mono">
                  <div className="bg-[#0a0a0a] p-3 rounded-xl border border-[#1c1c1c]">
                    <span className="text-gray-500 text-[9px] uppercase block">{t("network_difficulty")}</span>
                    <span className="text-gray-200 font-bold font-mono mt-0.5 block">83.68 T</span>
                  </div>
                  <div className="bg-[#0a0a0a] p-3 rounded-xl border border-[#1c1c1c]">
                    <span className="text-gray-500 text-[9px] uppercase block">{t("next_halving")}</span>
                    <span className="text-red-400 font-bold font-mono mt-0.5 block">210,000 Bloques</span>
                  </div>
                  <div className="bg-[#0a0a0a] p-3 rounded-xl border border-[#1c1c1c]">
                    <span className="text-gray-500 text-[9px] uppercase block">{t("mempool_size")}</span>
                    <span className="text-gray-200 font-bold font-mono mt-0.5 block">142,510 Tx</span>
                  </div>
                  <div className="bg-[#0a0a0a] p-3 rounded-xl border border-[#1c1c1c]">
                    <span className="text-gray-500 text-[9px] uppercase block">{t("avg_tx_fee")}</span>
                    <span className="text-yellow-500 font-bold font-mono mt-0.5 block">12 Sat/vB</span>
                  </div>
                </div>
              </div>

              {/* Mining Performance Chart */}
              <MiningPerformanceChart currentHashrate={currentUser.hashrate ?? 0} t={t} />

              {/* Daily Earnings Trend Chart */}
              <DailyEarningsChart currentHashrate={currentUser.hashrate ?? 0} t={t} />

              {/* Dynamic Interactive Mining Terminal Log Feed */}
              <div className="bg-[#050505] border border-[#1c1c1c] rounded-3xl p-6">
                <div className="flex justify-between items-center mb-4">
                  <div className="flex items-center space-x-2.5">
                    <div className="w-2.5 h-2.5 rounded-full bg-green-500 animate-ping" />
                    <span className="font-bebas text-xl tracking-wider text-white">{t("realtime_terminal_conn")}</span>
                  </div>
                  <span className="text-[10px] text-gray-500 font-mono">{t("socket_state_connected")}</span>
                </div>
                <div className="bg-black/90 rounded-2xl p-4 font-mono text-xs text-green-500 border border-[#222] max-h-[160px] overflow-y-auto space-y-1.5 scrollbar-thin">
                  <div>{t("term_log_init")}</div>
                  <div>{t("term_log_auth").replace("{email}", currentUser.email.toUpperCase())}</div>
                  <div>{t("term_log_hardware")}</div>
                  <div className="text-yellow-500">{t("term_log_pool")}</div>
                  <div className="text-blue-400">{t("term_log_socket").replace("{latency}", String(Math.floor(Math.random() * 25) + 12))}</div>
                  <div className="text-gray-400">{t("term_log_share").replace("{hashrate}", (currentUser.hashrate ?? 0).toFixed(1)).replace("{diff}", ((currentUser.hashrate ?? 0) * 0.35).toFixed(2))}</div>
                </div>
              </div>

            </div>

            {/* Right Column: Luxury Deposit & Nodes Store */}
            <div className="space-y-8">
              
              <div className="bg-[#050505] border border-[#1c1c1c] rounded-3xl p-6 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-[#D90429]/5 to-transparent rounded-full filter blur-3xl pointer-events-none" />
                
                <div className="mb-6">
                  <h3 className="font-bebas text-2xl tracking-widest text-white flex items-center space-x-2">
                    <Flame className="w-5 h-5 text-[#D90429]" />
                    <span>{t("hire_vip_mining_power")}</span>
                  </h3>
                  <p className="text-gray-400 text-xs mt-1 leading-relaxed">
                    {t("hire_vip_mining_power_desc")}
                  </p>
                </div>

                {/* Depósitos de Lujo de 30, 60 y 100 Dólares */}
                <div className="space-y-4">
                  {/* Micro Node - $30 */}
                  <div className="relative group rounded-2xl border border-[#222] hover:border-[#D90429]/40 bg-[#0b0b0b] p-4 transition-all duration-300">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <span className="text-[10px] uppercase font-bold text-gray-500 font-mono tracking-widest block">NIVEL BRONCE</span>
                        <h4 className="font-bebas text-xl tracking-wider text-white group-hover:text-[#D90429] transition-colors">MICRO NODE CORE</h4>
                      </div>
                      <div className="bg-yellow-500/10 text-yellow-500 font-bold font-mono text-xs px-2 py-0.5 rounded border border-yellow-500/20">
                        $30.00 USD
                      </div>
                    </div>
                    <ul className="text-[11px] text-gray-400 space-y-1 font-sans mb-4">
                      <li className="flex items-center space-x-1.5">
                        <span className="text-[#D90429]">•</span>
                        <span>{t("vip_benefit_1_1")}</span>
                      </li>
                      <li className="flex items-center space-x-1.5">
                        <span className="text-[#D90429]">•</span>
                        <span>{t("vip_benefit_1_2")}</span>
                      </li>
                      <li className="flex items-center space-x-1.5">
                        <span className="text-[#D90429]">•</span>
                        <span>{t("vip_benefit_1_3")}</span>
                      </li>
                    </ul>
                    <button 
                      onClick={() => {
                        setSelectedDepositPackage({ name: 'MICRO NODE CORE', price: 30, hashrate: 15.0 });
                        setDepositStep('checkout');
                        setSelectedDepositCrypto('BTC');
                      }}
                      className="w-full bg-[#120204] border border-[#D90429]/40 hover:bg-[#D90429] text-[#D90429] hover:text-white transition-all text-xs font-bold uppercase tracking-widest py-2.5 rounded-xl cursor-pointer text-center block"
                    >
                      {t("acquire_by_crypto")}
                    </button>
                  </div>

                  {/* Mega Node - $60 */}
                  <div className="relative group rounded-2xl border border-red-500/20 hover:border-[#D90429]/60 bg-[#0c0506] p-4 transition-all duration-300">
                    <div className="absolute top-2 right-2 bg-[#D90429]/15 text-[#D90429] text-[8px] uppercase font-bold font-mono tracking-widest px-2 py-0.5 rounded-md border border-[#D90429]/25">
                      {t("preferred_partner_badge")}
                    </div>
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <span className="text-[10px] uppercase font-bold text-red-400 font-mono tracking-widest block">NIVEL PLATA</span>
                        <h4 className="font-bebas text-xl tracking-wider text-white group-hover:text-[#D90429] transition-colors">MEGA NODE CORE</h4>
                      </div>
                      <div className="bg-yellow-500/10 text-yellow-500 font-bold font-mono text-xs px-2 py-0.5 rounded border border-yellow-500/20">
                        $60.00 USD
                      </div>
                    </div>
                    <ul className="text-[11px] text-gray-400 space-y-1 font-sans mb-4">
                      <li className="flex items-center space-x-1.5">
                        <span className="text-[#D90429]">•</span>
                        <span>{t("vip_benefit_2_1")}</span>
                      </li>
                      <li className="flex items-center space-x-1.5">
                        <span className="text-[#D90429]">•</span>
                        <span>{t("vip_benefit_2_2")}</span>
                      </li>
                      <li className="flex items-center space-x-1.5">
                        <span className="text-[#D90429]">•</span>
                        <span>{t("vip_benefit_2_3")}</span>
                      </li>
                    </ul>
                    <button 
                      onClick={() => {
                        setSelectedDepositPackage({ name: 'MEGA NODE CORE', price: 60, hashrate: 35.0 });
                        setDepositStep('checkout');
                        setSelectedDepositCrypto('USDT');
                      }}
                      className="w-full bg-[#200508] border border-[#D90429]/50 hover:bg-[#D90429] text-[#D90429] hover:text-white transition-all text-xs font-bold uppercase tracking-widest py-2.5 rounded-xl cursor-pointer text-center block"
                    >
                      {t("acquire_by_crypto")}
                    </button>
                  </div>

                  {/* Gold Quantum - $100 */}
                  <div className="relative group rounded-2xl border border-yellow-500/25 hover:border-yellow-500/60 bg-[#0e0c05] p-4 transition-all duration-300">
                    <div className="absolute top-2 right-2 bg-yellow-500/15 text-yellow-500 text-[8px] uppercase font-bold font-mono tracking-widest px-2 py-0.5 rounded-md border border-yellow-500/20">
                      {t("max_efficiency_badge")}
                    </div>
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <span className="text-[10px] uppercase font-bold text-yellow-500 font-mono tracking-widest block">NIVEL ORO</span>
                        <h4 className="font-bebas text-xl tracking-wider text-white group-hover:text-yellow-500 transition-colors">GOLD QUANTUM HARVESTER</h4>
                      </div>
                      <div className="bg-yellow-500/10 text-yellow-500 font-bold font-mono text-xs px-2 py-0.5 rounded border border-yellow-500/20">
                        $100.00 USD
                      </div>
                    </div>
                    <ul className="text-[11px] text-gray-400 space-y-1 font-sans mb-4">
                      <li className="flex items-center space-x-1.5">
                        <span className="text-yellow-500">•</span>
                        <span className="text-white font-bold">{t("vip_benefit_3_1")}</span>
                      </li>
                      <li className="flex items-center space-x-1.5">
                        <span className="text-yellow-500">•</span>
                        <span>{t("vip_benefit_3_2")}</span>
                      </li>
                      <li className="flex items-center space-x-1.5">
                        <span className="text-yellow-500">•</span>
                        <span>{t("vip_benefit_3_3")}</span>
                      </li>
                    </ul>
                    <button 
                      onClick={() => {
                        setSelectedDepositPackage({ name: 'GOLD QUANTUM HARVESTER', price: 100, hashrate: 75.0 });
                        setDepositStep('checkout');
                        setSelectedDepositCrypto('USDT');
                      }}
                      className="w-full btn-shimmer bg-[#D90429] text-white hover:bg-red-500 transition-all text-xs font-black uppercase tracking-widest py-2.5 rounded-xl cursor-pointer text-center block shadow-lg shadow-[#D90429]/20"
                    >
                      ADQUIRIR PODER ABSOLUTO
                    </button>
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-[#111] flex items-center space-x-3 text-[10px] text-gray-500 font-mono">
                  <Lock className="w-3.5 h-3.5 text-[#D90429]" />
                  <span>{t("smart_contracts_backup")}</span>
                </div>
              </div>

            </div>

          </div>
          )}

          {userTab === 'mining' && (
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="max-w-4xl mx-auto space-y-8"
            >
              {(!currentUser.planActive || (currentUser.hashrate || 0) <= 0) ? (
                /* Locked State Panel - No plan active */
                <div className="bg-[#050505] border border-red-500/20 rounded-3xl p-8 relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-80 h-80 bg-red-500/5 rounded-full filter blur-[100px] pointer-events-none" />
                  
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
                    <div>
                      <div className="flex items-center space-x-2 text-red-500 font-mono text-[10px] tracking-widest uppercase mb-1">
                        <span className="w-2.5 h-2.5 rounded-full bg-yellow-500" />
                        <span>{t("asic_motor_inactive")}</span>
                      </div>
                      <h3 className="font-bebas text-3xl tracking-widest text-white font-black">MINADOR ASIC CLOUD - HASHPOWER PREMIUM</h3>
                      <p className="text-gray-400 text-xs font-mono">
                        Hardware Sincronizado: <span className="text-gray-500 font-bold">ASIC S21 Hyd. Antminer</span> • Hashrate: <span className="text-red-500 font-bold">0.0 TH/s</span>
                      </p>
                    </div>
                  </div>

                  <div className="bg-[#030303] border-2 border-dashed border-[#1a1a1a] rounded-3xl p-8 text-center relative overflow-hidden">
                    <div className="absolute top-2 left-3 font-mono text-[9px] text-gray-600 uppercase font-black tracking-widest">AURA HARVESTING ENGINE</div>
                    <div className="absolute top-2 right-3 font-mono text-[9px] text-red-500 uppercase tracking-widest">● MOTOR DETENIDO</div>
                    
                    <span className="text-gray-400 text-[10px] font-bold uppercase tracking-widest block mb-1 font-mono">{t("accumulated_earnings_label")}</span>
                    <div className="text-gray-600 text-5xl md:text-6xl font-extrabold font-mono tracking-tighter my-3 flex items-center justify-center">
                      <span className="text-2xl mr-1.5 opacity-60 font-semibold">$</span>
                      <span>0.000000</span>
                      <span className="text-xs text-gray-500 font-sans ml-2.5 font-normal self-end mb-2">USD</span>
                    </div>

                    <div className="my-6 p-4 rounded-2xl bg-red-950/20 border border-red-500/30 text-red-400 font-mono text-sm max-w-md mx-auto">
                      {t("must_buy_plan_desc")}
                    </div>

                    <button
                      onClick={() => setUserTab('contracts')}
                      className="btn-shimmer bg-[#D90429] hover:bg-red-500 text-white text-xs font-black uppercase tracking-widest px-8 py-3.5 rounded-2xl transition-all cursor-pointer shadow-lg shadow-red-500/10 flex items-center justify-center space-x-2 mx-auto"
                    >
                      <Flame className="w-4 h-4 text-white" />
                      <span>{t("buy_plan_btn")}</span>
                    </button>
                  </div>

                  {/* Locked Telemetry */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8 pt-8 border-t border-[#111] opacity-40">
                    <div className="bg-[#080808] border border-[#161616] p-4 rounded-2xl text-center">
                      <div className="flex items-center justify-center space-x-1.5 text-red-500 mb-1">
                        <Thermometer className="w-4 h-4" />
                        <span className="text-[10px] font-bold uppercase font-mono tracking-widest text-gray-500">TEMPERATURA</span>
                      </div>
                      <span className="text-white font-mono text-lg font-bold">18.2 °C</span>
                      <span className="text-gray-500 text-[9px] block font-mono mt-0.5">{t("cooling_liquid_label")}</span>
                    </div>

                    <div className="bg-[#080808] border border-[#161616] p-4 rounded-2xl text-center">
                      <div className="flex items-center justify-center space-x-1.5 text-blue-400 mb-1">
                        <Zap className="w-4 h-4" />
                        <span className="text-[10px] font-bold uppercase font-mono tracking-widest text-gray-500">CONSUMO</span>
                      </div>
                      <span className="text-white font-mono text-lg font-bold">0 W</span>
                      <span className="text-gray-500 text-[9px] block font-mono mt-0.5">Eficiencia 16.5 J/TH</span>
                    </div>

                    <div className="bg-[#080808] border border-[#161616] p-4 rounded-2xl text-center">
                      <div className="flex items-center justify-center space-x-1.5 text-green-400 mb-1">
                        <Cpu className="w-4 h-4" />
                        <span className="text-[10px] font-bold uppercase font-mono tracking-widest text-gray-500">SHARES ACEPTADOS</span>
                      </div>
                      <span className="text-white font-mono text-lg font-bold">0</span>
                      <span className="text-gray-500 text-[9px] block font-mono mt-0.5">Diff: 18.2M</span>
                    </div>

                    <div className="bg-[#080808] border border-[#161616] p-4 rounded-2xl text-center">
                      <div className="flex items-center justify-center space-x-1.5 text-yellow-500 mb-1">
                        <Activity className="w-4 h-4" />
                        <span className="text-[10px] font-bold uppercase font-mono tracking-widest text-gray-500">PROFIT/HORA</span>
                      </div>
                      <span className="text-white font-mono text-lg font-bold">$0.00</span>
                      <span className="text-gray-500 text-[9px] block font-mono mt-0.5">{t("usd_cloud_label")}</span>
                    </div>
                  </div>
                </div>
              ) : (
                /* Active State Panel */
                <div className="bg-[#050505] border border-[#222] rounded-3xl p-8 relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-80 h-80 bg-[#D90429]/5 rounded-full filter blur-[100px] pointer-events-none" />
                  
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
                    <div>
                      <div className="flex items-center space-x-2 text-[#D90429] font-mono text-[10px] tracking-widest uppercase mb-1">
                        <span className={`w-2.5 h-2.5 rounded-full ${currentUser.miningActive !== false ? 'bg-green-500' : 'bg-red-500'}`} />
                        <span>{t("core_status")}: {currentUser.miningActive !== false ? t("core_status_cloud_mining") : t("core_status_paused")}</span>
                      </div>
                      <h3 className="font-bebas text-3xl tracking-widest text-white">MINADOR ASIC CLOUD - HASHPOWER PREMIUM</h3>
                      <p className="text-gray-400 text-xs font-mono">
                        Hardware Sincronizado: <span className="text-gray-200 font-bold">ASIC S21 Hyd. Antminer</span> • Hashrate: <span className="text-red-500 font-bold">{(currentUser.hashrate ?? 0).toFixed(1)} TH/s</span>
                      </p>
                    </div>

                    <div className="flex items-center space-x-3">
                      {/* Play/Pause Button */}
                      <button
                        onClick={handleToggleMining}
                        disabled={isTogglingMining}
                        className={`px-4 py-2 rounded-xl text-xs font-bold font-mono uppercase tracking-wider flex items-center space-x-1.5 border transition-all cursor-pointer ${
                          currentUser.miningActive !== false
                            ? 'bg-red-950/20 border-red-900/50 text-red-400 hover:bg-red-950/40'
                            : 'bg-green-950/20 border-green-900/50 text-green-400 hover:bg-green-950/40'
                        }`}
                      >
                        {currentUser.miningActive !== false ? (
                          <>
                            <Pause className="w-3.5 h-3.5" />
                            <span>Pausar Minador</span>
                          </>
                        ) : (
                          <>
                            <Play className="w-3.5 h-3.5" />
                            <span>{t("start_miner_btn")}</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Digital Glowing LED Earnings Display */}
                  <div className="bg-[#030303] border-2 border-dashed border-[#1a1a1a] rounded-3xl p-8 text-center relative overflow-hidden">
                    <div className="absolute top-2 left-3 font-mono text-[9px] text-gray-600 uppercase font-black tracking-widest">AURA HARVESTING ENGINE</div>
                    <div className="absolute top-2 right-3 font-mono text-[9px] text-green-500 uppercase tracking-widest animate-pulse">● LIVE TICKER</div>
                    
                    <span className="text-gray-400 text-[10px] font-bold uppercase tracking-widest block mb-1 font-mono">{t("accumulated_earnings_label")}</span>
                    <div className="text-green-400 text-5xl md:text-6xl font-extrabold font-mono tracking-tighter my-3 glow-text-green flex items-center justify-center">
                      <span className="text-2xl mr-1.5 opacity-60 font-semibold">$</span>
                      <span>{liveMinedBalance.toFixed(6)}</span>
                      <span className="text-xs text-gray-500 font-sans ml-2.5 font-normal self-end mb-2">USD</span>
                    </div>

                    <p className="text-gray-400 text-xs font-mono max-w-md mx-auto mb-6 leading-relaxed">
                      {t("balance_growth_desc").replace("{hashrate}", (currentUser.hashrate ?? 0).toFixed(1))}
                    </p>

                    <button
                      onClick={handleClaimMining}
                      disabled={isClaimingMining || liveMinedBalance <= 0.0001}
                      className="btn-shimmer bg-green-500 hover:bg-green-400 text-black text-xs font-black uppercase tracking-widest px-8 py-3.5 rounded-2xl transition-all cursor-pointer shadow-lg shadow-green-500/10 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center space-x-2 mx-auto"
                    >
                      <Coins className="w-4 h-4 text-black" />
                      <span>{isClaimingMining ? t("saving_label") : t("claim_earnings_btn")}</span>
                    </button>
                  </div>

                  {/* Real-time Hardware Telemetry Gages */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8 pt-8 border-t border-[#111]">
                    <div className="bg-[#080808] border border-[#161616] p-4 rounded-2xl text-center">
                      <div className="flex items-center justify-center space-x-1.5 text-red-500 mb-1">
                        <Thermometer className="w-4 h-4" />
                        <span className="text-[10px] font-bold uppercase font-mono tracking-widest text-gray-500">TEMPERATURA</span>
                      </div>
                      <span className="text-white font-mono text-lg font-bold">
                        {currentUser.miningActive !== false ? (32.4 + Math.sin(Date.now() / 10000) * 1.5).toFixed(1) : "18.2"} °C
                      </span>
                      <span className="text-gray-500 text-[9px] block font-mono mt-0.5">{t("cooling_liquid_label")}</span>
                    </div>

                    <div className="bg-[#080808] border border-[#161616] p-4 rounded-2xl text-center">
                      <div className="flex items-center justify-center space-x-1.5 text-blue-400 mb-1">
                        <Zap className="w-4 h-4" />
                        <span className="text-[10px] font-bold uppercase font-mono tracking-widest text-gray-500">CONSUMO</span>
                      </div>
                      <span className="text-white font-mono text-lg font-bold">
                        {currentUser.miningActive !== false ? (118 * (currentUser.hashrate || 0) / 10).toFixed(0) : "0"} W
                      </span>
                      <span className="text-gray-500 text-[9px] block font-mono mt-0.5">Eficiencia 16.5 J/TH</span>
                    </div>

                    <div className="bg-[#080808] border border-[#161616] p-4 rounded-2xl text-center">
                      <div className="flex items-center justify-center space-x-1.5 text-green-400 mb-1">
                        <Cpu className="w-4 h-4" />
                        <span className="text-[10px] font-bold uppercase font-mono tracking-widest text-gray-500">SHARES ACEPTADOS</span>
                      </div>
                      <span className="text-white font-mono text-lg font-bold">
                        {currentUser.miningActive !== false ? Math.floor((Date.now() - new Date(currentUser.registrationDate || Date.now()).getTime()) / 12000) : "0"}
                      </span>
                      <span className="text-gray-500 text-[9px] block font-mono mt-0.5">Diff: 18.2M</span>
                    </div>

                    <div className="bg-[#080808] border border-[#161616] p-4 rounded-2xl text-center">
                      <div className="flex items-center justify-center space-x-1.5 text-yellow-500 mb-1">
                        <Activity className="w-4 h-4" />
                        <span className="text-[10px] font-bold uppercase font-mono tracking-widest text-gray-500">PROFIT/HORA</span>
                      </div>
                      <span className="text-white font-mono text-lg font-bold">
                        {profitabilitySettings.displayCurrency === 'USD' ? '$' : ''}
                        {(() => {
                          const hashrate = currentUser.hashrate || 0;
                          const valuePerTh = profitabilitySettings?.valuePerTh ?? 0.031;
                          const blockReward = profitabilitySettings?.blockReward ?? 3.125;
                          const difficultyAdjustment = profitabilitySettings?.difficultyAdjustment ?? 1.0;
                          const platformFee = profitabilitySettings?.platformFee ?? 2.0;
                          const dailyProfitability = profitabilitySettings?.dailyProfitability ?? 1.0;
                          const progressiveFactor = hashrate * hashrate * 0.000018;
                          const baseReward = (hashrate * valuePerTh + progressiveFactor);
                          const dailyEarning = baseReward * (blockReward / 3.125) / (difficultyAdjustment || 1.0) * (1 - platformFee / 100) * dailyProfitability * 1.06 * 1.14;
                          return (dailyEarning / 24).toFixed(3);
                        })()}
                        {profitabilitySettings.displayCurrency !== 'USD' ? ` ${profitabilitySettings.displayCurrency}` : ''}
                      </span>
                      <span className="text-gray-500 text-[9px] block font-mono mt-0.5">{t("usd_cloud_label")}</span>
                    </div>
                  </div>
                </div>
              )}

              {/* Interactive Server Rack Visual Block */}
              <div className="bg-[#050505] border border-[#1a1a1a] rounded-3xl p-6">
                <h4 className="font-bebas text-xl tracking-widest text-white mb-4">{t("asic_rack_status_title")}</h4>
                <div className="space-y-3 font-mono text-xs">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {/* Server Module 1 */}
                    <div className="bg-black border border-[#222] p-4 rounded-xl flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <Cpu className="w-4 h-4 text-gray-400" />
                        <div>
                          <span className="text-white font-bold block font-sans">NODE-01-S21</span>
                          <span className="text-[9px] text-gray-500">HASHING BOARD</span>
                        </div>
                      </div>
                      <span className={`w-2 h-2 rounded-full ${currentUser.miningActive !== false ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`} />
                    </div>

                    {/* Server Module 2 */}
                    <div className="bg-black border border-[#222] p-4 rounded-xl flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <Cpu className="w-4 h-4 text-gray-400" />
                        <div>
                          <span className="text-white font-bold block font-sans">NODE-02-S21</span>
                          <span className="text-[9px] text-gray-500">HASHING BOARD</span>
                        </div>
                      </div>
                      <span className={`w-2 h-2 rounded-full ${currentUser.miningActive !== false ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`} />
                    </div>

                    {/* Server Module 3 */}
                    <div className="bg-black border border-[#222] p-4 rounded-xl flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <Cpu className="w-4 h-4 text-gray-400" />
                        <div>
                          <span className="text-white font-bold block font-sans">PUMP-LIQ-01</span>
                          <span className="text-[9px] text-gray-500">COOLING ENGINE</span>
                        </div>
                      </div>
                      <span className={`w-2 h-2 rounded-full ${currentUser.miningActive !== false ? 'bg-blue-500 animate-pulse' : 'bg-red-500'}`} />
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {userTab === 'transfer' && (
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="max-w-md mx-auto"
            >
              {/* Balance Card display */}
              <div className="bg-gradient-to-br from-black to-[#0a0a0a] border border-[#222] rounded-3xl p-6 relative overflow-hidden mb-6 shadow-xl">
                <div className="absolute top-0 right-0 p-4 opacity-5">
                  <Coins className="w-24 h-24 text-yellow-500" />
                </div>
                <span className="text-gray-400 text-[10px] font-bold uppercase tracking-wider block mb-1 font-mono">{t("balance_available_to_transfer")}</span>
                <div className="text-yellow-400 text-3xl font-extrabold font-mono tracking-tight flex items-baseline">
                  <span className="text-sm mr-1 font-semibold">$</span>
                  <span>{(currentUser.balance ?? 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                  <span className="text-xs text-gray-400 font-sans ml-1.5 font-normal">USD</span>
                </div>
              </div>

              {/* Transfer Form */}
              <div className="bg-[#050505] border border-[#222] rounded-3xl p-6 shadow-2xl">
                <div className="mb-6">
                  <h3 className="font-bebas text-2xl tracking-widest text-white flex items-center space-x-2">
                    <ArrowRightLeft className="w-5 h-5 text-[#D90429]" />
                    <span>{t("p2p_transfer_title")}</span>
                  </h3>
                  <p className="text-gray-400 text-xs mt-1 leading-relaxed font-sans">
                    {t("p2p_transfer_desc")}
                  </p>
                </div>

                <form onSubmit={handleP2PTransfer} className="space-y-4">
                  <div>
                    <label className="block text-[10px] uppercase tracking-widest font-black text-gray-400 mb-1 font-mono">{t("recipient_email_label")}</label>
                    <input 
                      type="email" 
                      required
                      placeholder={t("placeholder_corporate_email")} 
                      value={transferRecipientEmail}
                      onChange={e => setTransferRecipientEmail(e.target.value)}
                      className="w-full bg-black border border-[#2c2c2c] focus:border-[#D90429] rounded-xl px-4 py-2.5 text-xs text-white outline-none transition-all font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] uppercase tracking-widest font-black text-gray-400 mb-1 font-mono">{t("monto_a_enviar_usd")}</label>
                    <div className="relative">
                      <span className="absolute left-4 top-2.5 text-gray-500 text-xs font-bold font-mono">$</span>
                      <input 
                        type="number" 
                        required
                        min="1"
                        step="0.01"
                        placeholder="0.00" 
                        value={transferAmount}
                        onChange={e => setTransferAmount(e.target.value)}
                        className="w-full bg-black border border-[#2c2c2c] focus:border-[#D90429] rounded-xl pl-8 pr-4 py-2.5 text-xs text-white outline-none transition-all font-mono"
                      />
                    </div>
                  </div>

                  {transferStatus.message && (
                    <div className={`p-3 rounded-xl border text-xs leading-relaxed ${
                      transferStatus.type === 'success' 
                        ? 'border-green-950/50 bg-green-950/10 text-green-400' 
                        : transferStatus.type === 'error'
                        ? 'border-red-950/50 bg-red-950/10 text-red-400'
                        : 'border-[#222] bg-[#111] text-gray-400'
                    }`}>
                      {transferStatus.message}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={transferStatus.type === 'loading'}
                    className="w-full btn-shimmer bg-[#D90429] hover:bg-red-500 text-white text-xs font-black uppercase tracking-widest py-3 rounded-xl transition-all cursor-pointer shadow-lg shadow-[#D90429]/15 flex items-center justify-center space-x-1.5"
                  >
                    <ArrowRightLeft className="w-4 h-4" />
                    <span>{transferStatus.type === 'loading' ? 'Enviando...' : 'Confirmar Transferencia Segura'}</span>
                  </button>
                </form>
              </div>

              {/* Informational Warning */}
              <div className="mt-4 p-4 bg-[#0a0a0a] border border-[#1a1a1a] rounded-2xl flex items-start space-x-2 text-[10px] text-gray-500 font-mono">
                <ShieldAlert className="w-4 h-4 text-[#D90429] shrink-0 mt-0.5" />
                <p className="font-sans text-[11px] leading-relaxed">
                  {t("transfer_disclaimer_desc")}
                </p>
              </div>
            </motion.div>
          )}

          {userTab === 'convert' && (
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8"
            >
              {/* Left Side: Market Status and live rates */}
              <div className="space-y-6">
                <div className="bg-[#050505] border border-[#222] rounded-3xl p-6 shadow-2xl relative overflow-hidden">
                  <div className="absolute -top-10 -left-10 w-40 h-40 bg-[#D90429]/5 rounded-full filter blur-xl pointer-events-none" />
                  
                  <h3 className="font-bebas text-2xl tracking-widest text-white mb-2 flex items-center space-x-2">
                    <TrendingUp className="w-5 h-5 text-green-500" />
                    <span>{t("live_market_prices")}</span>
                  </h3>
                  <p className="text-gray-400 text-xs leading-relaxed font-sans mb-6">
                    {t("live_market_desc")}
                  </p>

                  <div className="space-y-4">
                    {(() => {
                      const coins = cryptoStats && cryptoStats.crypto ? [
                        { symbol: "BTC", name: "Bitcoin", price: cryptoStats.crypto.bitcoin.usd, change24h: cryptoStats.crypto.bitcoin.usd_24h_change },
                        { symbol: "ETH", name: "Ethereum", price: cryptoStats.crypto.ethereum.usd, change24h: cryptoStats.crypto.ethereum.usd_24h_change },
                        { symbol: "USDT", name: "Tether", price: cryptoStats.crypto.tether.usd, change24h: cryptoStats.crypto.tether.usd_24h_change || 0 },
                        { symbol: "SOL", name: "Solana", price: cryptoStats.crypto.solana?.usd || 148.80, change24h: cryptoStats.crypto.solana?.usd_24h_change || 5.12 }
                      ] : (cryptoStats && cryptoStats.prices ? [
                        { symbol: "BTC", name: "Bitcoin", price: cryptoStats.prices.BTC, change24h: cryptoStats.prices.BTC_change },
                        { symbol: "ETH", name: "Ethereum", price: cryptoStats.prices.ETH, change24h: cryptoStats.prices.ETH_change },
                        { symbol: "USDT", name: "Tether", price: cryptoStats.prices.USDT, change24h: cryptoStats.prices.USDT_change },
                        { symbol: "SOL", name: "Solana", price: cryptoStats.prices.SOL, change24h: cryptoStats.prices.SOL_change }
                      ] : []);

                      return coins.map((coin: any) => {
                        const isUp = parseFloat(coin.change24h || "0") >= 0;
                        return (
                          <div key={coin.symbol} className="flex items-center justify-between p-3.5 bg-black/60 border border-[#161616] rounded-2xl hover:border-[#222] transition-colors">
                            <div className="flex items-center space-x-3">
                              <div className="w-9 h-9 bg-[#111] rounded-xl flex items-center justify-center font-mono font-bold text-white text-xs border border-[#222]">
                                {coin.symbol.slice(0, 3)}
                              </div>
                              <div>
                                <span className="text-white text-xs font-bold block">{coin.name}</span>
                                <span className="text-[10px] text-gray-500 font-mono uppercase">{coin.symbol}</span>
                              </div>
                            </div>
                            <div className="text-right">
                              <span className="text-white text-xs font-mono font-bold block">
                                ${parseFloat(coin.price || "0").toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                              </span>
                              <span className={`text-[10px] font-mono font-bold ${isUp ? 'text-green-500' : 'text-red-500'}`}>
                                {isUp ? '▲' : '▼'} {coin.change24h || "0.00"}%
                              </span>
                            </div>
                          </div>
                        );
                      });
                    })()}
                  </div>
                </div>

                <div className="bg-gradient-to-br from-black to-[#050505] border border-[#1a1a1a] rounded-3xl p-5 text-xs text-gray-400 space-y-3 font-mono">
                  <span className="text-white font-extrabold block uppercase tracking-wider text-[10px]">{t("conversion_table_title")}</span>
                  <div className="grid grid-cols-2 gap-2 text-[11px] leading-relaxed">
                    <div className="bg-white/5 p-2 rounded-xl border border-white/5">
                      <span className="text-gray-500 block text-[9px] uppercase font-bold">1 TH/s Hashrate</span>
                      <strong className="text-white">$10.00 USD</strong>
                    </div>
                    <div className="bg-white/5 p-2 rounded-xl border border-white/5">
                      <span className="text-gray-500 block text-[9px] uppercase font-bold">{t("swaps_title")}</span>
                      <strong className="text-white">{t("ratio_1_1_no_fees")}</strong>
                    </div>
                  </div>
                  <p className="text-[10px] text-gray-500 leading-relaxed font-sans">
                    {t("swaps_desc")}
                  </p>
                </div>
              </div>

              {/* Right Side: Interactive Convert Widget */}
              <div className="bg-[#050505] border border-[#222] rounded-3xl p-6 shadow-2xl relative">
                <div className="absolute top-4 right-4 bg-yellow-500/10 border border-yellow-500/20 text-yellow-500 text-[9px] font-mono font-black uppercase px-2.5 py-1 rounded-full">
                  COINBASE SWAP
                </div>

                <h3 className="font-bebas text-2xl tracking-widest text-white mb-1.5 flex items-center space-x-2">
                  <Coins className="w-5 h-5 text-yellow-500 animate-spin-slow" />
                  <span>CONVERTIDOR INTELIGENTE</span>
                </h3>
                <p className="text-gray-400 text-xs leading-relaxed font-sans mb-6">
                  {t("swap_instructions_desc")}
                </p>

                <form onSubmit={handleCryptoConvert} className="space-y-5">
                  {/* Action Selector */}
                  <div>
                    <label className="block text-[10px] uppercase tracking-widest font-black text-gray-400 mb-2 font-mono">{t("conversion_action_label")}</label>
                    <div className="grid grid-cols-3 gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setConvertType('buy_hashrate');
                          setConvertStatus({ type: 'idle', message: '' });
                        }}
                        className={`p-3 rounded-2xl border text-center transition-all cursor-pointer flex flex-col items-center justify-center space-y-1 ${
                          convertType === 'buy_hashrate' 
                            ? 'bg-[#D90429]/10 border-[#D90429] text-white' 
                            : 'bg-black border-[#222] text-gray-400 hover:border-gray-700'
                        }`}
                      >
                        <Zap className="w-4 h-4 shrink-0" />
                        <span className="text-[9px] font-bold uppercase tracking-wider font-mono">{t("buy_ths_option")}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setConvertType('mined_to_usd');
                          setConvertStatus({ type: 'idle', message: '' });
                        }}
                        className={`p-3 rounded-2xl border text-center transition-all cursor-pointer flex flex-col items-center justify-center space-y-1 ${
                          convertType === 'mined_to_usd' 
                            ? 'bg-[#D90429]/10 border-[#D90429] text-white' 
                            : 'bg-black border-[#222] text-gray-400 hover:border-gray-700'
                        }`}
                      >
                        <RefreshCw className="w-4 h-4 shrink-0" />
                        <span className="text-[9px] font-bold uppercase tracking-wider font-mono">Minado a USD</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setConvertType('usd_to_mined');
                          setConvertStatus({ type: 'idle', message: '' });
                        }}
                        className={`p-3 rounded-2xl border text-center transition-all cursor-pointer flex flex-col items-center justify-center space-y-1 ${
                          convertType === 'usd_to_mined' 
                            ? 'bg-[#D90429]/10 border-[#D90429] text-white' 
                            : 'bg-black border-[#222] text-gray-400 hover:border-gray-700'
                        }`}
                      >
                        <ArrowRightLeft className="w-4 h-4 shrink-0" />
                        <span className="text-[9px] font-bold uppercase tracking-wider font-mono">USD a Minado</span>
                      </button>
                    </div>
                  </div>

                  {/* Show selected Source & Balance */}
                  <div className="bg-black border border-[#161616] rounded-2xl p-4 flex items-center justify-between">
                    <div>
                      <span className="text-gray-500 text-[9px] block uppercase font-mono font-bold">{t("source_balance_label")}</span>
                      <span className="text-white text-xs font-bold font-sans">
                        {convertType === 'buy_hashrate' || convertType === 'usd_to_mined' ? '{t("label_available_balance_usd")}' : 'Saldos Minados (AURA)'}
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="text-gray-500 text-[9px] block uppercase font-mono font-bold">DISPONIBLE</span>
                      <span className="text-yellow-400 font-mono font-bold text-sm">
                        {convertType === 'buy_hashrate' || convertType === 'usd_to_mined' ? (
                          `$${(currentUser.balance ?? 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
                        ) : (
                          `$${(currentUser.minedBalance ?? 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
                        )}
                      </span>
                    </div>
                  </div>

                  {/* Amount input */}
                  <div>
                    <label className="block text-[10px] uppercase tracking-widest font-black text-gray-400 mb-1 font-mono">{t("amount_usd_label")}</label>
                    <div className="relative">
                      <span className="absolute left-4 top-2.5 text-gray-500 text-xs font-bold font-mono">$</span>
                      <input
                        type="number"
                        required
                        min="1"
                        step="0.01"
                        placeholder="0.00"
                        value={convertAmount}
                        onChange={e => setConvertAmount(e.target.value)}
                        className="w-full bg-black border border-[#2c2c2c] focus:border-[#D90429] rounded-xl pl-8 pr-4 py-2.5 text-xs text-white outline-none transition-all font-mono"
                      />
                    </div>
                  </div>

                  {/* Dynamic Calculation Preview */}
                  {convertAmount && Number(convertAmount) > 0 && (
                    <div className="bg-[#D90429]/5 border border-[#D90429]/20 rounded-2xl p-4 space-y-2 text-xs font-mono">
                      <span className="text-gray-400 block text-[9px] font-bold uppercase tracking-wide">{t("deal_preview_label")}</span>
                      <div className="flex justify-between">
                        <span className="text-gray-400">Pagas:</span>
                        <span className="text-white">${Number(convertAmount).toFixed(2)} USD</span>
                      </div>
                      <div className="flex justify-between border-t border-[#222] pt-2">
                        <span className="text-gray-400">Recibes:</span>
                        {convertType === 'buy_hashrate' ? (
                          <strong className="text-green-400">+{(Number(convertAmount) / 10).toFixed(1)} TH/s (Hashrate)</strong>
                        ) : convertType === 'mined_to_usd' ? (
                          <strong className="text-green-400">+${Number(convertAmount).toFixed(2)} USD Disponible</strong>
                        ) : (
                          <strong className="text-green-400">+${Number(convertAmount).toFixed(2)} USD Minado</strong>
                        )}
                      </div>
                    </div>
                  )}

                  {convertStatus.message && (
                    <div className={`p-3 rounded-xl border text-xs leading-relaxed ${
                      convertStatus.type === 'success' 
                        ? 'border-green-950/50 bg-green-950/10 text-green-400' 
                        : 'border-red-950/50 bg-red-950/10 text-red-400'
                    }`}>
                      {convertStatus.message}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={isConverting}
                    className="w-full btn-shimmer bg-[#D90429] hover:bg-red-500 text-white text-xs font-black uppercase tracking-widest py-3 rounded-xl transition-all cursor-pointer shadow-lg shadow-[#D90429]/15 flex items-center justify-center space-x-1.5"
                  >
                    <RefreshCw className={`w-4 h-4 ${isConverting ? 'animate-spin' : ''}`} />
                    <span>{isConverting ? 'Convirtiendo...' : '{t("confirm_instant_conversion")}'}</span>
                  </button>
                </form>
              </div>
            </motion.div>
          )}

          {/* 1. CONTRACTS TAB */}
          {userTab === 'contracts' && (
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="max-w-6xl mx-auto space-y-6"
            >
              <div className="bg-[#050505] border border-[#222] rounded-3xl p-6 shadow-2xl">
                <h3 className="font-bebas text-2xl tracking-widest text-white flex items-center space-x-2 mb-2">
                  <Flame className="w-5 h-5 text-[#D90429]" />
                  <span>{t("vip_mining_power_contracts")}</span>
                </h3>
                <p className="text-gray-400 text-xs leading-relaxed font-sans mb-10">
                  {t("buy_hashrate_disclaimer_desc")}
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                  {VIP_PLANS.map((plan) => {
                    const isGold = plan.id === 'oro';
                    const isLegendary = plan.id === 'legendario';
                    return (
                      <div 
                        key={plan.id}
                        className={`relative group rounded-[32px] bg-black border-2 ${plan.borderColor} p-6 md:p-8 transition-all duration-300 flex flex-col justify-between hover:shadow-2xl hover:shadow-[#D90429]/10`}
                      >
                        {/* Badge */}
                        {isGold && (
                          <div className="absolute -top-3.5 left-1/2 transform -translate-x-1/2 bg-yellow-500 text-black text-[9px] uppercase font-black tracking-widest px-4 py-1 rounded-full shadow-lg font-mono animate-pulse">
                            {t("recomended_vip")}
                          </div>
                        )}
                        {isLegendary && (
                          <div className="absolute -top-3.5 left-1/2 transform -translate-x-1/2 bg-[#D90429] text-white text-[9px] uppercase font-black tracking-widest px-4 py-1 rounded-full shadow-lg font-mono animate-pulse">
                            {t("max_perf")}
                          </div>
                        )}

                        <div>
                          {/* Header */}
                          <div className="flex justify-between items-start mb-6 gap-3">
                            <div>
                              <span className={`text-[10px] md:text-xs uppercase font-extrabold tracking-[0.15em] font-mono block ${plan.textColor}`}>
                                {t(plan.level)}
                              </span>
                              <h4 className="font-bebas text-2xl md:text-3xl tracking-wider text-white group-hover:text-[#D90429] transition-colors mt-1 uppercase">
                                {plan.name}
                              </h4>
                            </div>
                            <div className="bg-yellow-500/5 text-yellow-500 font-extrabold font-mono text-xs md:text-sm px-3.5 py-1.5 rounded-xl border border-yellow-500/30 whitespace-nowrap shrink-0">
                              ${plan.price}.00 USD
                            </div>
                          </div>

                          {/* Power Indicator (POTENCIA ASIC) */}
                          <div className="bg-[#111]/80 rounded-2xl p-4 mb-4 border border-white/5 flex justify-between items-center h-[72px]">
                            <div className="flex items-center space-x-3">
                              <Cpu className="w-5 h-5 shrink-0" style={{ color: plan.color || '#CD7F32' }} />
                              <span className="text-gray-400 text-[10px] md:text-xs uppercase font-extrabold tracking-[0.1em] font-mono break-keep">
                                {t("power_asic_label")}
                              </span>
                            </div>
                            <span className={`text-base md:text-lg font-black font-mono tracking-tight shrink-0 ${plan.textColor}`}>
                              +{plan.hashrate}.0 TH/s
                            </span>
                          </div>

                          {/* Dynamic Estimated Production Card Block */}
                          <div className="bg-[#0c0506]/90 border border-[#D90429]/20 rounded-2xl p-4 mb-4 space-y-3.5 shadow-md shadow-black">
                            {/* Daily Reward Row */}
                            <div className="flex items-center justify-between gap-4 pb-3 border-b border-[#222]/50">
                              <div className="flex items-center space-x-2.5 min-w-0">
                                <TrendingUp className="w-4 h-4 text-[#D90429] shrink-0" />
                                <span className="text-gray-400 text-[9px] md:text-[10px] uppercase font-bold tracking-wider font-mono break-keep leading-relaxed">
                                  {t("plans_est_daily_reward")}
                                </span>
                              </div>
                              <span className="text-emerald-400 font-mono text-xs font-black whitespace-nowrap shrink-0">
                                ≈ {(() => {
                                  const valuePerTh = profitabilitySettings?.valuePerTh ?? 0.031;
                                  const blockReward = profitabilitySettings?.blockReward ?? 3.125;
                                  const difficultyAdjustment = profitabilitySettings?.difficultyAdjustment ?? 1.0;
                                  const platformFee = profitabilitySettings?.platformFee ?? 2.0;
                                  const dailyProfitability = profitabilitySettings?.dailyProfitability ?? 1.0;
                                  
                                  const progressiveFactor = plan.hashrate * plan.hashrate * 0.000018;
                                  const baseReward = (plan.hashrate * valuePerTh + progressiveFactor);
                                  const daily = baseReward * (blockReward / 3.125) / (difficultyAdjustment || 1.0) * (1 - platformFee / 100) * dailyProfitability * 1.06 * 1.14;
                                  
                                  return `${profitabilitySettings?.displayCurrency === 'USD' ? '$' : ''}${daily.toFixed(2)}${profitabilitySettings?.displayCurrency !== 'USD' ? ` ${profitabilitySettings?.displayCurrency}` : ''}`;
                                })()} / {t("day_label")}
                              </span>
                            </div>

                            {/* Monthly Reward Row */}
                            <div className="flex items-center justify-between gap-4 pt-1">
                              <div className="flex items-center space-x-2.5 min-w-0">
                                <Calendar className="w-4 h-4 text-[#D90429] shrink-0" />
                                <span className="text-gray-400 text-[9px] md:text-[10px] uppercase font-bold tracking-wider font-mono break-keep leading-relaxed">
                                  {t("plans_est_monthly_reward")}
                                </span>
                              </div>
                              <span className="text-emerald-400 font-mono text-xs font-black whitespace-nowrap shrink-0">
                                ≈ {(() => {
                                  const valuePerTh = profitabilitySettings?.valuePerTh ?? 0.031;
                                  const blockReward = profitabilitySettings?.blockReward ?? 3.125;
                                  const difficultyAdjustment = profitabilitySettings?.difficultyAdjustment ?? 1.0;
                                  const platformFee = profitabilitySettings?.platformFee ?? 2.0;
                                  const dailyProfitability = profitabilitySettings?.dailyProfitability ?? 1.0;
                                  const monthlyProfitability = profitabilitySettings?.monthlyProfitability ?? 30.0;
                                  
                                  const progressiveFactor = plan.hashrate * plan.hashrate * 0.000018;
                                  const baseReward = (plan.hashrate * valuePerTh + progressiveFactor);
                                  const daily = baseReward * (blockReward / 3.125) / (difficultyAdjustment || 1.0) * (1 - platformFee / 100) * dailyProfitability * 1.06 * 1.14;
                                  const monthly = daily * monthlyProfitability * 1.10;
                                  
                                  return `${profitabilitySettings?.displayCurrency === 'USD' ? '$' : ''}${monthly.toFixed(2)}${profitabilitySettings?.displayCurrency !== 'USD' ? ` ${profitabilitySettings?.displayCurrency}` : ''}`;
                                })()} / {t("month_label")}
                              </span>
                            </div>
                          </div>

                          {/* Rig / Plan Status Indicator */}
                          <div className="flex items-center justify-between bg-black/60 border border-white/5 rounded-xl px-4 py-3 mb-4 text-xs font-mono h-[46px]">
                            <div className="flex items-center space-x-2">
                              <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
                              <span className="text-gray-500 uppercase text-[9px] font-extrabold tracking-widest">{t("asic_status")}</span>
                            </div>
                            <span className="flex items-center text-emerald-400 text-[10px] font-bold tracking-wide whitespace-nowrap">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mr-2 animate-pulse" />
                              {t("online_hashing")}
                            </span>
                          </div>

                          {/* Benefits list */}
                          <ul className="text-xs text-gray-300 font-sans mb-6 divide-y divide-white/5 border-b border-white/5 pb-1">
                            {plan.benefits.map((benefit, idx) => (
                              <li key={idx} className="flex items-start space-x-3 py-3 first:pt-0">
                                <Check className="w-4 h-4 shrink-0 text-yellow-500 mt-0.5" style={{ color: plan.color || '#CD7F32' }} />
                                <span className="text-[11px] leading-relaxed text-gray-300 font-medium break-keep">{t(benefit)}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        <button
                          onClick={() => {
                            setSelectedBuyPlan(plan);
                            setBuyPlanModalOpen(true);
                          }}
                          className="w-full py-4 rounded-2xl text-xs font-black uppercase tracking-widest cursor-pointer text-center flex items-center justify-center space-x-2 transition-all duration-300 bg-[#120204] border border-[#D90429]/60 hover:bg-[#D90429] text-[#D90429] hover:text-white hover:shadow-lg hover:shadow-[#D90429]/20 active:scale-[0.98]"
                        >
                          <ShoppingCart className="w-4 h-4" />
                          <span>{t("acquire_vip_plan")}</span>
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          )}

          {/* 2. PROFILE TAB */}
          {userTab === 'profile' && (
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="max-w-2xl mx-auto space-y-6"
            >
              <div className="bg-[#050505] border border-[#222] rounded-3xl p-6 shadow-2xl space-y-6">
                <div className="flex items-center space-x-4 pb-4 border-b border-[#1c1c1c]">
                  <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-[#800010] to-[#D90429] flex items-center justify-center text-white text-2xl font-bold font-mono">
                    {currentUser.name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <span className="bg-[#D90429]/10 text-[#D90429] text-[9px] font-mono font-bold tracking-widest px-2.5 py-1 rounded-full border border-[#D90429]/20 uppercase">
                      {t("active_partner")}
                    </span>
                    <h3 className="font-bebas text-2xl text-white tracking-wide mt-1.5">{currentUser.name}</h3>
                    <p className="text-gray-500 text-xs font-mono">{currentUser.email}</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-black/40 border border-[#161616] rounded-xl p-4 space-y-1">
                    <span className="text-gray-500 text-[9px] font-mono uppercase block">{t("system_role_label")}</span>
                    <span className="text-white text-xs font-bold font-sans uppercase flex items-center space-x-1.5">
                      <Shield className="w-3.5 h-3.5 text-green-500" />
                      <span>{currentUser.role === 'admin' ? t("main_admin_role") : t("vip_partner_role")}</span>
                    </span>
                  </div>

                  <div className="bg-black/40 border border-[#161616] rounded-xl p-4 space-y-1">
                    <span className="text-gray-500 text-[9px] font-mono uppercase block">{t("registration_date_label")}</span>
                    <span className="text-white text-xs font-bold font-sans font-mono">
                      {new Date(currentUser.registrationDate).toLocaleDateString()}
                    </span>
                  </div>

                  <div className="bg-black/40 border border-[#161616] rounded-xl p-4 space-y-1">
                    <span className="text-gray-500 text-[9px] font-mono uppercase block">{t("code_used_label")}</span>
                    <span className="text-red-500 text-xs font-bold font-mono">
                      {currentUser.codeUsed}
                    </span>
                  </div>

                  <div className="bg-black/40 border border-[#161616] rounded-xl p-4 space-y-1">
                    <span className="text-gray-500 text-[9px] font-mono uppercase block">{t("phone_support_label")}</span>
                    <span className="text-white text-xs font-mono font-bold">
                      {currentUser.phone || t("not_configured_label")}
                    </span>
                  </div>
                </div>

                {/* Audit Box */}
                <div className="bg-black/60 border border-[#1c1c1c] rounded-xl p-4 space-y-3 font-mono text-[11px] text-gray-400">
                  <span className="text-gray-500 font-bold uppercase tracking-wide text-[9px] block">{t("secure_login_audit")}</span>
                  <div className="flex justify-between border-b border-[#111] pb-1.5">
                    <span>Dispositivo Registrado:</span>
                    <span className="text-white font-bold">{currentUser.device || "Mobile Client"}</span>
                  </div>
                  <div className="flex justify-between border-b border-[#111] pb-1.5">
                    <span>Navegador Web:</span>
                    <span className="text-white font-bold">{currentUser.browser || "Standard Browser"}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>{t("ip_address_label")}</span>
                    <span className="text-white font-bold">{currentUser.ip || "127.0.0.1"}</span>
                  </div>
                </div>

                {/* Language Preference Selector */}
                <div className="border-t border-[#1a1a1a] pt-4 space-y-3">
                  <span className="text-white text-xs font-bold font-mono uppercase tracking-wider flex items-center space-x-2 font-mono">
                    <Globe className="w-4 h-4 text-[#D90429]" />
                    <span>{t("profile_language_pref")}</span>
                  </span>
                  
                  <div className="flex flex-wrap gap-3">
                    {languagesList.filter(l => l.active).map((lang) => (
                      <button
                        key={lang.code}
                        type="button"
                        onClick={() => changeLanguage(lang.code)}
                        className={`flex items-center space-x-2 px-4 py-2.5 rounded-xl border font-mono text-xs font-bold cursor-pointer transition-all ${
                          currentLanguage === lang.code
                            ? "bg-[#D90429]/10 border-[#D90429] text-white shadow-lg shadow-[#D90429]/10"
                            : "bg-[#0c0c0c] border-[#222] text-gray-400 hover:text-white hover:border-[#333]"
                        }`}
                      >
                        <span className="text-base">{lang.flag}</span>
                        <span>{lang.name}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Password Change Simulator */}
                <div className="border-t border-[#1a1a1a] pt-4 space-y-4">
                  <span className="text-white text-xs font-bold font-mono uppercase tracking-wider flex items-center space-x-2">
                    <Lock className="w-4 h-4 text-[#D90429]" />
                    <span>{t("update_access_pw")}</span>
                  </span>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[9px] uppercase tracking-wider font-bold text-gray-500 mb-1 font-mono">{t("new_pw_placeholder")}</label>
                      <input 
                        type="password" 
                        placeholder="••••••••" 
                        className="w-full bg-black border border-[#222] focus:border-[#D90429] rounded-xl px-3 py-2 text-xs font-mono text-white outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[9px] uppercase tracking-wider font-bold text-gray-500 mb-1 font-mono">{t("confirm_pw_placeholder")}</label>
                      <input 
                        type="password" 
                        placeholder="••••••••" 
                        className="w-full bg-black border border-[#222] focus:border-[#D90429] rounded-xl px-3 py-2 text-xs font-mono text-white outline-none"
                      />
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => alert(t("alert_password_saved_success"))}
                    className="bg-[#D90429] hover:bg-red-500 text-white text-xs font-bold uppercase tracking-wider py-2 px-5 rounded-xl transition-all cursor-pointer font-mono"
                  >
                    {t("save_changes_btn")}
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          {/* 3. SETTINGS TAB */}
          {userTab === 'settings' && (
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="max-w-2xl mx-auto space-y-6"
            >
              <div className="bg-[#050505] border border-[#222] rounded-3xl p-6 shadow-2xl space-y-6">
                <div>
                  <h3 className="font-bebas text-2xl tracking-widest text-white flex items-center space-x-2">
                    <Settings className="w-5 h-5 text-gray-400" />
                    <span>{t("terminal_config_title")}</span>
                  </h3>
                  <p className="text-gray-400 text-xs mt-1 leading-relaxed font-sans">
                    {t("terminal_config_desc")}
                  </p>
                </div>

                <div className="space-y-4">
                  {/* Preferences Row 1 */}
                  <div className="flex items-center justify-between p-4 bg-black/40 border border-[#161616] rounded-xl">
                    <div>
                      <span className="text-white text-xs font-bold block">{t("usdt_pref_network")}</span>
                      <span className="text-gray-500 text-[10px] font-mono uppercase">{t("active_network_ops")}</span>
                    </div>
                    <select className="bg-black border border-[#222] rounded-lg px-2.5 py-1 text-xs text-white font-mono outline-none">
                      <option>TRON (TRC-20) - ACTIVA</option>
                      <option>Ethereum (ERC-20)</option>
                      <option>BNB Chain (BEP-20)</option>
                    </select>
                  </div>

                  {/* Preferences Row 2 */}
                  <div className="flex items-center justify-between p-4 bg-black/40 border border-[#161616] rounded-xl">
                    <div>
                      <span className="text-white text-xs font-bold block">{t("interface_language_label")}</span>
                      <span className="text-gray-500 text-[10px] font-mono uppercase">{t("interface_language_desc")}</span>
                    </div>
                    <select className="bg-black border border-[#222] rounded-lg px-2.5 py-1 text-xs text-white font-mono outline-none">
                      <option>{t("spanish_language_option")}</option>
                      <option>English (US)</option>
                    </select>
                  </div>

                  {/* Preferences Row 3 */}
                  <div className="flex items-center justify-between p-4 bg-black/40 border border-[#161616] rounded-xl">
                    <div>
                      <span className="text-white text-xs font-bold block">Tema Visual VIP</span>
                      <span className="text-gray-500 text-[10px] font-mono uppercase">{t("skins_selection_desc")}</span>
                    </div>
                    <span className="text-red-500 text-[10px] font-mono uppercase font-bold border border-red-950 bg-red-950/20 px-2 py-0.5 rounded-md">
                      LUXURY DARK (LOCKED)
                    </span>
                  </div>

                  {/* Preferences Row 4 */}
                  <div className="flex items-center justify-between p-4 bg-black/40 border border-[#161616] rounded-xl">
                    <div>
                      <span className="text-white text-xs font-bold block">Notificaciones Push (Navegador)</span>
                      <span className="text-gray-500 text-[10px] font-mono uppercase">{t("immediate_alerts_desc")}</span>
                    </div>
                    {pushPermission === "granted" ? (
                      <span className="text-green-400 text-[10px] font-mono uppercase font-bold border border-green-950 bg-green-950/20 px-2.5 py-1 rounded-md">
                        ✓ ACTIVAS
                      </span>
                    ) : pushPermission === "denied" ? (
                      <span className="text-red-400 text-[10px] font-mono uppercase font-bold border border-red-950 bg-red-950/20 px-2.5 py-1 rounded-md">
                        ⚠️ BLOQUEADAS
                      </span>
                    ) : (
                      <button
                        onClick={requestPushPermission}
                        className="bg-[#D90429] hover:bg-red-600 text-white font-mono text-[10px] font-bold px-3 py-1.5 rounded-lg uppercase tracking-wider transition-all cursor-pointer"
                      >
                        HABILITAR
                      </button>
                    )}
                  </div>
                </div>

                {/* Secure TLS protocol info */}
                <div className="bg-[#120204]/40 border border-[#D90429]/10 rounded-xl p-4 space-y-2 text-[10px] font-mono text-gray-500">
                  <span className="text-red-400 font-bold uppercase tracking-wider text-[9px] block">{t("aura_secure_protocol_terminal")}</span>
                  <p className="font-sans text-[11px] text-gray-400 leading-relaxed">
                    {t("terminal_sync_network_details_desc")}
                  </p>
                </div>
              </div>
            </motion.div>
          )}

          {/* 4. HISTORY TAB */}
          {userTab === 'history' && (
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="max-w-3xl mx-auto space-y-6"
            >
              <div className="bg-[#050505] border border-[#222] rounded-3xl p-6 shadow-2xl">
                <h3 className="font-bebas text-2xl tracking-widest text-white flex items-center space-x-2 mb-2">
                  <FileText className="w-5 h-5 text-teal-400" />
                  <span>{t("secure_ops_history")}</span>
                </h3>
                <p className="text-gray-400 text-xs leading-relaxed font-sans mb-6">
                  {t("transaction_history_desc_info")}
                </p>

                <div className="space-y-3">
                  {[
                    { id: 1, type: "CLAIM", title: t("claim_earnings_history_title"), amount: "+$12.40 USD", date: "Hoy", status: "COMPLETADO", desc: t("claim_earnings_history_desc") },
                    { id: 2, type: "P2P", title: t("p2p_transfer_history_title"), amount: "-$15.00 USD", date: "Ayer", status: "COMPLETADO", desc: t("p2p_transfer_history_desc") },
                    { id: 3, type: "CONTRACT", title: t("contract_activation_history_title"), amount: "$30.00 USD", date: t("days_ago_3"), status: "ACTIVO", desc: t("contract_activation_history_desc") },
                    { id: 4, type: "LOGIN", title: t("secure_login_history_title"), amount: "IP: Sincronizada", date: t("days_ago_4"), status: "EXITOSO", desc: t("auth_partner_from") + " " + currentUser.device }
                  ].map((item) => (
                    <div key={item.id} className="bg-black/40 border border-[#161616] rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 font-sans">
                      <div className="flex items-start space-x-3">
                        <div className={`p-2 rounded-lg border text-xs shrink-0 font-mono font-bold uppercase tracking-wider ${
                          item.type === 'CLAIM' ? 'border-green-500/20 bg-green-500/5 text-green-400' :
                          item.type === 'P2P' ? 'border-yellow-500/20 bg-yellow-500/5 text-yellow-500' :
                          item.type === 'CONTRACT' ? 'border-red-500/20 bg-red-500/5 text-[#D90429]' :
                          'border-gray-500/20 bg-gray-500/5 text-gray-400'
                        }`}>
                          {item.type}
                        </div>
                        <div>
                          <h4 className="text-white text-xs font-bold leading-none mb-1">{item.title}</h4>
                          <span className="text-gray-500 text-[10px] font-mono block">{item.desc}</span>
                        </div>
                      </div>

                      <div className="text-right flex sm:flex-col items-baseline sm:items-end justify-between sm:justify-center font-mono">
                        <span className="text-white text-xs font-bold">{item.amount}</span>
                        <div className="flex items-center space-x-1 mt-0.5">
                          <span className="text-[8px] uppercase font-bold tracking-widest text-green-400 bg-green-950/30 px-1.5 py-0.5 rounded border border-green-950/50">
                            {item.status}
                          </span>
                          <span className="text-gray-500 text-[10px]">• {item.date}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {/* 5. NOTIFICATIONS TAB */}
          {userTab === 'notifications' && (
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="max-w-2xl mx-auto space-y-6"
            >
              <div className="bg-[#050505] border border-[#222] rounded-3xl p-6 shadow-2xl">
                <div className="flex items-center justify-between mb-4 pb-4 border-b border-[#1c1c1c]">
                  <div>
                    <h3 className="font-bebas text-2xl tracking-widest text-white flex items-center space-x-2">
                      <Bell className="w-5 h-5 text-green-400" />
                      <span>{t("notifications_inbox_title")}</span>
                    </h3>
                    <p className="text-gray-400 text-xs mt-1 leading-relaxed font-sans">
                      {t("announcements_desc_info")}
                    </p>
                  </div>
                  {activeAnnouncements.length > 0 && (
                    <button
                      type="button"
                      onClick={() => alert(t("alert_notifications_read"))}
                      className="text-gray-500 hover:text-white text-xs font-mono font-bold uppercase transition-colors"
                    >
                      Limpiar Todo
                    </button>
                  )}
                </div>

                <div className="space-y-3.5">
                  {activeAnnouncements.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-12 space-y-3 text-center">
                      <Bell className="w-8 h-8 text-gray-700" />
                      <p className="text-xs text-gray-500 font-mono">{t("empty_inbox_no_ads")}</p>
                    </div>
                  ) : (
                    activeAnnouncements.map((ann) => {
                      const isRead = readAnnouncements.includes(ann.id);
                      const styling = ann.priority === 'urgent' 
                        ? { badge: 'bg-red-500/10 text-[#D90429] border-[#D90429]/30' } 
                        : ann.priority === 'important'
                          ? { badge: 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20' }
                          : { badge: 'bg-blue-500/10 text-blue-400 border-blue-500/20' };

                      return (
                        <div
                          key={ann.id}
                          className={`p-4 rounded-xl border border-[#161616] transition-all duration-300 ${isRead ? 'bg-black/30 opacity-70' : 'bg-[#D90429]/5 border-[#D90429]/15'}`}
                        >
                          <div className="flex items-center justify-between mb-1.5">
                            <span className={`px-2 py-0.5 rounded text-[8px] font-mono font-bold uppercase border ${styling.badge}`}>
                              {ann.priority === 'urgent' ? 'Urgente' : ann.priority === 'important' ? 'Importante' : 'Normal'}
                            </span>
                            <span className="text-[10px] text-gray-500 font-mono">
                              {new Date(ann.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                          <h4 className="text-white text-xs sm:text-sm font-bold font-mono tracking-wide leading-tight mb-1">
                            {ann.title}
                          </h4>
                          <p className="text-gray-400 text-xs font-sans leading-relaxed break-words whitespace-pre-line mb-3">
                            {ann.message}
                          </p>
                          {!isRead && (
                            <button
                              onClick={() => handleMarkAsRead(ann.id)}
                              className="text-[10px] font-mono text-[#D90429] hover:text-white transition-colors cursor-pointer border border-[#D90429]/30 hover:border-[#D90429] px-2.5 py-1 rounded-lg bg-[#D90429]/5 hover:bg-[#D90429]/10"
                            >
                              {t("mark_as_read_btn")}
                            </button>
                          )}
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </motion.div>
          )}

          {/* 6. SUPPORT & HELP TAB */}
          {userTab === 'support' && (
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="max-w-7xl mx-auto space-y-8"
            >
              {/* Info banner explaining destination configured email */}
              <div className="bg-[#050505] border border-red-500/20 rounded-2xl p-4 flex items-center space-x-3.5">
                <div className="p-2 bg-[#D90429]/10 rounded-xl text-[#D90429] border border-[#D90429]/20 shrink-0">
                  <Info className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs text-gray-300 font-sans leading-relaxed">
                    t("support_console_routing_info").split("{supportEmail}")[0] + supportEmail + t("support_console_routing_info").split("{supportEmail}")[1]
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Left Column: Direct Ticket & Suggestions Forms */}
                <div className="space-y-8">
                  {/* Direct Support Form Card */}
                  <div className="bg-[#050505] border border-[#222] rounded-3xl p-6 shadow-xl">
                    <h3 className="font-bebas text-2xl tracking-widest text-white flex items-center space-x-2.5 mb-4">
                      <MessageSquare className="w-5 h-5 text-[#D90429]" />
                      <span>{t("send_direct_support_ticket")}</span>
                    </h3>
                    <p className="text-xs text-gray-400 mb-6 font-sans leading-relaxed">
                      {t("support_center_desc_info")}
                    </p>

                    <form onSubmit={handleSendSupportMessage} className="space-y-4 font-sans">
                      <div>
                        <label className="block text-[10px] uppercase font-bold tracking-wider text-gray-400 mb-1">{t("support_subject_label")}</label>
                        <input
                          type="text"
                          required
                          placeholder={t("support_subject_placeholder")}
                          value={supportSubject}
                          onChange={e => setSupportSubject(e.target.value)}
                          className="w-full bg-black border border-[#222] focus:border-[#D90429] rounded-xl px-3.5 py-2.5 text-xs text-white outline-none transition-all"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] uppercase font-bold tracking-wider text-gray-400 mb-1">Mensaje Detallado</label>
                        <textarea
                          required
                          rows={4}
                          placeholder={t("support_details_placeholder")}
                          value={supportMessage}
                          onChange={e => setSupportMessage(e.target.value)}
                          className="w-full bg-black border border-[#222] focus:border-[#D90429] rounded-xl px-3.5 py-2.5 text-xs text-white outline-none transition-all resize-none"
                        />
                      </div>

                      {supportStatus.type !== 'idle' && (
                        <div className={`p-3 rounded-xl text-xs font-mono border ${
                          supportStatus.type === 'success' ? 'bg-green-500/10 border-green-500/20 text-green-400' : 'bg-red-500/10 border-red-500/20 text-red-400'
                        }`}>
                          {supportStatus.message}
                        </div>
                      )}

                      <button
                        type="submit"
                        disabled={isSendingSupport}
                        className="w-full py-3 bg-[#D90429] hover:bg-[#ef233c] text-white font-bold uppercase text-xs tracking-wider rounded-xl transition-all shadow-lg flex items-center justify-center space-x-2 cursor-pointer border border-[#D90429]"
                      >
                        {isSendingSupport ? (
                          <RefreshCw className="w-4 h-4 animate-spin animate-spin-fast" />
                        ) : (
                          <Send className="w-3.5 h-3.5" />
                        )}
                        <span>{isSendingSupport ? t("saving_label") : t("send_support_ticket_btn")}</span>
                      </button>
                    </form>
                  </div>

                  {/* Suggestions Form Card */}
                  <div className="bg-[#050505] border border-[#222] rounded-3xl p-6 shadow-xl">
                    <h3 className="font-bebas text-2xl tracking-widest text-white flex items-center space-x-2.5 mb-4">
                      <Sparkles className="w-5 h-5 text-yellow-500" />
                      <span>{t("suggestions_mailbox_title")}</span>
                    </h3>
                    <p className="text-xs text-gray-400 mb-6 font-sans leading-relaxed">
                      {t("suggestions_desc_info")}
                    </p>

                    <form onSubmit={handleSendSuggestion} className="space-y-4 font-sans">
                      <div>
                        <label className="block text-[10px] uppercase font-bold tracking-wider text-gray-400 mb-1">{t("your_suggestion_label")}</label>
                        <textarea
                          required
                          rows={3}
                          placeholder={t("suggestion_placeholder")}
                          value={suggestionText}
                          onChange={e => setSuggestionText(e.target.value)}
                          className="w-full bg-black border border-[#222] focus:border-[#D90429] rounded-xl px-3.5 py-2.5 text-xs text-white outline-none transition-all resize-none"
                        />
                      </div>

                      {suggestionStatus.type !== 'idle' && (
                        <div className={`p-3 rounded-xl text-xs font-mono border ${
                          suggestionStatus.type === 'success' ? 'bg-green-500/10 border-green-500/20 text-green-400' : 'bg-red-500/10 border-red-500/20 text-red-400'
                        }`}>
                          {suggestionStatus.message}
                        </div>
                      )}

                      <button
                        type="submit"
                        disabled={isSendingSuggestion}
                        className="w-full py-3 bg-white hover:bg-gray-100 text-black font-bold uppercase text-xs tracking-wider rounded-xl transition-all shadow-lg flex items-center justify-center space-x-2 cursor-pointer border border-white"
                      >
                        {isSendingSuggestion ? (
                          <RefreshCw className="w-4 h-4 animate-spin text-black" />
                        ) : (
                          <Plus className="w-3.5 h-3.5 text-black" />
                        )}
                        <span>{isSendingSuggestion ? 'Guardando sugerencia...' : 'Enviar sugerencia'}</span>
                      </button>
                    </form>
                  </div>
                </div>

                {/* Right Column: Premium Chat 24/7 */}
                <div className="flex flex-col h-full justify-stretch">
                  {currentUser && (currentUser.planActive === true || (currentUser.hashrate && currentUser.hashrate > 0)) ? (
                    /* Render Premium Chat Chatbot */
                    <div className="bg-[#050505] border border-red-500/30 rounded-3xl shadow-xl flex flex-col h-[580px] overflow-hidden">
                      {/* Chat Header */}
                      <div className="bg-[#0e0304] border-b border-[#222] p-4 flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <div className="p-2 bg-[#D90429]/10 border border-[#D90429]/30 rounded-xl text-[#D90429] shrink-0 relative animate-pulse">
                            <Crown className="w-4 h-4 text-[#D90429]" />
                          </div>
                          <div>
                            <div className="flex items-center space-x-1.5">
                              <h4 className="text-white text-xs font-mono font-bold uppercase tracking-wider">Aura AI Premium</h4>
                              <span className="text-[7px] bg-[#D90429]/10 text-[#D90429] border border-[#D90429]/20 px-1 py-0.2 rounded font-mono uppercase font-black tracking-widest">VIP 24/7</span>
                            </div>
                            <p className="text-[10px] text-gray-500 font-sans">{t("crypto_assistant_online")}</p>
                          </div>
                        </div>
                        <div className="flex items-center space-x-1.5">
                          <span className="w-2 h-2 rounded-full bg-green-500" />
                          <span className="text-[9px] font-mono text-gray-400 uppercase tracking-widest font-bold">{t("status_active")}</span>
                        </div>
                      </div>

                      {/* Chat Messages */}
                      <div className="flex-1 overflow-y-auto p-4 space-y-4 font-sans scrollbar-none flex flex-col">
                        {chatMessages.map((msg, idx) => (
                          <div
                            key={idx}
                            className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                          >
                            <div
                              className={`max-w-[85%] rounded-2xl p-3.5 text-xs leading-relaxed font-sans ${
                                msg.sender === 'user'
                                  ? 'bg-[#D90429] text-white rounded-tr-none'
                                  : 'bg-black/60 border border-[#222] text-gray-200 rounded-tl-none'
                              }`}
                            >
                              <p className="whitespace-pre-line">{msg.text}</p>
                              <span className="block text-[8px] opacity-40 font-mono mt-1 text-right">
                                {msg.timestamp}
                              </span>
                            </div>
                          </div>
                        ))}
                        {isTypingChat && (
                          <div className="flex justify-start">
                            <div className="bg-black/60 border border-[#222] rounded-2xl rounded-tl-none p-3.5 text-xs text-gray-400 flex items-center space-x-1.5">
                              <span className="w-1.5 h-1.5 rounded-full bg-gray-500 animate-bounce" style={{ animationDelay: '0ms' }} />
                              <span className="w-1.5 h-1.5 rounded-full bg-gray-500 animate-bounce" style={{ animationDelay: '150ms' }} />
                              <span className="w-1.5 h-1.5 rounded-full bg-gray-500 animate-bounce" style={{ animationDelay: '300ms' }} />
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Chat Input */}
                      <form onSubmit={handleSendChatMessage} className="p-4 border-t border-[#222] bg-[#0c0203]/40 flex space-x-2">
                        <input
                          type="text"
                          placeholder={t("assistant_placeholder")}
                          value={currentChatMessage}
                          onChange={e => setCurrentChatMessage(e.target.value)}
                          disabled={isTypingChat}
                          className="flex-1 bg-black border border-[#222] focus:border-[#D90429] rounded-xl px-4 py-3 text-xs text-white outline-none transition-all"
                        />
                        <button
                          type="submit"
                          disabled={isTypingChat || !currentChatMessage.trim()}
                          className="p-3 bg-[#D90429] hover:bg-[#ef233c] text-white rounded-xl transition-all cursor-pointer flex items-center justify-center disabled:opacity-45 border border-[#D90429]"
                        >
                          <Send className="w-4 h-4" />
                        </button>
                      </form>
                    </div>
                  ) : (
                    /* Render Locked Non-Premium Screen */
                    <div className="bg-[#050505] border border-[#222] rounded-3xl p-8 shadow-xl flex flex-col items-center justify-center text-center flex-1 min-h-[480px]">
                      <div className="p-4 bg-[#D90429]/5 border border-[#D90429]/20 rounded-full text-[#D90429] mb-5 animate-pulse">
                        <Crown className="w-10 h-10" />
                      </div>
                      <h4 className="font-bebas text-2xl tracking-widest text-white mb-2 uppercase">{t("premium_ai_support_title")}</h4>
                      <p className="text-[#D90429] font-mono text-xs uppercase tracking-widest font-bold mb-4">ACCESO RESTRINGIDO A CLIENTES PREMIUM</p>
                      <p className="text-gray-400 text-xs font-sans leading-relaxed max-w-sm mb-6">
                        {t("ai_chat_disclaimer_desc")}
                      </p>

                      {/* Premium Benefits List */}
                      <div className="w-full max-w-sm bg-black/50 border border-[#1a1a1a] rounded-2xl p-4 mb-6 text-left space-y-2.5 font-sans">
                        <div className="flex items-start space-x-2">
                          <Check className="w-3.5 h-3.5 text-[#D90429] shrink-0 mt-0.5" />
                          <span className="text-[11px] text-gray-300">{t("support_feature_1")}</span>
                        </div>
                        <div className="flex items-start space-x-2">
                          <Check className="w-3.5 h-3.5 text-[#D90429] shrink-0 mt-0.5" />
                          <span className="text-[11px] text-gray-300">{t("support_feature_2")}</span>
                        </div>
                        <div className="flex items-start space-x-2">
                          <Check className="w-3.5 h-3.5 text-[#D90429] shrink-0 mt-0.5" />
                          <span className="text-[11px] text-gray-300">{t("support_feature_3")}</span>
                        </div>
                      </div>

                      <button
                        onClick={() => changeUserTab('contracts')}
                        className="px-6 py-3 bg-[#D90429] hover:bg-[#ef233c] text-white font-bold uppercase text-xs tracking-wider rounded-xl transition-all shadow-lg hover:shadow-red-900/30 cursor-pointer flex items-center space-x-2 border border-[#D90429]"
                      >
                        <Zap className="w-4 h-4 text-white animate-bounce" />
                        <span>{t("buy_mining_power_now")}</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          )}

        </div>
      )}

      {/* ---------------------------------------------------------------------------
          MODAL 1: CREATE INVITATION CODE
          --------------------------------------------------------------------------- */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="w-full max-w-md bg-[#0a0a0a] border border-[#222] rounded-xl p-6 shadow-2xl relative">
            <h3 className="font-bebas text-2xl tracking-wide mb-2 text-[#D90429]">{t("create_new_code_title")}</h3>
            <p className="text-xs text-gray-400 mb-5">{t("create_new_code_desc")}</p>
            
            <form onSubmit={handleCreateCode} className="space-y-4">
              <div>
                <label className="block text-[10px] uppercase tracking-wider font-bold text-gray-400 mb-1">{t("access_code_label")}</label>
                <div className="flex space-x-2">
                  <input 
                    type="text" 
                    required
                    placeholder={t("write_code_placeholder")} 
                    value={newCodeForm.code}
                    onChange={e => setNewCodeForm(prev => ({ ...prev, code: e.target.value }))}
                    className="flex-1 bg-[#111] border border-[#2a2a2a] focus:border-[#D90429] rounded-lg px-3 py-2 text-xs font-mono text-white outline-none transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const randomStr = Math.random().toString(36).substring(2, 6).toUpperCase() + "-" + Math.random().toString(36).substring(2, 6).toUpperCase();
                      setNewCodeForm(prev => ({ ...prev, code: `AURA-${randomStr}` }));
                    }}
                    className="bg-gray-800 hover:bg-gray-700 text-xs px-3 py-2 rounded-lg font-bold border border-gray-700 transition-colors cursor-pointer text-gray-300"
                  >
                    Aleatorio
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-[10px] uppercase tracking-wider font-bold text-gray-400 mb-1">{t("description_owner_label")}</label>
                <input 
                  type="text" 
                  required
                  placeholder="Ej. Promo Comunidad Vip, Acceso Especial Beta" 
                  value={newCodeForm.description}
                  onChange={e => setNewCodeForm(prev => ({ ...prev, description: e.target.value }))}
                  className="w-full bg-[#111] border border-[#2a2a2a] focus:border-[#D90429] rounded-lg px-3 py-2 text-xs text-white outline-none transition-colors"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] uppercase tracking-wider font-bold text-gray-400 mb-1">{t("uses_limit_label")}</label>
                  <input 
                    type="number" 
                    required
                    min="1"
                    max="99999"
                    value={newCodeForm.maxUses}
                    onChange={e => setNewCodeForm(prev => ({ ...prev, maxUses: e.target.value }))}
                    className="w-full bg-[#111] border border-[#2a2a2a] focus:border-[#D90429] rounded-lg px-3 py-2 text-xs text-white outline-none transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase tracking-wider font-bold text-gray-400 mb-1">{t("expires_at_optional_label")}</label>
                  <input 
                    type="date" 
                    value={newCodeForm.expiresAt}
                    onChange={e => setNewCodeForm(prev => ({ ...prev, expiresAt: e.target.value }))}
                    className="w-full bg-[#111] border border-[#2a2a2a] focus:border-[#D90429] rounded-lg px-3 py-2 text-xs text-white outline-none transition-colors"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] uppercase tracking-wider font-bold text-gray-400 mb-1">{t("label_referred_to_optional")}</label>
                <input 
                  type="text" 
                  placeholder={t("owner_placeholder")} 
                  value={newCodeForm.referredUserId}
                  onChange={e => setNewCodeForm(prev => ({ ...prev, referredUserId: e.target.value }))}
                  className="w-full bg-[#111] border border-[#2a2a2a] focus:border-[#D90429] rounded-lg px-3 py-2 text-xs text-white outline-none transition-colors"
                />
              </div>

              <div className="flex justify-end space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="bg-transparent border border-[#333] hover:bg-gray-900 text-gray-400 hover:text-white px-4 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
                >
                  {t("btn_cancel")}
                </button>
                <button
                  type="submit"
                  className="bg-[#D90429] hover:bg-[#b00320] text-white px-5 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
                >
                  {t("create_code_btn")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ---------------------------------------------------------------------------
          MODAL 2: EDIT INVITATION CODE
          --------------------------------------------------------------------------- */}
      {showEditModal && editCodeForm && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="w-full max-w-md bg-[#0a0a0a] border border-[#222] rounded-xl p-6 shadow-2xl relative">
            <h3 className="font-bebas text-2xl tracking-wide mb-2 text-[#D90429]">{t("edit_code_title")}</h3>
            <p className="text-xs text-gray-400 mb-5">{t("edit_code_params_desc")} {editCodeForm.code}.</p>
            
            <form onSubmit={handleUpdateCode} className="space-y-4">
              <div>
                <label className="block text-[10px] uppercase tracking-wider font-bold text-gray-400 mb-1">{t("immutable_code_label")}</label>
                <input 
                  type="text" 
                  disabled
                  value={editCodeForm.code}
                  className="w-full bg-gray-900 border border-[#333] rounded-lg px-3 py-2 text-xs font-mono text-gray-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-[10px] uppercase tracking-wider font-bold text-gray-400 mb-1">{t("description_owner_label")}</label>
                <input 
                  type="text" 
                  required
                  value={editCodeForm.description}
                  onChange={e => setEditCodeForm(prev => prev ? { ...prev, description: e.target.value } : null)}
                  className="w-full bg-[#111] border border-[#2a2a2a] focus:border-[#D90429] rounded-lg px-3 py-2 text-xs text-white outline-none transition-colors"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] uppercase tracking-wider font-bold text-gray-400 mb-1">{t("max_uses_label")}</label>
                  <input 
                    type="number" 
                    required
                    min="1"
                    value={editCodeForm.maxUses}
                    onChange={e => {
                      const val = parseInt(e.target.value) || 0;
                      setEditCodeForm(prev => prev ? { ...prev, maxUses: val } : null);
                    }}
                    className="w-full bg-[#111] border border-[#2a2a2a] focus:border-[#D90429] rounded-lg px-3 py-2 text-xs text-white outline-none transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase tracking-wider font-bold text-gray-400 mb-1">{t("label_uses_remaining")}</label>
                  <input 
                    type="number" 
                    required
                    min="0"
                    value={editCodeForm.usesRemaining}
                    onChange={e => {
                      const val = parseInt(e.target.value) || 0;
                      setEditCodeForm(prev => prev ? { ...prev, usesRemaining: val } : null);
                    }}
                    className="w-full bg-[#111] border border-[#2a2a2a] focus:border-[#D90429] rounded-lg px-3 py-2 text-xs text-white outline-none transition-colors"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] uppercase tracking-wider font-bold text-gray-400 mb-1">{t("expires_at_optional_label")}</label>
                  <input 
                    type="date" 
                    value={editCodeForm.expiresAt ? editCodeForm.expiresAt.substring(0, 10) : ""}
                    onChange={e => {
                      const val = e.target.value ? new Date(e.target.value).toISOString() : null;
                      setEditCodeForm(prev => prev ? { ...prev, expiresAt: val } : null);
                    }}
                    className="w-full bg-[#111] border border-[#2a2a2a] focus:border-[#D90429] rounded-lg px-3 py-2 text-xs text-white outline-none transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase tracking-wider font-bold text-gray-400 mb-1">Estado</label>
                  <select
                    value={editCodeForm.status}
                    onChange={e => setEditCodeForm(prev => prev ? { ...prev, status: e.target.value as any } : null)}
                    className="w-full bg-[#111] border border-[#2a2a2a] focus:border-[#D90429] rounded-lg px-3 py-2 text-xs text-white outline-none transition-colors"
                  >
                    <option value="active">Activo</option>
                    <option value="expired">Expirado</option>
                    <option value="depleted">Agotado</option>
                    <option value="disabled">Deshabilitado</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[10px] uppercase tracking-wider font-bold text-gray-400 mb-1">{t("label_referred_to_optional")}</label>
                <input 
                  type="text" 
                  value={editCodeForm.referredUserId || ""}
                  onChange={e => setEditCodeForm(prev => prev ? { ...prev, referredUserId: e.target.value || null } : null)}
                  className="w-full bg-[#111] border border-[#2a2a2a] focus:border-[#D90429] rounded-lg px-3 py-2 text-xs text-white outline-none transition-colors"
                />
              </div>

              <div className="flex justify-end space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowEditModal(false);
                    setEditCodeForm(null);
                  }}
                  className="bg-transparent border border-[#333] hover:bg-gray-900 text-gray-400 hover:text-white px-4 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
                >
                  {t("btn_cancel")}
                </button>
                <button
                  type="submit"
                  className="bg-[#D90429] hover:bg-[#b00320] text-white px-5 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
                >
                  {t("save_changes_btn")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ---------------------------------------------------------------------------
          MODAL 3: DUPLICATE INVITATION CODE
          --------------------------------------------------------------------------- */}
      {showDuplicateModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="w-full max-w-sm bg-[#0a0a0a] border border-[#222] rounded-xl p-6 shadow-2xl relative">
            <h3 className="font-bebas text-2xl tracking-wide mb-2 text-[#D90429]">{t("duplicate_code_title")}</h3>
            <p className="text-xs text-gray-400 mb-5">
              t("duplicate_code_desc") + " [" + duplicateCodeForm.originalCode + "]"
            </p>
            
            <form onSubmit={handleDuplicateCodeSubmit} className="space-y-4">
              <div>
                <label className="block text-[10px] uppercase tracking-wider font-bold text-gray-400 mb-1">{t("new_code_name_label")}</label>
                <input 
                  type="text" 
                  required
                  value={duplicateCodeForm.newCode}
                  onChange={e => setDuplicateCodeForm(prev => ({ ...prev, newCode: e.target.value }))}
                  className="w-full bg-[#111] border border-[#2a2a2a] focus:border-[#D90429] rounded-lg px-3 py-2 text-xs font-mono text-white outline-none transition-colors"
                />
              </div>

              <div className="flex justify-end space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowDuplicateModal(false)}
                  className="bg-transparent border border-[#333] hover:bg-gray-900 text-gray-400 hover:text-white px-4 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
                >
                  {t("btn_cancel")}
                </button>
                <button
                  type="submit"
                  className="bg-[#D90429] hover:bg-[#b00320] text-white px-5 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
                >
                  {t("duplicate_btn")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ---------------------------------------------------------------------------
          MODAL 4: USERS REGISTERED WITH SPECIFIC CODE
          --------------------------------------------------------------------------- */}
      {showUserDetailModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="w-full max-w-3xl bg-[#0a0a0a] border border-[#222] rounded-xl p-6 shadow-2xl relative flex flex-col max-h-[90vh]">
            <div className="mb-4">
              <h3 className="font-bebas text-2xl tracking-wide text-[#D90429]">
                USUARIOS REGISTRADOS CON: {showUserDetailModal.code}
              </h3>
              <p className="text-xs text-gray-400 mt-1">
                Descripción: {showUserDetailModal.description}
              </p>
            </div>

            <div className="flex-1 overflow-y-auto min-h-[200px]">
              {getUsersRegisteredWithCode(showUserDetailModal.code).length === 0 ? (
                <div className="py-12 text-center text-gray-500 font-mono text-xs">
                  {t("no_users_registered_with_code")}
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="bg-[#111] text-gray-400 uppercase font-bold tracking-wider text-[10px] border-b border-[#222]">
                        <th className="py-2.5 px-3">Nombre</th>
                        <th className="py-2.5 px-3">Email</th>
                        <th className="py-2.5 px-3">Fecha</th>
                        <th className="py-2.5 px-3">IP</th>
                        <th className="py-2.5 px-3">Dispositivo</th>
                        <th className="py-2.5 px-3">Navegador</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#1e1e1e]">
                      {getUsersRegisteredWithCode(showUserDetailModal.code).map(u => (
                        <tr key={u.id} className="hover:bg-gray-900/50">
                          <td className="py-3 px-3 font-bold text-white">{u.name}</td>
                          <td className="py-3 px-3 text-gray-300 font-mono">{u.email}</td>
                          <td className="py-3 px-3 text-gray-400">
                            {new Date(u.registrationDate).toLocaleDateString('es-ES')}
                          </td>
                          <td className="py-3 px-3 text-gray-400 font-mono">{u.ip}</td>
                          <td className="py-3 px-3">
                            <span className="text-xs bg-[#222] px-2 py-0.5 rounded text-gray-300">
                              {u.device}
                            </span>
                          </td>
                          <td className="py-3 px-3 text-gray-400">{u.browser}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <div className="flex justify-end pt-4 border-t border-[#222] mt-4">
              <button
                onClick={() => setShowUserDetailModal(null)}
                className="bg-[#D90429] hover:bg-[#b00320] text-white px-5 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
              >
                t("btn_close_window")
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ---------------------------------------------------------------------------
          MODAL 5: MODIFY USER BALANCE
          --------------------------------------------------------------------------- */}
      {balanceModalUser && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="w-full max-w-md bg-[#0a0a0a] border border-[#222] rounded-xl p-6 shadow-2xl relative">
            <h3 className="font-bebas text-2xl tracking-wide mb-2 text-[#D90429]">{t("modify_user_balance_title")}</h3>
            <p className="text-xs text-gray-300 mb-2">
              {t("user_label")} <span className="text-white font-bold">{balanceModalUser.name}</span> ({balanceModalUser.email})
            </p>
            <div className="bg-[#111] p-3 rounded-lg border border-[#222] mb-5 flex justify-between items-center">
              <span className="text-xs text-gray-400">{t("label_current_balance_colon")}</span>
              <span className="inline-flex items-center space-x-1 text-yellow-400 font-bold font-mono text-sm">
                <Coins className="w-4 h-4 text-yellow-500" />
                <span>${(balanceModalUser.balance ?? 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
              </span>
            </div>

            <form onSubmit={handleUpdateBalance} className="space-y-4">
              <div>
                <label className="block text-[10px] uppercase tracking-wider font-bold text-gray-400 mb-1.5">{t("action_to_perform_label")}</label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => setBalanceAction("add")}
                    className={`px-3 py-2 text-xs font-bold rounded-lg border uppercase transition-colors cursor-pointer text-center ${
                      balanceAction === "add"
                        ? "bg-green-500/10 text-green-400 border-green-500/30"
                        : "bg-transparent text-gray-400 border-[#222] hover:bg-gray-900"
                    }`}
                  >
                    Sumar (+)
                  </button>
                  <button
                    type="button"
                    onClick={() => setBalanceAction("subtract")}
                    className={`px-3 py-2 text-xs font-bold rounded-lg border uppercase transition-colors cursor-pointer text-center ${
                      balanceAction === "subtract"
                        ? "bg-red-500/10 text-red-400 border-red-500/30"
                        : "bg-transparent text-gray-400 border-[#222] hover:bg-gray-900"
                    }`}
                  >
                    Restar (-)
                  </button>
                  <button
                    type="button"
                    onClick={() => setBalanceAction("set")}
                    className={`px-3 py-2 text-xs font-bold rounded-lg border uppercase transition-colors cursor-pointer text-center ${
                      balanceAction === "set"
                        ? "bg-blue-500/10 text-blue-400 border-blue-500/30"
                        : "bg-transparent text-gray-400 border-[#222] hover:bg-gray-900"
                    }`}
                  >
                    Fijar (=)
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-[10px] uppercase tracking-wider font-bold text-gray-400 mb-1">{t("monto_usd_label")}</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <span className="text-gray-500 text-xs">$</span>
                  </div>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    required
                    placeholder="0.00"
                    value={balanceAmount}
                    onChange={e => setBalanceAmount(e.target.value)}
                    className="w-full bg-[#111] border border-[#2a2a2a] focus:border-[#D90429] rounded-lg pl-7 pr-3 py-2 text-xs font-mono text-white outline-none transition-colors"
                  />
                </div>
              </div>

              {balanceError && (
                <div className="bg-red-950/20 border border-red-900/30 text-red-400 p-2.5 rounded-lg text-xs font-semibold">
                  {balanceError}
                </div>
              )}

              <div className="flex justify-end space-x-3 pt-4 border-t border-[#222]">
                <button
                  type="button"
                  onClick={() => setBalanceModalUser(null)}
                  className="bg-transparent border border-[#333] hover:bg-gray-900 text-gray-400 hover:text-white px-4 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
                >
                  {t("btn_cancel")}
                </button>
                <button
                  type="submit"
                  disabled={isUpdatingBalance}
                  className={`bg-[#D90429] hover:bg-[#b00320] text-white px-5 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer flex items-center space-x-1.5 ${
                    isUpdatingBalance ? "opacity-50 pointer-events-none" : ""
                  }`}
                >
                  <span>{isUpdatingBalance ? "Procesando..." : "Aplicar Saldo"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ---------------------------------------------------------------------------
          MODAL 5.5: DOUBLE CONFIRMATION USER DELETION MODAL
          --------------------------------------------------------------------------- */}
      {deletingUser && deleteConfirmStep > 0 && (
        <div className="fixed inset-0 bg-black/90 backdrop-blur-md flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="w-full max-w-md bg-[#0a0a0a] border border-[#222] rounded-xl p-6 shadow-2xl relative">
            <div className="flex items-center space-x-2 text-red-500 mb-4 border-b border-[#222] pb-3">
              <ShieldAlert className="w-6 h-6 shrink-0" />
              <h3 className="font-bebas text-2xl tracking-wide">{t("permanent_vip_delete_title")}</h3>
            </div>

            {deleteConfirmStep === 1 ? (
              <div className="space-y-4">
                <p className="text-xs text-gray-300 leading-relaxed">
                  {t("delete_partner_confirm_desc")}
                </p>
                <div className="bg-[#111] p-3 rounded-lg border border-[#222] space-y-1.5">
                  <div className="text-xs text-gray-400">{t("selected_partner_label")}</div>
                  <div className="text-sm font-bold text-white">{deletingUser.name}</div>
                  <div className="text-xs text-gray-300 font-mono">{deletingUser.email}</div>
                  <div className="text-[10px] text-gray-500 font-mono">ID: {deletingUser.id}</div>
                </div>
                <div className="bg-red-500/10 text-red-400 border border-red-500/20 p-3 rounded-lg text-xs leading-relaxed">
                  {t("delete_partner_warning").replace("{balance}", (deletingUser.balance ?? 0).toLocaleString('en-US', { minimumFractionDigits: 2 })).replace("{hashrate}", String(deletingUser.hashrate ?? 12.5))}
                </div>
                <div className="flex justify-end space-x-3 pt-4 border-t border-[#222]">
                  <button
                    onClick={() => {
                      setDeletingUser(null);
                      setDeleteConfirmStep(0);
                    }}
                    className="bg-transparent border border-[#333] hover:bg-gray-900 text-gray-400 hover:text-white px-4 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
                  >
                    {t("btn_cancel")}
                  </button>
                  <button
                    onClick={() => setDeleteConfirmStep(2)}
                    className="bg-[#D90429] hover:bg-[#b00320] text-white px-5 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer flex items-center space-x-1.5"
                  >
                    <span>Paso Final &rarr;</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <p className="text-xs text-red-400 font-bold uppercase tracking-widest flex items-center space-x-1">
                  <span>{t("step_2_security_confirm")}</span>
                </p>
                <p className="text-xs text-gray-300 leading-relaxed">
                  t("delete_partner_confirm_text_1").replace("{name}", deletingUser.name)
                </p>
                <p className="text-xs text-amber-500 bg-amber-500/5 border border-amber-500/20 p-3 rounded-lg leading-relaxed">
                  t("delete_partner_confirm_text_2")
                </p>
                <div className="flex justify-end space-x-3 pt-4 border-t border-[#222]">
                  <button
                    disabled={isDeletingUser}
                    onClick={() => setDeleteConfirmStep(1)}
                    className="bg-transparent border border-[#333] hover:bg-gray-900 text-gray-400 hover:text-white px-4 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
                  >
                    {t("btn_back")}
                  </button>
                  <button
                    disabled={isDeletingUser}
                    onClick={handleDeleteUser}
                    className="bg-red-600 hover:bg-red-700 text-white px-5 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer flex items-center space-x-1.5"
                  >
                    {isDeletingUser ? (
                      <>
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        <span>{t("purging_partner")}</span>
                      </>
                    ) : (
                      <>
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>{t("confirm_permanent_delete_btn")}</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ---------------------------------------------------------------------------
          MODAL 6: LUXURY CRYPTO CHECKOUT & TELEMETRY VERIFIER
          --------------------------------------------------------------------------- */}
      {selectedDepositPackage && (
        <div className="fixed inset-0 bg-black/95 backdrop-blur-md flex items-center justify-center p-4 z-50">
          <div className="w-full max-w-lg bg-[#050505] border-2 border-[#D90429]/40 rounded-3xl p-6 md:p-8 shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 transform translate-x-3 -translate-y-1 bg-gradient-to-r from-yellow-600 to-yellow-500 text-black text-[9px] uppercase font-black tracking-widest px-4 py-1.5 rounded-bl-2xl rounded-tr-xl shadow-lg font-mono">
              SECURE SEC-3
            </div>

            <div className="mb-6 pb-4 border-b border-[#222]">
              <span className="text-[#D90429] text-[10px] font-bold uppercase tracking-widest font-mono">{t("descentralized_payment_gateway")}</span>
              <h3 className="font-bebas text-3xl tracking-wide text-white mt-1">CONTRATAR: {selectedDepositPackage.name}</h3>
              <p className="text-gray-400 text-xs mt-1">
                {t("contract_amount_label")} <span className="text-yellow-400 font-bold font-mono">${selectedDepositPackage.price}.00 USD</span> • {t("power_label")} <span className="text-red-500 font-bold font-mono">+{selectedDepositPackage.hashrate.toFixed(1)} TH/s</span>
              </p>
            </div>

            {/* Visual steps tracker */}
            <div className="grid grid-cols-3 gap-2 mb-6 text-center text-[10px] font-mono font-bold uppercase tracking-wider relative">
              <div className="absolute top-2.5 left-[16%] right-[16%] h-0.5 bg-[#1e1e1e] -z-10" />
              
              <div className="flex flex-col items-center">
                <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] border mb-1.5 font-bold transition-all ${
                  depositStep === 'checkout'
                    ? "bg-[#D90429] border-[#D90429] text-white shadow-md shadow-[#D90429]/20"
                    : "bg-green-500/10 border-green-500/30 text-green-400"
                }`}>
                  1
                </div>
                <span className={depositStep === 'checkout' ? "text-white" : "text-gray-500"}>{t("btn_send_usdt")}</span>
              </div>

              <div className="flex flex-col items-center">
                <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] border mb-1.5 font-bold transition-all ${
                  depositStep === 'checkout'
                    ? "bg-[#050505] border-[#D90429] text-[#D90429] animate-pulse"
                    : depositStep === 'verifying'
                    ? "bg-[#D90429] border-[#D90429] text-white"
                    : "bg-green-500/10 border-green-500/30 text-green-400"
                }`}>
                  2
                </div>
                <span className={depositStep === 'checkout' || depositStep === 'verifying' ? "text-white" : "text-gray-500"}>Pegar Hash</span>
              </div>

              <div className="flex flex-col items-center">
                <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] border mb-1.5 font-bold transition-all ${
                  depositStep === 'verifying'
                    ? "bg-[#050505] border-[#D90429] text-[#D90429]"
                    : depositStep === 'success'
                    ? "bg-green-500 border-green-500 text-white"
                    : "bg-[#050505] border-[#222] text-gray-500"
                }`}>
                  3
                </div>
                <span className={depositStep === 'success' ? "text-green-400" : depositStep === 'verifying' ? "text-white" : "text-gray-500"}>{t("status_active_short")}</span>
              </div>
            </div>

            {depositStep === 'checkout' && (
              <div className="space-y-5">
                {!paymentSettings ? (
                  <div className="flex flex-col items-center justify-center py-12 space-y-4">
                    <RefreshCw className="w-8 h-8 text-[#D90429] animate-spin" />
                    <span className="text-xs text-gray-500 font-mono">{t("loading_secure_gateway_msg")}</span>
                  </div>
                ) : (
                  <>
                    {/* Dynamic QR Code & General Payment Data Box */}
                    <div className="bg-[#0b0b0b] border border-[#222] rounded-2xl p-3 space-y-3">
                      <div className="flex items-center gap-3 border-b border-[#1c1c1c] pb-3">
                        <div className="bg-white p-1.5 rounded-xl flex items-center justify-center shrink-0 shadow-lg">
                          <img
                            src={paymentSettings.qrCode || `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(paymentSettings.walletAddress)}`}
                            alt={t("payment_qr_alt")}
                            referrerPolicy="no-referrer"
                            className="w-20 h-20 object-contain"
                          />
                        </div>
                        <div className="flex-1 min-w-0 space-y-1">
                          <span className="bg-[#D90429]/15 text-[#D90429] text-[8px] font-mono font-bold tracking-widest px-2 py-0.5 rounded border border-[#D90429]/20 uppercase">
                            {t("selected_method_label")}
                          </span>
                          <h4 className="font-bebas text-lg text-white tracking-wide uppercase truncate">
                            {paymentSettings.walletName}
                          </h4>
                          <div className="flex items-center space-x-2 text-[10px] font-mono text-gray-400">
                            <span>Moneda: <strong className="text-yellow-400">{paymentSettings.currency}</strong></span>
                            <span>•</span>
                            <span>Red: <strong className="text-green-400">{paymentSettings.networkUsed}</strong></span>
                          </div>
                        </div>
                      </div>

                      <div className="flex justify-between items-center text-xs">
                        <span className="text-gray-400 font-mono">{t("exact_amount_to_deposit_label")}</span>
                        <span className="text-white font-bold font-mono text-base">
                          {selectedDepositPackage.price}.00 {paymentSettings.currency}
                        </span>
                      </div>

                      {/* Payment Address Box */}
                      <div className="space-y-1">
                        <span className="text-[8px] text-gray-500 uppercase font-mono block">{t("official_wallet_address_label")}</span>
                        <div className="flex items-center space-x-2 bg-black border border-[#222] p-2 rounded-xl">
                          <span className="text-gray-300 text-[10px] font-mono break-all flex-1 select-all leading-snug">
                            {paymentSettings.walletAddress}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleCopyCode(paymentSettings.walletAddress)}
                            className={`border text-[9px] font-mono font-bold px-2.5 py-1 rounded-lg transition-all cursor-pointer select-none shrink-0 ${
                              copiedCodes[paymentSettings.walletAddress]
                                ? "bg-green-500/10 text-green-400 border-green-500/30"
                                : "bg-[#D90429]/10 hover:bg-[#D90429] text-[#D90429] hover:text-white border border-[#D90429]/30"
                            }`}
                          >
                            {copiedCodes[paymentSettings.walletAddress] ? t("copied_label") : t("copy_label")}
                          </button>
                        </div>
                      </div>

                      {/* Instructions */}
                      <div className="bg-yellow-500/5 border border-yellow-500/10 p-2.5 rounded-xl text-[10px] text-yellow-300 font-sans leading-relaxed">
                        <strong className="block mb-0.5 font-semibold">{t("transfer_instructions_label")}</strong>
                        {paymentSettings.instructions}
                      </div>
                    </div>

                    {/* Optional TX Input for Real Experience */}
                    <div className="space-y-1.5">
                      <div className="flex justify-between items-center">
                        <label className="block text-[9px] uppercase tracking-widest font-bold text-gray-400 font-mono">{t("tx_hash_label")}</label>
                        {depositTxHash.trim() && (
                          <span className={`text-[8px] font-mono font-bold px-1.5 py-0.5 rounded uppercase ${
                            /^[a-fA-F0-9]{64}$/.test(depositTxHash.trim())
                              ? "bg-green-500/10 text-green-400 border border-green-500/20"
                              : "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                          }`}>
                            {/^[a-fA-F0-9]{64}$/.test(depositTxHash.trim()) ? "✓ TRON OK" : "⚠️ Inválido"}
                          </span>
                        )}
                      </div>
                      <input
                        type="text"
                        placeholder={t("tx_hash_placeholder")}
                        value={depositTxHash}
                        onChange={e => setDepositTxHash(e.target.value)}
                        className={`w-full bg-black border rounded-xl px-3 py-2 text-xs text-white outline-none transition-all font-mono ${
                          depositTxHash.trim()
                            ? /^[a-fA-F0-9]{64}$/.test(depositTxHash.trim())
                              ? "border-green-500/30 focus:border-green-500"
                              : "border-amber-500/30 focus:border-amber-500"
                            : "border-[#222] focus:border-[#D90429]"
                        }`}
                      />
                      <p className="text-[8px] text-gray-500 font-mono leading-tight">
                        {depositTxHash.trim()
                          ? /^[a-fA-F0-9]{64}$/.test(depositTxHash.trim())
                            ? t("hash_format_ok")
                            : t("hash_format_help")
                          : t("hash_blank_help")}
                      </p>
                    </div>
                  </>
                )}

                {/* Footer Buttons */}
                <div className="flex space-x-3 pt-4 border-t border-[#111]">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedDepositPackage(null);
                      setDepositTxHash('');
                    }}
                    className="flex-1 bg-transparent border border-[#222] hover:bg-gray-900 text-gray-400 hover:text-white py-3 rounded-xl text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
                  >
                    {t("btn_cancel")}
                  </button>
                  <button
                    type="button"
                    onClick={handleVerifyBlockchainDeposit}
                    className="flex-1 bg-[#D90429] hover:bg-red-500 text-white py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-colors cursor-pointer text-center"
                  >
                    {t("btn_verify_payment")}
                  </button>
                </div>
              </div>
            )}

            {depositStep === 'verifying' && (
              <div className="py-12 flex flex-col items-center justify-center text-center space-y-6">
                <div className="relative w-20 h-20">
                  {/* Rotating loader circle */}
                  <div className="absolute inset-0 rounded-full border-4 border-gray-900" />
                  <div className="absolute inset-0 rounded-full border-4 border-[#D90429] border-t-transparent animate-spin" />
                  <div className="absolute inset-0 flex items-center justify-center font-mono text-xs font-bold text-[#D90429]">
                    {verificationProgress}%
                  </div>
                </div>

                <div className="space-y-2">
                  <h4 className="font-bebas text-2xl tracking-wide text-white uppercase">{t("verifying_blockchain_node")}</h4>
                  <p className="text-gray-400 text-xs max-w-sm font-mono mx-auto leading-relaxed">
                    Aura Telemetry verificando transacciones en el pool Stratum. Esperando confirmación de {selectedDepositCrypto}...
                  </p>
                </div>

                {/* Telemetry Detail Stream */}
                <div className="w-full bg-[#0a0a0a] border border-[#222] rounded-xl p-3 font-mono text-[10px] text-green-500 text-left space-y-1">
                  <div>[MEMPOOL] escaneando txs recientes...</div>
                  {verificationProgress > 20 && <div className="text-yellow-500">[MEMPOOL] hash detectado: {depositTxHash || "0x98f2b...3a9c"}</div>}
                  {verificationProgress > 45 && <div>{t("consulting_remote_node")} {selectedDepositCrypto} de Aura...</div>}
                  {verificationProgress > 75 && <div>{t("validating_exchange_rate")}</div>}
                  {verificationProgress >= 100 && <div className="text-blue-400">{t("confirmation_received_db")}</div>}
                </div>
              </div>
            )}

            {depositStep === 'success' && (
              <div className="py-8 flex flex-col items-center justify-center text-center space-y-6">
                <div className="w-16 h-16 bg-green-500/10 border border-green-500/30 rounded-full flex items-center justify-center text-green-400">
                  <CheckCircle2 className="w-8 h-8" />
                </div>

                <div className="space-y-2">
                  <h4 className="font-bebas text-3xl tracking-wide text-green-400 uppercase">{t("contract_activated_success")}</h4>
                  <p className="text-gray-400 text-xs max-w-xs mx-auto leading-relaxed">
                    {t("deposit_verified_success")}
                  </p>
                </div>

                <div className="bg-[#0b0b0b] border border-green-950/30 rounded-2xl p-4 w-full text-left font-mono text-xs text-gray-300 divide-y divide-[#1e1e1e]">
                  <div className="flex justify-between py-2">
                    <span className="text-gray-500">{t("credited_amount_label")}</span>
                    <span className="text-yellow-400 font-bold">${selectedDepositPackage.price}.00 USD</span>
                  </div>
                  <div className="flex justify-between py-2">
                    <span className="text-gray-500">{t("hashrate_added_label")}</span>
                    <span className="text-green-400 font-bold">+{selectedDepositPackage.hashrate.toFixed(1)} TH/s</span>
                  </div>
                  <div className="flex justify-between py-2">
                    <span className="text-gray-500">{t("network_status_label")}</span>
                    <span className="text-green-400 font-bold">{t("status_active_and_synced")}</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setSelectedDepositPackage(null);
                    setDepositTxHash('');
                    setDepositStep('checkout');
                  }}
                  className="w-full bg-[#D90429] hover:bg-red-500 text-white py-3 rounded-xl font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer shadow-lg shadow-[#D90429]/15"
                >
                  t("btn_understood_back_terminal")
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* FLOATING INTELIGENTE ASSISTANT (AURA VIP SUPPORT) */}
      <div className="fixed bottom-6 right-6 z-50">
        <AnimatePresence>
          {!showAssistant ? (
            <motion.button
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              onClick={() => {
                setShowAssistant(true);
                fetchAiConversations();
              }}
              className="w-14 h-14 bg-gradient-to-tr from-[#D90429] to-[#ef233c] hover:scale-105 rounded-full flex items-center justify-center text-white shadow-lg shadow-[#D90429]/30 transition-transform cursor-pointer relative group"
              id="assistant_float_btn"
            >
              <MessageSquare className="w-6 h-6 animate-pulse" />
              <span className="absolute right-16 top-1/2 -translate-y-1/2 bg-[#0B0B0C] border border-[#222] text-white text-[10px] font-mono font-bold tracking-widest uppercase px-3 py-1.5 rounded-xl whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
                {t("aura_ai_support_vip")}
              </span>
              <span className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-green-500 rounded-full border border-black animate-ping" />
              <span className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-green-500 rounded-full border border-black" />
            </motion.button>
          ) : (
            <motion.div
              initial={{ opacity: 0, y: 50, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 50, scale: 0.9 }}
              className="w-full max-w-[360px] sm:w-96 h-[520px] bg-[#0A0A0C]/95 backdrop-blur-xl border border-[#222] rounded-3xl shadow-2xl flex flex-col overflow-hidden animate-fade-in"
              id="assistant_chat_window"
            >
              {/* Chat Header */}
              <div className="p-4 bg-gradient-to-r from-[#120204] to-[#220408] border-b border-[#222] flex items-center justify-between">
                <div className="flex items-center space-x-2.5">
                  <div className="w-8 h-8 rounded-full bg-[#D90429]/10 border border-[#D90429]/30 flex items-center justify-center text-[#D90429]">
                    <Cpu className="w-4 h-4 animate-spin" style={{ animationDuration: '4s' }} />
                  </div>
                  <div>
                    <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-white">{t("aura_ai_vip_support")}</h4>
                    <span className="text-[9px] text-green-400 font-mono flex items-center space-x-1">
                      <span className="w-1.5 h-1.5 bg-green-500 rounded-full inline-block animate-pulse mr-1" />
                      <span>{t("assistant_online")}</span>
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => setShowAssistant(false)}
                  className="p-1 text-gray-500 hover:text-white transition-colors cursor-pointer"
                  id="assistant_close_btn"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Dynamic Conversation Threads Selector Subheader */}
              <div className="px-3 py-2 bg-[#060608] border-b border-[#1A1A1E] flex items-center justify-between shrink-0">
                <div className="flex items-center space-x-1 overflow-hidden max-w-[65%]">
                  {isFetchingConversations ? (
                    <span className="text-[9px] text-gray-500 font-mono animate-pulse">Cargando hilos...</span>
                  ) : aiConversations.length === 0 ? (
                    <span className="text-[9px] text-gray-600 font-mono">Sin consultas pasadas</span>
                  ) : (
                    <select
                      value={activeConversationId || ""}
                      onChange={(e) => {
                        const val = e.target.value;
                        if (val) {
                          fetchConversationMessages(val);
                        }
                      }}
                      className="bg-[#121215] border border-[#222] rounded-lg text-[9px] text-gray-400 font-mono py-1 px-1.5 max-w-full outline-none focus:border-[#D90429] cursor-pointer"
                    >
                      <option value="">-- Ver Historial ({aiConversations.length}) --</option>
                      {aiConversations.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.title}
                        </option>
                      ))}
                    </select>
                  )}
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    const newId = await createNewConversation();
                    if (newId) {
                      setAssistantMessages([
                        {
                          id: "init_" + Date.now(),
                          text: t("session_started_guide"),
                          sender: "assistant",
                          timestamp: new Date().toISOString()
                        }
                      ]);
                    }
                  }}
                  className="text-[9px] font-mono font-bold bg-[#D90429]/10 hover:bg-[#D90429]/20 border border-[#D90429]/30 text-[#D90429] px-2 py-1 rounded-lg transition-colors cursor-pointer flex items-center space-x-1 shrink-0"
                >
                  <Plus className="w-2.5 h-2.5" />
                  <span>t("btn_new_thread")</span>
                </button>
              </div>

              {/* Message Thread */}
              <div className="flex-1 p-4 overflow-y-auto space-y-3.5 font-sans" id="assistant_message_thread">
                {assistantMessages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
                  >
                    <div
                      className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs font-sans leading-relaxed whitespace-pre-line ${
                        msg.sender === 'user'
                          ? 'bg-[#D90429] text-white rounded-tr-none shadow-md'
                          : 'bg-[#121214] text-gray-300 border border-[#222] rounded-tl-none'
                      }`}
                    >
                      {msg.text}
                    </div>
                    <span className="text-[8px] text-gray-600 font-mono mt-1">
                      {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                ))}

                {isAssistantTyping && (
                  <div className="flex flex-col items-start">
                    <div className="bg-[#121214] text-gray-400 border border-[#222] rounded-2xl rounded-tl-none px-3.5 py-2.5 text-xs font-mono flex items-center space-x-2">
                      <span className="text-[10px] animate-pulse">{t("assistant_typing")}</span>
                      <span className="flex space-x-1">
                        <span className="w-1 h-1 bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                        <span className="w-1 h-1 bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                        <span className="w-1 h-1 bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                      </span>
                    </div>
                  </div>
                )}
              </div>

              {/* Pre-configured Quick Chips */}
              <div className="px-4 py-2 border-t border-[#121214] bg-[#070708]/50 flex flex-wrap gap-1.5 max-h-24 overflow-y-auto">
                <button
                  onClick={() => handleSendAssistantMessage(t("qa_buy_plan"))}
                  className="text-[10px] font-mono text-gray-400 hover:text-white bg-[#121214] hover:bg-[#D90429]/15 border border-[#222] hover:border-[#D90429]/40 px-2 py-1 rounded-lg transition-colors cursor-pointer"
                >
                  t("faq_how_buy_hashrate_short")
                </button>
                <button
                  onClick={() => handleSendAssistantMessage(t("qa_network"))}
                  className="text-[10px] font-mono text-gray-400 hover:text-white bg-[#121214] hover:bg-[#D90429]/15 border border-[#222] hover:border-[#D90429]/40 px-2 py-1 rounded-lg transition-colors cursor-pointer"
                >
                  t("faq_what_network_deposits_short")
                </button>
                <button
                  onClick={() => handleSendAssistantMessage(t("qa_verify"))}
                  className="text-[10px] font-mono text-gray-400 hover:text-white bg-[#121214] hover:bg-[#D90429]/15 border border-[#222] hover:border-[#D90429]/40 px-2 py-1 rounded-lg transition-colors cursor-pointer"
                >
                  t("faq_how_verify_payments_short")
                </button>
                <button
                  onClick={() => handleSendAssistantMessage(t("qa_withdraw"))}
                  className="text-[10px] font-mono text-gray-400 hover:text-white bg-[#121214] hover:bg-[#D90429]/15 border border-[#222] hover:border-[#D90429]/40 px-2 py-1 rounded-lg transition-colors cursor-pointer"
                >
                  t("faq_how_withdraw_earnings_short")
                </button>
              </div>

              {/* Input Form */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSendAssistantMessage();
                }}
                className="p-3 bg-[#0B0B0C] border-t border-[#222] flex items-center space-x-2"
              >
                <input
                  type="text"
                  value={assistantInput}
                  onChange={(e) => setAssistantInput(e.target.value)}
                  placeholder={t("assistant_placeholder")}
                  disabled={isAssistantTyping}
                  className="flex-1 bg-[#121214] border border-[#222] focus:border-[#D90429] rounded-xl px-3 py-2 text-xs text-white outline-none font-mono"
                />
                <button
                  type="submit"
                  disabled={isAssistantTyping || !assistantInput.trim()}
                  className="p-2 bg-[#D90429] hover:bg-red-500 disabled:bg-gray-800 disabled:opacity-40 text-white rounded-xl transition-colors cursor-pointer"
                  id="assistant_send_btn"
                >
                  <Send className="w-3.5 h-3.5" />
                </button>
              </form>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* ---------------------------------------------------------------------------
          MODAL 7: FULL USER PROFILE EDITOR (EXCLUSIVO ADMINISTRADOR)
          --------------------------------------------------------------------------- */}
      {editingUser && (
        <div className="fixed inset-0 bg-black/90 backdrop-blur-sm flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="w-full max-w-lg bg-[#0a0a0a] border border-[#222] rounded-3xl p-6 md:p-8 shadow-2xl relative my-8">
            <div className="flex justify-between items-start mb-4 pb-3 border-b border-[#222]">
              <div>
                <h3 className="font-bebas text-3xl tracking-wide text-white uppercase flex items-center space-x-2">
                  <Edit className="w-5 h-5 text-[#D90429]" />
                  <span>{t("edit_btn")} Perfil de Socio</span>
                </h3>
                <p className="text-xs text-gray-400 mt-1 font-sans">
                  {t("edit_user_profile_desc")} <span className="text-white font-bold">{editingUser.name}</span>.
                </p>
              </div>
              <button
                onClick={() => setEditingUser(null)}
                className="text-gray-500 hover:text-white transition-colors text-xl font-mono cursor-pointer"
              >
                &times;
              </button>
            </div>

            {editUserError && (
              <div className="mb-4 bg-red-950/20 border border-red-900/30 text-red-400 p-3 rounded-xl text-xs font-semibold">
                {editUserError}
              </div>
            )}

            <form onSubmit={handleUpdateUserProfile} className="space-y-4">
              
              {/* Name & Email Group */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] uppercase font-black tracking-widest text-gray-400 mb-1 font-mono">{t("label_full_name")}</label>
                  <input
                    type="text"
                    required
                    value={editUserName}
                    onChange={e => setEditUserName(e.target.value)}
                    className="w-full bg-[#111] border border-[#222] focus:border-[#D90429] rounded-xl px-3 py-2 text-xs text-white outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[10px] uppercase font-black tracking-widest text-gray-400 mb-1 font-mono">{t("field_user_email")}</label>
                  <input
                    type="email"
                    required
                    value={editUserEmail}
                    onChange={e => setEditUserEmail(e.target.value)}
                    className="w-full bg-[#111] border border-[#222] focus:border-[#D90429] rounded-xl px-3 py-2 text-xs text-white outline-none font-mono"
                  />
                </div>
              </div>

              {/* Phone & Password Group */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] uppercase font-black tracking-widest text-gray-400 mb-1 font-mono">{t("field_user_phone")}</label>
                  <input
                    type="text"
                    value={editUserPhone}
                    onChange={e => setEditUserPhone(e.target.value)}
                    className="w-full bg-[#111] border border-[#222] focus:border-[#D90429] rounded-xl px-3 py-2 text-xs text-white outline-none font-mono"
                  />
                </div>

                <div>
                  <label className="block text-[10px] uppercase font-black tracking-widest text-gray-400 mb-1 font-mono">{t("field_user_password")}</label>
                  <input
                    type="text"
                    required
                    placeholder={t("partner_password_placeholder")}
                    value={editUserPassword}
                    onChange={e => setEditUserPassword(e.target.value)}
                    className="w-full bg-[#111] border border-[#222] focus:border-[#D90429] rounded-xl px-3 py-2 text-xs text-white outline-none font-mono"
                  />
                </div>
              </div>

              {/* Financial balances */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] uppercase font-black tracking-widest text-gray-400 mb-1 font-mono">{t("label_available_balance_usd")}</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    required
                    value={editUserBalance}
                    onChange={e => setEditUserBalance(e.target.value)}
                    className="w-full bg-[#111] border border-[#222] focus:border-green-500 rounded-xl px-3 py-2 text-xs text-white outline-none font-mono"
                  />
                </div>

                <div>
                  <label className="block text-[10px] uppercase font-black tracking-widest text-gray-400 mb-1 font-mono font-bold">{t("label_recent_mined_balance_usd")}</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    required
                    value={editUserMinedBalance}
                    onChange={e => setEditUserMinedBalance(e.target.value)}
                    className="w-full bg-[#111] border border-[#222] focus:border-yellow-500 rounded-xl px-3 py-2 text-xs text-white outline-none font-mono"
                  />
                </div>
              </div>

              {/* Mining power Hashrate & Role */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] uppercase font-black tracking-widest text-gray-400 mb-1 font-mono">{t("field_user_hashrate")}</label>
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    required
                    value={editUserHashrate}
                    onChange={e => setEditUserHashrate(e.target.value)}
                    className="w-full bg-[#111] border border-[#222] focus:border-[#D90429] rounded-xl px-3 py-2 text-xs text-white outline-none font-mono"
                  />
                </div>

                <div>
                  <label className="block text-[10px] uppercase font-black tracking-widest text-gray-400 mb-1 font-mono">{t("field_user_role")}</label>
                  <select
                    value={editUserRole}
                    onChange={e => setEditUserRole(e.target.value)}
                    className="w-full bg-[#111] border border-[#222] focus:border-[#D90429] rounded-xl px-3 py-2 text-xs text-white outline-none"
                  >
                    <option value="user">{t("role_standard_user")}</option>
                    <option value="vip">{t("role_vip_investor")}</option>
                    <option value="admin">{t("role_system_admin")}</option>
                  </select>
                </div>
              </div>

              {/* Toggle switch for Mining state */}
              <div className="bg-[#111] border border-[#222] p-4 rounded-xl flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-white block">{t("cloud_mining_active_state")}</span>
                  <span className="text-[10px] text-gray-500 font-mono">{t("cloud_mining_active_desc")}</span>
                </div>

                <button
                  type="button"
                  onClick={() => setEditUserMiningActive(prev => !prev)}
                  className={`w-14 h-7 rounded-full p-1 transition-colors duration-300 focus:outline-none cursor-pointer ${
                    editUserMiningActive ? 'bg-green-500' : 'bg-gray-800'
                  }`}
                >
                  <div className={`bg-white w-5 h-5 rounded-full shadow-md transform transition-transform duration-300 ${
                    editUserMiningActive ? 'translate-x-7' : 'translate-x-0'
                  }`} />
                </button>
              </div>

              {/* Action buttons */}
              <div className="flex justify-end space-x-3 pt-4 border-t border-[#222]">
                <button
                  type="button"
                  onClick={() => setEditingUser(null)}
                  className="bg-transparent border border-[#333] hover:bg-gray-900 text-gray-400 hover:text-white px-5 py-2.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer"
                >
                  {t("btn_cancel")}
                </button>
                <button
                  type="submit"
                  disabled={isSavingUser}
                  className="bg-[#D90429] hover:bg-[#b00320] text-white px-6 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all cursor-pointer flex items-center space-x-1"
                >
                  {isSavingUser && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
                  <span>{isSavingUser ? t("saving_label") : t("save_partner_profile_btn")}</span>
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* ---------------------------------------------------------------------------
          MODAL: {t("acquire_vip_plan")} - ACTIVATION CODE ATTENTION MODAL
          --------------------------------------------------------------------------- */}
      {buyPlanModalOpen && selectedBuyPlan && (
        <div className="fixed inset-0 bg-black/95 backdrop-blur-md flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="w-full max-w-lg bg-[#050505] border-2 border-[#D90429]/50 rounded-3xl p-6 md:p-8 shadow-2xl relative overflow-hidden my-8">
            <button
              onClick={() => {
                setBuyPlanModalOpen(false);
                setSelectedBuyPlan(null);
                setActivationCodeInput("");
                setActivationStatus({ type: 'idle', message: "" });
              }}
              className="absolute top-4 right-4 p-1.5 rounded-lg bg-black/50 hover:bg-[#D90429]/10 border border-gray-800 hover:border-[#D90429]/30 text-gray-400 hover:text-white transition-all cursor-pointer z-10"
              title={t("close_title") || "Close"}
            >
              <X className="w-4 h-4" />
            </button>

            <div className="absolute top-0 right-0 transform translate-x-3 -translate-y-1 bg-gradient-to-r from-yellow-600 to-yellow-500 text-black text-[9px] uppercase font-black tracking-widest px-4 py-1.5 rounded-bl-2xl rounded-tr-xl shadow-lg font-mono">
              {t("committee_notice_title")}
            </div>

            <div className="text-center mb-6">
              <div className="w-14 h-14 mx-auto mb-4 bg-yellow-500/10 border border-yellow-500/35 rounded-full flex items-center justify-center shadow-inner animate-pulse">
                <ShieldAlert className="w-7 h-7 text-yellow-500" />
              </div>
              <h3 className="font-bebas text-3xl tracking-widest text-white uppercase">{t("attention_required")}</h3>
              <p className="text-[#D90429] text-[10px] font-bold uppercase tracking-widest font-mono mt-1">{t("asic_cloud_mining_plan")}</p>
            </div>

            {currentUser ? (
              <>
                <div className="bg-[#120204] border border-[#D90429]/30 rounded-2xl p-5 mb-6 space-y-3 text-xs leading-relaxed font-sans text-gray-300">
                  <p className="font-bold text-white text-center border-b border-[#D90429]/20 pb-2">
                    {t("important_buy_info_title")}
                  </p>
                  <p>
                    {t("before_paying_request")} <strong className="text-yellow-500">{t("activation_code_term")}</strong> {t("to_administrator")}
                  </p>
                  <p>
                    {t("activation_code_mandatory")}
                  </p>
                  <p>
                    {t("please_contact_admin")}
                  </p>
                </div>

                <form onSubmit={handleActivatePlanSubmit} className="space-y-4 mb-6 pt-4 border-t border-[#1a1a1a]">
                  <div className="bg-black border border-[#222] p-4 rounded-2xl">
                    <label className="block text-[10px] uppercase tracking-widest font-black text-gray-400 mb-1.5 font-mono">{t("activation_code_label")}</label>
                    <div className="relative">
                      <KeyRound className="w-4 h-4 text-gray-500 absolute left-3.5 top-3.5" />
                      <input 
                        type="text" 
                        placeholder="AURA-VIP-XXXX-XXXX" 
                        value={activationCodeInput}
                        onChange={e => {
                          setActivationCodeInput(e.target.value);
                          if (activationStatus.type !== 'idle') {
                            setActivationStatus({ type: 'idle', message: "" });
                          }
                        }}
                        className="w-full bg-[#0a0a0a] border border-[#222] focus:border-[#D90429] rounded-xl pl-10 pr-3 py-3 text-xs font-mono tracking-widest uppercase outline-none transition-colors"
                      />
                    </div>
                  </div>

                  {activationStatus.message && (
                    <div className={`p-4 rounded-xl border text-xs leading-relaxed ${
                      activationStatus.type === 'success' ? 'bg-green-950/20 border-green-500/30 text-green-400' :
                      activationStatus.type === 'loading' ? 'bg-yellow-950/15 border-yellow-500/20 text-yellow-400 font-mono animate-pulse' :
                      'bg-red-950/20 border-red-500/30 text-red-400'
                    }`}>
                      {activationStatus.message}
                    </div>
                  )}

                  {activationStatus.type !== 'success' && (
                    <button
                      type="submit"
                      disabled={activationStatus.type === 'loading'}
                      className="w-full bg-[#D90429] hover:bg-red-500 text-white text-xs font-black uppercase tracking-widest py-3.5 rounded-2xl transition-all cursor-pointer shadow-lg shadow-red-500/10 flex items-center justify-center space-x-2"
                    >
                      <ShieldCheck className="w-4 h-4" />
                      <span>{activationStatus.type === 'loading' ? t("validating_label") : t("activate_plan_btn")}</span>
                    </button>
                  )}
                </form>

                <div className="grid grid-cols-2 gap-4">
                  <a
                    href={`mailto:${supportEmail}?subject=Solicitud%20de%20Codigo%20de%20Activacion%20VIP&body=Hola%20Administrador,%20deseo%20solicitar%20un%20Codigo%20de%20Activacion%20para%20el%20Plan%20${encodeURIComponent(selectedBuyPlan.name)}.`}
                    className="bg-[#111] border border-[#222] hover:bg-[#1a1a1a] text-white text-xs font-bold uppercase tracking-wider py-3 rounded-2xl text-center flex items-center justify-center space-x-1.5 cursor-pointer"
                  >
                    <Mail className="w-4 h-4" />
                    <span>{t("contact_admin_btn")}</span>
                  </a>
                  <button
                    onClick={() => {
                      setBuyPlanModalOpen(false);
                      setSelectedBuyPlan(null);
                      setActivationCodeInput("");
                      setActivationStatus({ type: 'idle', message: "" });
                    }}
                    className="bg-[#000] border border-[#222] hover:bg-[#121212] text-gray-400 text-xs font-bold uppercase tracking-wider py-3 rounded-2xl cursor-pointer"
                  >
                    {t("btn_cancel")}
                  </button>
                </div>
              </>
            ) : (
              <>
                <div className="bg-[#120204]/30 border border-[#D90429]/20 rounded-2xl p-5 mb-6 text-gray-300 text-xs text-center leading-relaxed font-sans shadow-md">
                  {t("login_required_to_buy")}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <button
                    onClick={() => {
                      setBuyPlanModalOpen(false);
                      setSelectedBuyPlan(null);
                      setAuthTab('register');
                      setIsAuthModalOpen(true);
                    }}
                    className="bg-[#D90429] hover:bg-red-500 text-white text-xs font-black uppercase tracking-widest py-3.5 rounded-2xl transition-all cursor-pointer shadow-lg shadow-red-500/10 text-center flex items-center justify-center space-x-2"
                  >
                    <UserPlus className="w-4 h-4" />
                    <span>{t("nav_register")}</span>
                  </button>
                  <button
                    onClick={() => {
                      setBuyPlanModalOpen(false);
                      setSelectedBuyPlan(null);
                      setAuthTab('login');
                      setIsAuthModalOpen(true);
                    }}
                    className="bg-[#111] border border-[#222] hover:bg-[#1a1a1a] text-white text-xs font-black uppercase tracking-widest py-3.5 rounded-2xl transition-all cursor-pointer text-center flex items-center justify-center space-x-2"
                  >
                    <KeyRound className="w-4 h-4 text-gray-400" />
                    <span>{t("nav_login")}</span>
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* ---------------------------------------------------------------------------
          MODAL: CREAR CÓDIGO DE ACTIVACIÓN VIP (ADMIN ONLY)
          --------------------------------------------------------------------------- */}
      {showCreateActivationModal && (
        <div className="fixed inset-0 bg-black/90 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="w-full max-w-md bg-[#0a0a0a] border-2 border-[#D90429]/40 rounded-3xl p-6 md:p-8 shadow-2xl relative animate-in fade-in zoom-in-95 duration-200">
            <div className="flex justify-between items-start mb-4 pb-3 border-b border-[#222]">
              <div>
                <h3 className="font-bebas text-3xl tracking-wide text-white uppercase flex items-center space-x-2">
                  <KeyRound className="w-5 h-5 text-[#D90429]" />
                  <span>{t("new_activation_code_title")}</span>
                </h3>
                <p className="text-xs text-gray-400 mt-1 font-sans">{t("new_activation_code_desc")}</p>
              </div>
              <button
                onClick={() => setShowCreateActivationModal(false)}
                className="text-gray-500 hover:text-white transition-colors text-xl font-mono cursor-pointer"
              >
                &times;
              </button>
            </div>

            <form onSubmit={handleCreateActivationCode} className="space-y-4">
              <div>
                <label className="block text-[10px] uppercase font-black tracking-widest text-gray-400 mb-1 font-mono">{t("code_auto_generate_label")}</label>
                <div className="flex space-x-2">
                  <input
                    type="text"
                    value={newActivationCodeForm.code}
                    onChange={e => setNewActivationCodeForm(prev => ({ ...prev, code: e.target.value }))}
                    placeholder="Escriba o presione generar..."
                    className="flex-1 bg-[#111] border border-[#222] focus:border-[#D90429] rounded-xl px-3 py-2 text-xs text-white outline-none font-mono tracking-widest uppercase"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const rand = "AURA-VIP-" + Math.random().toString(36).substring(2, 6).toUpperCase() + "-" + Math.random().toString(36).substring(2, 6).toUpperCase();
                      setNewActivationCodeForm(prev => ({ ...prev, code: rand }));
                    }}
                    className="bg-[#222] hover:bg-[#333] text-white px-3 py-2 rounded-xl text-xs font-bold"
                  >
                    Auto
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-[10px] uppercase font-black tracking-widest text-gray-400 mb-1 font-mono">{t("associated_plan_label")}</label>
                <select
                  value={newActivationCodeForm.planLevel}
                  onChange={e => setNewActivationCodeForm(prev => ({ ...prev, planLevel: e.target.value }))}
                  className="w-full bg-[#111] border border-[#222] focus:border-[#D90429] rounded-xl px-3 py-2 text-xs text-white outline-none"
                >
                  <option value="bronze">MICRO NODE CORE - $50 USD (+15 TH/s)</option>
                  <option value="plata">MEGA NODE CORE - $120 USD (+35 TH/s)</option>
                  <option value="oro">GOLD QUANTUM HARVESTER - $250 USD (+75 TH/s)</option>
                  <option value="diamante">DIAMOND NODE MAX - $400 USD (+150 TH/s)</option>
                  <option value="elite">TITANIUM NODE PRO - $550 USD (+300 TH/s)</option>
                  <option value="legendario">SUPREME NODE LEGEND - $700 USD (+500 TH/s)</option>
                </select>
              </div>

              <div className="flex justify-end space-x-3 pt-4 border-t border-[#222]">
                <button
                  type="button"
                  onClick={() => setShowCreateActivationModal(false)}
                  className="bg-transparent border border-[#333] hover:bg-gray-900 text-gray-400 px-4 py-2.5 rounded-xl text-xs font-semibold cursor-pointer"
                >
                  {t("btn_cancel")}
                </button>
                <button
                  type="submit"
                  className="bg-[#D90429] hover:bg-[#b00320] text-white px-5 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all cursor-pointer"
                >
                  {t("generate_code_btn")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ---------------------------------------------------------------------------
          MODAL: EDITAR CÓDIGO DE ACTIVACIÓN VIP (ADMIN ONLY)
          --------------------------------------------------------------------------- */}
      {showEditActivationModal && (
        <div className="fixed inset-0 bg-black/90 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="w-full max-w-md bg-[#0a0a0a] border-2 border-[#D90429]/40 rounded-3xl p-6 md:p-8 shadow-2xl relative animate-in fade-in zoom-in-95 duration-200">
            <div className="flex justify-between items-start mb-4 pb-3 border-b border-[#222]">
              <div>
                <h3 className="font-bebas text-3xl tracking-wide text-white uppercase flex items-center space-x-2">
                  <KeyRound className="w-5 h-5 text-[#D90429]" />
                  <span>{t("edit_btn")} Código de Activación</span>
                </h3>
              </div>
              <button
                onClick={() => setShowEditActivationModal(false)}
                className="text-gray-500 hover:text-white transition-colors text-xl font-mono cursor-pointer"
              >
                &times;
              </button>
            </div>

            <form onSubmit={handleEditActivationCode} className="space-y-4">
              <div>
                <label className="block text-[10px] uppercase font-black tracking-widest text-gray-400 mb-1 font-mono">{t("activation_code_label")}</label>
                <input
                  type="text"
                  required
                  value={editActivationCodeForm.code}
                  onChange={e => setEditActivationCodeForm(prev => ({ ...prev, code: e.target.value }))}
                  className="w-full bg-[#111] border border-[#222] focus:border-[#D90429] rounded-xl px-3 py-2 text-xs text-white outline-none font-mono tracking-widest uppercase"
                />
              </div>

              <div>
                <label className="block text-[10px] uppercase font-black tracking-widest text-gray-400 mb-1 font-mono">{t("associated_plan_label")}</label>
                <select
                  value={editActivationCodeForm.planLevel}
                  onChange={e => setEditActivationCodeForm(prev => ({ ...prev, planLevel: e.target.value }))}
                  className="w-full bg-[#111] border border-[#222] focus:border-[#D90429] rounded-xl px-3 py-2 text-xs text-white outline-none"
                >
                  <option value="bronze">MICRO NODE CORE - $50 USD (+15 TH/s)</option>
                  <option value="plata">MEGA NODE CORE - $120 USD (+35 TH/s)</option>
                  <option value="oro">GOLD QUANTUM HARVESTER - $250 USD (+75 TH/s)</option>
                  <option value="diamante">DIAMOND NODE MAX - $400 USD (+150 TH/s)</option>
                  <option value="elite">TITANIUM NODE PRO - $550 USD (+300 TH/s)</option>
                  <option value="legendario">SUPREME NODE LEGEND - $700 USD (+500 TH/s)</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] uppercase font-black tracking-widest text-gray-400 mb-1 font-mono">Estado</label>
                <select
                  value={editActivationCodeForm.status}
                  onChange={e => setEditActivationCodeForm(prev => ({ ...prev, status: e.target.value }))}
                  className="w-full bg-[#111] border border-[#222] focus:border-[#D90429] rounded-xl px-3 py-2 text-xs text-white outline-none"
                >
                  <option value="active">Activo (Disponible)</option>
                  <option value="disabled">Deshabilitado (Bloqueado)</option>
                  <option value="used">{t("used_not_available")}</option>
                </select>
              </div>

              <div className="flex justify-end space-x-3 pt-4 border-t border-[#222]">
                <button
                  type="button"
                  onClick={() => setShowEditActivationModal(false)}
                  className="bg-transparent border border-[#333] hover:bg-gray-900 text-gray-400 px-4 py-2.5 rounded-xl text-xs font-semibold cursor-pointer"
                >
                  {t("btn_cancel")}
                </button>
                <button
                  type="submit"
                  className="bg-[#D90429] hover:bg-[#b00320] text-white px-5 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all cursor-pointer"
                >
                  {t("save_changes_btn")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
