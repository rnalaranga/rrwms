import { useState, useEffect } from 'react';
import { Calendar, Droplets, Copy, Trash2, Check, AlertTriangle, Fuel, DollarSign, TrendingUp, Save } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const DEFAULT_LOGS = [
  { date: '2026-06-25', autoDiesel: 325.0, superDiesel: 380.0, petrol92: 340.0, petrol95: 395.0 },
  { date: '2026-06-24', autoDiesel: 325.0, superDiesel: 380.0, petrol92: 340.0, petrol95: 395.0 },
  { date: '2026-06-23', autoDiesel: 330.0, superDiesel: 385.0, petrol92: 345.0, petrol95: 400.0 },
];

export default function FuelPrices() {
  const [logs, setLogs] = useState([]);
  const [formData, setFormData] = useState({
    date: new Date().toISOString().split('T')[0],
    autoDiesel: '',
    superDiesel: '',
    petrol92: '',
    petrol95: ''
  });
  
  const [saveStatus, setSaveStatus] = useState(null); // 'success', 'copy', or null
  const [searchQuery, setSearchQuery] = useState('');

  // Load logs on mount
  useEffect(() => {
    const stored = localStorage.getItem('fuel_prices');
    if (stored) {
      try {
        setLogs(JSON.parse(stored));
      } catch (e) {
        setLogs(DEFAULT_LOGS);
        localStorage.setItem('fuel_prices', JSON.stringify(DEFAULT_LOGS));
      }
    } else {
      setLogs(DEFAULT_LOGS);
      localStorage.setItem('fuel_prices', JSON.stringify(DEFAULT_LOGS));
    }
  }, []);

  const saveToStorage = (updated) => {
    setLogs(updated);
    localStorage.setItem('fuel_prices', JSON.stringify(updated));
  };

  const todayStr = new Date().toISOString().split('T')[0];
  const isSetForToday = logs.some(log => log.date === todayStr);

  const handleInputChange = (field, val) => {
    setFormData(prev => ({
      ...prev,
      [field]: val
    }));
  };

  // Same as Previous Day replication logic
  const handleCopyPreviousDay = () => {
    if (logs.length === 0) {
      alert("No previous fuel price data found to copy.");
      return;
    }

    // Sort logs descending by date to find the most recent record
    const sortedLogs = [...logs].sort((a, b) => b.date.localeCompare(a.date));
    
    // Find the latest record that is NOT the currently selected date (if they are editing it)
    const latest = sortedLogs.find(log => log.date !== formData.date) || sortedLogs[0];
    
    if (latest) {
      setFormData(prev => ({
        ...prev,
        autoDiesel: latest.autoDiesel.toString(),
        superDiesel: latest.superDiesel.toString(),
        petrol92: latest.petrol92.toString(),
        petrol95: latest.petrol95.toString()
      }));
      setSaveStatus('copy');
      setTimeout(() => setSaveStatus(null), 3000);
    }
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    const date = formData.date;
    const dieselVal = Number(formData.autoDiesel);
    const superDieselVal = Number(formData.superDiesel);
    const petrol92Val = Number(formData.petrol92);
    const petrol95Val = Number(formData.petrol95);

    if (!date || isNaN(dieselVal) || isNaN(superDieselVal) || isNaN(petrol92Val) || isNaN(petrol95Val)) {
      alert("Please enter valid prices for all fuel types.");
      return;
    }

    // Check if record for this date already exists
    const existingIndex = logs.findIndex(log => log.date === date);
    let updatedLogs = [...logs];

    const newRecord = {
      date,
      autoDiesel: dieselVal,
      superDiesel: superDieselVal,
      petrol92: petrol92Val,
      petrol95: petrol95Val
    };

    if (existingIndex > -1) {
      updatedLogs[existingIndex] = newRecord;
    } else {
      updatedLogs.push(newRecord);
    }

    // Sort logs by date descending
    updatedLogs.sort((a, b) => b.date.localeCompare(a.date));
    saveToStorage(updatedLogs);

    setSaveStatus('success');
    setTimeout(() => setSaveStatus(null), 3000);
  };

  const handleDelete = (dateToDelete) => {
    if (window.confirm(`Delete fuel prices for ${dateToDelete}?`)) {
      const filtered = logs.filter(log => log.date !== dateToDelete);
      saveToStorage(filtered);
    }
  };

  const filteredLogs = logs.filter(log => 
    log.date.includes(searchQuery)
  );

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-[var(--color-primary-500)]/10 text-[var(--color-primary-500)] rounded-lg border border-[var(--color-primary-500)]/25 shadow-sm">
            <Fuel size={20} strokeWidth={2.5} />
          </div>
          <div>
            <h1 className="text-xl font-bold font-display text-[var(--color-textPrimary)] tracking-tight">Daily Fuel Prices</h1>
            <p className="text-xs font-semibold text-[var(--color-textSecondary)] mt-0.5">Track, log, and reference daily fuel prices in LKR per Litre</p>
          </div>
        </div>
      </div>

      {/* Reminder Alerts banner */}
      <AnimatePresence mode="wait">
        {!isSetForToday ? (
          <motion.div
            key="warning"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="p-4 bg-orange-500/10 border border-orange-500/20 text-orange-700 dark:text-orange-400 rounded-lg flex items-start gap-3"
          >
            <AlertTriangle className="shrink-0 mt-0.5" size={16} />
            <div>
              <h4 className="text-sm font-bold font-display">Fuel Prices Not Configured For Today!</h4>
              <p className="text-xs font-semibold text-orange-600/90 dark:text-orange-400/80 mt-0.5">Please log today's fuel rates below to maintain accurate fleet operation and transfer cost telemetry.</p>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="success"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="p-4 bg-emerald-500/10 border border-emerald-500/20 text-emerald-700 dark:text-emerald-400 rounded-lg flex items-start gap-3"
          >
            <Check className="shrink-0 mt-0.5" size={16} strokeWidth={3} />
            <div>
              <h4 className="text-sm font-bold font-display">Today's Fuel Prices Set Successfully</h4>
              <p className="text-xs font-semibold text-emerald-600/90 dark:text-emerald-400/80 mt-0.5">Rates for {todayStr} are fully configured and synced for cost calculations.</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Form panel */}
        <div className="glass-panel p-6 h-fit space-y-5">
          <div className="flex justify-between items-center pb-2 border-b border-[var(--color-borderLight)]">
            <h3 className="text-sm font-bold font-display text-[var(--color-textPrimary)] font-semibold text-xs">Log Fuel Price</h3>
            <button
              type="button"
              onClick={handleCopyPreviousDay}
              className="text-[10px] font-bold font-display font-semibold text-xs text-[var(--color-primary-500)] hover:text-white hover:bg-[var(--color-primary-500)] border border-[var(--color-primary-500)]/20 bg-[var(--color-primary-500)]/5 px-2.5 py-1.5 rounded flex items-center gap-1.5 transition-all shadow-sm"
              title="Copy rates from the most recently recorded date"
            >
              <Copy size={11} /> Same as Previous Day
            </button>
          </div>

          <form onSubmit={handleFormSubmit} className="space-y-4">
            {/* Date field */}
            <div>
              <label className="form-label text-[var(--color-textPrimary)] font-bold text-xs font-semibold text-xs mb-1.5">Effective Date *</label>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-textSecondary)] opacity-60" size={14} />
                <input 
                  type="date"
                  required
                  className="glass-input pl-9 h-10 text-sm font-semibold"
                  value={formData.date}
                  onChange={e => handleInputChange('date', e.target.value)}
                />
              </div>
            </div>

            {/* Lanka Auto Diesel */}
            <div>
              <label className="form-label text-[var(--color-textPrimary)] font-bold text-xs font-semibold text-xs mb-1.5">Lanka Auto Diesel (LKR/Ltr) *</label>
              <div className="relative">
                <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-textSecondary)] opacity-60" size={14} />
                <input 
                  type="number"
                  step="0.01"
                  required
                  placeholder="e.g. 325.00"
                  className="glass-input pl-9 h-10 text-sm"
                  value={formData.autoDiesel}
                  onChange={e => handleInputChange('autoDiesel', e.target.value)}
                />
              </div>
            </div>

            {/* Lanka Super Diesel */}
            <div>
              <label className="form-label text-[var(--color-textPrimary)] font-bold text-xs font-semibold text-xs mb-1.5">Lanka Super Diesel (LKR/Ltr) *</label>
              <div className="relative">
                <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-textSecondary)] opacity-60" size={14} />
                <input 
                  type="number"
                  step="0.01"
                  required
                  placeholder="e.g. 380.00"
                  className="glass-input pl-9 h-10 text-sm"
                  value={formData.superDiesel}
                  onChange={e => handleInputChange('superDiesel', e.target.value)}
                />
              </div>
            </div>

            {/* Petrol Octane 92 */}
            <div>
              <label className="form-label text-[var(--color-textPrimary)] font-bold text-xs font-semibold text-xs mb-1.5">Petrol Octane 92 (LKR/Ltr) *</label>
              <div className="relative">
                <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-textSecondary)] opacity-60" size={14} />
                <input 
                  type="number"
                  step="0.01"
                  required
                  placeholder="e.g. 340.00"
                  className="glass-input pl-9 h-10 text-sm"
                  value={formData.petrol92}
                  onChange={e => handleInputChange('petrol92', e.target.value)}
                />
              </div>
            </div>

            {/* Petrol Octane 95 */}
            <div>
              <label className="form-label text-[var(--color-textPrimary)] font-bold text-xs font-semibold text-xs mb-1.5">Petrol Octane 95 (LKR/Ltr) *</label>
              <div className="relative">
                <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-textSecondary)] opacity-60" size={14} />
                <input 
                  type="number"
                  step="0.01"
                  required
                  placeholder="e.g. 395.00"
                  className="glass-input pl-9 h-10 text-sm"
                  value={formData.petrol95}
                  onChange={e => handleInputChange('petrol95', e.target.value)}
                />
              </div>
            </div>

            {/* Form actions */}
            <div className="pt-2 flex items-center justify-between gap-3">
              <button 
                type="submit" 
                className="btn-primary py-2 px-5 h-10 flex-1 flex items-center justify-center gap-1.5"
              >
                <Save size={14} /> Save Fuel Rates
              </button>
            </div>
          </form>

          {/* Form Action Feedbacks */}
          <AnimatePresence>
            {saveStatus === 'success' && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 p-2.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 justify-center"
              >
                <Check size={14} strokeWidth={3} /> Rates saved successfully!
              </motion.div>
            )}
            {saveStatus === 'copy' && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                className="bg-sky-500/10 border border-sky-500/20 text-sky-600 p-2.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 justify-center"
              >
                <Check size={14} strokeWidth={3} /> Copied previous day prices!
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* History table panel */}
        <div className="glass-panel p-6 lg:col-span-2 space-y-4">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 pb-2 border-b border-[var(--color-borderLight)]">
            <h3 className="text-sm font-bold font-display text-[var(--color-textPrimary)] font-semibold text-xs">Price Configuration Logs</h3>
            <div className="relative w-full sm:w-auto">
              <Calendar className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[var(--color-textSecondary)] opacity-60" size={12} />
              <input 
                type="text" 
                placeholder="Filter logs by date..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="glass-input pl-8 h-8 text-xs sm:w-44"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="dense-table text-sm">
              <thead>
                <tr>
                  <th className="py-2.5 px-3 text-xs font-semibold font-display text-[var(--color-textSecondary)] font-semibold text-xs w-24 whitespace-nowrap">Date</th>
                  <th className="py-2.5 px-3 text-xs font-semibold font-display text-[var(--color-textSecondary)] font-semibold text-xs text-right">Auto Diesel</th>
                  <th className="py-2.5 px-3 text-xs font-semibold font-display text-[var(--color-textSecondary)] font-semibold text-xs text-right">Super Diesel</th>
                  <th className="py-2.5 px-3 text-xs font-semibold font-display text-[var(--color-textSecondary)] font-semibold text-xs text-right">Petrol 92</th>
                  <th className="py-2.5 px-3 text-xs font-semibold font-display text-[var(--color-textSecondary)] font-semibold text-xs text-right">Petrol 95</th>
                  <th className="py-2.5 px-3 text-xs font-semibold font-display text-[var(--color-textSecondary)] font-semibold text-xs w-16 text-center">Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredLogs.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="py-8 text-center text-[var(--color-textSecondary)] font-semibold">
                      No daily fuel logs configured.
                    </td>
                  </tr>
                ) : (
                  filteredLogs.map(log => (
                    <tr key={log.date} className="hover:bg-[var(--color-surface-hover)] transition-colors">
                      <td className="py-2.5 px-3 font-semibold text-[var(--color-textSecondary)] whitespace-nowrap">{log.date}</td>
                      <td className="py-2 px-3 text-right font-semibold text-[var(--color-textPrimary)]">Rs. {log.autoDiesel.toFixed(2)}</td>
                      <td className="py-2 px-3 text-right font-semibold text-[var(--color-textPrimary)]">Rs. {log.superDiesel.toFixed(2)}</td>
                      <td className="py-2 px-3 text-right font-semibold text-[var(--color-textPrimary)]">Rs. {log.petrol92.toFixed(2)}</td>
                      <td className="py-2 px-3 text-right font-semibold text-[var(--color-textPrimary)]">Rs. {log.petrol95.toFixed(2)}</td>
                      <td className="py-2 px-3 text-center">
                        <button
                          onClick={() => handleDelete(log.date)}
                          className="text-[var(--color-textSecondary)] hover:text-rose-500 transition-colors p-1"
                          title="Delete pricing entry"
                        >
                          <Trash2 size={13} />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
