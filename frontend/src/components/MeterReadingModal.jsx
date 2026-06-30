import { useState, useEffect } from 'react';
import { Gauge, Calendar, MapPin, X, AlertCircle, Check, Save, Truck, Plus, Trash2, Fuel, Droplets, Wrench } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import SearchableCombobox from './SearchableCombobox';
import BreakdownModal from '../pages/BreakdownPage';

const EQUIPMENT_LIST = [
  { rr_id: 'RR-1001', name: 'Volvo FMX Dump Truck',      reg_number: 'AB-1234', classification: 'Heavy Machinery', metric: 'Km',    fuel_type: 'Auto Diesel' },
  { rr_id: 'RR-1002', name: 'Caterpillar 320 Excavator', reg_number: 'N/A',     classification: 'Heavy Machinery', metric: 'Hours', fuel_type: 'Auto Diesel' },
  { rr_id: 'RR-1003', name: 'Toyota Hilux',               reg_number: 'WP-8899', classification: 'Light Vehicle',   metric: 'Km',    fuel_type: 'Petrol 92'   },
  { rr_id: 'RR-1004', name: 'Komatsu D85 Bulldozer',     reg_number: 'N/A',     classification: 'Heavy Machinery', metric: 'Hours', fuel_type: 'Auto Diesel' },
  { rr_id: 'RR-1005', name: 'Isuzu Elf Crew Cab',        reg_number: 'WP-1234', classification: 'Light Vehicle',   metric: 'Km',    fuel_type: 'Petrol 92'   },
];

const SITE_OPTIONS   = ['Colombo Port City', 'Kandy Highway', 'Hambantota Port', 'Main Yard', 'Workshop'];
const FUEL_TYPES     = ['Auto Diesel', 'Lanka Diesel', 'Petrol 92', 'Petrol 95', 'Super Diesel'];
const ACTIVE_SITES   = {
  'RR-1001': 'Colombo Port City',
  'RR-1002': 'Kandy Highway',
  'RR-1003': 'Main Yard',
  'RR-1004': 'Hambantota Port',
  'RR-1005': 'Colombo Port City',
};

const getLastReading = (rrId) => {
  const stored = localStorage.getItem('meter_logs');
  const logs   = stored ? JSON.parse(stored) : [];
  const equip  = logs.filter(l => l.rr_id === rrId);
  if (!equip.length) {
    return { 'RR-1001': 45200, 'RR-1002': 2850, 'RR-1003': 112400, 'RR-1004': 1420, 'RR-1005': 84150 }[rrId] ?? 0;
  }
  return [...equip].sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id)[0].end_reading ?? 0;
};

// Map fuel type label to localStorage key
const FUEL_KEY_MAP = {
  'Auto Diesel':  'autoDiesel',
  'Lanka Diesel': 'autoDiesel',
  'Petrol 92':    'petrol92',
  'Petrol 95':    'petrol95',
  'Super Diesel': 'superDiesel',
};

const getFuelPrice = (fuelType) => {
  try {
    const stored = localStorage.getItem('fuel_prices');
    if (!stored) return '';
    const logs = JSON.parse(stored);
    if (!logs.length) return '';
    // Use the most recent entry
    const sorted = [...logs].sort((a, b) => b.date.localeCompare(a.date));
    const key = FUEL_KEY_MAP[fuelType];
    const price = sorted[0][key];
    return price != null ? String(price) : '';
  } catch { return ''; }
};

const newFuelRow = (defaultFuelType = 'Auto Diesel') => ({
  id: Date.now() + Math.random(),
  liters: '',
  fuel_type: defaultFuelType,
  cost_per_liter: getFuelPrice(defaultFuelType),
  meter_reading: '',
  supplier: '',
});

/**
 * MeterReadingModal
 * Props:
 *   open        {boolean}   - Whether the modal is visible
 *   onClose     {function}  - Called when the modal should close
 *   preselected {string}    - Optional rr_id to pre-select on open
 *   onSave      {function}  - Optional callback(newLogEntry) called after saving
 */
export default function MeterReadingModal({ open, onClose, preselected, onSave }) {
  const [formData, setFormData] = useState({
    rr_id: EQUIPMENT_LIST[0].rr_id,
    site: ACTIVE_SITES[EQUIPMENT_LIST[0].rr_id] || '',
    date: new Date().toISOString().split('T')[0],
    start_reading: String(getLastReading(EQUIPMENT_LIST[0].rr_id)),
    end_reading: '',
    notes: '',
  });

  const [fuelRecords, setFuelRecords] = useState([]);
  const [showFuel, setShowFuel] = useState(false);
  const [showBreakdown, setShowBreakdown] = useState(false);

  // Reset on open / preselected change
  useEffect(() => {
    if (!open) return;
    const rrId  = preselected || EQUIPMENT_LIST[0].rr_id;
    const equip = EQUIPMENT_LIST.find(e => e.rr_id === rrId) || EQUIPMENT_LIST[0];
    setFormData({
      rr_id: equip.rr_id,
      site: ACTIVE_SITES[equip.rr_id] || '',
      date: new Date().toISOString().split('T')[0],
      start_reading: String(getLastReading(equip.rr_id)),
      end_reading: '',
      notes: '',
    });
    setFuelRecords([]);
    setShowFuel(false);
    setShowBreakdown(false);
  }, [open, preselected]);

  // Refresh baseline when equipment changes inside the form
  useEffect(() => {
    const equip = EQUIPMENT_LIST.find(e => e.rr_id === formData.rr_id);
    if (equip) {
      setFormData(prev => ({
        ...prev,
        start_reading: String(getLastReading(equip.rr_id)),
        site: ACTIVE_SITES[equip.rr_id] || prev.site,
        end_reading: '',
      }));
    }
  }, [formData.rr_id]);

  /* ─── derived ─────────────────────────────────────────── */
  const selectedEquip   = EQUIPMENT_LIST.find(e => e.rr_id === formData.rr_id);
  const activeSite      = ACTIVE_SITES[formData.rr_id] || '';
  const isSiteLocked    = !!activeSite;
  const calculatedDiff  = (formData.end_reading && formData.start_reading)
    ? Number(formData.end_reading) - Number(formData.start_reading) : 0;
  const isInvalid       = formData.end_reading &&
    (isNaN(Number(formData.end_reading)) || calculatedDiff < 0);

  const totalFuelLiters = fuelRecords.reduce((s, r) => s + (Number(r.liters) || 0), 0);
  const totalFuelCost   = fuelRecords.reduce((s, r) => {
    const liters = Number(r.liters) || 0;
    const cpp    = Number(r.cost_per_liter) || 0;
    return s + liters * cpp;
  }, 0);

  /* ─── fuel row helpers ─────────────────────────────────── */
  const addFuelRow    = () => setFuelRecords(prev => [...prev, newFuelRow(selectedEquip?.fuel_type || 'Auto Diesel')]);
  const removeFuelRow = (id) => setFuelRecords(prev => prev.filter(r => r.id !== id));
  const updateFuelRow = (id, field, value) =>
    setFuelRecords(prev => prev.map(r => {
      if (r.id !== id) return r;
      const updated = { ...r, [field]: value };
      // When fuel type changes, auto-fetch the rate
      if (field === 'fuel_type') {
        const autoRate = getFuelPrice(value);
        if (autoRate) updated.cost_per_liter = autoRate;
      }
      return updated;
    }));

  /* ─── submit ───────────────────────────────────────────── */
  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.start_reading || !formData.end_reading || !formData.date) return;

    const startVal = Number(formData.start_reading);
    const endVal   = Number(formData.end_reading);
    const diff     = endVal - startVal;
    if (isNaN(endVal) || diff < 0) { alert('End reading cannot be less than start reading.'); return; }

    const actualSite = activeSite || formData.site;
    if (!actualSite) { alert('Please select a project site.'); return; }

    // Validate fuel rows
    for (const r of fuelRecords) {
      if (!r.liters || Number(r.liters) <= 0) { alert('Fuel record is missing a valid quantity (liters).'); return; }
    }

    const newEntry = {
      id: Date.now() + Math.random(),
      rr_id: formData.rr_id,
      name: selectedEquip?.name || 'Unknown',
      site: actualSite,
      date: formData.date,
      start_reading: startVal,
      end_reading: endVal,
      diff,
      metric: selectedEquip?.metric || 'Km',
      notes: formData.notes,
      fuel_records: fuelRecords.map(r => ({
        fuel_type: r.fuel_type,
        liters: Number(r.liters),
        cost_per_liter: Number(r.cost_per_liter) || 0,
        total_cost: (Number(r.liters) || 0) * (Number(r.cost_per_liter) || 0),
        meter_reading: Number(r.meter_reading) || 0,
        supplier: r.supplier,
      })),
      total_fuel_liters: totalFuelLiters,
      total_fuel_cost: totalFuelCost,
    };

    const existing = JSON.parse(localStorage.getItem('meter_logs') || '[]');
    localStorage.setItem('meter_logs', JSON.stringify([newEntry, ...existing]));

    onSave?.(newEntry);
    onClose();
  };

  /* ─── render ───────────────────────────────────────────── */
  return (
    <AnimatePresence>
      {open && (
        <div className="modal-backdrop z-50">
          <motion.div
            drag dragMomentum={false}
            initial={{ opacity: 0, scale: 0.98, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.98, y: 15 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className="bg-[var(--color-background)] border border-[var(--color-borderLight)] shadow-2xl rounded-lg w-full max-w-2xl overflow-hidden max-h-[90vh] flex flex-col"
          >
            {/* ── Titlebar ── */}
            <div className="flex justify-between items-center bg-[var(--color-surface)] border-b border-[var(--color-borderLight)] select-none cursor-move shrink-0">
              <div className="flex items-center gap-2 px-4 py-2.5">
                <Gauge size={15} className="text-[var(--color-primary-500)] animate-pulse" strokeWidth={2.5} />
                <span className="text-sm font-semibold text-[var(--color-textPrimary)]">
                  Daily Meter &amp; Fuel Entry
                </span>
              </div>
              <button onClick={onClose} className="px-4 py-2.5 text-[var(--color-textSecondary)] hover:bg-[#e81123] hover:text-white transition-colors cursor-pointer">
                <X size={14} strokeWidth={2.5} />
              </button>
            </div>

            {/* ── Vehicle banner ── */}
            {preselected && selectedEquip && (
              <div className="flex items-center gap-3 px-6 py-3 bg-[var(--color-primary-500)]/5 border-b border-[var(--color-borderLight)] shrink-0">
                <div className="w-8 h-8 rounded-lg bg-[var(--color-primary-500)]/15 flex items-center justify-center text-[var(--color-primary-500)] shrink-0">
                  <Truck size={16} />
                </div>
                <div className="flex-1">
                  <div className="text-sm font-bold text-[var(--color-textPrimary)]">{selectedEquip.rr_id}</div>
                  <div className="text-xs text-[var(--color-textSecondary)]">{selectedEquip.name}</div>
                </div>
                {selectedEquip.fuel_type && (
                  <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-orange-500/30 bg-orange-500/10 text-orange-400">
                    <Droplets size={11} />
                    <span className="text-xs font-semibold">{selectedEquip.fuel_type}</span>
                  </div>
                )}
              </div>
            )}

            {/* ── Scrollable form body ── */}
            <form onSubmit={handleSubmit} className="overflow-y-auto flex-1">
              <div className="p-6 space-y-5">

                {/* Tip */}
                <div className="bg-[var(--color-primary-500)]/[0.04] border border-[var(--color-primary-500)]/15 rounded-lg p-3 text-xs text-[var(--color-textSecondary)] leading-relaxed">
                  <strong>💡 Pro-Tip:</strong> Select any equipment to auto-resolve its latest reading baseline and active deployment site.
                </div>

                {/* Equipment */}
                <div>
                  <label className="form-label text-[var(--color-textPrimary)] font-bold text-xs font-semibold text-xs mb-1.5">Select Fleet Equipment *</label>
                  <SearchableCombobox
                    options={EQUIPMENT_LIST}
                    selectedValue={formData.rr_id}
                    onChange={val => setFormData(prev => ({ ...prev, rr_id: val }))}
                    placeholder="Type equipment code, name, or registration..."
                  />
                </div>

                {/* Site + Date */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="form-label text-[var(--color-textPrimary)] font-bold text-xs font-semibold text-xs mb-1.5">Project / Site *</label>
                    <div className="relative">
                      <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-textSecondary)] opacity-60" size={14} />
                      <select
                        required disabled={isSiteLocked}
                        value={isSiteLocked ? activeSite : formData.site}
                        onChange={e => setFormData(prev => ({ ...prev, site: e.target.value }))}
                        className={`glass-input pl-9 pr-3 h-10 text-sm ${isSiteLocked ? 'cursor-not-allowed opacity-80 font-bold' : ''}`}
                      >
                        <option value="" disabled>Select Site</option>
                        {SITE_OPTIONS.map(s => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </div>
                    {isSiteLocked && (
                      <span className="text-[10px] text-emerald-500 font-bold mt-1 flex items-center gap-1">
                        <Check size={10} strokeWidth={3} /> Auto-suggested from active deployment
                      </span>
                    )}
                  </div>
                  <div>
                    <label className="form-label text-[var(--color-textPrimary)] font-bold text-xs font-semibold text-xs mb-1.5">Date *</label>
                    <div className="relative">
                      <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-textSecondary)] opacity-60" size={14} />
                      <input type="date" required
                        className="glass-input pl-9 pr-3 h-10 text-sm font-semibold"
                        value={formData.date}
                        onChange={e => setFormData(prev => ({ ...prev, date: e.target.value }))}
                      />
                    </div>
                  </div>
                </div>

                {/* ── METER READINGS ── */}
                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <Gauge size={13} className="text-[var(--color-primary-500)]" />
                    <span className="text-[11px] font-bold font-semibold text-xs text-[var(--color-textSecondary)] font-display">Meter Reading</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {/* Start */}
                    <div>
                      <label className="form-label text-[var(--color-textPrimary)] font-bold text-xs font-semibold text-xs mb-1.5">Start Reading *</label>
                      <div className="flex">
                        <input type="number" step="any" required
                          className="glass-input rounded-r-none h-10 text-sm"
                          value={formData.start_reading}
                          onChange={e => setFormData(prev => ({ ...prev, start_reading: e.target.value }))}
                          placeholder="Baseline"
                        />
                        <button type="button"
                          onClick={() => setFormData(prev => ({ ...prev, start_reading: '' }))}
                          className="px-3 border border-l-0 border-[var(--color-borderLight)] bg-[var(--color-surface)] hover:bg-[var(--color-surface-hover)] rounded-r text-[var(--color-textSecondary)] hover:text-[var(--color-primary-500)] flex items-center transition-colors cursor-pointer"
                        >
                          <X size={13} strokeWidth={2.5} />
                        </button>
                      </div>
                      <span className="text-[10px] text-[var(--color-textSecondary)] mt-1 block">Odometer/hours baseline</span>
                    </div>
                    {/* End */}
                    <div>
                      <label className="form-label text-[var(--color-textPrimary)] font-bold text-xs font-semibold text-xs mb-1.5">New End Reading *</label>
                      <input type="number" step="any" required
                        className={`glass-input h-10 text-sm ${isInvalid ? 'border-red-500/40 text-red-500' : ''}`}
                        value={formData.end_reading}
                        onChange={e => setFormData(prev => ({ ...prev, end_reading: e.target.value }))}
                        placeholder="Final reading"
                      />
                      <span className="text-xs text-[var(--color-textSecondary)] mt-1 block">Final odometer/hours value</span>
                    </div>
                    {/* Net */}
                    <div>
                      <label className="form-label text-[var(--color-textPrimary)] font-bold text-xs font-semibold text-xs mb-1.5">Net Usage</label>
                      <div className={`h-10 px-3 rounded-lg text-xs font-bold font-display flex items-center justify-between border ${
                        isInvalid
                          ? 'bg-red-500/10 border-red-500/20 text-red-400'
                          : 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
                      }`}>
                        {isInvalid
                          ? <><span className="flex items-center gap-1"><AlertCircle size={12} /> Error:</span><span>End &lt; Start</span></>
                          : selectedEquip?.metric === 'Hours'
                            ? <><span>Usage:</span><span className="font-extrabold">+{calculatedDiff.toFixed(1)} Hrs</span></>
                            : <><span>Transit:</span><span className="font-extrabold">+{calculatedDiff.toLocaleString()} Km</span></>
                        }
                      </div>
                      <span className="text-xs text-[var(--color-textSecondary)] mt-1 block">Calculated net difference</span>
                    </div>
                  </div>
                </div>

                {/* ── FUEL RECORDS SECTION ── */}
                <div className="border border-[var(--color-borderLight)] rounded-xl overflow-hidden">
                  {/* Fuel header / toggle */}
                  <div className="flex items-center justify-between px-4 py-3 bg-[var(--color-surface)]/60">
                    <div className="flex items-center gap-2">
                      <Droplets size={13} className="text-orange-400" />
                      <span className="text-xs font-semibold text-[var(--color-textSecondary)]">Fuel Pumped</span>
                      {fuelRecords.length > 0 && (
                        <span className="px-2 py-0.5 rounded-full bg-orange-500/15 text-orange-400 text-xs font-bold">
                          {totalFuelLiters.toFixed(1)} L
                          {totalFuelCost > 0 && ` · LKR ${totalFuelCost.toLocaleString('en-LK', { maximumFractionDigits: 0 })}`}
                        </span>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        if (!showFuel) { setShowFuel(true); if (fuelRecords.length === 0) addFuelRow(); }
                        else setShowFuel(false);
                      }}
                      className="flex items-center gap-1.5 text-xs font-bold text-orange-400 hover:text-orange-300 border border-orange-400/20 bg-orange-500/5 hover:bg-orange-500/10 px-2.5 py-1.5 rounded-lg transition-all"
                    >
                      {showFuel ? <X size={11} /> : <Plus size={11} />}
                      {showFuel ? 'Hide' : 'Add Fuel Record'}
                    </button>
                  </div>

                  <AnimatePresence>
                    {showFuel && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="overflow-hidden"
                      >
                        <div className="p-4 space-y-3 border-t border-[var(--color-borderLight)]">
                          {fuelRecords.map((row, idx) => (
                            <div key={row.id} className="relative grid grid-cols-12 gap-3 items-start p-3 rounded-lg bg-[var(--color-surface)]/40 border border-[var(--color-borderLight)]">
                              {/* Row number badge */}
                              <div className="absolute -top-2 -left-2 w-5 h-5 rounded-full bg-orange-500 text-white text-xs font-bold flex items-center justify-center shadow">
                                {idx + 1}
                              </div>

                              {/* Fuel Type */}
                              <div className="col-span-4">
                                <label className="text-xs font-medium text-[var(--color-textPrimary)] mb-1 block">Fuel Type</label>
                                <select
                                  value={row.fuel_type}
                                  onChange={e => updateFuelRow(row.id, 'fuel_type', e.target.value)}
                                  className="glass-input h-8 text-xs w-full font-normal"
                                >
                                  {FUEL_TYPES.map(f => <option key={f} value={f}>{f}</option>)}
                                </select>
                              </div>

                              {/* Liters */}
                              <div className="col-span-3">
                                <label className="text-xs font-medium text-[var(--color-textPrimary)] mb-1 block">Liters *</label>
                                <input
                                  type="number" min="0" step="0.01"
                                  placeholder="0.00"
                                  value={row.liters}
                                  onChange={e => updateFuelRow(row.id, 'liters', e.target.value)}
                                  className="glass-input h-8 text-xs w-full font-normal"
                                />
                              </div>

                              {/* Cost per Liter */}
                              <div className="col-span-3">
                                <label className="text-xs font-medium text-[var(--color-textPrimary)] mb-1 block">LKR / Ltr</label>
                                <input
                                  type="number" min="0" step="0.01"
                                  placeholder="0.00"
                                  value={row.cost_per_liter}
                                  onChange={e => updateFuelRow(row.id, 'cost_per_liter', e.target.value)}
                                  className="glass-input h-8 text-xs w-full font-normal"
                                />
                              </div>

                              {/* Delete */}
                              <div className="col-span-2 flex items-end justify-end pb-0.5">
                                <button
                                  type="button"
                                  onClick={() => removeFuelRow(row.id)}
                                  className="h-8 w-8 flex items-center justify-center rounded-lg text-[var(--color-textSecondary)] hover:text-rose-500 hover:bg-rose-500/10 border border-[var(--color-borderLight)] transition-all"
                                  title="Remove row"
                                >
                                  <Trash2 size={13} />
                                </button>
                              </div>

                              {/* Supplier - second row left */}
                              <div className="col-span-6">
                                <label className="text-xs font-medium text-[var(--color-textPrimary)] mb-1 block">Supplier / Pump Station</label>
                                <input
                                  type="text"
                                  placeholder="e.g. Ceylon Petroleum, IOC Pump..."
                                  value={row.supplier}
                                  onChange={e => updateFuelRow(row.id, 'supplier', e.target.value)}
                                  className="glass-input h-8 text-xs w-full font-normal"
                                />
                              </div>

                              {/* Meter Reading - second row middle */}
                              <div className="col-span-4">
                                <label className="text-xs font-medium text-[var(--color-textPrimary)] mb-1 block">Meter Reading</label>
                                <input
                                  type="number"
                                  placeholder="Odometer / Hrs"
                                  value={row.meter_reading}
                                  onChange={e => updateFuelRow(row.id, 'meter_reading', e.target.value)}
                                  className="glass-input h-8 text-xs w-full font-normal"
                                />
                              </div>

                              {/* Row total - second row right */}
                              <div className="col-span-2 flex items-end justify-center pb-1">
                                {row.liters && row.cost_per_liter ? (
                                  <span className="text-xs font-bold text-orange-500 text-center leading-tight">
                                    LKR<br />{((Number(row.liters) || 0) * (Number(row.cost_per_liter) || 0)).toLocaleString('en-LK', { maximumFractionDigits: 0 })}
                                  </span>
                                ) : (
                                  <span className="text-xs text-[var(--color-textSecondary)]/40">—</span>
                                )}
                              </div>
                            </div>
                          ))}

                          {/* Add another row */}
                          <button
                            type="button"
                            onClick={addFuelRow}
                            className="w-full flex items-center justify-center gap-2 py-2 border border-dashed border-orange-400/30 rounded-lg text-xs font-bold text-orange-500 hover:text-orange-400 hover:border-orange-400/60 hover:bg-orange-500/5 transition-all"
                          >
                            <Plus size={11} /> Add Another Fuel Record
                          </button>

                          {/* Fuel summary */}
                          {fuelRecords.length > 0 && totalFuelLiters > 0 && (
                            <div className="flex items-center justify-between px-3 py-2 rounded-lg bg-orange-500/5 border border-orange-500/15">
                              <span className="text-xs font-semibold text-orange-500">Total Fuel Today</span>
                              <div className="flex items-center gap-3 text-xs font-bold text-orange-500">
                                <span className="flex items-center gap-1"><Droplets size={11} /> {totalFuelLiters.toFixed(2)} L</span>
                                {totalFuelCost > 0 && (
                                  <span className="text-[var(--color-textSecondary)] font-semibold">
                                    LKR {totalFuelCost.toLocaleString('en-LK', { maximumFractionDigits: 2 })}
                                  </span>
                                )}
                              </div>
                            </div>
                          )}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Breakdown Action */}
                <div>
                  <button
                    type="button"
                    onClick={() => setShowBreakdown(true)}
                    className="w-full flex items-center justify-center gap-2 py-2.5 border border-dashed border-primary-400/40 rounded-lg text-xs font-bold text-primary-600 hover:text-primary-700 hover:border-primary-500/80 hover:bg-primary-500/10 transition-all dark:text-primary-400 dark:border-primary-500/30 dark:hover:bg-primary-500/20"
                  >
                    <Wrench size={13} /> Log Breakdown for {selectedEquip?.name || 'Equipment'}
                  </button>
                </div>

                {/* Notes */}
                <div>
                  <label className="form-label text-[var(--color-textPrimary)] font-bold text-xs font-semibold text-xs mb-1.5">Notes</label>
                  <input type="text"
                    placeholder="Comments, driver EPF, context..."
                    className="glass-input h-10 text-sm"
                    value={formData.notes}
                    onChange={e => setFormData(prev => ({ ...prev, notes: e.target.value }))}
                  />
                </div>
              </div>

              {/* ── Actions (sticky footer) ── */}
              <div className="sticky bottom-0 px-6 py-3 bg-[var(--color-background)] border-t border-[var(--color-borderLight)] flex items-center justify-between gap-3">
                <div className="text-xs text-[var(--color-textSecondary)]">
                  {fuelRecords.length > 0
                    ? <span className="text-orange-400 font-bold">{fuelRecords.length} fuel record{fuelRecords.length > 1 ? 's' : ''} · {totalFuelLiters.toFixed(1)} L</span>
                    : <span>No fuel records added</span>
                  }
                </div>
                <div className="flex gap-2">
                  <button type="button" onClick={onClose} className="btn-secondary py-1.5 px-4 h-10">Cancel</button>
                  <button
                    type="submit"
                    disabled={!!isInvalid}
                    className={`btn-primary py-1.5 px-5 h-10 flex items-center gap-1.5 ${isInvalid ? 'opacity-50 cursor-not-allowed' : ''}`}
                  >
                    <Save size={14} /> Save Entry
                  </button>
                </div>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* ── Nested Breakdown Modal ── */}
      {showBreakdown && selectedEquip && (
        <BreakdownModal
          equipId={selectedEquip.rr_id}
          equipName={selectedEquip.name}
          meterReading={formData.end_reading || formData.start_reading}
          metric={selectedEquip.metric}
          onClose={() => setShowBreakdown(false)}
        />
      )}
    </AnimatePresence>
  );
}
