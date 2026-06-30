import { useState, useEffect, Fragment } from 'react';
import { useLocation } from 'react-router-dom';
import { Gauge, Calendar, MapPin, X, Repeat, BarChart3, TrendingUp, Check, Save, AlertCircle, Search, Plus, Fuel, Droplets, Trash2, Wrench, FileText, FileSpreadsheet } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import MeterReadingModal from '../components/MeterReadingModal';
import BreakdownModal from './BreakdownPage';

export default function MeterReadings() {
  const location = useLocation();
  const [equipmentList] = useState([
    { rr_id: 'RR-1001', name: 'Volvo FMX Dump Truck', reg_number: 'AB-1234', classification: 'Heavy Machinery', metric: 'Km' },
    { rr_id: 'RR-1002', name: 'Caterpillar 320 Excavator', reg_number: 'N/A', classification: 'Heavy Machinery', metric: 'Hours' },
    { rr_id: 'RR-1003', name: 'Toyota Hilux', reg_number: 'WP-8899', classification: 'Light Vehicle', metric: 'Km' },
    { rr_id: 'RR-1004', name: 'Komatsu D85 Bulldozer', reg_number: 'N/A', classification: 'Heavy Machinery', metric: 'Hours' },
    { rr_id: 'RR-1005', name: 'Isuzu Elf Crew Cab', reg_number: 'WP-1234', classification: 'Light Vehicle', metric: 'Km' },
  ]);

  const [siteOptions] = useState([
    'Colombo Port City',
    'Kandy Highway',
    'Hambantota Port',
    'Main Yard',
    'Workshop'
  ]);

  // Mock active deployments (transfers)
  const activeSites = {
    'RR-1001': 'Colombo Port City',
    'RR-1002': 'Kandy Highway',
    'RR-1003': 'Main Yard',
    'RR-1004': 'Hambantota Port',
    'RR-1005': 'Colombo Port City'
  };

  const DEFAULT_LOGS = [
    { id: 1, rr_id: 'RR-1001', name: 'Volvo FMX Dump Truck', site: 'Colombo Port City', date: '2026-06-25', start_reading: 45050.0, end_reading: 45200.0, diff: 150.0, metric: 'Km', notes: '', fuel_records: [] },
    { id: 2, rr_id: 'RR-1002', name: 'Caterpillar 320 Excavator', site: 'Kandy Highway', date: '2026-06-25', start_reading: 2842.0, end_reading: 2850.0, diff: 8.0, metric: 'Hours', notes: '', fuel_records: [] },
    { id: 3, rr_id: 'RR-1003', name: 'Toyota Hilux', site: 'Main Yard', date: '2026-06-26', start_reading: 112350.0, end_reading: 112400.0, diff: 50.0, metric: 'Km', notes: '', fuel_records: [] },
    { id: 4, rr_id: 'RR-1004', name: 'Komatsu D85 Bulldozer', site: 'Hambantota Port', date: '2026-06-24', start_reading: 1412.0, end_reading: 1420.0, diff: 8.0, metric: 'Hours', notes: '', fuel_records: [] },
    { id: 5, rr_id: 'RR-1005', name: 'Isuzu Elf Crew Cab', site: 'Colombo Port City', date: '2026-06-25', start_reading: 84020.0, end_reading: 84150.0, diff: 130.0, metric: 'Km', notes: '', fuel_records: [] },
  ];

  const [logs, setLogs] = useState(() => {
    const stored = localStorage.getItem('meter_logs');
    if (stored) {
      try {
        return JSON.parse(stored);
      } catch (e) {
        return DEFAULT_LOGS;
      }
    }
    localStorage.setItem('meter_logs', JSON.stringify(DEFAULT_LOGS));
    return DEFAULT_LOGS;
  });

  const [activeTab, setActiveTab] = useState('spreadsheet'); // 'spreadsheet' or 'history'
  const [globalDate, setGlobalDate] = useState(new Date().toISOString().split('T')[0]);
  const [searchQuery, setSearchQuery] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [preselectedVehicleId, setPreselectedVehicleId] = useState(null);

  // We only track the preselected vehicle ID for the modal now
  // if navigated directly or clicked from the projects view.

  // Helper to resolve last recorded reading
  const getLastReading = (rrId) => {
    const equipLogs = logs.filter(log => log.rr_id === rrId);
    if (equipLogs.length === 0) {
      if (rrId === 'RR-1001') return 45200.0;
      if (rrId === 'RR-1002') return 2850.0;
      if (rrId === 'RR-1003') return 112400.0;
      if (rrId === 'RR-1004') return 1420.0;
      if (rrId === 'RR-1005') return 84150.0;
      return 0.0;
    }
    const sorted = [...equipLogs].sort((a, b) => {
      const dateA = a.date || '';
      const dateB = b.date || '';
      const dateCompare = dateB.localeCompare(dateA);
      if (dateCompare !== 0) return dateCompare;
      return (b.id || 0) - (a.id || 0);
    });
    return sorted[0] ? sorted[0].end_reading : 0.0;
  };

  const FUEL_TYPES = ['Auto Diesel', 'Lanka Diesel', 'Petrol 92', 'Petrol 95', 'Super Diesel'];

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
      const logsList = JSON.parse(stored);
      if (!logsList.length) return '';
      const sorted = [...logsList].sort((a, b) => b.date.localeCompare(a.date));
      const key = FUEL_KEY_MAP[fuelType];
      const price = sorted[0][key];
      return price != null ? String(price) : '';
    } catch { return ''; }
  };

  const [expandedFuelRows, setExpandedFuelRows] = useState({});
  // breakdown modal state: null or { rr_id, name }
  const [breakdownTarget, setBreakdownTarget] = useState(null);

  const toggleFuelExpand = (rrId) => {
    setExpandedFuelRows(prev => ({
      ...prev,
      [rrId]: !prev[rrId]
    }));
  };

  const addGridFuelRow = (rrId, defaultFuelType = 'Auto Diesel') => {
    setGridData(prev => {
      const row = prev[rrId] || { start_reading: '0', end_reading: '', notes: '', site: '', fuel_records: [] };
      const records = row.fuel_records || [];
      const newRec = {
        id: Date.now() + Math.random(),
        fuel_type: defaultFuelType,
        liters: '',
        cost_per_liter: getFuelPrice(defaultFuelType),
        meter_reading: '',
        supplier: ''
      };
      return {
        ...prev,
        [rrId]: {
          ...row,
          fuel_records: [...records, newRec]
        }
      };
    });
  };

  const removeGridFuelRow = (rrId, recId) => {
    setGridData(prev => {
      const row = prev[rrId];
      const records = row.fuel_records || [];
      return {
        ...prev,
        [rrId]: {
          ...row,
          fuel_records: records.filter(r => r.id !== recId)
        }
      };
    });
  };

  const updateGridFuelRow = (rrId, recId, field, value) => {
    setGridData(prev => {
      const row = prev[rrId];
      const records = row.fuel_records || [];
      const updatedRecords = records.map(r => {
        if (r.id !== recId) return r;
        const updated = { ...r, [field]: value };
        if (field === 'fuel_type') {
          const autoRate = getFuelPrice(value);
          if (autoRate) updated.cost_per_liter = autoRate;
        }
        return updated;
      });
      return {
        ...prev,
        [rrId]: {
          ...row,
          fuel_records: updatedRecords
        }
      };
    });
  };

  // State mapping of inputs for the editable spreadsheet grid
  const [gridData, setGridData] = useState({});
  const [saveStatus, setSaveStatus] = useState(null); // 'success', 'error', or null
  const [selectedLogForDetails, setSelectedLogForDetails] = useState(null);

  // Pre-select vehicle from query param (e.g. navigated from Projects page)
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const vehicleParam = params.get('vehicle');
    if (vehicleParam) {
      const found = equipmentList.find(e => e.rr_id === vehicleParam);
      if (found) {
        setPreselectedVehicleId(found.rr_id);
        setShowModal(true);
      }
    }
  }, [location.search]);

  // Initialize/Refresh spreadsheet inputs when fleet list or logs update
  useEffect(() => {
    const initialGrid = {};
    equipmentList.forEach(equip => {
      const lastVal = getLastReading(equip.rr_id);
      const lastValStr = (lastVal !== null && lastVal !== undefined) ? lastVal.toString() : '0';
      initialGrid[equip.rr_id] = {
        start_reading: lastValStr,
        end_reading: '',
        notes: '',
        site: activeSites[equip.rr_id] || '',
        fuel_records: []
      };
    });
    setGridData(initialGrid);
  }, [logs]);

  const handleInputChange = (rrId, field, value) => {
    setGridData(prev => {
      const row = prev[rrId] || { start_reading: '0', end_reading: '', notes: '', site: '' };
      return {
        ...prev,
        [rrId]: {
          ...row,
          [field]: value
        }
      };
    });
  };

  // Check if there are any pending changes to submit
  const getPendingRows = () => {
    return Object.keys(gridData).filter(rrId => {
      const row = gridData[rrId];
      return row && row.end_reading && typeof row.end_reading === 'string' && row.end_reading.trim() !== '';
    });
  };

  const pendingRows = getPendingRows();

  const handleSaveAll = (e) => {
    e.preventDefault();
    if (pendingRows.length === 0) return;

    // Validation Check
    let hasError = false;
    const newLogs = [];

    for (const rrId of pendingRows) {
      const row = gridData[rrId];
      const startVal = Number(row.start_reading);
      const endVal = Number(row.end_reading);
      const diff = endVal - startVal;
      const equip = equipmentList.find(e => e.rr_id === rrId);

      if (isNaN(endVal) || diff < 0) {
        alert(`Error in equipment ${rrId}: End reading cannot be less than start reading.`);
        hasError = true;
        break;
      }

      if (!row.site) {
        alert(`Error in equipment ${rrId}: Please select a site location.`);
        hasError = true;
        break;
      }

      newLogs.push({
        id: Date.now() + Math.random(),
        rr_id: rrId,
        name: equip ? equip.name : 'Unknown Equipment',
        site: row.site,
        date: globalDate,
        start_reading: startVal,
        end_reading: endVal,
        diff: diff,
        metric: equip ? equip.metric : 'Km',
        notes: row.notes,
        fuel_records: (row.fuel_records || []).map(r => ({
          fuel_type: r.fuel_type,
          liters: Number(r.liters),
          cost_per_liter: Number(r.cost_per_liter) || 0,
          total_cost: (Number(r.liters) || 0) * (Number(r.cost_per_liter) || 0),
          meter_reading: Number(r.meter_reading) || 0,
          supplier: r.supplier
        })),
        total_fuel_liters: (row.fuel_records || []).reduce((s, r) => s + (Number(r.liters) || 0), 0),
        total_fuel_cost: (row.fuel_records || []).reduce((s, r) => s + (Number(r.liters) || 0) * (Number(r.cost_per_liter) || 0), 0)
      });
    }

    if (hasError) return;

    // Batch append to logs and save to localStorage
    const updatedLogs = [...newLogs, ...logs];
    setLogs(updatedLogs);
    localStorage.setItem('meter_logs', JSON.stringify(updatedLogs));

    // Reset spreadsheet end_reading inputs and fuel_records
    setGridData(prev => {
      const reset = { ...prev };
      pendingRows.forEach(rrId => {
        reset[rrId] = {
          ...reset[rrId],
          start_reading: reset[rrId].end_reading,
          end_reading: '',
          notes: '',
          fuel_records: []
        };
      });
      return reset;
    });

    setSaveStatus('success');
    setTimeout(() => setSaveStatus(null), 3000);
  };

  // Keyboard navigation for spreadsheet grid
  const handleKeyDown = (e, index, rrId) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      const nextInput = document.getElementById(`end-reading-${index + 1}`);
      if (nextInput) nextInput.focus();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      const prevInput = document.getElementById(`end-reading-${index - 1}`);
      if (prevInput) prevInput.focus();
    }
  };

  // Calculations for KPIs
  const totalHoursLogged = logs
    .filter(log => log.metric === 'Hours')
    .reduce((acc, curr) => acc + curr.diff, 0);

  const totalKmLogged = logs
    .filter(log => log.metric === 'Km')
    .reduce((acc, curr) => acc + curr.diff, 0);

  const totalLogsCount = logs.length;

  const filteredEquipment = equipmentList.filter(equip => 
    equip.rr_id.toLowerCase().includes(searchQuery.toLowerCase()) ||
    equip.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (activeSites[equip.rr_id] || '').toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredLogs = logs.filter(log => 
    log.rr_id.toLowerCase().includes(searchQuery.toLowerCase()) ||
    log.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    log.site.toLowerCase().includes(searchQuery.toLowerCase()) ||
    log.date.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleOpenModal = () => {
    setPreselectedVehicleId(null);
    setShowModal(true);
  };

  return (
    <div className="space-y-6">
      {/* Redesigned Header: Global Date and Bulk Actions */}
      <div className="flex flex-col xl:flex-row justify-between items-start xl:items-center gap-4 mb-6">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-[var(--color-primary-500)]/10 text-[var(--color-primary-500)] rounded-lg border border-[var(--color-primary-500)]/25 shadow-sm">
            <Gauge size={20} strokeWidth={2.5} />
          </div>
          <div>
            <h1 className="text-xl font-bold font-display text-[var(--color-textPrimary)] tracking-tight">Meter Readings Log</h1>
            <p className="text-xs font-semibold text-[var(--color-textSecondary)] mt-0.5">
              {activeTab === 'spreadsheet' 
                ? 'Spreadsheet-style inline data entry. Enter end readings and save all at once.' 
                : 'View history of submitted logs and log single readings.'}
            </p>
          </div>
        </div>

        {/* Global Controls & Tabs Selector */}
        <div className="flex flex-wrap items-center gap-4 w-full xl:w-auto">
          {/* Tab Selector */}
          <div className="flex items-center bg-[var(--color-surface)] border border-[var(--color-borderLight)] rounded-lg p-1 shadow-sm">
            <button
              onClick={() => { setActiveTab('spreadsheet'); setSearchQuery(''); }}
              className={`px-3.5 py-1.5 text-xs font-bold font-display rounded-md transition-all flex items-center gap-1.5 ${
                activeTab === 'spreadsheet'
                  ? 'bg-[var(--color-primary-500)] text-white shadow-sm'
                  : 'text-[var(--color-textSecondary)] hover:bg-[var(--color-surface-hover)]'
              }`}
            >
              <Repeat size={13} /> Batch Grid
            </button>
            <button
              onClick={() => { setActiveTab('history'); setSearchQuery(''); }}
              className={`px-3.5 py-1.5 text-xs font-bold font-display rounded-md transition-all flex items-center gap-1.5 ${
                activeTab === 'history'
                  ? 'bg-[var(--color-primary-500)] text-white shadow-sm'
                  : 'text-[var(--color-textSecondary)] hover:bg-[var(--color-surface-hover)]'
              }`}
            >
              <Calendar size={13} /> Log History
            </button>
          </div>

          {/* Action Area */}
          {activeTab === 'spreadsheet' ? (
            <div className="flex items-center gap-3 ml-auto xl:ml-0">
              {/* Global Date Select */}
              <div className="flex items-center gap-2">
                <label className="text-[10px] font-bold font-display text-[var(--color-textSecondary)] font-semibold text-xs">Log Date:</label>
                <div className="relative">
                  <Calendar className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[var(--color-textSecondary)] opacity-60" size={13} />
                  <input 
                    type="date"
                    required
                    className="glass-input pl-8 py-1.5 text-xs h-9 w-36 font-semibold"
                    value={globalDate}
                    onChange={e => setGlobalDate(e.target.value)}
                  />
                </div>
              </div>

              {/* Submit Actions */}
              <button 
                onClick={handleSaveAll}
                disabled={pendingRows.length === 0}
                className={`btn-primary py-1.5 px-4 h-9 flex items-center gap-1.5 ${
                  pendingRows.length === 0 ? 'opacity-50 cursor-not-allowed hover:shadow-none' : ''
                }`}
              >
                <Save size={14} /> 
                <span>Save All Readings</span>
                {pendingRows.length > 0 && (
                  <span className="ml-1 bg-white/20 text-white rounded-full px-2 py-0.25 text-[10px] font-bold">
                    {pendingRows.length}
                  </span>
                )}
              </button>
            </div>
          ) : (
            <button 
              onClick={handleOpenModal} 
              className="btn-primary py-1.5 px-4 h-9 flex items-center gap-1.5 ml-auto xl:ml-0"
            >
              <Plus size={14} strokeWidth={3} /> Add Meter Reading
            </button>
          )}

          {/* Inline Save Toast Alert */}
          <AnimatePresence>
            {saveStatus === 'success' && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 px-3 py-1.5 rounded text-xs font-semibold flex items-center gap-1.5"
              >
                <Check size={14} strokeWidth={3} /> Saved successfully!
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="glass-panel p-5 relative group overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-[var(--color-primary-500)]/0 to-[var(--color-primary-500)]/0 group-hover:from-[var(--color-primary-500)]/5 transition-colors duration-500"></div>
          <div className="relative z-10 flex justify-between items-start mb-4">
            <p className="text-[10px] font-bold font-display text-[var(--color-textSecondary)] font-semibold text-xs">Total Machinery Usage</p>
            <div className="p-2 rounded-lg border border-[var(--color-borderLight)] bg-[var(--color-surface)] text-emerald-400 shadow-sm">
              <BarChart3 size={18} strokeWidth={2.5} />
            </div>
          </div>
          <div className="relative z-10 flex items-baseline gap-2">
            <h3 className="text-2xl font-bold font-display text-[var(--color-textPrimary)] tracking-tighter">
              {totalHoursLogged.toFixed(1)} Hours
            </h3>
            <span className="text-xs font-semibold text-[var(--color-textSecondary)]">Total logged usage</span>
          </div>
        </div>

        <div className="glass-panel p-5 relative group overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-[var(--color-primary-500)]/0 to-[var(--color-primary-500)]/0 group-hover:from-[var(--color-primary-500)]/5 transition-colors duration-500"></div>
          <div className="relative z-10 flex justify-between items-start mb-4">
            <p className="text-[10px] font-bold font-display text-[var(--color-textSecondary)] font-semibold text-xs">Total Vehicle Transit</p>
            <div className="p-2 rounded-lg border border-[var(--color-borderLight)] bg-[var(--color-surface)] text-sky-400 shadow-sm">
              <TrendingUp size={18} strokeWidth={2.5} />
            </div>
          </div>
          <div className="relative z-10 flex items-baseline gap-2">
            <h3 className="text-2xl font-bold font-display text-[var(--color-textPrimary)] tracking-tighter">
              {totalKmLogged.toLocaleString()} Km
            </h3>
            <span className="text-xs font-semibold text-[var(--color-textSecondary)]">Total transit logged</span>
          </div>
        </div>

        <div className="glass-panel p-5 relative group overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-[var(--color-primary-500)]/0 to-[var(--color-primary-500)]/0 group-hover:from-[var(--color-primary-500)]/5 transition-colors duration-500"></div>
          <div className="relative z-10 flex justify-between items-start mb-4">
            <p className="text-[10px] font-bold font-display text-[var(--color-textSecondary)] font-semibold text-xs">Logged Submissions</p>
            <div className="p-2 rounded-lg border border-[var(--color-borderLight)] bg-[var(--color-surface)] text-orange-500 shadow-sm">
              <Gauge size={18} strokeWidth={2.5} />
            </div>
          </div>
          <div className="relative z-10 flex items-baseline gap-2">
            <h3 className="text-2xl font-bold font-display text-[var(--color-textPrimary)] tracking-tighter">
              {totalLogsCount} Logs
            </h3>
            <span className="text-xs font-semibold text-[var(--color-textSecondary)]">Database logs count</span>
          </div>
        </div>
      </div>

      {/* Main Tabbed Panels */}
      {activeTab === 'spreadsheet' ? (
        /* Batch Entry Spreadsheet Grid Panel */
        <div className="glass-panel">
          <div className="p-4 border-b border-[var(--color-borderLight)] flex flex-col sm:flex-row justify-between items-center gap-4 bg-[var(--color-surface)]/20">
            <div className="relative w-full sm:w-auto">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-textSecondary)] opacity-70" size={16} />
              <input 
                type="text" 
                placeholder="Quick search fleet by ID, Name, or Site..." 
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="glass-input pl-9 sm:w-80 h-9 text-sm"
              />
            </div>
            <div className="text-xs font-semibold text-[var(--color-textSecondary)]">
              Tip: Press <kbd className="px-1.5 py-0.5 bg-black/10 rounded font-sans font-bold text-[10px]">Arrow Up/Down</kbd> to jump between row fields.
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="dense-table text-sm">
              <thead>
                <tr>
                  <th className="py-3 px-4 text-xs font-semibold font-display text-[var(--color-textSecondary)] font-semibold text-xs w-36">Equipment</th>
                  <th className="py-3 px-4 text-xs font-semibold font-display text-[var(--color-textSecondary)] font-semibold text-xs w-28 text-center">Unit</th>
                  <th className="py-3 px-4 text-xs font-semibold font-display text-[var(--color-textSecondary)] font-semibold text-xs w-48">Project / Site</th>
                  <th className="py-3 px-4 text-xs font-semibold font-display text-[var(--color-textSecondary)] font-semibold text-xs w-36 text-right">Start Reading</th>
                  <th className="py-3 px-4 text-xs font-semibold font-display text-[var(--color-textSecondary)] font-semibold text-xs w-40 text-right">New End Reading *</th>
                  <th className="py-3 px-4 text-xs font-semibold font-display text-[var(--color-textSecondary)] font-semibold text-xs w-32 text-right">Usage (Net)</th>
                  <th className="py-3 px-4 text-xs font-semibold font-display text-[var(--color-textSecondary)] font-semibold text-xs">Submission Notes</th>
                  <th className="py-3 px-4 text-xs font-semibold font-display text-[var(--color-textSecondary)] font-semibold text-xs w-36 text-center">Breakdown</th>
                  <th className="py-3 px-4 text-xs font-semibold font-display text-[var(--color-textSecondary)] font-semibold text-xs w-20 text-center">Status</th>
                </tr>
              </thead>
              <tbody>
                {filteredEquipment.length === 0 ? (
                  <tr>
                    <td colSpan="9" className="py-8 text-center text-[var(--color-textSecondary)] font-semibold">
                      No matching equipment found.
                    </td>
                  </tr>
                ) : (
                  filteredEquipment.map((equip, index) => {
                    const row = gridData[equip.rr_id] || { start_reading: '0', end_reading: '', notes: '', site: '', fuel_records: [] };
                    const isModified = row.end_reading ? row.end_reading.trim() !== '' : false;
                    const startNum = Number(row.start_reading || 0);
                    const endNum = Number(row.end_reading || 0);
                    const netDiff = isModified ? (endNum - startNum) : 0;
                    const isInvalid = isModified && (isNaN(endNum) || netDiff < 0);

                    return (
                      <Fragment key={equip.rr_id}>
                        <tr 
                          className={`transition-colors ${
                            isInvalid 
                              ? 'bg-red-500/[0.03] hover:bg-red-500/[0.05]' 
                              : isModified 
                                ? 'bg-[var(--color-primary-500)]/[0.02] hover:bg-[var(--color-primary-500)]/[0.04]' 
                                : 'hover:bg-[var(--color-surface-hover)]'
                          }`}
                        >
                          {/* Equipment Info */}
                          <td className="py-3 px-4">
                            <div className="font-bold font-display text-[var(--color-textPrimary)]">{equip.rr_id}</div>
                            <div className="text-[10px] font-semibold text-[var(--color-textSecondary)] mt-0.5">{equip.name}</div>
                            {equip.reg_number && equip.reg_number !== 'N/A' && (
                              <div className="text-[9px] text-[var(--color-textSecondary)]/75 mt-0.5">REG: {equip.reg_number}</div>
                            )}
                          </td>

                          {/* Metric Unit */}
                          <td className="py-3 px-4 text-center">
                            <span className={`inline-flex items-center px-2 py-0.5 rounded border text-[9px] font-bold font-display font-semibold text-xs ${
                              equip.metric === 'Hours' 
                                ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' 
                                : 'bg-sky-500/10 text-sky-400 border-sky-500/20'
                            }`}>
                              {equip.metric}
                            </span>
                          </td>

                          {/* Site Selection */}
                          <td className="py-3 px-4">
                            {activeSites[equip.rr_id] ? (
                              <div className="flex items-center gap-1 text-xs font-bold text-[var(--color-textPrimary)]">
                                <MapPin size={11} className="text-[var(--color-primary-400)] shrink-0" />
                                <span>{activeSites[equip.rr_id]}</span>
                              </div>
                            ) : (
                              <select
                                className="glass-input py-1 px-2 text-xs h-8"
                                value={row.site}
                                onChange={e => handleInputChange(equip.rr_id, 'site', e.target.value)}
                              >
                                <option value="">Select Site</option>
                                {siteOptions.map(site => (
                                  <option key={site} value={site}>{site}</option>
                                ))}
                              </select>
                            )}
                          </td>

                          {/* Start Reading */}
                          <td className="py-3 px-4 text-right">
                            <input 
                              type="number"
                              step="any"
                              className="w-24 text-right text-xs bg-transparent border-b border-dashed border-[var(--color-borderLight)] focus:border-[var(--color-primary-500)] focus:bg-[var(--color-surface)]/40 p-1 outline-none text-[var(--color-textPrimary)]"
                              value={row.start_reading}
                              onChange={e => handleInputChange(equip.rr_id, 'start_reading', e.target.value)}
                              title="Click to manually override baseline start reading"
                            />
                          </td>

                          {/* End Reading Input */}
                          <td className="py-3 px-4 text-right">
                            <input 
                              id={`end-reading-${index}`}
                              type="number"
                              step="any"
                              placeholder="Type reading..."
                              className={`glass-input py-1 px-2 text-right text-xs h-8 w-28 focus:ring-1 focus:ring-[var(--color-primary-500)]/20 ${
                                isInvalid ? 'border-red-500/40 text-red-500' : ''
                              }`}
                              value={row.end_reading}
                              onChange={e => handleInputChange(equip.rr_id, 'end_reading', e.target.value)}
                              onKeyDown={e => handleKeyDown(e, index, equip.rr_id)}
                            />
                          </td>

                          {/* Real-time Net Usage Calculation */}
                          <td className="py-3 px-4 text-right text-xs">
                            {isInvalid ? (
                              <span className="text-red-500 font-bold flex items-center justify-end gap-1">
                                <AlertCircle size={10} />
                                <span>Error</span>
                              </span>
                            ) : isModified ? (
                              <span className="text-emerald-500 font-bold">
                                +{netDiff.toFixed(1)} {equip.metric}
                              </span>
                            ) : (
                              <span className="text-[var(--color-textSecondary)]/50">0.0</span>
                            )}
                          </td>

                          {/* Submission Notes */}
                          <td className="py-3 px-4">
                            <input 
                              type="text"
                              placeholder="Add comments..."
                              className="glass-input py-1 px-2 text-xs h-8 w-full"
                              value={row.notes}
                              onChange={e => handleInputChange(equip.rr_id, 'notes', e.target.value)}
                            />
                          </td>

                          {/* Fuel Logs Column */}
                          <td className="py-3 px-4 text-center">
                            <button
                              type="button"
                              onClick={() => {
                                toggleFuelExpand(equip.rr_id);
                                if (!gridData[equip.rr_id]?.fuel_records?.length) {
                                  addGridFuelRow(equip.rr_id, equip.fuel_type || 'Auto Diesel');
                                }
                              }}
                              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center justify-center gap-1.5 mx-auto border cursor-pointer ${
                                gridData[equip.rr_id]?.fuel_records?.length > 0
                                  ? 'bg-sky-500/10 text-sky-600 border-sky-500/20 shadow-sm dark:text-sky-400'
                                  : 'bg-[var(--color-surface)] text-[var(--color-textSecondary)] border-[var(--color-borderLight)] hover:bg-[var(--color-surface-hover)]'
                              }`}
                            >
                              <Fuel size={12} />
                              <span>Fuel ({gridData[equip.rr_id]?.fuel_records?.length || 0})</span>
                            </button>
                          </td>
                          <td className="py-3 px-4 text-center">
                            <button
                              type="button"
                              onClick={() => setBreakdownTarget({ rr_id: equip.rr_id, name: equip.name })}
                              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-primary-50 text-primary-700 border border-primary-200 hover:bg-primary-100 transition mx-auto dark:bg-primary-500/10 dark:text-primary-300 dark:border-primary-500/20 dark:hover:bg-primary-500/20"
                            >
                              <Wrench size={12} />
                              <span>Breakdown</span>
                            </button>
                          </td>

                          {/* Status Column */}
                          <td className="py-3 px-4 text-center">
                            <div className="flex items-center justify-center">
                              {isInvalid ? (
                                <span className="h-2.5 w-2.5 rounded-full bg-red-500 animate-pulse" title="Validation Error: End reading < Start reading" />
                              ) : isModified || gridData[equip.rr_id]?.fuel_records?.length > 0 ? (
                                <span className="h-2.5 w-2.5 rounded-full bg-sky-500 animate-ping" title="Pending batch save" style={{ animationDuration: '2s' }} />
                              ) : (
                                <span className="h-2 w-2 rounded-full bg-slate-300" title="Unmodified" />
                              )}
                            </div>
                          </td>
                        </tr>

                        {/* Inline Expanded Fuel Row */}
                        {expandedFuelRows[equip.rr_id] && (
                          <tr className="bg-sky-500/[0.02]">
                            <td colSpan={9} className="p-4 border-b border-[var(--color-borderLight)] bg-sky-500/[0.02]">
                              <div className="rounded-xl border border-sky-500/15 p-4 space-y-3 bg-[var(--color-background)]/60">
                                <div className="flex items-center justify-between">
                                  <div className="flex items-center gap-2">
                                    <Droplets size={13} className="text-sky-500" />
                                    <span className="text-xs font-semibold text-[var(--color-textSecondary)]">Fuel Pumped Logs for {equip.rr_id}</span>
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => addGridFuelRow(equip.rr_id, equip.fuel_type || 'Auto Diesel')}
                                    className="flex items-center gap-1 text-xs font-semibold text-sky-600 border border-sky-500/20 bg-sky-50 hover:bg-sky-100 px-2.5 py-1 rounded transition-all cursor-pointer dark:bg-sky-500/10 dark:text-sky-400 dark:hover:bg-sky-500/20"
                                  >
                                    <Plus size={11} /> Add Fuel Row
                                  </button>
                                </div>

                                <div className="space-y-2">
                                  {(row.fuel_records || []).length === 0 ? (
                                    <p className="text-xs text-[var(--color-textSecondary)]/60 text-center py-2">No fuel rows added. Click "Add Fuel Row" to log fuel details.</p>
                                  ) : (
                                    (row.fuel_records || []).map((fRow, fIdx) => (
                                      <div key={fRow.id} className="relative grid grid-cols-12 gap-3 items-center p-3 rounded-lg bg-[var(--color-surface)] border border-[var(--color-borderLight)]">
                                        <div className="absolute -top-2 -left-2 w-5 h-5 rounded-full bg-sky-500 text-white text-xs font-bold flex items-center justify-center shadow">
                                          {fIdx + 1}
                                        </div>

                                        {/* Fuel Type */}
                                        <div className="col-span-3">
                                          <label className="text-xs font-medium text-[var(--color-textPrimary)] mb-1 block">Fuel Type</label>
                                          <select
                                            value={fRow.fuel_type}
                                            onChange={e => updateGridFuelRow(equip.rr_id, fRow.id, 'fuel_type', e.target.value)}
                                            className="glass-input h-8 text-xs w-full font-normal"
                                          >
                                            {FUEL_TYPES.map(f => <option key={f} value={f}>{f}</option>)}
                                          </select>
                                        </div>

                                        {/* Liters */}
                                        <div className="col-span-2">
                                          <label className="text-xs font-medium text-[var(--color-textPrimary)] mb-1 block">Liters *</label>
                                          <input
                                            type="number" min="0" step="0.01"
                                            placeholder="0.00"
                                            value={fRow.liters}
                                            onChange={e => updateGridFuelRow(equip.rr_id, fRow.id, 'liters', e.target.value)}
                                            className="glass-input h-8 text-xs w-full font-normal"
                                          />
                                        </div>

                                        {/* LKR / Ltr */}
                                        <div className="col-span-2">
                                          <label className="text-xs font-medium text-[var(--color-textPrimary)] mb-1 block">LKR / Ltr</label>
                                          <input
                                            type="number" min="0" step="0.01"
                                            placeholder="0.00"
                                            value={fRow.cost_per_liter}
                                            onChange={e => updateGridFuelRow(equip.rr_id, fRow.id, 'cost_per_liter', e.target.value)}
                                            className="glass-input h-8 text-xs w-full font-normal"
                                          />
                                        </div>

                                        {/* Meter Reading */}
                                        <div className="col-span-2">
                                          <label className="text-xs font-medium text-[var(--color-textPrimary)] mb-1 block">Meter Reading</label>
                                          <input
                                            type="number"
                                            placeholder="Odometer / Hrs"
                                            value={fRow.meter_reading}
                                            onChange={e => updateGridFuelRow(equip.rr_id, fRow.id, 'meter_reading', e.target.value)}
                                            className="glass-input h-8 text-xs w-full font-normal"
                                          />
                                        </div>

                                        {/* Supplier */}
                                        <div className="col-span-2">
                                          <label className="text-xs font-medium text-[var(--color-textPrimary)] mb-1 block">Supplier</label>
                                          <input
                                            type="text"
                                            placeholder="Ceypetco..."
                                            value={fRow.supplier}
                                            onChange={e => updateGridFuelRow(equip.rr_id, fRow.id, 'supplier', e.target.value)}
                                            className="glass-input h-8 text-xs w-full font-normal"
                                          />
                                        </div>

                                        {/* Delete */}
                                        <div className="col-span-1 flex justify-end">
                                          <button
                                            type="button"
                                            onClick={() => removeGridFuelRow(equip.rr_id, fRow.id)}
                                            className="h-8 w-8 flex items-center justify-center rounded-lg text-[var(--color-textSecondary)] hover:text-rose-500 hover:bg-rose-500/10 border border-[var(--color-borderLight)] transition-all cursor-pointer"
                                            title="Remove row"
                                          >
                                            <Trash2 size={13} />
                                          </button>
                                        </div>
                                      </div>
                                    ))
                                  )}
                                </div>
                              </div>
                            </td>
                          </tr>
                        )}
                      </Fragment>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* Log History Tab Panel */
        <div className="glass-panel">
          <div className="p-4 border-b border-[var(--color-borderLight)] flex flex-col sm:flex-row justify-between items-center gap-4 bg-[var(--color-surface)]/20">
            <div className="relative w-full sm:w-auto">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-textSecondary)] opacity-70" size={16} />
              <input 
                type="text" 
                placeholder="Search logged history by ID, Name, or Site..." 
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="glass-input pl-9 sm:w-80 h-9 text-sm"
              />
            </div>
            <div className="text-xs font-semibold text-[var(--color-textSecondary)]">
              Total historical logged readings count: <span className="font-bold text-[var(--color-textPrimary)]">{filteredLogs.length}</span>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="dense-table text-sm">
              <thead>
                <tr>
                  <th className="py-3 px-4 text-xs font-semibold font-display text-[var(--color-textSecondary)] font-semibold text-xs w-28 whitespace-nowrap">Date</th>
                  <th className="py-3 px-4 text-xs font-semibold font-display text-[var(--color-textSecondary)] font-semibold text-xs w-28">Equipment ID</th>
                  <th className="py-3 px-4 text-xs font-semibold font-display text-[var(--color-textSecondary)] font-semibold text-xs w-48">Equipment Name</th>
                  <th className="py-3 px-4 text-xs font-semibold font-display text-[var(--color-textSecondary)] font-semibold text-xs">Project / Site</th>
                  <th className="py-3 px-4 text-xs font-semibold font-display text-[var(--color-textSecondary)] font-semibold text-xs w-32 text-right">Start Reading</th>
                  <th className="py-3 px-4 text-xs font-semibold font-display text-[var(--color-textSecondary)] font-semibold text-xs w-32 text-right">End Reading</th>
                  <th className="py-3 px-4 text-xs font-semibold font-display text-[var(--color-textSecondary)] font-semibold text-xs w-32 text-right">Usage (Net)</th>
                  <th className="py-3 px-4 text-xs font-semibold font-display text-[var(--color-textSecondary)] font-semibold text-xs w-24 text-center">Unit</th>
                  <th className="py-3 px-4 text-xs font-semibold font-display text-[var(--color-textSecondary)] font-semibold text-xs">Notes</th>
                  <th className="py-3 px-4 text-xs font-semibold font-display text-[var(--color-textSecondary)] font-semibold text-xs text-center w-20">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredLogs.length === 0 ? (
                  <tr>
                    <td colSpan="9" className="py-8 text-center text-[var(--color-textSecondary)] font-semibold">
                      No meter readings found matching search criteria.
                    </td>
                  </tr>
                ) : (
                  filteredLogs.map(log => (
                    <tr key={log.id} className="hover:bg-[var(--color-surface-hover)] transition-colors">
                      <td className="py-3 px-4 font-semibold text-[var(--color-textSecondary)] whitespace-nowrap">{log.date}</td>
                      <td className="py-3 px-4 font-bold font-display text-[var(--color-textPrimary)]">{log.rr_id}</td>
                      <td className="py-3 px-4 font-semibold text-[var(--color-textPrimary)]">{log.name}</td>
                      <td className="py-3 px-4 text-[var(--color-textSecondary)] font-semibold">
                        <div className="flex items-center gap-1.5">
                          <MapPin size={12} className="text-[var(--color-primary-400)] shrink-0" />
                          <span>{log.site}</span>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-right font-semibold text-[var(--color-textPrimary)]">{log.start_reading.toLocaleString()}</td>
                      <td className="py-3 px-4 text-right font-semibold text-[var(--color-textPrimary)]">{log.end_reading.toLocaleString()}</td>
                      <td className="py-3 px-4 text-right font-bold text-emerald-500">+{log.diff.toLocaleString()}</td>
                      <td className="py-3 px-4 text-center">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded border text-[9px] font-bold font-display font-semibold text-xs ${
                          log.metric === 'Hours' 
                            ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' 
                            : 'bg-sky-500/10 text-sky-400 border-sky-500/20'
                        }`}>
                          {log.metric}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-xs text-[var(--color-textSecondary)] font-medium truncate max-w-xs">{log.notes || '-'}</td>
                      <td className="py-3 px-4 text-center">
                        <button 
                          onClick={() => setSelectedLogForDetails(log)}
                          className="px-2.5 py-1 text-[10px] font-bold bg-sky-500/10 text-sky-500 hover:bg-sky-500/20 border border-sky-500/20 rounded-md transition-all"
                        >
                          View
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <MeterReadingModal
        open={showModal}
        onClose={() => setShowModal(false)}
        preselected={preselectedVehicleId}
        onSave={(newEntry) => {
          setLogs(prev => [newEntry, ...prev]);
        }}
      />

      {/* Breakdown Modal */}
      <AnimatePresence>
        {breakdownTarget && (
          <BreakdownModal
            equipId={breakdownTarget.rr_id}
            equipName={breakdownTarget.name}
            onClose={() => setBreakdownTarget(null)}
          />
        )}
      </AnimatePresence>

      {/* Log Details Modal */}
      <AnimatePresence>
        {selectedLogForDetails && (
          <LogDetailsModal 
            log={selectedLogForDetails} 
            onClose={() => setSelectedLogForDetails(null)} 
          />
        )}
      </AnimatePresence>
    </div>
  );
}

const LogDetailsModal = ({ log, onClose }) => {
  const [breakdowns, setBreakdowns] = useState([]);

  useEffect(() => {
    const stored = JSON.parse(localStorage.getItem('breakdown_logs') || '[]');
    if (Array.isArray(stored)) {
      setBreakdowns(stored.filter(b => b.rr_id === log.rr_id && b.date === log.date));
    }
  }, [log]);

  return (
    <div className="modal-backdrop z-[60]" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 15 }}
        className="bg-[var(--color-background)] border border-[var(--color-borderLight)] shadow-2xl rounded-xl w-full max-w-3xl overflow-hidden flex flex-col"
      >
        <div className="flex justify-between items-center bg-[var(--color-surface)] border-b border-[var(--color-borderLight)] px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-sky-500/10 border border-sky-500/20 flex items-center justify-center">
              <FileSpreadsheet size={18} className="text-sky-500" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[var(--color-textPrimary)]">Log Details: {log.rr_id}</h2>
              <p className="text-xs text-[var(--color-textSecondary)] mt-0.5">{log.date} · {log.site}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 text-[var(--color-textSecondary)] hover:bg-rose-500 hover:text-white rounded-lg transition-colors">
            <X size={16} />
          </button>
        </div>

        <div className="p-6 space-y-6 overflow-y-auto max-h-[70vh]">
          {/* Main Info */}
          <div className="grid grid-cols-3 gap-4">
            <div className="p-4 rounded-xl border border-[var(--color-borderLight)] bg-[var(--color-surface)]/50">
              <span className="text-[10px] uppercase font-bold text-[var(--color-textSecondary)]">Start Reading</span>
              <p className="text-lg font-bold text-[var(--color-textPrimary)] mt-1">{log.start_reading} <span className="text-xs">{log.metric}</span></p>
            </div>
            <div className="p-4 rounded-xl border border-[var(--color-borderLight)] bg-[var(--color-surface)]/50">
              <span className="text-[10px] uppercase font-bold text-[var(--color-textSecondary)]">End Reading</span>
              <p className="text-lg font-bold text-[var(--color-textPrimary)] mt-1">{log.end_reading} <span className="text-xs">{log.metric}</span></p>
            </div>
            <div className="p-4 rounded-xl border border-[var(--color-borderLight)] bg-[var(--color-surface)]/50 border-emerald-500/20">
              <span className="text-[10px] uppercase font-bold text-emerald-500">Usage (Net)</span>
              <p className="text-lg font-bold text-emerald-500 mt-1">+{log.diff} <span className="text-xs">{log.metric}</span></p>
            </div>
          </div>

          {/* Notes */}
          {log.notes && (
            <div className="p-4 rounded-xl border border-[var(--color-borderLight)] bg-[var(--color-surface)]/50">
              <span className="text-[10px] uppercase font-bold text-[var(--color-textSecondary)]">Submission Notes</span>
              <p className="text-sm text-[var(--color-textPrimary)] mt-1">{log.notes}</p>
            </div>
          )}

          {/* Fuel Records */}
          <div>
            <h3 className="text-sm font-bold text-[var(--color-textPrimary)] flex items-center gap-2 mb-3">
              <Droplets size={14} className="text-orange-500" /> Fuel Pumped
            </h3>
            {(!log.fuel_records || log.fuel_records.length === 0) ? (
              <p className="text-xs text-[var(--color-textSecondary)]">No fuel records logged.</p>
            ) : (
              <div className="border border-[var(--color-borderLight)] rounded-xl overflow-hidden">
                <table className="dense-table text-xs w-full">
                  <thead className="bg-[var(--color-surface)]/50">
                    <tr>
                      <th className="py-2 px-3 text-left">Fuel Type</th>
                      <th className="py-2 px-3 text-left">Supplier</th>
                      <th className="py-2 px-3 text-right">Meter</th>
                      <th className="py-2 px-3 text-right">Liters</th>
                      <th className="py-2 px-3 text-right">LKR/L</th>
                      <th className="py-2 px-3 text-right">Total Cost</th>
                    </tr>
                  </thead>
                  <tbody>
                    {log.fuel_records.map((f, i) => (
                      <tr key={i} className="border-t border-[var(--color-borderLight)]">
                        <td className="py-2 px-3 font-semibold">{f.fuel_type}</td>
                        <td className="py-2 px-3">{f.supplier || '-'}</td>
                        <td className="py-2 px-3 text-right">{f.meter_reading || '-'}</td>
                        <td className="py-2 px-3 text-right font-bold text-orange-500">{f.liters} L</td>
                        <td className="py-2 px-3 text-right">{f.cost_per_liter}</td>
                        <td className="py-2 px-3 text-right font-bold">LKR {f.total_cost?.toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Breakdowns */}
          <div>
            <h3 className="text-sm font-bold text-[var(--color-textPrimary)] flex items-center gap-2 mb-3">
              <Wrench size={14} className="text-[var(--color-primary-500)]" /> Breakdowns Logged Today
            </h3>
            {breakdowns.length === 0 ? (
              <p className="text-xs text-[var(--color-textSecondary)]">No breakdowns reported on this date.</p>
            ) : (
              <div className="space-y-2">
                {breakdowns.map((b, i) => (
                  <div key={i} className="p-3 border border-rose-500/20 bg-rose-500/5 rounded-lg flex items-start gap-3">
                    <div className="mt-0.5"><AlertCircle size={14} className="text-rose-500" /></div>
                    <div>
                      <p className="text-xs font-bold text-rose-600">{b.issue_type || 'Unspecified Issue'}</p>
                      {b.notes && <p className="text-xs text-rose-500/80 mt-0.5">{b.notes}</p>}
                      {b.meter && <p className="text-[10px] font-bold text-rose-500/60 mt-1">Meter: {b.meter}</p>}
                    </div>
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
