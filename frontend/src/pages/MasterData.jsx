import { useState, useEffect, useRef } from 'react';
import {
  Plus, X, Truck, Droplets, Copy, Trash2, Check,
  AlertTriangle, Fuel, DollarSign, Save, Settings,
  List, Tag, LayoutGrid, ChevronRight, Zap, Database,
  Search, Calendar, TrendingUp, TrendingDown, Minus, Wrench
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

/* ── Seed Data ─────────────────────────────── */
const SEED_FUEL = [
  { date: '2026-06-25', autoDiesel: 325.0, superDiesel: 380.0, petrol92: 340.0, petrol95: 395.0 },
  { date: '2026-06-24', autoDiesel: 325.0, superDiesel: 380.0, petrol92: 340.0, petrol95: 395.0 },
  { date: '2026-06-23', autoDiesel: 330.0, superDiesel: 385.0, petrol92: 345.0, petrol95: 400.0 },
];

const FUEL_TYPES = [
  { key: 'autoDiesel',  label: 'Auto Diesel',  color: 'sky',     icon: '⛽' },
  { key: 'superDiesel', label: 'Super Diesel', color: 'emerald', icon: '⛽' },
  { key: 'petrol92',   label: 'Petrol 92',    color: 'primary',  icon: '🔵' },
  { key: 'petrol95',   label: 'Petrol 95',    color: 'rose',    icon: '🔴' },
];

const COLOR_MAP = {
  sky:     { bg: 'bg-sky-50 dark:bg-sky-500/10',     text: 'text-sky-600 dark:text-sky-400',     border: 'border-sky-200 dark:border-sky-500/20',     dot: 'bg-sky-500'     },
  emerald: { bg: 'bg-emerald-50 dark:bg-emerald-500/10', text: 'text-emerald-600 dark:text-emerald-400', border: 'border-emerald-200 dark:border-emerald-500/20', dot: 'bg-emerald-500' },
  primary: { bg: 'bg-primary-50 dark:bg-primary-500/10',  text: 'text-primary-600 dark:text-primary-400',   border: 'border-primary-200 dark:border-primary-500/20',  dot: 'bg-primary-500'  },
  rose:    { bg: 'bg-rose-50 dark:bg-rose-500/10',    text: 'text-rose-600 dark:text-rose-400',      border: 'border-rose-200 dark:border-rose-500/20',    dot: 'bg-rose-500'    },
};

/* ── Tiny sub-components ───────────────────── */
function SectionHeader({ icon: Icon, color = 'primary', title, subtitle, action }) {
  return (
    <div className="flex items-center justify-between mb-5">
      <div className="flex items-center gap-3">
        <div className={`w-9 h-9 rounded-xl flex items-center justify-center bg-${color}-50 border border-${color}-200 dark:bg-${color}-500/10 dark:border-${color}-500/20 text-${color}-600 dark:text-${color}-400`}>
          <Icon size={16} strokeWidth={2.5} />
        </div>
        <div>
          <h3 className="text-sm font-bold text-[var(--color-textPrimary)] leading-none">{title}</h3>
          <p className="text-xs text-[var(--color-textSecondary)] mt-0.5">{subtitle}</p>
        </div>
      </div>
      {action}
    </div>
  );
}

function Chip({ label, onDelete }) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.85 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.85 }}
      className="group flex items-center gap-1.5 pl-3 pr-2 py-1.5 bg-[var(--color-surface)] border border-[var(--color-borderLight)] rounded-full text-xs font-medium text-[var(--color-textPrimary)] hover:border-primary-300 hover:bg-primary-50 dark:hover:bg-primary-500/10 dark:hover:border-primary-500/30 transition-all shadow-sm"
    >
      <span>{label}</span>
      <button
        onClick={onDelete}
        className="w-4 h-4 rounded-full flex items-center justify-center text-[var(--color-textSecondary)] opacity-0 group-hover:opacity-100 hover:text-rose-500 hover:bg-rose-100 dark:hover:bg-rose-500/20 transition-all"
      >
        <X size={10} strokeWidth={3} />
      </button>
    </motion.div>
  );
}

function AddChipInput({ placeholder, onAdd }) {
  const [val, setVal] = useState('');
  const ref = useRef();
  const submit = () => {
    const v = val.trim();
    if (v) { onAdd(v); setVal(''); ref.current?.focus(); }
  };
  return (
    <div className="flex items-center gap-2">
      <input
        ref={ref}
        value={val}
        onChange={e => setVal(e.target.value)}
        onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), submit())}
        placeholder={placeholder}
        className="glass-input h-8 text-xs flex-1"
      />
      <button
        type="button"
        onClick={submit}
        className="h-8 px-3 rounded-lg bg-primary-50 text-primary-700 border border-primary-200 text-xs font-semibold hover:bg-primary-100 dark:bg-primary-500/10 dark:text-primary-300 dark:border-primary-500/20 transition flex items-center gap-1 shrink-0"
      >
        <Plus size={12} /> Add
      </button>
    </div>
  );
}

function Trend({ curr, prev }) {
  if (!prev || prev === 0) return null;
  const diff = curr - prev;
  if (diff === 0) return <span className="text-[var(--color-textSecondary)] flex items-center gap-0.5 text-[10px]"><Minus size={9} />No change</span>;
  return diff > 0
    ? <span className="text-rose-500 flex items-center gap-0.5 text-[10px] font-semibold"><TrendingUp size={10} />+{diff.toFixed(2)}</span>
    : <span className="text-emerald-600 flex items-center gap-0.5 text-[10px] font-semibold"><TrendingDown size={10} />{diff.toFixed(2)}</span>;
}

/* ── Main Page ─────────────────────────────── */
export default function MasterData() {
  const [activeTab, setActiveTab] = useState('parameters');

  /* ─── Tab 1 state ─── */
  const [classifications, setClassifications] = useState(() => JSON.parse(localStorage.getItem('md_classifications')) || ['Crawler Excavators', 'Amphibious Excavators', 'Wheel Loaders', 'Backhoe Loaders', 'Skid Steer Loaders', 'Bull Dozers', 'Motor Graders', 'Asphalt Pavers', 'Vibratory Rollers', 'Hand Rollers', 'Plate Compactors', 'Vibratory Rammers', 'Dump Trucks', 'Tractors (4-Wheel)', 'Tractor Trailers', 'Water Bowsers', 'Prime Movers', 'Trucks with Booms', 'Batching Plants', 'Concrete Transit Mixers', 'Concrete Pumps', 'Concrete Mixers', 'Poker Vibrators', 'Concrete Cutters', 'Mobile Crushers', 'Asphalt Mixing Plants', 'Cranes', 'Fork Lifts', 'Air Compressors', 'Water Pumps']);
  const [makes, setMakes]                     = useState(() => JSON.parse(localStorage.getItem('md_makes')) || ['Caterpillar', 'Volvo', 'JCB', 'Toyota', 'Komatsu']);
  const [fuelTypes, setFuelTypes]             = useState(() => JSON.parse(localStorage.getItem('md_fuelTypes')) || ['Auto Diesel', 'Lanka Diesel', 'Petrol 92', 'Petrol 95', 'Super Diesel']);

  // Persist Tab 1 state
  useEffect(() => { localStorage.setItem('md_classifications', JSON.stringify(classifications)); }, [classifications]);
  useEffect(() => { localStorage.setItem('md_makes', JSON.stringify(makes)); }, [makes]);
  useEffect(() => { localStorage.setItem('md_fuelTypes', JSON.stringify(fuelTypes)); }, [fuelTypes]);

  // Seed extracted classifications from website if missing
  useEffect(() => {
    if (classifications.length <= 3) {
      setClassifications([
        'Crawler Excavators', 'Amphibious Excavators', 'Wheel Loaders', 'Backhoe Loaders',
        'Skid Steer Loaders', 'Bull Dozers', 'Motor Graders', 'Asphalt Pavers',
        'Vibratory Rollers', 'Hand Rollers', 'Plate Compactors', 'Vibratory Rammers',
        'Dump Trucks', 'Tractors', 'Water Bowsers', 'Prime Movers', 'Cranes',
        'Concrete Mixers', 'Generators', 'Air Compressors'
      ]);
      setMakes(prev => Array.from(new Set([...prev, 'Hitachi', 'Kobelco', 'Isuzu', 'Ashok Leyland', 'Tata', 'Sakai', 'Dynapac'])));
    }
  }, []);

  useEffect(() => {
    const vm = JSON.parse(localStorage.getItem('vehicle_models') || '{}');
    if (Object.keys(vm).length === 0) {
      const seeded = {
        'Caterpillar': { models: { '320D': { breakdownTypes: [] }, '428F': { breakdownTypes: [] }, 'D7G': { breakdownTypes: [] } } },
        'Volvo': { models: { 'FMX 460': { breakdownTypes: [] }, 'EC210D': { breakdownTypes: [] } } },
        'JCB': { models: { '3DX': { breakdownTypes: [] }, 'JS205': { breakdownTypes: [] } } },
        'Komatsu': { models: { 'PC200-8': { breakdownTypes: [] }, 'WA380': { breakdownTypes: [] } } },
        'Toyota': { models: { 'Hilux': { breakdownTypes: [] }, 'Land Cruiser': { breakdownTypes: [] } } }
      };
      setVehicleModels(seeded);
      localStorage.setItem('vehicle_models', JSON.stringify(seeded));
    }
  }, []);

  /* ─── Tab 3 state (Vehicle Breakdowns) ─── */
  const [vehicleModels, setVehicleModels] = useState({});
  const [activeBrand, setActiveBrand] = useState('');
  const [activeModel, setActiveModel] = useState('');

  /* ─── Tab 2 state ─── */
  const [fuelLogs, setFuelLogs] = useState([]);
  const [fuelForm, setFuelForm] = useState({
    date: new Date().toISOString().split('T')[0],
    autoDiesel: '', superDiesel: '', petrol92: '', petrol95: ''
  });
  const [saveStatus, setSaveStatus] = useState(null); // 'saved' | 'copied' | null
  const [filterDate, setFilterDate] = useState('');

  const todayStr = new Date().toISOString().split('T')[0];

  useEffect(() => {
    const stored = localStorage.getItem('fuel_prices');
    if (stored) {
      try { setFuelLogs(JSON.parse(stored)); }
      catch { setFuelLogs(SEED_FUEL); localStorage.setItem('fuel_prices', JSON.stringify(SEED_FUEL)); }
    } else {
      setFuelLogs(SEED_FUEL);
      localStorage.setItem('fuel_prices', JSON.stringify(SEED_FUEL));
    }

    const storedModels = localStorage.getItem('vehicle_models');
    if (storedModels) {
      try { setVehicleModels(JSON.parse(storedModels)); } catch {}
    }

    const p = new URLSearchParams(window.location.search);
    if (p.get('tab') === 'fuel') setActiveTab('fuel');
  }, []);

  const saveFuel = (logs) => { setFuelLogs(logs); localStorage.setItem('fuel_prices', JSON.stringify(logs)); };

  const saveModels = (models) => {
    setVehicleModels(models);
    localStorage.setItem('vehicle_models', JSON.stringify(models));
  };

  const handleFuelSubmit = (e) => {
    e.preventDefault();
    const rec = {
      date: fuelForm.date,
      autoDiesel: Number(fuelForm.autoDiesel),
      superDiesel: Number(fuelForm.superDiesel),
      petrol92: Number(fuelForm.petrol92),
      petrol95: Number(fuelForm.petrol95),
    };
    const updated = fuelLogs.filter(l => l.date !== rec.date);
    updated.push(rec);
    updated.sort((a, b) => b.date.localeCompare(a.date));
    saveFuel(updated);
    setSaveStatus('saved');
    setTimeout(() => setSaveStatus(null), 3000);
  };

  const copyPrev = () => {
    const sorted = [...fuelLogs].sort((a, b) => b.date.localeCompare(a.date));
    const prev = sorted.find(l => l.date !== fuelForm.date) || sorted[0];
    if (!prev) return;
    setFuelForm(f => ({ ...f, autoDiesel: prev.autoDiesel, superDiesel: prev.superDiesel, petrol92: prev.petrol92, petrol95: prev.petrol95 }));
    setSaveStatus('copied');
    setTimeout(() => setSaveStatus(null), 2500);
  };

  const deleteFuelLog = (date) => {
    if (!window.confirm(`Delete fuel record for ${date}?`)) return;
    saveFuel(fuelLogs.filter(l => l.date !== date));
  };

  const todayRecord   = fuelLogs.find(l => l.date === todayStr);
  const latestRecord  = [...fuelLogs].sort((a, b) => b.date.localeCompare(a.date))[0];
  const prevRecord    = [...fuelLogs].sort((a, b) => b.date.localeCompare(a.date))[1];
  const displayRecord = todayRecord || latestRecord;
  const filtered      = fuelLogs.filter(l => l.date.includes(filterDate)).sort((a, b) => b.date.localeCompare(a.date));

  /* ── TABS ── */
  const TABS = [
    { id: 'parameters', icon: Settings,  label: 'Equipment Specs' },
    { id: 'fuel',       icon: Droplets,  label: 'Fuel Prices'     },
    { id: 'breakdowns', icon: Wrench,    label: 'Vehicle Breakdowns' },
  ];

  return (
    <div className="w-full space-y-6">

      {/* ── Page Header ── */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center shadow-lg shadow-primary-600/25">
            <Database size={18} className="text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-[var(--color-textPrimary)] tracking-tight">Master Data</h1>
            <p className="text-xs text-[var(--color-textSecondary)]">System parameters, classifications & daily fuel rates</p>
          </div>
        </div>

        {/* Tab switcher */}
        <div className="flex items-center bg-[var(--color-surface)] border border-[var(--color-borderLight)] rounded-xl p-1 gap-1 shadow-sm">
          {TABS.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-all ${
                activeTab === tab.id
                  ? 'bg-primary-600 text-white shadow-md shadow-primary-500/30'
                  : 'text-[var(--color-textSecondary)] hover:text-[var(--color-textPrimary)] hover:bg-[var(--color-surface-hover)]'
              }`}
            >
              <tab.icon size={13} />
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* ══════════════════════════════════════════════
          TAB 1 — Equipment Specs
      ══════════════════════════════════════════════ */}
      <AnimatePresence mode="wait">
        {activeTab === 'parameters' && (
          <motion.div
            key="parameters"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="space-y-4"
          >
            {/* 3-column grid of chip panels */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

              {/* Makes & Brands */}
              <div className="glass-panel p-5 col-span-1 md:col-span-1">
                <SectionHeader
                  icon={Truck}
                  color="primary"
                  title="Makes & Brands"
                  subtitle={`${makes.length} manufacturer${makes.length !== 1 ? 's' : ''} registered`}
                />
                <div className="flex flex-wrap gap-2 mb-4 min-h-[48px]">
                  <AnimatePresence>
                    {makes.map(m => (
                      <Chip key={m} label={m} onDelete={() => setMakes(prev => prev.filter(x => x !== m))} />
                    ))}
                  </AnimatePresence>
                </div>
                <AddChipInput placeholder="e.g. Nissan" onAdd={v => { if (!makes.includes(v)) setMakes(p => [...p, v]); }} />
              </div>

              {/* Classifications */}
              <div className="glass-panel p-5 col-span-1 md:col-span-1">
                <SectionHeader
                  icon={List}
                  color="primary"
                  title="Classifications"
                  subtitle={`${classifications.length} categor${classifications.length !== 1 ? 'ies' : 'y'} defined`}
                />
                <div className="flex flex-wrap gap-2 mb-4 min-h-[48px]">
                  <AnimatePresence>
                    {classifications.map(c => (
                      <Chip key={c} label={c} onDelete={() => setClassifications(prev => prev.filter(x => x !== c))} />
                    ))}
                  </AnimatePresence>
                </div>
                <AddChipInput placeholder="e.g. Generator" onAdd={v => { if (!classifications.includes(v)) setClassifications(p => [...p, v]); }} />
              </div>

              {/* Fuel Types */}
              <div className="glass-panel p-5 col-span-1 md:col-span-1">
                <SectionHeader
                  icon={Droplets}
                  color="sky"
                  title="Fuel Types"
                  subtitle={`${fuelTypes.length} fuel type${fuelTypes.length !== 1 ? 's' : ''} configured`}
                />
                <div className="flex flex-wrap gap-2 mb-4 min-h-[48px]">
                  <AnimatePresence>
                    {fuelTypes.map(f => (
                      <Chip key={f} label={f} onDelete={() => setFuelTypes(prev => prev.filter(x => x !== f))} />
                    ))}
                  </AnimatePresence>
                </div>
                <AddChipInput placeholder="e.g. Kerosene" onAdd={v => { if (!fuelTypes.includes(v)) setFuelTypes(p => [...p, v]); }} />
              </div>
            </div>

            {/* Stats summary bar */}
            <div className="glass-panel px-6 py-4 flex flex-wrap items-center gap-6">
              <div className="flex items-center gap-2 text-xs text-[var(--color-textSecondary)]">
                <Zap size={13} className="text-primary-500" />
                <span><strong className="text-[var(--color-textPrimary)] font-semibold">{makes.length + classifications.length + fuelTypes.length}</strong> total parameters configured</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-[var(--color-textSecondary)]">
                <Truck size={13} className="text-primary-500" />
                <span><strong className="text-[var(--color-textPrimary)] font-semibold">{makes.length}</strong> equipment makes</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-[var(--color-textSecondary)]">
                <Tag size={13} className="text-primary-500" />
                <span><strong className="text-[var(--color-textPrimary)] font-semibold">{classifications.length}</strong> classifications</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-[var(--color-textSecondary)]">
                <Droplets size={13} className="text-sky-500" />
                <span><strong className="text-[var(--color-textPrimary)] font-semibold">{fuelTypes.length}</strong> fuel types</span>
              </div>
            </div>
          </motion.div>
        )}

        {/* ══════════════════════════════════════════════
            TAB 2 — Daily Fuel Prices
        ══════════════════════════════════════════════ */}
        {activeTab === 'fuel' && (
          <motion.div
            key="fuel"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="space-y-5"
          >
            {/* Alert banner */}
            <AnimatePresence mode="wait">
              {!todayRecord ? (
                <motion.div
                  key="warn"
                  initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
                  className="flex items-center gap-3 px-4 py-3 bg-amber-50 border border-amber-200 text-amber-800 rounded-xl dark:bg-amber-500/10 dark:border-amber-500/25 dark:text-amber-300"
                >
                  <AlertTriangle size={15} className="shrink-0" />
                  <div>
                    <p className="text-xs font-semibold">Today's fuel prices not logged yet ({todayStr})</p>
                    <p className="text-[11px] mt-0.5 opacity-75">Add today's rates below to keep cost calculations accurate.</p>
                  </div>
                  <button onClick={copyPrev} className="ml-auto shrink-0 flex items-center gap-1.5 text-[11px] font-semibold px-3 py-1.5 bg-amber-100 border border-amber-300 rounded-lg hover:bg-amber-200 transition dark:bg-amber-500/10 dark:border-amber-500/25 dark:hover:bg-amber-500/20">
                    <Copy size={11} /> Copy previous
                  </button>
                </motion.div>
              ) : (
                <motion.div
                  key="ok"
                  initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
                  className="flex items-center gap-3 px-4 py-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl dark:bg-emerald-500/10 dark:border-emerald-500/25 dark:text-emerald-300"
                >
                  <Check size={15} strokeWidth={3} className="shrink-0" />
                  <p className="text-xs font-semibold">Today's fuel prices are up to date — all cost engines are synced.</p>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Live rate cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              {FUEL_TYPES.map(ft => {
                const c = COLOR_MAP[ft.color];
                const curr = displayRecord?.[ft.key] ?? 0;
                const prev = prevRecord?.[ft.key] ?? null;
                const isToday = displayRecord?.date === todayStr;
                return (
                  <div key={ft.key} className={`glass-panel p-4 border-t-2 ${c.border.split(' ')[0]} relative overflow-hidden`}>
                    <div className={`absolute top-0 right-0 w-24 h-24 rounded-full blur-2xl opacity-10 ${c.dot}`} style={{ transform: 'translate(40%, -40%)' }} />
                    <div className="flex items-start justify-between mb-3">
                      <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${c.bg} ${c.text} ${c.border} border`}>{ft.label}</span>
                      <div className={`w-2 h-2 rounded-full mt-1 ${isToday ? 'bg-emerald-500 shadow-[0_0_6px_rgba(16,185,129,0.8)]' : 'bg-amber-400'}`} title={isToday ? 'Today' : 'Previous day'} />
                    </div>
                    <div className="flex items-baseline gap-1">
                      <span className="text-[10px] text-[var(--color-textSecondary)] font-medium">LKR</span>
                      <span className={`text-2xl font-bold tracking-tight ${c.text}`}>{curr.toFixed(2)}</span>
                    </div>
                    <div className="mt-2 flex items-center justify-between">
                      <span className="text-[9px] text-[var(--color-textSecondary)]">As of {displayRecord?.date}</span>
                      <Trend curr={curr} prev={prev} />
                    </div>
                  </div>
                );
              })}
            </div>

            {/* 2-column layout: Form + Log table */}
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">

              {/* Form card */}
              <div className="glass-panel p-6 lg:col-span-2 space-y-5">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-bold text-[var(--color-textPrimary)]">Log Fuel Rates</h3>
                    <p className="text-xs text-[var(--color-textSecondary)] mt-0.5">Set prices for a specific date</p>
                  </div>
                  <button
                    type="button"
                    onClick={copyPrev}
                    className="flex items-center gap-1.5 text-[11px] font-semibold px-3 py-1.5 rounded-lg bg-[var(--color-surface)] border border-[var(--color-borderLight)] text-[var(--color-textSecondary)] hover:text-[var(--color-textPrimary)] hover:border-primary-300 hover:bg-primary-50 dark:hover:bg-primary-500/10 transition"
                    title="Copy rates from previous day"
                  >
                    <Copy size={11} /> Copy prev
                  </button>
                </div>

                <form onSubmit={handleFuelSubmit} className="space-y-4">
                  {/* Date */}
                  <div>
                    <label className="form-label">Effective Date</label>
                    <div className="relative">
                      <Calendar size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-textSecondary)]" />
                      <input
                        type="date" required
                        className="glass-input pl-8 h-9 text-sm"
                        value={fuelForm.date}
                        onChange={e => setFuelForm(f => ({ ...f, date: e.target.value }))}
                      />
                    </div>
                  </div>

                  {/* Fuel prices */}
                  <div className="grid grid-cols-2 gap-3">
                    {FUEL_TYPES.map(ft => {
                      const c = COLOR_MAP[ft.color];
                      return (
                        <div key={ft.key}>
                          <label className={`form-label flex items-center gap-1.5`}>
                            <span className={`w-2 h-2 rounded-full ${c.dot}`} />
                            {ft.label}
                          </label>
                          <div className="relative">
                            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[10px] font-bold text-[var(--color-textSecondary)]">Rs.</span>
                            <input
                              type="number" step="0.01" min="0" required
                              placeholder="0.00"
                              className="glass-input pl-8 h-9 text-sm"
                              value={fuelForm[ft.key]}
                              onChange={e => setFuelForm(f => ({ ...f, [ft.key]: e.target.value }))}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Submit */}
                  <div className="flex items-center gap-3 pt-1">
                    <AnimatePresence>
                      {saveStatus === 'saved' && (
                        <motion.span initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} className="text-emerald-600 text-xs font-semibold flex items-center gap-1">
                          <Check size={12} strokeWidth={3} /> Saved!
                        </motion.span>
                      )}
                      {saveStatus === 'copied' && (
                        <motion.span initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} className="text-sky-600 text-xs font-semibold flex items-center gap-1">
                          <Copy size={12} /> Copied!
                        </motion.span>
                      )}
                    </AnimatePresence>
                    <button type="submit" className="btn-primary h-9 px-5 ml-auto text-xs gap-1.5">
                      <Save size={13} /> Save Rates
                    </button>
                  </div>
                </form>
              </div>

              {/* History table card */}
              <div className="glass-panel lg:col-span-3 flex flex-col">
                <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--color-borderLight)]">
                  <div>
                    <h3 className="text-sm font-bold text-[var(--color-textPrimary)]">Price History</h3>
                    <p className="text-xs text-[var(--color-textSecondary)] mt-0.5">{fuelLogs.length} records stored</p>
                  </div>
                  <div className="relative">
                    <Search size={12} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[var(--color-textSecondary)]" />
                    <input
                      type="text"
                      placeholder="Filter by date..."
                      value={filterDate}
                      onChange={e => setFilterDate(e.target.value)}
                      className="glass-input pl-7 h-8 text-xs w-36"
                    />
                  </div>
                </div>

                <div className="overflow-auto flex-1">
                  <table className="dense-table text-xs w-full">
                    <thead>
                      <tr>
                        <th className="py-2.5 px-4 text-left">Date</th>
                        <th className="py-2.5 px-3 text-right">Auto D.</th>
                        <th className="py-2.5 px-3 text-right">Super D.</th>
                        <th className="py-2.5 px-3 text-right">P92</th>
                        <th className="py-2.5 px-3 text-right">P95</th>
                        <th className="py-2.5 px-3 text-center w-10"></th>
                      </tr>
                    </thead>
                    <tbody>
                      {filtered.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="py-10 text-center text-[var(--color-textSecondary)] text-xs">No records found.</td>
                        </tr>
                      ) : (
                        filtered.map(log => {
                          const isToday = log.date === todayStr;
                          return (
                            <tr key={log.date} className={isToday ? 'bg-primary-50/60 dark:bg-primary-500/5' : ''}>
                              <td className="py-2.5 px-4 font-medium text-[var(--color-textPrimary)]">
                                <div className="flex items-center gap-2">
                                  {isToday && <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />}
                                  {log.date}
                                  {isToday && <span className="text-[9px] font-semibold text-emerald-600 bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded-full dark:bg-emerald-500/10 dark:border-emerald-500/20 dark:text-emerald-400">Today</span>}
                                </div>
                              </td>
                              <td className="py-2.5 px-3 text-right font-mono text-[var(--color-textPrimary)]">{log.autoDiesel.toFixed(2)}</td>
                              <td className="py-2.5 px-3 text-right font-mono text-[var(--color-textPrimary)]">{log.superDiesel.toFixed(2)}</td>
                              <td className="py-2.5 px-3 text-right font-mono text-[var(--color-textPrimary)]">{log.petrol92.toFixed(2)}</td>
                              <td className="py-2.5 px-3 text-right font-mono text-[var(--color-textPrimary)]">{log.petrol95.toFixed(2)}</td>
                              <td className="py-2.5 px-3 text-center">
                                <button
                                  onClick={() => deleteFuelLog(log.date)}
                                  className="w-6 h-6 flex items-center justify-center rounded text-[var(--color-textSecondary)] hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition"
                                  title="Delete"
                                >
                                  <Trash2 size={11} />
                                </button>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* ══════════════════════════════════════════════
            TAB 3 — Vehicle Breakdowns
        ══════════════════════════════════════════════ */}
        {activeTab === 'breakdowns' && (
          <motion.div
            key="breakdowns"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="space-y-4"
          >
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-start">
              {/* 1. Brands Column */}
              <div className="glass-panel p-5 space-y-4">
                <SectionHeader icon={Truck} color="primary" title="1. Select Brand" subtitle="Choose an equipment make" />
                <div className="flex flex-col gap-1.5">
                  {makes.map(m => (
                    <button
                      key={m}
                      onClick={() => { setActiveBrand(m); setActiveModel(''); }}
                      className={`px-3 py-2.5 rounded-lg text-sm font-semibold text-left transition-all ${activeBrand === m ? 'bg-primary-600 text-white shadow-md' : 'bg-[var(--color-surface)] border border-[var(--color-borderLight)] text-[var(--color-textSecondary)] hover:bg-[var(--color-surface-hover)] hover:text-[var(--color-textPrimary)]'}`}
                    >
                      {m}
                    </button>
                  ))}
                  {makes.length === 0 && <p className="text-xs text-[var(--color-textSecondary)] text-center py-4">No makes available.</p>}
                </div>
              </div>

              {/* 2. Models Column */}
              <div className="glass-panel p-5 space-y-4">
                <SectionHeader icon={LayoutGrid} color="sky" title="2. Manage Models" subtitle={activeBrand ? `Models for ${activeBrand}` : 'Select a brand first'} />
                {activeBrand ? (
                  <>
                    <div className="flex flex-col gap-1.5">
                      {Object.keys(vehicleModels[activeBrand]?.models || {}).map(mod => (
                        <div key={mod} className="flex gap-1.5">
                          <button
                            onClick={() => setActiveModel(mod)}
                            className={`flex-1 px-3 py-2.5 rounded-lg text-sm font-semibold text-left transition-all ${activeModel === mod ? 'bg-sky-600 text-white shadow-md' : 'bg-[var(--color-surface)] border border-[var(--color-borderLight)] text-[var(--color-textSecondary)] hover:bg-[var(--color-surface-hover)] hover:text-[var(--color-textPrimary)]'}`}
                          >
                            {mod}
                          </button>
                          <button
                            onClick={() => {
                              if (!window.confirm(`Delete model ${mod}?`)) return;
                              const updated = { ...vehicleModels };
                              delete updated[activeBrand].models[mod];
                              saveModels(updated);
                              if (activeModel === mod) setActiveModel('');
                            }}
                            className="w-10 flex-shrink-0 flex items-center justify-center rounded-lg border border-[var(--color-borderLight)] text-[var(--color-textSecondary)] hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      ))}
                    </div>
                    <AddChipInput placeholder="Add new model..." onAdd={v => {
                      const updated = { ...vehicleModels };
                      if (!updated[activeBrand]) updated[activeBrand] = { models: {} };
                      if (!updated[activeBrand].models[v]) updated[activeBrand].models[v] = { breakdownTypes: [] };
                      saveModels(updated);
                    }} />
                  </>
                ) : (
                  <div className="flex flex-col items-center justify-center py-10 opacity-50">
                    <Truck size={32} className="text-[var(--color-textSecondary)] mb-2" />
                    <p className="text-xs text-[var(--color-textSecondary)]">Please select a brand from the left.</p>
                  </div>
                )}
              </div>

              {/* 3. Breakdowns Column */}
              <div className="glass-panel p-5 space-y-4">
                <SectionHeader icon={Wrench} color="primary" title="3. Breakdown Types" subtitle={activeModel ? `Issues for ${activeModel}` : 'Select a model first'} />
                {activeModel ? (
                  <>
                    <div className="flex flex-wrap gap-2 min-h-[48px]">
                      <AnimatePresence>
                        {(vehicleModels[activeBrand]?.models[activeModel]?.breakdownTypes || []).map(bt => (
                          <Chip key={bt} label={bt} onDelete={() => {
                            const updated = { ...vehicleModels };
                            updated[activeBrand].models[activeModel].breakdownTypes = updated[activeBrand].models[activeModel].breakdownTypes.filter(x => x !== bt);
                            saveModels(updated);
                          }} />
                        ))}
                      </AnimatePresence>
                    </div>
                    <AddChipInput placeholder="e.g. Engine Failure" onAdd={v => {
                      const updated = { ...vehicleModels };
                      const arr = updated[activeBrand].models[activeModel].breakdownTypes;
                      if (!arr.includes(v)) arr.push(v);
                      saveModels(updated);
                    }} />
                  </>
                ) : (
                  <div className="flex flex-col items-center justify-center py-10 opacity-50">
                    <LayoutGrid size={32} className="text-[var(--color-textSecondary)] mb-2" />
                    <p className="text-xs text-[var(--color-textSecondary)]">Please select a model.</p>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
