import React, { useState, useEffect } from 'react';
import { 
  Search, Bell, User, Activity, Heart, Thermometer, Pill, 
  MessageSquare, ShieldAlert, Globe, ArrowRight, X, Send, 
  Loader2, Plus, CheckCircle2, Clock, LogIn, LogOut, Settings,
  Mail, Calendar, Weight, Ruler, Target, Sparkles, History, TrendingUp, Trash2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import Markdown from 'react-markdown';
import { getHealthAdvice } from './services/gemini';
import { cn } from './lib/utils';
import healthCoverImg from './assets/images/health_ai_cover_1788172255736.jpg';
import aiHeartPulseImg from './assets/images/ai_heart_pulse_cover_1788174721851.jpg';
import healthAiLogoIcon from './assets/images/health_ai_logo_icon_1788175660659.jpg';
import { 
  VitalSignsSection, 
  VitalRegisterModal, 
  VitalHistoryModal, 
  VitalSignEntry 
} from './components/VitalSigns';

// --- Custom Brand Icons ---
const GoogleIcon = ({ className = "w-5 h-5" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24">
    <path
      fill="#4285F4"
      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
    />
    <path
      fill="#34A853"
      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
    />
    <path
      fill="#FBBC05"
      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
    />
    <path
      fill="#EA4335"
      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
    />
  </svg>
);

const FacebookIcon = ({ className = "w-5 h-5" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
  </svg>
);

// --- Types ---
interface NewsItem {
  id: string;
  source: string;
  title: string;
  time: string;
  category: 'Global' | 'Local' | 'Alert';
}

interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'reminder' | 'recommendation' | 'alert';
  time: string;
}

interface Medication {
  id: string;
  name: string;
  dosage: string;
  frequency: string;
  time: string;
  lastTaken?: string;
  reminders: boolean;
}

interface UserProfile {
  name: string;
  email: string;
  avatar?: string;
  age: number;
  weight: number;
  height: number;
  bloodType: string;
  allergies: string[];
}

interface HealthGoal {
  id: string;
  type: 'steps' | 'water' | 'weight' | 'sleep' | 'calories';
  label: string;
  target: number;
  current: number;
  unit: string;
  icon: any;
  color: string;
}

// --- Dados Iniciais Vazios (Até preenchimento manual pelo utilizador) ---
const INITIAL_VITALS: VitalSignEntry[] = [];

// --- Mock Data ---
const INITIAL_GOALS: HealthGoal[] = [
  { id: 'g1', type: 'steps', label: 'Passos Diários', target: 10000, current: 6500, unit: 'passos', icon: Activity, color: 'bg-emerald-500' },
  { id: 'g2', type: 'water', label: 'Ingestão de Água', target: 2500, current: 1200, unit: 'ml', icon: Globe, color: 'bg-blue-500' },
  { id: 'g3', type: 'weight', label: 'Meta de Peso', target: 72, current: 78, unit: 'kg', icon: Weight, color: 'bg-purple-500' },
];

const MOCK_NEWS: NewsItem[] = [
  { id: '1', source: 'OMS', title: 'Novas diretrizes para saúde cardiovascular lançadas', time: '2h atrás', category: 'Global' },
  { id: '2', source: 'Ministério da Saúde', title: 'Campanha de vacinação começa na próxima segunda-feira', time: '4h atrás', category: 'Local' },
  { id: '3', source: 'Health AI', title: 'Alerta de alergia sazonal: Contagem de pólen está alta hoje', time: '5h atrás', category: 'Alert' },
];

// --- Medicamentos Iniciais Vazios (Até preenchimento manual pelo utilizador) ---
const INITIAL_MEDS: Medication[] = [];

// --- Components ---

const Card = ({ children, className, onClick }: { children: React.ReactNode, className?: string, onClick?: () => void }) => (
  <div 
    onClick={onClick}
    className={cn("bg-white rounded-2xl border border-slate-100 shadow-sm p-6", onClick && "cursor-pointer hover:border-primary/30 transition-colors", className)}
  >
    {children}
  </div>
);

const StatCard = ({ icon: Icon, label, value, unit, colorClass }: { icon: any, label: string, value: string, unit: string, colorClass: string }) => (
  <Card className="flex flex-col gap-2">
    <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center mb-2", colorClass)}>
      <Icon className="w-5 h-5 text-white" />
    </div>
    <span className="text-slate-500 text-sm font-medium">{label}</span>
    <div className="flex items-baseline gap-1">
      <span className="text-2xl font-bold text-slate-900">{value}</span>
      <span className="text-slate-400 text-sm">{unit}</span>
    </div>
  </Card>
);

export default function App() {
  // --- State ---
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [activeTab, setActiveTab] = useState<'home' | 'meds' | 'news' | 'profile'>('home');
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [isGoalModalOpen, setIsGoalModalOpen] = useState(false);
  const [isVitalModalOpen, setIsVitalModalOpen] = useState(false);
  const [isVitalHistoryOpen, setIsVitalHistoryOpen] = useState(false);
  const [isAddMedModalOpen, setIsAddMedModalOpen] = useState(false);
  const [vitals, setVitals] = useState<VitalSignEntry[]>(INITIAL_VITALS);
  const [newMed, setNewMed] = useState({ name: '', dosage: '', frequency: 'Uma vez ao dia', time: '08:00', reminders: true });
  const [newGoal, setNewGoal] = useState({ type: 'steps', label: '', target: 0, unit: '' });
  const [chatInput, setChatInput] = useState('');
  const [chatHistory, setChatHistory] = useState<{ role: 'user' | 'ai', text: string }[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [medications, setMedications] = useState<Medication[]>(INITIAL_MEDS);
  const [goals, setGoals] = useState<HealthGoal[]>(INITIAL_GOALS);
  const [user, setUser] = useState<UserProfile>({
    name: 'Fredy West',
    email: 'fredywest87@gmail.com',
    age: 36,
    weight: 78,
    height: 182,
    bloodType: 'O+',
    allergies: ['Penicillin', 'Dust Mites']
  });

  // --- Handlers ---
  const handleSaveVital = (entry: Omit<VitalSignEntry, 'id'>) => {
    const newEntry: VitalSignEntry = {
      id: 'v_' + Math.random().toString(36).substr(2, 9),
      ...entry
    };
    setVitals(prev => [newEntry, ...prev]);
  };

  const handleDeleteVital = (id: string) => {
    setVitals(prev => prev.filter(v => v.id !== id));
  };

  const handleAddMedication = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMed.name.trim() || !newMed.dosage.trim()) return;
    const medItem: Medication = {
      id: 'm_' + Math.random().toString(36).substr(2, 9),
      name: newMed.name.trim(),
      dosage: newMed.dosage.trim(),
      frequency: newMed.frequency,
      time: newMed.time,
      reminders: newMed.reminders,
    };
    setMedications(prev => [medItem, ...prev]);
    setNewMed({ name: '', dosage: '', frequency: 'Uma vez ao dia', time: '08:00', reminders: true });
    setIsAddMedModalOpen(false);
  };

  const handleDeleteMedication = (id: string) => {
    setMedications(prev => prev.filter(m => m.id !== id));
  };

  const handleStartAiDemo = async (promptText: string) => {
    setIsChatOpen(true);
    setChatHistory(prev => [...prev, { role: 'user', text: promptText }]);
    setIsLoading(true);
    const aiResponse = await getHealthAdvice(promptText, chatHistory.map(h => ({ role: h.role === 'user' ? 'user' : 'model', text: h.text })));
    setChatHistory(prev => [...prev, { role: 'ai', text: aiResponse }]);
    setIsLoading(false);
  };

  const handleSendMessage = async () => {
    if (!chatInput.trim()) return;
    
    const userMessage = chatInput;
    setChatInput('');
    setChatHistory(prev => [...prev, { role: 'user', text: userMessage }]);
    setIsLoading(true);

    const aiResponse = await getHealthAdvice(userMessage, chatHistory.map(h => ({ role: h.role === 'user' ? 'user' : 'model', text: h.text })));
    
    setChatHistory(prev => [...prev, { role: 'ai', text: aiResponse }]);
    setIsLoading(false);
  };

  const logDose = (id: string) => {
    setMedications(prev => prev.map(m => 
      m.id === id ? { ...m, lastTaken: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) } : m
    ));
  };

  const updateGoalProgress = (id: string, amount: number) => {
    setGoals(prev => prev.map(g => {
      if (g.id === id) {
        const newCurrent = g.type === 'weight' ? g.current - amount : g.current + amount;
        return { ...g, current: Math.max(0, newCurrent) };
      }
      return g;
    }));
  };

  const addGoal = () => {
    if (!newGoal.label || !newGoal.target) return;
    
    const goalIcons: Record<string, any> = {
      steps: Activity,
      water: Globe,
      weight: Weight,
      other: Target
    };

    const goalColors: Record<string, string> = {
      steps: 'bg-emerald-500',
      water: 'bg-blue-500',
      weight: 'bg-purple-500',
      other: 'bg-orange-500'
    };

    const goalUnits: Record<string, string> = {
      steps: 'passos',
      water: 'ml',
      weight: 'kg',
      other: 'unidades'
    };

    const goal: HealthGoal = {
      id: Math.random().toString(36).substr(2, 9),
      type: newGoal.type as any,
      label: newGoal.label,
      target: Number(newGoal.target),
      current: 0,
      unit: newGoal.unit || goalUnits[newGoal.type] || 'unidades',
      icon: goalIcons[newGoal.type] || Target,
      color: goalColors[newGoal.type] || 'bg-slate-500'
    };

    setGoals(prev => [...prev, goal]);
    setIsGoalModalOpen(false);
    setNewGoal({ type: 'steps', label: '', target: 0, unit: '' });
  };

  const handleLogin = (method: string) => {
    // Mock login
    console.log(`Logging in with ${method}`);
    setIsAuthenticated(true);
  };

  // --- Views ---

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4 md:p-8">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-lg bg-white rounded-3xl border border-slate-100 shadow-xl overflow-hidden"
        >
          {/* Cover Hero Banner */}
          <div className="relative h-56 md:h-64 w-full overflow-hidden bg-slate-900 group">
            <img 
              src={healthCoverImg} 
              alt="Health AI - Soluções Inteligentes para sua Saúde"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-900/40 to-transparent flex flex-col justify-end p-6">
              <div className="inline-flex items-center gap-1.5 bg-emerald-500/90 backdrop-blur-md text-white text-xs font-bold px-3 py-1 rounded-full w-fit mb-2 shadow-sm">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Powered by Innovation</span>
              </div>
              <h1 className="text-2xl md:text-3xl font-black text-white tracking-tight flex items-center gap-2">
                Health AI
              </h1>
              <p className="text-emerald-300 text-xs md:text-sm font-medium">
                Soluções Inteligentes para sua Saúde
              </p>
            </div>
          </div>

          <div className="p-6 md:p-8 space-y-6 text-center">
            <div className="space-y-1">
              <h2 className="text-xl font-bold text-slate-800">Bem-vindo(a) de volta</h2>
              <p className="text-slate-500 text-sm">Seu companheiro de saúde inteligente. Entre para continuar sua jornada.</p>
            </div>

            <div className="space-y-3">
              <button 
                onClick={() => handleLogin('Google')}
                className="w-full flex items-center justify-center gap-3 bg-white border border-slate-200 py-3.5 px-4 rounded-2xl font-bold text-slate-700 hover:bg-slate-50 hover:border-slate-300 transition-all shadow-sm active:scale-[0.99]"
              >
                <GoogleIcon className="w-5 h-5 flex-shrink-0" /> 
                <span>Continuar com Google</span>
              </button>

              <button 
                onClick={() => handleLogin('Facebook')}
                className="w-full flex items-center justify-center gap-3 bg-[#1877F2] py-3.5 px-4 rounded-2xl font-bold text-white hover:bg-[#166fe5] transition-all shadow-md shadow-[#1877F2]/20 active:scale-[0.99]"
              >
                <FacebookIcon className="w-5 h-5 flex-shrink-0" /> 
                <span>Continuar com Facebook</span>
              </button>

              <div className="relative py-3">
                <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-slate-100"></div></div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-white px-3 text-slate-400 font-bold tracking-widest">ou</span>
                </div>
              </div>

              <div className="space-y-3">
                <input 
                  type="email" 
                  placeholder="Endereço de e-mail"
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3.5 px-4 text-slate-800 placeholder:text-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                />
                <button 
                  onClick={() => handleLogin('Email')}
                  className="w-full bg-primary py-3.5 rounded-2xl font-bold text-white hover:bg-primary-dark transition-all shadow-lg shadow-primary/20 text-sm"
                >
                  Entrar com E-mail
                </button>
              </div>
            </div>

            <p className="text-slate-400 text-xs">
              Ao continuar, você concorda com nossos Termos de Serviço e Política de Privacidade.
            </p>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 pb-24 md:pb-0">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-md border-b border-slate-100 px-4 py-3 md:px-8">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3 cursor-pointer group" onClick={() => setActiveTab('home')}>
            <div className="relative w-10 h-10 rounded-2xl overflow-hidden shadow-sm border border-emerald-500/20 flex-shrink-0 bg-white flex items-center justify-center p-0.5 group-hover:scale-105 transition-transform">
              <img 
                src={healthAiLogoIcon} 
                alt="Health AI Logo"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover rounded-xl"
              />
            </div>
            <div className="flex flex-col">
              <h1 className="text-xl font-bold text-slate-900 tracking-tight leading-tight group-hover:text-primary transition-colors">
                Health AI
              </h1>
              <span className="text-[10px] font-bold text-emerald-600 tracking-wider uppercase">
                Inteligência Médica
              </span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <button 
              onClick={() => setShowNotifications(!showNotifications)}
              className="relative p-2 text-slate-500 hover:bg-slate-100 rounded-full transition-colors"
            >
              <Bell className="w-6 h-6" />
              <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
            </button>
            <button 
              onClick={() => setActiveTab('profile')}
              className={cn(
                "w-10 h-10 rounded-full flex items-center justify-center border transition-all",
                activeTab === 'profile' ? "bg-primary border-primary" : "bg-primary-light border-primary/20"
              )}
            >
              <User className={cn("w-6 h-6", activeTab === 'profile' ? "text-white" : "text-primary")} />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-6 md:px-8">
        <AnimatePresence mode="wait">
          {activeTab === 'home' && (
            <motion.div 
              key="home"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-6"
            >
              <div className="lg:col-span-8 space-y-6">
                {/* Welcome & Search */}
                <section className="space-y-4">
                  <div className="flex flex-col gap-1">
                    <h2 className="text-3xl font-bold text-slate-900">Olá, {user.name.split(' ')[0]}!</h2>
                    <p className="text-slate-500">Como você está se sentindo hoje?</p>
                  </div>
                  
                  <div className="relative group">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-primary transition-colors" />
                    <input 
                      type="text"
                      placeholder="Procure por sintomas, medicamentos ou dicas de saúde..."
                      className="w-full bg-white border border-slate-200 rounded-2xl py-4 pl-12 pr-4 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all shadow-sm"
                    />
                  </div>
                </section>

                {/* Vital Signs & Medications Section */}
                <VitalSignsSection 
                  vitals={vitals}
                  medicationsCount={medications.length}
                  onOpenRegisterModal={() => setIsVitalModalOpen(true)}
                  onOpenHistoryModal={() => setIsVitalHistoryOpen(true)}
                  onNavigateToMeds={() => setActiveTab('meds')}
                />

                {/* AI Consultation & Cover Banner with AI Demonstrations */}
                <section className="space-y-4">
                  <div className="relative rounded-3xl overflow-hidden shadow-xl border border-emerald-950/20 group">
                    <img 
                      src={aiHeartPulseImg} 
                      alt="Demonstrações de Inteligência Artificial Médica"
                      referrerPolicy="no-referrer"
                      className="w-full h-72 md:h-80 object-cover group-hover:scale-102 transition-transform duration-700 brightness-95"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/70 to-slate-900/40 flex flex-col justify-between p-6 md:p-8 text-white">
                      <div className="flex items-center justify-between">
                        <div className="inline-flex items-center gap-2 bg-emerald-500/90 backdrop-blur-md px-3.5 py-1.5 rounded-full text-xs font-bold text-white shadow-lg shadow-emerald-500/20">
                          <Sparkles className="w-4 h-4 text-emerald-100" />
                          <span className="uppercase tracking-wider">Demonstrações de Inteligência Artificial</span>
                        </div>
                        <span className="hidden sm:inline-flex items-center gap-1.5 text-xs font-bold text-emerald-300 bg-slate-900/80 backdrop-blur-md px-3 py-1 rounded-full border border-emerald-500/30">
                          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                          Gemini 2.5 Pro IA
                        </span>
                      </div>

                      <div className="space-y-3">
                        <div>
                          <h3 className="text-2xl md:text-3xl font-black text-white leading-tight">
                            Triagem e Análise Inteligente de Saúde
                          </h3>
                          <p className="text-slate-200 text-xs md:text-sm max-w-xl line-clamp-2 mt-1 leading-relaxed">
                            Demonstrações clínicas instantâneas: interprete medições manuais de sinais vitais, avalie sintomas, tire dúvidas sobre posologia e receba planos de prevenção.
                          </p>
                        </div>

                        {/* Interactive AI Demonstration Triggers */}
                        <div className="flex flex-wrap items-center gap-2 pt-1">
                          <button
                            onClick={() => handleStartAiDemo('Olá! Gostaria de uma demonstração de como a IA analisa meus sinais vitais manuais (frequência cardíaca e pressão) e o que devo monitorizar.')}
                            className="text-xs bg-slate-900/80 hover:bg-slate-800 text-emerald-300 border border-emerald-500/30 hover:border-emerald-400 px-3 py-1.5 rounded-xl font-medium transition-all backdrop-blur-md flex items-center gap-1.5"
                          >
                            <Heart className="w-3.5 h-3.5 text-red-400" />
                            <span>Demo: Análise de Sinais Vitais</span>
                          </button>
                          <button
                            onClick={() => handleStartAiDemo('Demonstração: Como a inteligência artificial ajuda a organizar horários de medicação e verificar possíveis interações?')}
                            className="text-xs bg-slate-900/80 hover:bg-slate-800 text-cyan-300 border border-cyan-500/30 hover:border-cyan-400 px-3 py-1.5 rounded-xl font-medium transition-all backdrop-blur-md flex items-center gap-1.5"
                          >
                            <Pill className="w-3.5 h-3.5 text-cyan-400" />
                            <span>Demo: Gestão de Remédios</span>
                          </button>
                        </div>
                        
                        <div className="flex flex-wrap items-center gap-3 pt-2">
                          <button 
                            onClick={() => setIsChatOpen(true)}
                            className="bg-emerald-500 hover:bg-emerald-600 text-slate-950 px-6 py-3 rounded-2xl font-bold flex items-center gap-2 transition-all shadow-lg shadow-emerald-500/30 active:scale-95 text-sm"
                          >
                            <MessageSquare className="w-4 h-4 text-slate-950" />
                            <span>Iniciar Consulta IA</span>
                            <ArrowRight className="w-4 h-4" />
                          </button>
                          <button 
                            onClick={() => setActiveTab('meds')}
                            className="bg-white/10 hover:bg-white/20 text-white backdrop-blur-md px-5 py-3 rounded-2xl font-semibold text-xs transition-all border border-white/15"
                          >
                            Ver Medicamentos
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </section>

                {/* Health Goals Section */}
                <section className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xl font-bold text-slate-900">Metas de Saúde</h3>
                    <button 
                      onClick={() => setIsGoalModalOpen(true)}
                      className="text-primary text-sm font-semibold hover:underline"
                    >
                      + Nova Meta
                    </button>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {goals.map((goal) => {
                      const progress = Math.min(100, (goal.current / goal.target) * 100);
                      const isWeight = goal.type === 'weight';
                      // For weight, progress is inverse (closer to target is better)
                      const displayProgress = isWeight 
                        ? Math.max(0, Math.min(100, (1 - (goal.current - goal.target) / (85 - goal.target)) * 100))
                        : progress;

                      return (
                        <Card key={goal.id} className="p-5 space-y-4">
                          <div className="flex items-center justify-between">
                            <div className={cn("p-2 rounded-lg", goal.color)}>
                              <goal.icon className="w-5 h-5 text-white" />
                            </div>
                            <button 
                              onClick={() => updateGoalProgress(goal.id, goal.type === 'water' ? 250 : goal.type === 'steps' ? 500 : 0.5)}
                              className="text-slate-400 hover:text-primary transition-colors"
                            >
                              <Plus className="w-5 h-5" />
                            </button>
                          </div>
                          <div>
                            <h4 className="font-bold text-slate-800">{goal.label}</h4>
                            <p className="text-slate-500 text-xs font-medium">
                              {goal.current} / {goal.target} {goal.unit}
                            </p>
                          </div>
                          <div className="space-y-2">
                            <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                              <motion.div 
                                initial={{ width: 0 }}
                                animate={{ width: `${displayProgress}%` }}
                                className={cn("h-full", goal.color)}
                              />
                            </div>
                            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                              {Math.round(displayProgress)}% da meta
                            </p>
                          </div>
                        </Card>
                      );
                    })}
                  </div>
                </section>

                {/* Health News Section */}
                <section className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                      <Globe className="w-5 h-5 text-primary" /> Notícias de Saúde
                    </h3>
                    <button onClick={() => setActiveTab('news')} className="text-primary text-sm font-semibold hover:underline">Ver tudo</button>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {MOCK_NEWS.map((news) => (
                      <Card key={news.id} className="p-4 flex flex-col justify-between hover:border-primary/30 transition-colors cursor-pointer group">
                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <span className={cn(
                              "text-[10px] font-bold uppercase tracking-widest px-2 py-1 rounded-md",
                              news.category === 'Global' ? "bg-blue-100 text-blue-600" : 
                              news.category === 'Local' ? "bg-emerald-100 text-emerald-600" : "bg-red-100 text-red-600"
                            )}>
                              {news.category}
                            </span>
                            <span className="text-slate-400 text-xs">{news.time}</span>
                          </div>
                          <h4 className="font-bold text-slate-800 leading-tight group-hover:text-primary transition-colors">{news.title}</h4>
                        </div>
                        <p className="text-slate-500 text-xs mt-4 font-medium">{news.source}</p>
                      </Card>
                    ))}
                  </div>
                </section>
              </div>

              <div className="lg:col-span-4 space-y-6">
                {/* Medication Quick View */}
                <section className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xl font-bold text-slate-900">Medicamentos</h3>
                    <div className="flex items-center gap-2">
                      <button 
                        onClick={() => setIsAddMedModalOpen(true)}
                        className="text-primary text-xs font-bold hover:underline inline-flex items-center gap-1"
                      >
                        <Plus className="w-3.5 h-3.5" /> Registar
                      </button>
                      <button onClick={() => setActiveTab('meds')} className="text-slate-400 text-xs font-medium hover:text-slate-600">Ver todos</button>
                    </div>
                  </div>
                  <div className="space-y-3">
                    {medications.length === 0 ? (
                      <div className="p-5 rounded-2xl border border-dashed border-slate-200 bg-white/60 text-center space-y-2.5">
                        <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
                          <Pill className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="text-xs font-bold text-slate-800">Sem medicamentos registados</p>
                          <p className="text-[11px] text-slate-400">Registe manualmente suas prescrições</p>
                        </div>
                        <button 
                          onClick={() => setIsAddMedModalOpen(true)}
                          className="inline-flex items-center gap-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs font-bold px-3 py-1.5 rounded-xl transition-all"
                        >
                          <Plus className="w-3.5 h-3.5" /> Registar Medicamento
                        </button>
                      </div>
                    ) : (
                      medications.slice(0, 3).map((med) => (
                        <Card key={med.id} className="p-4">
                          <div className="flex justify-between items-start">
                            <div>
                              <h4 className="font-bold text-slate-800">{med.name}</h4>
                              <p className="text-slate-500 text-xs">{med.dosage} • {med.frequency}</p>
                              <p className="text-[10px] text-slate-400 mt-1">Horário: {med.time}</p>
                            </div>
                            {med.lastTaken ? (
                              <div className="flex items-center gap-1 text-emerald-500 text-xs font-bold">
                                <CheckCircle2 className="w-4 h-4" /> Tomado {med.lastTaken}
                              </div>
                            ) : (
                              <button 
                                onClick={() => logDose(med.id)}
                                className="bg-primary-light text-primary p-2 rounded-lg hover:bg-primary hover:text-white transition-all"
                                title="Registar Dose"
                              >
                                <Plus className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                        </Card>
                      ))
                    )}
                  </div>
                </section>

                {/* AI Demonstrations Showcase Card */}
                <Card className="bg-gradient-to-br from-slate-950 via-slate-900 to-emerald-950 text-white border-none p-5 relative overflow-hidden group">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 rounded-full blur-2xl group-hover:bg-emerald-500/20 transition-all"></div>
                  <div className="relative space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-emerald-400">
                        <Sparkles className="w-4 h-4" />
                        <span className="text-xs font-bold uppercase tracking-widest">Demonstração IA</span>
                      </div>
                      <span className="text-[10px] bg-emerald-500/20 text-emerald-300 font-bold px-2 py-0.5 rounded-md border border-emerald-500/30">
                        Interativa
                      </span>
                    </div>
                    <div>
                      <h4 className="font-bold text-white text-base">Explore as Capacidades Clínicas</h4>
                      <p className="text-slate-300 text-xs mt-1 leading-relaxed">
                        Experimente testes clínicos simulados com a inteligência artificial para diagnósticos preventivos e orientação.
                      </p>
                    </div>
                    <div className="space-y-1.5 pt-1">
                      <button
                        onClick={() => handleStartAiDemo('Demonstração: Por favor analise o risco de interações medicamentosas se eu tomar dois remédios em horários próximos.')}
                        className="w-full text-left text-xs bg-white/5 hover:bg-white/10 text-slate-200 hover:text-white px-3 py-2 rounded-xl transition-all border border-white/10 flex items-center justify-between"
                      >
                        <span>💊 Análise de Interações</span>
                        <ArrowRight className="w-3 h-3 text-emerald-400" />
                      </button>
                      <button
                        onClick={() => handleStartAiDemo('Demonstração: Como avaliar quando a pressão arterial ou batimentos cardíacos saem do padrão de repouso?')}
                        className="w-full text-left text-xs bg-white/5 hover:bg-white/10 text-slate-200 hover:text-white px-3 py-2 rounded-xl transition-all border border-white/10 flex items-center justify-between"
                      >
                        <span>💓 Avaliação de Ritmo & Pressão</span>
                        <ArrowRight className="w-3 h-3 text-emerald-400" />
                      </button>
                    </div>
                    <button
                      onClick={() => setIsChatOpen(true)}
                      className="w-full bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold text-xs py-2.5 rounded-xl transition-all shadow-md"
                    >
                      Abrir Consulta Completa
                    </button>
                  </div>
                </Card>
              </div>
            </motion.div>
          )}

          {activeTab === 'meds' && (
            <motion.div 
              key="meds"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="max-w-4xl mx-auto space-y-8"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-3xl font-bold text-slate-900">Rastreador de Medicamentos</h2>
                  <p className="text-slate-500">Gerencie suas prescrições e doses diárias introduzidas manualmente.</p>
                </div>
                <button 
                  onClick={() => setIsAddMedModalOpen(true)}
                  className="bg-primary text-white px-6 py-3 rounded-2xl font-bold flex items-center gap-2 hover:bg-primary-dark transition-all shadow-lg shadow-primary/20 w-fit"
                >
                  <Plus className="w-5 h-5" /> Adicionar Medicamento
                </button>
              </div>

              {medications.length === 0 ? (
                <div className="p-12 rounded-3xl border-2 border-dashed border-slate-200 bg-white/70 text-center space-y-4 shadow-sm">
                  <div className="w-16 h-16 rounded-3xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto shadow-sm">
                    <Pill className="w-8 h-8" />
                  </div>
                  <div className="space-y-1.5 max-w-md mx-auto">
                    <h3 className="text-xl font-bold text-slate-900">Nenhum medicamento ativo</h3>
                    <p className="text-slate-500 text-sm leading-relaxed">
                      Nenhum medicamento foi pré-carregado. Introduza os seus medicamentos manuais para receber lembretes e registar doses tomadas.
                    </p>
                  </div>
                  <button 
                    onClick={() => setIsAddMedModalOpen(true)}
                    className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-6 py-3 rounded-2xl transition-all shadow-lg shadow-emerald-600/20"
                  >
                    <Plus className="w-4 h-4" /> Registar Primeiro Medicamento
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {medications.map((med) => (
                    <Card key={med.id} className="relative overflow-hidden">
                      <div className="flex items-start justify-between mb-6">
                        <div className="flex items-center gap-4">
                          <div className="bg-primary-light p-3 rounded-2xl">
                            <Pill className="text-primary w-6 h-6" />
                          </div>
                          <div>
                            <h3 className="text-xl font-bold text-slate-900">{med.name}</h3>
                            <p className="text-slate-500 font-medium">{med.dosage}</p>
                          </div>
                        </div>
                        <button 
                          onClick={() => handleDeleteMedication(med.id)}
                          className="text-slate-300 hover:text-red-500 p-1 rounded-lg transition-colors"
                          title="Remover Medicamento"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="space-y-4">
                        <div className="flex items-center gap-3 text-slate-600">
                          <Clock className="w-5 h-5 text-primary" />
                          <span className="text-sm font-medium">Cronograma: <span className="text-slate-900">{med.frequency} às {med.time}</span></span>
                        </div>
                        
                        <div className="pt-4 border-t border-slate-50 flex items-center justify-between">
                          <div>
                            <p className="text-[10px] text-slate-400 uppercase font-bold tracking-widest mb-1">Última Dose</p>
                            <p className="text-sm font-bold text-slate-700">{med.lastTaken || 'Não tomado hoje'}</p>
                          </div>
                          <button 
                            onClick={() => logDose(med.id)}
                            disabled={!!med.lastTaken}
                            className={cn(
                              "px-6 py-2 rounded-xl font-bold transition-all text-sm",
                              med.lastTaken 
                                ? "bg-emerald-100 text-emerald-600 cursor-default" 
                                : "bg-primary text-white hover:bg-primary-dark shadow-md"
                            )}
                          >
                            {med.lastTaken ? 'Registrado' : 'Registrar Dose'}
                          </button>
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              )}

              <Card className="bg-primary-light/30 border-primary/10">
                <div className="flex items-center gap-4">
                  <div className="bg-primary p-2 rounded-full">
                    <Bell className="text-white w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900">Lembretes Inteligentes Ativos</h4>
                    <p className="text-slate-600 text-sm">Nós notificaremos você 15 minutos antes de cada dose agendada.</p>
                  </div>
                </div>
              </Card>
            </motion.div>
          )}

          {activeTab === 'profile' && (
            <motion.div 
              key="profile"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="max-w-4xl mx-auto space-y-8"
            >
              <div className="flex flex-col md:flex-row items-center gap-8 bg-white p-8 rounded-3xl border border-slate-100 shadow-sm">
                <div className="relative">
                  <div className="w-32 h-32 rounded-full bg-primary-light flex items-center justify-center border-4 border-white shadow-lg">
                    <User className="text-primary w-16 h-16" />
                  </div>
                  <button className="absolute bottom-0 right-0 bg-primary text-white p-2 rounded-full border-4 border-white shadow-md">
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
                <div className="flex-1 text-center md:text-left space-y-2">
                  <h2 className="text-3xl font-bold text-slate-900">{user.name}</h2>
                  <p className="text-slate-500 font-medium flex items-center justify-center md:justify-start gap-2">
                    <Mail className="w-4 h-4" /> {user.email}
                  </p>
                  <div className="flex flex-wrap justify-center md:justify-start gap-2 pt-2">
                    <span className="bg-slate-100 text-slate-600 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider">ID do Paciente: #88291</span>
                    <span className="bg-emerald-100 text-emerald-600 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider">Plano Ativo</span>
                  </div>
                </div>
                <button 
                  onClick={() => setIsAuthenticated(false)}
                  className="flex items-center gap-2 text-red-500 font-bold hover:bg-red-50 px-4 py-2 rounded-xl transition-colors"
                >
                  <LogOut className="w-5 h-5" /> Sair
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card className="flex flex-col items-center text-center gap-2">
                  <Weight className="text-primary w-6 h-6" />
                  <span className="text-slate-500 text-sm font-medium">Peso</span>
                  <span className="text-2xl font-bold text-slate-900">{user.weight} kg</span>
                </Card>
                <Card className="flex flex-col items-center text-center gap-2">
                  <Ruler className="text-primary w-6 h-6" />
                  <span className="text-slate-500 text-sm font-medium">Altura</span>
                  <span className="text-2xl font-bold text-slate-900">{user.height} cm</span>
                </Card>
                <Card className="flex flex-col items-center text-center gap-2">
                  <Activity className="text-primary w-6 h-6" />
                  <span className="text-slate-500 text-sm font-medium">Tipo Sanguíneo</span>
                  <span className="text-2xl font-bold text-slate-900">{user.bloodType}</span>
                </Card>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card className="space-y-4">
                  <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                    <ShieldAlert className="w-5 h-5 text-red-500" /> Alergias
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {user.allergies.map(allergy => (
                      <span key={allergy} className="bg-red-50 text-red-600 px-4 py-2 rounded-xl text-sm font-bold">
                        {allergy}
                      </span>
                    ))}
                    <button className="border-2 border-dashed border-slate-200 text-slate-400 px-4 py-2 rounded-xl text-sm font-bold hover:border-primary hover:text-primary transition-all">
                      + Adicionar
                    </button>
                  </div>
                </Card>

                <Card className="space-y-4">
                  <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                    <Calendar className="w-5 h-5 text-blue-500" /> Histórico Médico
                  </h3>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl">
                      <div>
                        <p className="font-bold text-slate-800">Exame Físico Anual</p>
                        <p className="text-xs text-slate-500">12 Out, 2025</p>
                      </div>
                      <span className="text-emerald-500 font-bold text-xs uppercase">Concluído</span>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl">
                      <div>
                        <p className="font-bold text-slate-800">Checkup Dentário</p>
                        <p className="text-xs text-slate-500">20 Jan, 2026</p>
                      </div>
                      <span className="text-blue-500 font-bold text-xs uppercase">Próximo</span>
                    </div>
                  </div>
                </Card>
              </div>
            </motion.div>
          )}

          {activeTab === 'news' && (
            <motion.div 
              key="news"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="max-w-4xl mx-auto space-y-8"
            >
              <div className="flex flex-col gap-2">
                <h2 className="text-3xl font-bold text-slate-900">Feed de Notícias de Saúde</h2>
                <p className="text-slate-500">Mantenha-se informado com as últimas atualizações das autoridades de saúde globais e locais.</p>
              </div>

              <div className="space-y-6">
                {MOCK_NEWS.map((news) => (
                  <Card key={news.id} className="flex flex-col md:flex-row gap-6 hover:border-primary/30 transition-all cursor-pointer group">
                    <div className="w-full md:w-48 h-32 bg-slate-100 rounded-xl overflow-hidden">
                      <img 
                        src={`https://picsum.photos/seed/${news.id}/400/300`} 
                        alt={news.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                    <div className="flex-1 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className={cn(
                          "text-[10px] font-bold uppercase tracking-widest px-2 py-1 rounded-md",
                          news.category === 'Global' ? "bg-blue-100 text-blue-600" : 
                          news.category === 'Local' ? "bg-emerald-100 text-emerald-600" : "bg-red-100 text-red-600"
                        )}>
                          {news.category}
                        </span>
                        <span className="text-slate-400 text-xs">{news.time}</span>
                      </div>
                      <h3 className="text-xl font-bold text-slate-900 group-hover:text-primary transition-colors">{news.title}</h3>
                      <p className="text-slate-500 text-sm line-clamp-2">
                        Informações detalhadas sobre saúde e atualizações sobre {news.title.toLowerCase()}. Fique ligado para mais informações de {news.source}.
                      </p>
                      <div className="flex items-center gap-2 text-slate-400 text-xs font-bold uppercase tracking-wider">
                        <span>Fonte: {news.source}</span>
                        <span>•</span>
                        <span>5 min de leitura</span>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Goal Modal */}
      <AnimatePresence>
        {isGoalModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-white rounded-3xl w-full max-w-md overflow-hidden shadow-2xl"
            >
              <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-primary text-white">
                <h3 className="font-bold text-lg">Nova Meta de Saúde</h3>
                <button onClick={() => setIsGoalModalOpen(false)} className="p-2 hover:bg-white/10 rounded-full transition-colors">
                  <X className="w-6 h-6" />
                </button>
              </div>
              <div className="p-6 space-y-4">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Tipo de Meta</label>
                  <select 
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                    value={newGoal.type}
                    onChange={(e) => setNewGoal({...newGoal, type: e.target.value})}
                  >
                    <option value="steps">Passos</option>
                    <option value="water">Água</option>
                    <option value="weight">Peso</option>
                    <option value="other">Outro</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Nome da Meta</label>
                  <input 
                    type="text"
                    placeholder="Ex: Caminhada Matinal"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                    value={newGoal.label}
                    onChange={(e) => setNewGoal({...newGoal, label: e.target.value})}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Objetivo</label>
                    <input 
                      type="number"
                      placeholder="Ex: 5000"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                      value={newGoal.target || ''}
                      onChange={(e) => setNewGoal({...newGoal, target: Number(e.target.value)})}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Unidade</label>
                    <input 
                      type="text"
                      placeholder="Ex: passos"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                      value={newGoal.unit}
                      onChange={(e) => setNewGoal({...newGoal, unit: e.target.value})}
                    />
                  </div>
                </div>
                <button 
                  onClick={addGoal}
                  className="w-full bg-primary text-white py-4 rounded-2xl font-bold hover:bg-primary-dark transition-all shadow-lg shadow-primary/20 mt-4"
                >
                  Criar Meta
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Vital Signs Register Modal */}
      <AnimatePresence>
        {isVitalModalOpen && (
          <VitalRegisterModal
            isOpen={isVitalModalOpen}
            onClose={() => setIsVitalModalOpen(false)}
            onSave={handleSaveVital}
          />
        )}
      </AnimatePresence>

      {/* Vital Signs History Modal */}
      <AnimatePresence>
        {isVitalHistoryOpen && (
          <VitalHistoryModal
            isOpen={isVitalHistoryOpen}
            onClose={() => setIsVitalHistoryOpen(false)}
            vitals={vitals}
            onDeleteVital={handleDeleteVital}
            onOpenRegister={() => setIsVitalModalOpen(true)}
          />
        )}
      </AnimatePresence>

      {/* Add Medication Modal */}
      <AnimatePresence>
        {isAddMedModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white w-full max-w-md rounded-3xl p-6 md:p-8 shadow-2xl space-y-6"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                    <Pill className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-slate-900">Registar Medicamento</h3>
                    <p className="text-xs text-slate-500">Introdução manual de prescrições</p>
                  </div>
                </div>
                <button 
                  onClick={() => setIsAddMedModalOpen(false)}
                  className="p-2 hover:bg-slate-100 rounded-full transition-colors"
                >
                  <X className="w-5 h-5 text-slate-400" />
                </button>
              </div>

              <form onSubmit={handleAddMedication} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Nome do Medicamento *</label>
                  <input 
                    type="text"
                    required
                    placeholder="Ex: Paracetamol, Losartana, Amoxicilina"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                    value={newMed.name}
                    onChange={(e) => setNewMed({ ...newMed, name: e.target.value })}
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Dosagem *</label>
                    <input 
                      type="text"
                      required
                      placeholder="Ex: 500mg, 10ml, 1 comp"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                      value={newMed.dosage}
                      onChange={(e) => setNewMed({ ...newMed, dosage: e.target.value })}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Horário *</label>
                    <input 
                      type="time"
                      required
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                      value={newMed.time}
                      onChange={(e) => setNewMed({ ...newMed, time: e.target.value })}
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Frequência</label>
                  <select 
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                    value={newMed.frequency}
                    onChange={(e) => setNewMed({ ...newMed, frequency: e.target.value })}
                  >
                    <option value="Uma vez ao dia">Uma vez ao dia</option>
                    <option value="Duas vezes ao dia (a cada 12h)">Duas vezes ao dia (a cada 12h)</option>
                    <option value="Três vezes ao dia (a cada 8h)">Três vezes ao dia (a cada 8h)</option>
                    <option value="Quatro vezes ao dia (a cada 6h)">Quatro vezes ao dia (a cada 6h)</option>
                    <option value="Em caso de dor / SOS">Em caso de dor / SOS</option>
                    <option value="Semanal">Semanal</option>
                  </select>
                </div>

                <div className="flex items-center justify-between pt-2 pb-1 border-t border-slate-100">
                  <span className="text-xs font-medium text-slate-700">Ativar Notificações e Lembretes</span>
                  <input 
                    type="checkbox"
                    checked={newMed.reminders}
                    onChange={(e) => setNewMed({ ...newMed, reminders: e.target.checked })}
                    className="w-4 h-4 text-primary rounded focus:ring-primary"
                  />
                </div>

                <div className="flex items-center gap-3 pt-2">
                  <button 
                    type="button"
                    onClick={() => setIsAddMedModalOpen(false)}
                    className="flex-1 px-4 py-3 rounded-xl border border-slate-200 text-slate-600 font-bold text-xs hover:bg-slate-50 transition-colors"
                  >
                    Cancelar
                  </button>
                  <button 
                    type="submit"
                    className="flex-1 px-4 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md shadow-emerald-600/20 transition-all"
                  >
                    Guardar Medicamento
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* AI Chat Modal */}
      <AnimatePresence>
        {isChatOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-white w-full max-w-2xl h-[85vh] rounded-3xl shadow-2xl flex flex-col overflow-hidden"
            >
              {/* Chat Header */}
              <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-gradient-to-r from-emerald-950 via-slate-900 to-emerald-900 text-white">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                    <Sparkles className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-bold text-base text-white">Assistente Health AI</h3>
                      <span className="text-[10px] bg-emerald-500/20 text-emerald-300 font-bold px-2 py-0.5 rounded-full border border-emerald-500/30">
                        Demonstrações Ativas
                      </span>
                    </div>
                    <p className="text-emerald-300/80 text-xs">Orientação médica e análise personalizada 24/7</p>
                  </div>
                </div>
                <button 
                  onClick={() => setIsChatOpen(false)}
                  className="p-2 hover:bg-white/10 rounded-full transition-colors text-slate-300 hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Chat Messages */}
              <div className="flex-1 overflow-y-auto p-6 space-y-6">
                {chatHistory.length === 0 && (
                  <div className="space-y-5">
                    {/* Visual Cover Banner in Chat */}
                    <div className="relative rounded-2xl overflow-hidden shadow-md border border-emerald-950/20">
                      <img 
                        src={aiHeartPulseImg} 
                        alt="Demonstrações de Inteligência Artificial"
                        referrerPolicy="no-referrer"
                        className="w-full h-36 object-cover brightness-90"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/60 to-transparent p-4 flex flex-col justify-end text-white">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400">
                          Demonstrações da Inteligência Artificial
                        </span>
                        <h4 className="text-base font-bold text-white">
                          Como a Health AI pode orientar você hoje?
                        </h4>
                        <p className="text-[11px] text-slate-200 line-clamp-1 mt-0.5">
                          Selecione um exemplo abaixo ou digite sua pergunta clínica personalizada.
                        </p>
                      </div>
                    </div>

                    {/* Demonstration Presets */}
                    <div className="space-y-2">
                      <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                        Demonstrações Rápidas de IA
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <button
                          onClick={() => handleStartAiDemo('Demonstração: Como devo interpretar uma frequência cardíaca em repouso e quando devo procurar um cardiologista?')}
                          className="p-3 text-left bg-slate-50 hover:bg-emerald-50/70 border border-slate-200 hover:border-emerald-300 rounded-2xl transition-all group"
                        >
                          <div className="flex items-center gap-2 text-xs font-bold text-slate-800 group-hover:text-emerald-700">
                            <Heart className="w-4 h-4 text-red-500" />
                            <span>Avaliação de Ritmo Cardíaco</span>
                          </div>
                          <p className="text-[11px] text-slate-500 mt-1">Orientações sobre frequência de repouso e esforço.</p>
                        </button>

                        <button
                          onClick={() => handleStartAiDemo('Demonstração: Quais cuidados devo ter com a pressão arterial e como medir corretamente em casa?')}
                          className="p-3 text-left bg-slate-50 hover:bg-emerald-50/70 border border-slate-200 hover:border-emerald-300 rounded-2xl transition-all group"
                        >
                          <div className="flex items-center gap-2 text-xs font-bold text-slate-800 group-hover:text-emerald-700">
                            <Activity className="w-4 h-4 text-blue-500" />
                            <span>Monitorização da Pressão</span>
                          </div>
                          <p className="text-[11px] text-slate-500 mt-1">Como registrar e acompanhar valores sistólicos e diastólicos.</p>
                        </button>

                        <button
                          onClick={() => handleStartAiDemo('Demonstração: Como criar um cronograma eficiente de medicamentos e evitar esquecer doses?')}
                          className="p-3 text-left bg-slate-50 hover:bg-emerald-50/70 border border-slate-200 hover:border-emerald-300 rounded-2xl transition-all group"
                        >
                          <div className="flex items-center gap-2 text-xs font-bold text-slate-800 group-hover:text-emerald-700">
                            <Pill className="w-4 h-4 text-emerald-600" />
                            <span>Gestão de Medicamentos</span>
                          </div>
                          <p className="text-[11px] text-slate-500 mt-1">Orientações de horários e lembretes para prescrições.</p>
                        </button>

                        <button
                          onClick={() => handleStartAiDemo('Demonstração: Sinto cansaço e dor de cabeça leve após um dia de trabalho. Que perguntas clínicas devo considerar?')}
                          className="p-3 text-left bg-slate-50 hover:bg-emerald-50/70 border border-slate-200 hover:border-emerald-300 rounded-2xl transition-all group"
                        >
                          <div className="flex items-center gap-2 text-xs font-bold text-slate-800 group-hover:text-emerald-700">
                            <ShieldAlert className="w-4 h-4 text-amber-500" />
                            <span>Triagem de Sintomas</span>
                          </div>
                          <p className="text-[11px] text-slate-500 mt-1">Demonstração de perguntas de anamnese e triagem inicial.</p>
                        </button>
                      </div>
                    </div>
                  </div>
                )}
                {chatHistory.map((msg, i) => (
                  <div key={i} className={cn(
                    "flex flex-col max-w-[85%]",
                    msg.role === 'user' ? "ml-auto items-end" : "mr-auto items-start"
                  )}>
                    <div className={cn(
                      "p-4 rounded-2xl",
                      msg.role === 'user' ? "bg-emerald-600 text-white rounded-tr-none" : "bg-slate-100 text-slate-800 rounded-tl-none"
                    )}>
                      {msg.role === 'ai' ? (
                        <div className="markdown-body text-sm">
                          <Markdown>{msg.text}</Markdown>
                        </div>
                      ) : (
                        <p className="text-sm">{msg.text}</p>
                      )}
                    </div>
                    <span className="text-[10px] text-slate-400 mt-1 uppercase font-bold tracking-widest">
                      {msg.role === 'user' ? 'Você' : 'Health AI'}
                    </span>
                  </div>
                ))}
                {isLoading && (
                  <div className="flex items-center gap-2 text-emerald-600 bg-emerald-50 w-fit px-4 py-2 rounded-2xl">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span className="text-xs font-bold uppercase tracking-widest">Analisando dados clínicos com IA...</span>
                  </div>
                )}
              </div>

              {/* Chat Input */}
              <div className="p-4 md:p-6 border-t border-slate-100 bg-slate-50/50">
                <div className="flex gap-2">
                  <input 
                    type="text"
                    placeholder="Digite sua dúvida de saúde ou sintoma..."
                    className="flex-1 bg-white border border-slate-200 rounded-2xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all shadow-sm"
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                  />
                  <button 
                    onClick={handleSendMessage}
                    disabled={isLoading || !chatInput.trim()}
                    className="bg-emerald-600 text-white p-3.5 rounded-2xl hover:bg-emerald-700 transition-colors disabled:opacity-50 shadow-md shadow-emerald-600/20 flex items-center justify-center"
                  >
                    <Send className="w-5 h-5" />
                  </button>
                </div>
                <p className="text-[10px] text-slate-400 mt-2.5 text-center">
                  A Health AI fornece orientações educativas e triagem preventiva. Em caso de emergência médica, contacte imediatamente o 112 / SAMU ou os serviços de emergência locais.
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile Navigation (Floating) */}
      <nav className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-white/90 backdrop-blur-md border border-slate-200 rounded-full px-6 py-3 shadow-xl flex items-center gap-8 z-40">
        <button 
          onClick={() => setActiveTab('home')}
          className={cn("transition-colors", activeTab === 'home' ? "text-primary" : "text-slate-400")}
        >
          <Activity className="w-6 h-6" />
        </button>
        <button 
          onClick={() => setActiveTab('meds')}
          className={cn("transition-colors", activeTab === 'meds' ? "text-primary" : "text-slate-400")}
        >
          <Pill className="w-6 h-6" />
        </button>
        <button 
          onClick={() => setIsChatOpen(true)}
          className="bg-primary text-white p-3 rounded-full -mt-10 shadow-lg shadow-primary/40 hover:scale-110 transition-transform"
        >
          <MessageSquare className="w-6 h-6" />
        </button>
        <button 
          onClick={() => setActiveTab('news')}
          className={cn("transition-colors", activeTab === 'news' ? "text-primary" : "text-slate-400")}
        >
          <Globe className="w-6 h-6" />
        </button>
        <button 
          onClick={() => setActiveTab('profile')}
          className={cn("transition-colors", activeTab === 'profile' ? "text-primary" : "text-slate-400")}
        >
          <User className="w-6 h-6" />
        </button>
      </nav>
    </div>
  );
}
