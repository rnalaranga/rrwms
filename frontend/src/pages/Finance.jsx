import { useState } from 'react';
import { Coins, Edit2, Check, X, Search, Filter, TrendingUp, ShieldAlert, Award, Plus } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import SearchableCombobox from '../components/SearchableCombobox';

export default function Finance() {
  const [equipmentCosts, setEquipmentCosts] = useState([
    { id: 1, rr_id: 'RR-1001', make: 'Volvo', model: 'FMX Dump Truck', classification: 'Heavy Machinery', type: 'vehicle', rate: 280, metric: 'Km', lastUpdated: '2026-06-25' },
    { id: 2, rr_id: 'RR-1002', make: 'Caterpillar', model: '320 Excavator', classification: 'Heavy Machinery', type: 'machinery', rate: 7500, metric: 'Hour', lastUpdated: '2026-06-24' },
    { id: 3, rr_id: 'RR-1003', make: 'Toyota', model: 'Hilux', classification: 'Light Vehicle', type: 'vehicle', rate: 120, metric: 'Km', lastUpdated: '2026-06-26' },
  ]);

  const unconfiguredFleet = [
    { rr_id: 'RR-1004', make: 'Komatsu', model: 'D85 Bulldozer', name: 'Komatsu D85 Bulldozer', reg_number: 'N/A', classification: 'Heavy Machinery', type: 'machinery', metric: 'Hour' },
    { rr_id: 'RR-1005', make: 'Isuzu', model: 'Elf Crew Cab', name: 'Isuzu Elf Crew Cab', reg_number: 'WP-1234', classification: 'Light Vehicle', type: 'vehicle', metric: 'Km' },
    { rr_id: 'RR-1006', make: 'Caterpillar', model: 'Generator 250kVA', name: 'Caterpillar Generator 250kVA', reg_number: 'N/A', classification: 'Generator', type: 'machinery', metric: 'Hour' },
  ];

  const [searchQuery, setSearchQuery] = useState('');
  
  // Edit Rate Modal State
  const [editingItem, setEditingItem] = useState(null);
  const [editRateValue, setEditRateValue] = useState('');
  const [showEditModal, setShowEditModal] = useState(false);

  // Add Rate Modal State
  const [showAddModal, setShowAddModal] = useState(false);
  const [addSource, setAddSource] = useState('fleet'); // 'fleet' or 'custom'
  const [selectedFleetId, setSelectedFleetId] = useState('RR-1004');
  const [newRateData, setNewRateData] = useState({
    rr_id: '',
    make: '',
    model: '',
    classification: 'Heavy Machinery',
    type: 'machinery',
    rate: '',
    metric: 'Hour'
  });

  // Calculate statistics
  const avgHourlyRate = equipmentCosts
    .filter(item => item.metric === 'Hour')
    .reduce((acc, curr, _, arr) => acc + curr.rate / arr.length, 0);

  const avgKmRate = equipmentCosts
    .filter(item => item.metric === 'Km')
    .reduce((acc, curr, _, arr) => acc + curr.rate / arr.length, 0);

  const totalTracked = equipmentCosts.length;

  const handleEditClick = (item) => {
    setEditingItem(item);
    setEditRateValue(item.rate);
    setShowEditModal(true);
  };

  const handleSaveRate = (e) => {
    e.preventDefault();
    if (!editingItem) return;

    setEquipmentCosts(prev => prev.map(item => {
      if (item.id === editingItem.id) {
        return {
          ...item,
          rate: Number(editRateValue),
          lastUpdated: new Date().toISOString().split('T')[0]
        };
      }
      return item;
    }));

    setShowEditModal(false);
    setEditingItem(null);
  };

  const handleAddRateSubmit = (e) => {
    e.preventDefault();
    let finalItem = {};

    if (addSource === 'fleet') {
      const fleetItem = unconfiguredFleet.find(item => item.rr_id === selectedFleetId);
      if (!fleetItem) return;
      finalItem = {
        id: Date.now(),
        rr_id: fleetItem.rr_id,
        make: fleetItem.make,
        model: fleetItem.model,
        classification: fleetItem.classification,
        type: fleetItem.type,
        rate: Number(newRateData.rate),
        metric: fleetItem.metric,
        lastUpdated: new Date().toISOString().split('T')[0]
      };
    } else {
      if (!newRateData.rr_id || !newRateData.make || !newRateData.model || !newRateData.rate) return;
      finalItem = {
        id: Date.now(),
        rr_id: newRateData.rr_id,
        make: newRateData.make,
        model: newRateData.model,
        classification: newRateData.classification,
        type: newRateData.type,
        rate: Number(newRateData.rate),
        metric: newRateData.metric,
        lastUpdated: new Date().toISOString().split('T')[0]
      };
    }

    setEquipmentCosts([finalItem, ...equipmentCosts]);
    setShowAddModal(false);
    
    // Reset add state
    setNewRateData({
      rr_id: '',
      make: '',
      model: '',
      classification: 'Heavy Machinery',
      type: 'machinery',
      rate: '',
      metric: 'Hour'
    });
  };

  const filteredCosts = equipmentCosts.filter(item => 
    item.rr_id.toLowerCase().includes(searchQuery.toLowerCase()) ||
    `${item.make} ${item.model}`.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.classification.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-[var(--color-primary-500)]/10 text-[var(--color-primary-500)] rounded-lg border border-[var(--color-primary-500)]/20 shadow-sm">
            <Coins size={20} strokeWidth={2.5} />
          </div>
          <div>
            <h1 className="text-xl font-semibold font-display text-[var(--color-textPrimary)] tracking-tight">Finance Rates</h1>
            <p className="text-xs font-semibold text-[var(--color-textSecondary)] mt-0.5">Configure operational costing parameters for calculations</p>
          </div>
        </div>
        <button 
          onClick={() => setShowAddModal(true)} 
          className="btn-primary"
        >
          <Plus size={16} strokeWidth={3} /> Add Finance Rate
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="glass-panel p-5 relative group overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-[var(--color-primary-500)]/0 to-[var(--color-primary-500)]/0 group-hover:from-[var(--color-primary-500)]/5 transition-colors duration-500"></div>
          <div className="relative z-10 flex justify-between items-start mb-4">
            <p className="text-xs font-semibold font-display text-[var(--color-textSecondary)] font-semibold text-xs">Avg Machinery Rate</p>
            <div className="p-2 rounded-lg border border-[var(--color-borderLight)] bg-[var(--color-surface)] shadow-sm text-sky-400">
              <TrendingUp size={18} strokeWidth={2.5} />
            </div>
          </div>
          <div className="relative z-10 flex items-baseline gap-2">
            <h3 className="text-2xl font-semibold font-display text-[var(--color-textPrimary)] tracking-tighter">
              LKR {avgHourlyRate.toLocaleString(undefined, { maximumFractionDigits: 0 })}
            </h3>
            <span className="text-xs font-semibold text-[var(--color-textSecondary)]">/ Hour</span>
          </div>
        </div>

        <div className="glass-panel p-5 relative group overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-[var(--color-primary-500)]/0 to-[var(--color-primary-500)]/0 group-hover:from-[var(--color-primary-500)]/5 transition-colors duration-500"></div>
          <div className="relative z-10 flex justify-between items-start mb-4">
            <p className="text-xs font-semibold font-display text-[var(--color-textSecondary)] font-semibold text-xs">Avg Vehicle Rate</p>
            <div className="p-2 rounded-lg border border-[var(--color-borderLight)] bg-[var(--color-surface)] shadow-sm text-emerald-400">
              <TrendingUp size={18} strokeWidth={2.5} />
            </div>
          </div>
          <div className="relative z-10 flex items-baseline gap-2">
            <h3 className="text-2xl font-semibold font-display text-[var(--color-textPrimary)] tracking-tighter">
              LKR {avgKmRate.toLocaleString(undefined, { maximumFractionDigits: 0 })}
            </h3>
            <span className="text-xs font-semibold text-[var(--color-textSecondary)]">/ Km</span>
          </div>
        </div>

        <div className="glass-panel p-5 relative group overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-[var(--color-primary-500)]/0 to-[var(--color-primary-500)]/0 group-hover:from-[var(--color-primary-500)]/5 transition-colors duration-500"></div>
          <div className="relative z-10 flex justify-between items-start mb-4">
            <p className="text-xs font-semibold font-display text-[var(--color-textSecondary)] font-semibold text-xs">Billing Active</p>
            <div className="p-2 rounded-lg border border-[var(--color-borderLight)] bg-[var(--color-surface)] shadow-sm text-rose-400">
              <Award size={18} strokeWidth={2.5} />
            </div>
          </div>
          <div className="relative z-10 flex items-baseline gap-2">
            <h3 className="text-2xl font-semibold font-display text-[var(--color-textPrimary)] tracking-tighter">
              {totalTracked}
            </h3>
            <span className="text-xs font-semibold text-[var(--color-textSecondary)]">Units configured</span>
          </div>
        </div>
      </div>

      {/* Main Table Panel */}
      <div className="glass-panel">
        <div className="p-4 border-b border-[var(--color-borderLight)] flex flex-col sm:flex-row justify-between items-center gap-4 bg-[var(--color-surface)]/20">
          <div className="relative w-full sm:w-auto">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-textSecondary)] opacity-70" size={16} />
            <input 
              type="text" 
              placeholder="Search fleet finance rates..." 
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="glass-input pl-9 sm:w-72"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="dense-table text-sm">
            <thead>
              <tr>
                <th className="py-3 px-4 text-xs font-semibold font-display text-[var(--color-textSecondary)] font-semibold text-xs w-28">RR ID</th>
                <th className="py-3 px-4 text-xs font-semibold font-display text-[var(--color-textSecondary)] font-semibold text-xs">Equipment Details</th>
                <th className="py-3 px-4 text-xs font-semibold font-display text-[var(--color-textSecondary)] font-semibold text-xs w-36">Classification</th>
                <th className="py-3 px-4 text-xs font-semibold font-display text-[var(--color-textSecondary)] font-semibold text-xs w-36">Billing Metric</th>
                <th className="py-3 px-4 text-xs font-semibold font-display text-[var(--color-textSecondary)] font-semibold text-xs w-40 text-right">Operational Rate</th>
                <th className="py-3 px-4 text-xs font-semibold font-display text-[var(--color-textSecondary)] font-semibold text-xs w-36">Last Updated</th>
                <th className="py-3 px-4 text-xs font-semibold font-display text-[var(--color-textSecondary)] font-semibold text-xs w-24 text-right"></th>
              </tr>
            </thead>
            <tbody>
              {filteredCosts.length === 0 ? (
                <tr>
                  <td colSpan="7" className="py-8 text-center text-[var(--color-textSecondary)] font-semibold">
                    No cost records found matching the query.
                  </td>
                </tr>
              ) : (
                filteredCosts.map(item => (
                  <tr key={item.id} className="group hover:bg-[var(--color-surface-hover)] transition-colors">
                    <td className="py-3 px-4 font-semibold font-display text-[var(--color-textPrimary)]">
                      {item.rr_id}
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-semibold text-[var(--color-textPrimary)]">{item.make} {item.model}</div>
                    </td>
                    <td className="py-3 px-4 text-[var(--color-textSecondary)] font-medium">
                      {item.classification}
                    </td>
                    <td className="py-3 px-4">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold border ${
                        item.metric === 'Hour' 
                          ? 'bg-sky-500/10 text-sky-400 border-sky-500/20' 
                          : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                      }`}>
                        Per {item.metric}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right font-semibold text-[var(--color-textPrimary)]">
                      LKR {item.rate.toLocaleString()}
                    </td>
                    <td className="py-3 px-4 text-[var(--color-textSecondary)] font-semibold">
                      {item.lastUpdated}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button 
                        onClick={() => handleEditClick(item)}
                        className="p-1.5 border border-[var(--color-borderLight)] bg-[var(--color-surface)] rounded text-[var(--color-textSecondary)] hover:text-[var(--color-primary-500)] hover:bg-[var(--color-surface-hover)] transition-colors shadow-sm cursor-pointer"
                        title="Update Cost Rate"
                      >
                        <Edit2 size={12} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Rate Draggable Glass Modal */}
      <AnimatePresence>
        {showAddModal && (
          <div className="modal-backdrop">
            <motion.div
              drag
              dragMomentum={false}
              initial={{ opacity: 0, scale: 0.98, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.98, y: 10 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              className="bg-[var(--color-background)] border border-[var(--color-borderLight)] shadow-2xl rounded-md w-full max-w-lg overflow-hidden"
            >
              {/* Windows Style Titlebar */}
              <div className="flex justify-between items-center bg-[var(--color-surface)] border-b border-[var(--color-borderLight)] select-none cursor-move">
                <div className="flex items-center gap-2 px-3 py-1.5">
                  <Coins size={14} className="text-[var(--color-primary-500)]" strokeWidth={2.5} />
                  <span className="text-xs font-semibold text-[var(--color-textPrimary)] tracking-wide">Configure New Finance Rate</span>
                </div>
                <button onClick={() => setShowAddModal(false)} className="px-4 py-1.5 text-[var(--color-textSecondary)] hover:bg-[#e81123] hover:text-white transition-colors cursor-pointer">
                  <X size={12} strokeWidth={2.5} />
                </button>
              </div>

              <form onSubmit={handleAddRateSubmit} className="p-5 space-y-4">
                {/* Source Selection */}
                <div>
                  <label className="form-label text-[var(--color-textPrimary)]">Equipment Source</label>
                  <div className="grid grid-cols-2 gap-2 mt-1">
                    <button
                      type="button"
                      onClick={() => setAddSource('fleet')}
                      className={`px-3 py-1.5 text-xs font-bold border rounded transition-all cursor-pointer ${
                        addSource === 'fleet'
                          ? 'bg-[var(--color-primary-500)]/10 text-[var(--color-primary-500)] border-[var(--color-primary-500)]/30'
                          : 'border-[var(--color-borderLight)] text-[var(--color-textSecondary)] hover:bg-[var(--color-surface-hover)]'
                      }`}
                    >
                      Pre-registered Fleet
                    </button>
                    <button
                      type="button"
                      onClick={() => setAddSource('custom')}
                      className={`px-3 py-1.5 text-xs font-bold border rounded transition-all cursor-pointer ${
                        addSource === 'custom'
                          ? 'bg-[var(--color-primary-500)]/10 text-[var(--color-primary-500)] border-[var(--color-primary-500)]/30'
                          : 'border-[var(--color-borderLight)] text-[var(--color-textSecondary)] hover:bg-[var(--color-surface-hover)]'
                      }`}
                    >
                      Custom Entry
                    </button>
                  </div>
                </div>

                {addSource === 'fleet' ? (
                  /* Fleet Dropdown */
                  <div>
                    <label className="form-label text-[var(--color-textPrimary)]">Select Equipment</label>
                    <SearchableCombobox 
                      options={unconfiguredFleet}
                      selectedValue={selectedFleetId}
                      onChange={val => setSelectedFleetId(val)}
                      placeholder="Select equipment to bill..."
                    />
                    {/* Selected Item Read-only Details Preview */}
                    {(() => {
                      const selected = unconfiguredFleet.find(item => item.rr_id === selectedFleetId);
                      if (!selected) return null;
                      return (
                        <div className="mt-3 p-3 bg-[var(--color-surface)]/30 border border-[var(--color-borderLight)] rounded-lg grid grid-cols-2 gap-3 text-xs">
                          <div>
                            <span className="text-[9px] uppercase font-bold text-[var(--color-textSecondary)]">Classification</span>
                            <p className="font-semibold text-[var(--color-textPrimary)] mt-0.5">{selected.classification}</p>
                          </div>
                          <div>
                            <span className="text-[9px] uppercase font-bold text-[var(--color-textSecondary)]">Billing Metric</span>
                            <p className="font-semibold text-[var(--color-textPrimary)] mt-0.5">Calculated per **{selected.metric}**</p>
                          </div>
                        </div>
                      );
                    })()}
                  </div>
                ) : (
                  /* Custom Inputs */
                  <div className="space-y-3">
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="form-label text-[var(--color-textPrimary)]">Equipment ID</label>
                        <input
                          type="text"
                          required
                          placeholder="e.g. RR-1004"
                          className="glass-input mt-1"
                          value={newRateData.rr_id}
                          onChange={e => setNewRateData({...newRateData, rr_id: e.target.value})}
                        />
                      </div>
                      <div>
                        <label className="form-label text-[var(--color-textPrimary)]">Classification</label>
                        <select
                          className="glass-input mt-1"
                          value={newRateData.classification}
                          onChange={e => setNewRateData({...newRateData, classification: e.target.value})}
                        >
                          <option>Heavy Machinery</option>
                          <option>Light Vehicle</option>
                          <option>Generator</option>
                          <option>Other</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="form-label text-[var(--color-textPrimary)]">Make</label>
                        <input
                          type="text"
                          required
                          placeholder="e.g. Komatsu"
                          className="glass-input mt-1"
                          value={newRateData.make}
                          onChange={e => setNewRateData({...newRateData, make: e.target.value})}
                        />
                      </div>
                      <div>
                        <label className="form-label text-[var(--color-textPrimary)]">Model</label>
                        <input
                          type="text"
                          required
                          placeholder="e.g. D85 Bulldozer"
                          className="glass-input mt-1"
                          value={newRateData.model}
                          onChange={e => setNewRateData({...newRateData, model: e.target.value})}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="form-label text-[var(--color-textPrimary)]">Equipment Type</label>
                        <select
                          className="glass-input mt-1"
                          value={newRateData.type}
                          onChange={e => setNewRateData({...newRateData, type: e.target.value, metric: e.target.value === 'machinery' ? 'Hour' : 'Km'})}
                        >
                          <option value="machinery">Machinery (Hourly)</option>
                          <option value="vehicle">Vehicle (Distance)</option>
                        </select>
                      </div>
                      <div>
                        <label className="form-label text-[var(--color-textPrimary)]">Billing Metric</label>
                        <p className="text-xs font-semibold text-[var(--color-textPrimary)] mt-3">
                          Calculated per **{newRateData.type === 'machinery' ? 'Hour' : 'Km'}**
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Shared Rate Input */}
                <div>
                  <label className="form-label text-[var(--color-textPrimary)]">Operational Cost Rate (LKR)</label>
                  <div className="relative mt-1">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-[var(--color-textSecondary)]">LKR</span>
                    <input 
                      type="number" 
                      required
                      min="1"
                      placeholder="e.g. 350"
                      className="glass-input pl-12 pr-16 text-sm"
                      value={newRateData.rate}
                      onChange={e => setNewRateData({...newRateData, rate: e.target.value})}
                    />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-[var(--color-textSecondary)] uppercase">
                      / {addSource === 'fleet' 
                        ? (unconfiguredFleet.find(item => item.rr_id === selectedFleetId)?.metric || 'Km')
                        : (newRateData.type === 'machinery' ? 'Hour' : 'Km')
                      }
                    </span>
                  </div>
                </div>

                <div className="pt-2 flex justify-end gap-3">
                  <button 
                    type="button" 
                    onClick={() => setShowAddModal(false)}
                    className="btn-secondary py-1.5 px-4"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit" 
                    className="btn-primary py-1.5 px-4"
                  >
                    Add Rate
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Edit Rate Draggable Glass Modal */}
      <AnimatePresence>
        {showEditModal && editingItem && (
          <div className="modal-backdrop">
            <motion.div
              drag
              dragMomentum={false}
              initial={{ opacity: 0, scale: 0.98, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.98, y: 10 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              className="bg-[var(--color-background)] border border-[var(--color-borderLight)] shadow-2xl rounded-md w-full max-w-sm overflow-hidden"
            >
              {/* Windows Style Titlebar */}
              <div className="flex justify-between items-center bg-[var(--color-surface)] border-b border-[var(--color-borderLight)] select-none cursor-move">
                <div className="flex items-center gap-2 px-3 py-1.5">
                  <Coins size={14} className="text-[var(--color-primary-500)]" strokeWidth={2.5} />
                  <span className="text-xs font-semibold text-[var(--color-textPrimary)] tracking-wide">Configure Rate: {editingItem.rr_id}</span>
                </div>
                <button onClick={() => setShowEditModal(false)} className="px-4 py-1.5 text-[var(--color-textSecondary)] hover:bg-[#e81123] hover:text-white transition-colors cursor-pointer">
                  <X size={12} strokeWidth={2.5} />
                </button>
              </div>

              <form onSubmit={handleSaveRate} className="p-5">
                <div className="space-y-4">
                  <div>
                    <span className="text-[10px] text-[var(--color-textSecondary)] uppercase font-semibold font-display tracking-wider">Equipment</span>
                    <p className="text-sm font-semibold text-[var(--color-textPrimary)] mt-0.5">{editingItem.make} {editingItem.model}</p>
                  </div>

                  <div>
                    <span className="text-[10px] text-[var(--color-textSecondary)] uppercase font-semibold font-display tracking-wider">Billing Method</span>
                    <p className="text-xs font-semibold text-[var(--color-textPrimary)] mt-0.5">Calculated per **{editingItem.metric}**</p>
                  </div>

                  <div>
                    <label className="form-label text-[var(--color-textPrimary)] mt-1">Operational Cost Rate (LKR)</label>
                    <div className="relative mt-1">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-[var(--color-textSecondary)]">LKR</span>
                      <input 
                        type="number" 
                        required
                        min="0"
                        className="glass-input pl-12 pr-16 text-sm"
                        value={editRateValue}
                        onChange={e => setEditRateValue(e.target.value)}
                      />
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-[var(--color-textSecondary)] uppercase">
                        / {editingItem.metric}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-6 flex justify-end gap-3">
                  <button 
                    type="button" 
                    onClick={() => setShowEditModal(false)}
                    className="btn-secondary py-1.5 px-4"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit" 
                    className="btn-primary py-1.5 px-4"
                  >
                    Save Rate
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
