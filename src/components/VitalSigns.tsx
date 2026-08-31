import React, { useState } from 'react';
import { 
  Heart, Activity, Thermometer, Pill, Plus, History, 
  Trash2, X, TrendingUp, Calendar, Clock, Info, CheckCircle2, ChevronRight 
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';

export type VitalSource = 'manual' | 'google_fit' | 'health_connect' | 'apple_health';

export interface VitalSignEntry {
  id: string;
  timestamp: string; // ISO string
  formattedDate: string; // e.g. '30/08 às 18:30'
  source: VitalSource;
  heartRate?: number; // bpm
  bloodPressureSys?: number; // mmHg
  bloodPressureDia?: number; // mmHg
  temperature?: number; // °C
  notes?: string;
}

interface VitalSignsSectionProps {
  vitals: VitalSignEntry[];
  medicationsCount: number;
  onOpenRegisterModal: () => void;
  onOpenHistoryModal: () => void;
  onNavigateToMeds: () => void;
}

export const VitalSignsSection: React.FC<VitalSignsSectionProps> = ({
  vitals,
  medicationsCount,
  onOpenRegisterModal,
  onOpenHistoryModal,
  onNavigateToMeds,
}) => {
  // Find latest recorded values for each metric
  const latestHR = vitals.find(v => v.heartRate !== undefined);
  const latestBP = vitals.find(v => v.bloodPressureSys !== undefined && v.bloodPressureDia !== undefined);
  const latestTemp = vitals.find(v => v.temperature !== undefined);

  return (
    <section className="space-y-4">
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <h3 className="text-xl font-bold text-slate-900">Sinais Vitais & Medicamentos</h3>
          <span className="bg-slate-100 text-slate-600 text-xs px-2.5 py-0.5 rounded-full font-semibold">
            Registo Manual
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button 
            onClick={onOpenHistoryModal}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 px-3 py-2 rounded-xl transition-all shadow-sm active:scale-95"
          >
            <History className="w-3.5 h-3.5 text-slate-500" />
            <span>Histórico & Evolução</span>
          </button>
          <button 
            onClick={onOpenRegisterModal}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-white bg-primary hover:bg-primary-dark px-3.5 py-2 rounded-xl transition-all shadow-md shadow-primary/20 active:scale-95"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Registar Sinais Vitais</span>
          </button>
        </div>
      </div>

      {/* Grid of 4 Cards: 3 Manual Vitals + 1 Medication Card */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Heart Rate Card */}
        <div 
          onClick={onOpenRegisterModal}
          className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 flex flex-col justify-between hover:border-red-200 transition-all cursor-pointer group"
        >
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 rounded-xl bg-red-500 flex items-center justify-center shadow-sm shadow-red-500/20">
                <Heart className="w-5 h-5 text-white" />
              </div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-red-700 bg-red-50 px-2 py-0.5 rounded-md">
                Manual
              </span>
            </div>
            <span className="text-slate-500 text-sm font-medium">Freq. Cardíaca</span>
            <div className="flex items-baseline gap-1.5 mt-1">
              <span className="text-2xl font-black text-slate-900">
                {latestHR?.heartRate ? latestHR.heartRate : '--'}
              </span>
              <span className="text-slate-400 text-xs font-semibold">bpm</span>
            </div>
          </div>
          <div className="pt-3 mt-2 border-t border-slate-50">
            <p className="text-[11px] font-medium text-slate-500 flex items-center gap-1">
              {latestHR ? (
                <>Registado por si em <span className="text-slate-700 font-semibold">{latestHR.formattedDate}</span></>
              ) : (
                <span className="text-slate-400 italic">Nenhum registo manual</span>
              )}
            </p>
          </div>
        </div>

        {/* Blood Pressure Card */}
        <div 
          onClick={onOpenRegisterModal}
          className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 flex flex-col justify-between hover:border-blue-200 transition-all cursor-pointer group"
        >
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 rounded-xl bg-blue-500 flex items-center justify-center shadow-sm shadow-blue-500/20">
                <Activity className="w-5 h-5 text-white" />
              </div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-blue-700 bg-blue-50 px-2 py-0.5 rounded-md">
                Manual
              </span>
            </div>
            <span className="text-slate-500 text-sm font-medium">Pressão Arterial</span>
            <div className="flex items-baseline gap-1.5 mt-1">
              <span className="text-2xl font-black text-slate-900">
                {latestBP ? `${latestBP.bloodPressureSys}/${latestBP.bloodPressureDia}` : '--/--'}
              </span>
              <span className="text-slate-400 text-xs font-semibold">mmHg</span>
            </div>
          </div>
          <div className="pt-3 mt-2 border-t border-slate-50">
            <p className="text-[11px] font-medium text-slate-500 flex items-center gap-1">
              {latestBP ? (
                <>Registado por si em <span className="text-slate-700 font-semibold">{latestBP.formattedDate}</span></>
              ) : (
                <span className="text-slate-400 italic">Nenhum registo manual</span>
              )}
            </p>
          </div>
        </div>

        {/* Body Temperature Card */}
        <div 
          onClick={onOpenRegisterModal}
          className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 flex flex-col justify-between hover:border-orange-200 transition-all cursor-pointer group"
        >
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 rounded-xl bg-orange-500 flex items-center justify-center shadow-sm shadow-orange-500/20">
                <Thermometer className="w-5 h-5 text-white" />
              </div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-orange-700 bg-orange-50 px-2 py-0.5 rounded-md">
                Manual
              </span>
            </div>
            <span className="text-slate-500 text-sm font-medium">Temp. Corporal</span>
            <div className="flex items-baseline gap-1.5 mt-1">
              <span className="text-2xl font-black text-slate-900">
                {latestTemp?.temperature ? latestTemp.temperature.toFixed(1) : '--'}
              </span>
              <span className="text-slate-400 text-xs font-semibold">°C</span>
            </div>
          </div>
          <div className="pt-3 mt-2 border-t border-slate-50">
            <p className="text-[11px] font-medium text-slate-500 flex items-center gap-1">
              {latestTemp ? (
                <>Registado por si em <span className="text-slate-700 font-semibold">{latestTemp.formattedDate}</span></>
              ) : (
                <span className="text-slate-400 italic">Nenhum registo manual</span>
              )}
            </p>
          </div>
        </div>

        {/* Medications Card (Maintained exactly as requested) */}
        <div 
          onClick={onNavigateToMeds}
          className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 flex flex-col justify-between hover:border-emerald-200 transition-all cursor-pointer group"
        >
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500 flex items-center justify-center shadow-sm shadow-emerald-500/20">
                <Pill className="w-5 h-5 text-white" />
              </div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md">
                Gestão
              </span>
            </div>
            <span className="text-slate-500 text-sm font-medium">Medicamentos</span>
            <div className="flex items-baseline gap-1.5 mt-1">
              <span className="text-2xl font-black text-slate-900">{medicationsCount}</span>
              <span className="text-slate-400 text-xs font-semibold">ativos</span>
            </div>
          </div>
          <div className="pt-3 mt-2 border-t border-slate-50 flex items-center justify-between text-primary font-bold text-xs group-hover:translate-x-0.5 transition-transform">
            <span>Gerir prescrições</span>
            <ChevronRight className="w-4 h-4" />
          </div>
        </div>
      </div>
    </section>
  );
};

// --- Modal for Registering Vital Signs ---
interface VitalRegisterModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (entry: Omit<VitalSignEntry, 'id'>) => void;
}

export const VitalRegisterModal: React.FC<VitalRegisterModalProps> = ({ isOpen, onClose, onSave }) => {
  const todayStr = new Date().toISOString().split('T')[0];
  const timeNowStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });

  const [date, setDate] = useState(todayStr);
  const [time, setTime] = useState(timeNowStr);
  const [heartRate, setHeartRate] = useState('');
  const [bloodPressureSys, setBloodPressureSys] = useState('');
  const [bloodPressureDia, setBloodPressureDia] = useState('');
  const [temperature, setTemperature] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const hr = heartRate ? parseFloat(heartRate) : undefined;
    const sys = bloodPressureSys ? parseFloat(bloodPressureSys) : undefined;
    const dia = bloodPressureDia ? parseFloat(bloodPressureDia) : undefined;
    const temp = temperature ? parseFloat(temperature) : undefined;

    if (hr === undefined && sys === undefined && dia === undefined && temp === undefined) {
      setError('Por favor, introduza pelo menos um dos valores de sinais vitais.');
      return;
    }

    if ((sys !== undefined && dia === undefined) || (sys === undefined && dia !== undefined)) {
      setError('Para a pressão arterial, por favor introduza tanto o valor sistólico como o diastólico.');
      return;
    }

    // Format display date
    const d = new Date(`${date}T${time || '12:00'}:00`);
    const day = String(d.getDate()).padStart(2, '0');
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const formatted = `${day}/${month} às ${time}`;

    onSave({
      timestamp: `${date}T${time}:00`,
      formattedDate: formatted,
      source: 'manual',
      heartRate: hr,
      bloodPressureSys: sys,
      bloodPressureDia: dia,
      temperature: temp,
      notes: notes.trim() || undefined,
    });

    // Reset & close
    setHeartRate('');
    setBloodPressureSys('');
    setBloodPressureDia('');
    setTemperature('');
    setNotes('');
    setError('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-white rounded-3xl w-full max-w-lg overflow-hidden shadow-2xl"
      >
        {/* Header */}
        <div className="p-6 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center border border-emerald-500/30">
              <Activity className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-lg leading-tight">Registar Sinais Vitais</h3>
              <p className="text-slate-400 text-xs font-medium">Introdução manual de medições pessoais</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full transition-colors text-slate-300">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5 max-h-[80vh] overflow-y-auto">
          <div className="bg-emerald-50 border border-emerald-100 rounded-2xl p-3.5 flex items-start gap-3">
            <Info className="w-4 h-4 text-emerald-600 mt-0.5 flex-shrink-0" />
            <p className="text-xs text-emerald-800 leading-relaxed">
              <strong>Nota de transparência:</strong> Os valores registados aqui são introduzidos manualmente por si e identificados com a data do registo, sem qualquer medição automática por sensores.
            </p>
          </div>

          {error && (
            <div className="bg-red-50 text-red-600 p-3 rounded-xl text-xs font-bold border border-red-100">
              {error}
            </div>
          )}

          {/* Date and Time */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-slate-400" /> Data
              </label>
              <input 
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                required
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-slate-400" /> Hora
              </label>
              <input 
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                required
              />
            </div>
          </div>

          {/* Vital Input Fields */}
          <div className="space-y-4">
            {/* Heart Rate */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-600 uppercase tracking-wider flex items-center gap-2">
                <div className="w-2.5 h-2.5 rounded-full bg-red-500" />
                Frequência Cardíaca (bpm)
              </label>
              <div className="relative">
                <input 
                  type="number"
                  min="30"
                  max="250"
                  placeholder="Ex: 72"
                  value={heartRate}
                  onChange={(e) => setHeartRate(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500"
                />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">bpm</span>
              </div>
            </div>

            {/* Blood Pressure */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-600 uppercase tracking-wider flex items-center gap-2">
                <div className="w-2.5 h-2.5 rounded-full bg-blue-500" />
                Pressão Arterial (Sistólica / Diastólica)
              </label>
              <div className="grid grid-cols-2 gap-3">
                <div className="relative">
                  <input 
                    type="number"
                    min="50"
                    max="260"
                    placeholder="Sistólica (ex: 120)"
                    value={bloodPressureSys}
                    onChange={(e) => setBloodPressureSys(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-bold text-slate-400">SYS</span>
                </div>
                <div className="relative">
                  <input 
                    type="number"
                    min="30"
                    max="160"
                    placeholder="Diastólica (ex: 80)"
                    value={bloodPressureDia}
                    onChange={(e) => setBloodPressureDia(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-bold text-slate-400">DIA</span>
                </div>
              </div>
            </div>

            {/* Temperature */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-600 uppercase tracking-wider flex items-center gap-2">
                <div className="w-2.5 h-2.5 rounded-full bg-orange-500" />
                Temperatura Corporal (°C)
              </label>
              <div className="relative">
                <input 
                  type="number"
                  step="0.1"
                  min="32"
                  max="43"
                  placeholder="Ex: 36.6"
                  value={temperature}
                  onChange={(e) => setTemperature(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500"
                />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">°C</span>
              </div>
            </div>

            {/* Notes */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                Observações / Contexto (Opcional)
              </label>
              <input 
                type="text"
                placeholder="Ex: Medido em repouso / após caminhada / em jejum"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
              />
            </div>
          </div>

          <div className="pt-2 flex items-center gap-3">
            <button 
              type="button" 
              onClick={onClose}
              className="w-1/3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-3.5 rounded-2xl text-sm transition-all"
            >
              Cancelar
            </button>
            <button 
              type="submit"
              className="w-2/3 bg-primary hover:bg-primary-dark text-white font-bold py-3.5 rounded-2xl text-sm transition-all shadow-lg shadow-primary/20"
            >
              Salvar Registo
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};

// --- Modal for Vital Signs History & Evolution Chart ---
interface VitalHistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  vitals: VitalSignEntry[];
  onDeleteVital: (id: string) => void;
  onOpenRegister: () => void;
}

export const VitalHistoryModal: React.FC<VitalHistoryModalProps> = ({
  isOpen,
  onClose,
  vitals,
  onDeleteVital,
  onOpenRegister
}) => {
  const [selectedMetric, setSelectedMetric] = useState<'heartRate' | 'bloodPressure' | 'temperature'>('heartRate');

  if (!isOpen) return null;

  // Filter entries that have the selected metric
  const sortedVitals = [...vitals].sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-white rounded-3xl w-full max-w-2xl max-h-[85vh] flex flex-col overflow-hidden shadow-2xl"
      >
        {/* Header */}
        <div className="p-6 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary/20 text-emerald-400 flex items-center justify-center border border-primary/30">
              <History className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-lg">Histórico de Sinais Vitais</h3>
              <p className="text-slate-400 text-xs font-medium">Evolução temporal das medições registadas por si</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button 
              onClick={() => { onClose(); onOpenRegister(); }}
              className="bg-primary hover:bg-primary-dark text-white text-xs font-bold px-3 py-2 rounded-xl transition-all flex items-center gap-1 shadow-sm"
            >
              <Plus className="w-3.5 h-3.5" /> + Novo
            </button>
            <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full transition-colors text-slate-300">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Extensibility & Source Badge */}
          <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-4 flex items-center justify-between">
            <div className="space-y-0.5">
              <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Origem dos Dados</span>
              <p className="text-xs font-bold text-slate-800">Registo Manual do Utilizador</p>
              <p className="text-[11px] text-slate-500">Pronto para futura ligação com Google Fit e Health Connect</p>
            </div>
            <span className="bg-emerald-100 text-emerald-700 text-[11px] font-bold px-3 py-1 rounded-full">
              Manual Ativo
            </span>
          </div>

          {/* Metric Selector for Evolution Chart */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-primary" />
                Evolução Temporal
              </h4>
              <div className="flex gap-1.5 bg-slate-100 p-1 rounded-xl">
                <button
                  onClick={() => setSelectedMetric('heartRate')}
                  className={cn(
                    "text-xs font-bold px-3 py-1.5 rounded-lg transition-all",
                    selectedMetric === 'heartRate' ? "bg-white text-red-600 shadow-sm" : "text-slate-500 hover:text-slate-800"
                  )}
                >
                  Freq. Cardíaca
                </button>
                <button
                  onClick={() => setSelectedMetric('bloodPressure')}
                  className={cn(
                    "text-xs font-bold px-3 py-1.5 rounded-lg transition-all",
                    selectedMetric === 'bloodPressure' ? "bg-white text-blue-600 shadow-sm" : "text-slate-500 hover:text-slate-800"
                  )}
                >
                  Pressão Arterial
                </button>
                <button
                  onClick={() => setSelectedMetric('temperature')}
                  className={cn(
                    "text-xs font-bold px-3 py-1.5 rounded-lg transition-all",
                    selectedMetric === 'temperature' ? "bg-white text-orange-600 shadow-sm" : "text-slate-500 hover:text-slate-800"
                  )}
                >
                  Temperatura
                </button>
              </div>
            </div>

            {/* Custom SVG Line Chart */}
            <div className="bg-slate-50 border border-slate-100 rounded-2xl p-5">
              <VitalEvolutionChart vitals={sortedVitals} metric={selectedMetric} />
            </div>
          </div>

          {/* Detailed Entries List */}
          <div className="space-y-3">
            <h4 className="text-sm font-bold text-slate-900">Todos os Registos ({vitals.length})</h4>
            {vitals.length === 0 ? (
              <div className="text-center py-8 text-slate-400 text-sm">
                Nenhum sinal vital registado ainda.
              </div>
            ) : (
              <div className="space-y-2.5">
                {[...vitals]
                  .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
                  .map((entry) => (
                    <div 
                      key={entry.id}
                      className="bg-white border border-slate-200/70 hover:border-slate-300 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors shadow-sm"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-slate-800">{entry.formattedDate}</span>
                          <span className="text-[10px] font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">
                            Registado por si
                          </span>
                        </div>
                        {entry.notes && (
                          <p className="text-xs text-slate-500 italic">"{entry.notes}"</p>
                        )}
                        <div className="flex flex-wrap items-center gap-3 pt-1">
                          {entry.heartRate && (
                            <span className="text-xs font-bold text-red-600 bg-red-50 px-2.5 py-1 rounded-lg">
                              FC: {entry.heartRate} bpm
                            </span>
                          )}
                          {entry.bloodPressureSys && entry.bloodPressureDia && (
                            <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2.5 py-1 rounded-lg">
                              PA: {entry.bloodPressureSys}/{entry.bloodPressureDia} mmHg
                            </span>
                          )}
                          {entry.temperature && (
                            <span className="text-xs font-bold text-orange-600 bg-orange-50 px-2.5 py-1 rounded-lg">
                              Temp: {entry.temperature.toFixed(1)} °C
                            </span>
                          )}
                        </div>
                      </div>
                      <button 
                        onClick={() => onDeleteVital(entry.id)}
                        className="self-end sm:self-center p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-colors"
                        title="Excluir registo"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
              </div>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
};

// --- SVG Trend / Evolution Chart Component ---
interface VitalEvolutionChartProps {
  vitals: VitalSignEntry[];
  metric: 'heartRate' | 'bloodPressure' | 'temperature';
}

const VitalEvolutionChart: React.FC<VitalEvolutionChartProps> = ({ vitals, metric }) => {
  // Extract points
  const points: { label: string; value1: number; value2?: number; date: string }[] = [];

  vitals.forEach((v) => {
    if (metric === 'heartRate' && v.heartRate !== undefined) {
      points.push({ label: `${v.heartRate} bpm`, value1: v.heartRate, date: v.formattedDate });
    } else if (metric === 'bloodPressure' && v.bloodPressureSys !== undefined && v.bloodPressureDia !== undefined) {
      points.push({ 
        label: `${v.bloodPressureSys}/${v.bloodPressureDia}`, 
        value1: v.bloodPressureSys, 
        value2: v.bloodPressureDia, 
        date: v.formattedDate 
      });
    } else if (metric === 'temperature' && v.temperature !== undefined) {
      points.push({ label: `${v.temperature.toFixed(1)} °C`, value1: v.temperature, date: v.formattedDate });
    }
  });

  if (points.length === 0) {
    return (
      <div className="py-8 text-center text-slate-400 text-xs">
        Não há registos suficientes para traçar a evolução desta métrica.
      </div>
    );
  }

  // Calculate scales
  const allValues = points.flatMap(p => p.value2 !== undefined ? [p.value1, p.value2] : [p.value1]);
  const minVal = Math.min(...allValues) * 0.92;
  const maxVal = Math.max(...allValues) * 1.08;
  const range = maxVal - minVal || 1;

  const width = 500;
  const height = 150;
  const paddingX = 40;
  const paddingY = 25;

  const getX = (index: number) => {
    if (points.length <= 1) return width / 2;
    return paddingX + (index / (points.length - 1)) * (width - paddingX * 2);
  };

  const getY = (val: number) => {
    return height - paddingY - ((val - minVal) / range) * (height - paddingY * 2);
  };

  const color = metric === 'heartRate' ? '#ef4444' : metric === 'bloodPressure' ? '#3b82f6' : '#f97316';
  const color2 = '#60a5fa'; // Diastolic line

  const pathD = points
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${getX(i)} ${getY(p.value1)}`)
    .join(' ');

  const pathD2 = metric === 'bloodPressure'
    ? points
        .map((p, i) => `${i === 0 ? 'M' : 'L'} ${getX(i)} ${getY(p.value2!)}`)
        .join(' ')
    : '';

  return (
    <div className="w-full">
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-40 overflow-visible">
        {/* Horizontal grid lines */}
        <line x1={paddingX} y1={paddingY} x2={width - paddingX} y2={paddingY} stroke="#e2e8f0" strokeDasharray="3 3" />
        <line x1={paddingX} y1={height / 2} x2={width - paddingX} y2={height / 2} stroke="#e2e8f0" strokeDasharray="3 3" />
        <line x1={paddingX} y1={height - paddingY} x2={width - paddingX} y2={height - paddingY} stroke="#e2e8f0" strokeDasharray="3 3" />

        {/* Trend line(s) */}
        <path d={pathD} fill="none" stroke={color} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        {pathD2 && (
          <path d={pathD2} fill="none" stroke={color2} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="4 2" />
        )}

        {/* Data points & labels */}
        {points.map((p, i) => (
          <g key={i}>
            <circle cx={getX(i)} cy={getY(p.value1)} r="5" fill="#ffffff" stroke={color} strokeWidth="3" />
            <text x={getX(i)} y={getY(p.value1) - 10} textAnchor="middle" fill="#1e293b" fontSize="10" fontWeight="bold">
              {metric === 'bloodPressure' ? `${p.value1} (SYS)` : p.label}
            </text>
            {p.value2 !== undefined && (
              <>
                <circle cx={getX(i)} cy={getY(p.value2)} r="4" fill="#ffffff" stroke={color2} strokeWidth="3" />
                <text x={getX(i)} y={getY(p.value2) + 14} textAnchor="middle" fill="#64748b" fontSize="9" fontWeight="bold">
                  {p.value2} (DIA)
                </text>
              </>
            )}
            <text x={getX(i)} y={height - 5} textAnchor="middle" fill="#94a3b8" fontSize="9">
              {p.date.split(' ')[0]}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
};
