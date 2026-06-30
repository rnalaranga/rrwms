import { useState, useEffect } from 'react';
import { Wrench, Plus, Search, Filter, Calendar, DollarSign, Activity, AlertOctagon, CheckCircle2, Clock, X, Trash2, Package, AlertTriangle, Printer } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import SearchableCombobox from '../components/SearchableCombobox';

export default function Maintenance() {
  const [maintenanceList, setMaintenanceList] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [showLogModal, setShowLogModal] = useState(false);

  // Fetch data on mount
  useEffect(() => {
    const loadLogs = () => {
      try {
        const storedMaintRaw = JSON.parse(localStorage.getItem('maintenance_logs') || '[]');
        const storedBreakdownsRaw = JSON.parse(localStorage.getItem('breakdown_logs') || '[]');
        
        const storedMaint = Array.isArray(storedMaintRaw) ? storedMaintRaw : [];
        const storedBreakdowns = Array.isArray(storedBreakdownsRaw) ? storedBreakdownsRaw : [];
        
        // Map breakdowns into maintenance shape for display
        const mappedBreakdowns = storedBreakdowns.map(bd => {
          let partsCost = 0;
          if (bd.spares && bd.spares.length > 0) {
            partsCost = bd.spares.reduce((acc, sp) => acc + ((Number(sp.qty) || 0) * (Number(sp.unitCost) || 0)), 0);
          }
          return {
            id: bd.id,
            rr_id: bd.rr_id,
            name: bd.name,
            type: 'Breakdown',
            date: bd.date,
            meter: bd.meter || 'N/A',
            cost: partsCost + (Number(bd.laborCost) || 0),
            partsCost: partsCost,
            status: bd.status || 'Reported',
            desc: bd.issue_type || bd.notes,
            isBreakdown: true,
            originalBreakdown: bd
          };
        });

        const combined = [...storedMaint, ...mappedBreakdowns].sort((a, b) => new Date(b.date) - new Date(a.date));
        setMaintenanceList(combined);
      } catch (e) {
        console.error("Failed to load logs", e);
      }
    };
    loadLogs();
    
    // Optional: listen for storage changes if breakdown is logged in another tab
    window.addEventListener('storage', loadLogs);
    return () => window.removeEventListener('storage', loadLogs);
  }, []);

  // Form State
  const [newLog, setNewLog] = useState({
    rr_id: 'RR-1001',
    type: 'Scheduled Service',
    date: new Date().toISOString().split('T')[0],
    meterValue: '',
    laborCost: '',
    status: 'Completed',
    desc: ''
  });

  const fleetDropdown = [
    { rr_id: 'RR-1001', name: 'Volvo FMX Dump Truck', reg_number: 'AB-1234', classification: 'Heavy Machinery', metric: 'Km' },
    { rr_id: 'RR-1002', name: 'Caterpillar 320 Excavator', reg_number: 'N/A', classification: 'Heavy Machinery', metric: 'Hours' },
    { rr_id: 'RR-1003', name: 'Toyota Hilux', reg_number: 'WP-8899', classification: 'Light Vehicle', metric: 'Km' }
  ];

  const handleLogSubmit = (e) => {
    e.preventDefault();
    if (!newLog.date) return;

    const selectedEquip = fleetDropdown.find(item => item.rr_id === newLog.rr_id);
    const metricLabel = selectedEquip ? selectedEquip.metric : 'Km';
    
    const formattedMeter = newLog.meterValue 
      ? `${Number(newLog.meterValue).toLocaleString()} ${metricLabel}`
      : 'N/A';

    const totalCost = Number(newLog.laborCost || 0);

    const newEntry = {
      id: Date.now(),
      rr_id: newLog.rr_id,
      name: selectedEquip ? selectedEquip.name : 'Unknown Equipment',
      type: newLog.type,
      date: newLog.date,
      meter: formattedMeter,
      cost: totalCost,
      laborCost: totalCost,
      status: newLog.status,
      desc: newLog.desc
    };

    // Save to local storage
    const existingMaint = JSON.parse(localStorage.getItem('maintenance_logs') || '[]');
    const updatedMaint = [newEntry, ...existingMaint];
    localStorage.setItem('maintenance_logs', JSON.stringify(updatedMaint));

    // Update state (we append to the top, sorting will happen on next load but this is fine for immediate UI update)
    setMaintenanceList(prev => [newEntry, ...prev].sort((a, b) => new Date(b.date) - new Date(a.date)));
    setShowLogModal(false);
    
    // Reset Form
    setNewLog({
      rr_id: 'RR-1001',
      type: 'Scheduled Service',
      date: new Date().toISOString().split('T')[0],
      meterValue: '',
      laborCost: '',
      status: 'Completed',
      desc: ''
    });
  };

  const markCompleted = (log) => {
    const isBreakdown = log.isBreakdown;
    const sourceKey = isBreakdown ? 'breakdown_logs' : 'maintenance_logs';
    const logs = JSON.parse(localStorage.getItem(sourceKey) || '[]');
    
    const updatedLogs = logs.map(l => {
      if (l.id === log.id) {
        return { ...l, status: isBreakdown ? 'Resolved' : 'Completed' };
      }
      return l;
    });

    localStorage.setItem(sourceKey, JSON.stringify(updatedLogs));
    
    // Update local state
    setMaintenanceList(prev => prev.map(l => l.id === log.id ? { ...l, status: 'Completed' } : l));
  };

  // Calculations
  const totalSpend = maintenanceList.reduce((acc, curr) => acc + curr.cost, 0);
  const activeBreakdowns = maintenanceList.filter(item => item.status === 'In Progress' || item.type === 'Breakdown' && item.status !== 'Completed').length;
  const scheduledCount = maintenanceList.filter(item => item.status === 'Scheduled').length;

  const StatusBadge = ({ status }) => {
    const styles = {
      Completed: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
      Resolved: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
      'In Progress': 'bg-orange-500/10 text-orange-400 border-orange-500/20',
      'Parts Allocated': 'bg-sky-500/10 text-sky-400 border-sky-500/20',
      Scheduled: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20',
      Reported: 'bg-rose-500/10 text-rose-400 border-rose-500/20'
    };
    return (
      <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded border text-[9px] font-bold font-display font-semibold text-xs ${styles[status] || styles.Scheduled}`}>
        {status}
      </span>
    );
  };

  const updateBreakdownStatus = (id, newStatus) => {
    const storedBreakdowns = JSON.parse(localStorage.getItem('breakdown_logs') || '[]');
    const updated = storedBreakdowns.map(bd => bd.id === id ? { ...bd, status: newStatus } : bd);
    localStorage.setItem('breakdown_logs', JSON.stringify(updated));
    
    // Force reload to update UI
    window.dispatchEvent(new Event('storage'));
  };

  const [selectedBreakdownForView, setSelectedBreakdownForView] = useState(null);

  const filteredLogs = maintenanceList.filter(log => 
    log.rr_id.toLowerCase().includes(searchQuery.toLowerCase()) ||
    log.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    log.type.toLowerCase().includes(searchQuery.toLowerCase()) ||
    log.desc.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-[var(--color-primary-500)]/10 text-[var(--color-primary-500)] rounded-lg border border-[var(--color-primary-500)]/20 shadow-sm">
            <Wrench size={20} strokeWidth={2.5} />
          </div>
          <div>
            <h1 className="text-xl font-semibold font-display text-[var(--color-textPrimary)] tracking-tight">Repair & Maintenance</h1>
            <p className="text-xs font-semibold text-[var(--color-textSecondary)] mt-0.5">Log service intervals, breakdown records, and mechanical expenses</p>
          </div>
        </div>
        <button 
          onClick={() => setShowLogModal(true)} 
          className="btn-primary"
        >
          <Plus size={16} strokeWidth={3} /> Log Maintenance
        </button>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="glass-panel p-5 relative group overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-[var(--color-primary-500)]/0 to-[var(--color-primary-500)]/0 group-hover:from-[var(--color-primary-500)]/5 transition-colors duration-500"></div>
          <div className="relative z-10 flex justify-between items-start mb-4">
            <p className="text-xs font-semibold font-display text-[var(--color-textSecondary)] font-semibold text-xs">Total Maintenance Spend</p>
            <div className="p-2 rounded-lg border border-[var(--color-borderLight)] bg-[var(--color-surface)] shadow-sm text-emerald-400">
              <DollarSign size={18} strokeWidth={2.5} />
            </div>
          </div>
          <div className="relative z-10 flex items-baseline gap-2">
            <h3 className="text-2xl font-semibold font-display text-[var(--color-textPrimary)] tracking-tighter">
              LKR {totalSpend.toLocaleString()}
            </h3>
          </div>
        </div>

        <div className="glass-panel p-5 relative group overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-[var(--color-primary-500)]/0 to-[var(--color-primary-500)]/0 group-hover:from-[var(--color-primary-500)]/5 transition-colors duration-500"></div>
          <div className="relative z-10 flex justify-between items-start mb-4">
            <p className="text-xs font-semibold font-display text-[var(--color-textSecondary)] font-semibold text-xs">Active Issues / Repairs</p>
            <div className="p-2 rounded-lg border border-[var(--color-borderLight)] bg-[var(--color-surface)] shadow-sm text-rose-500 bg-rose-500/10 border-rose-500/20">
              <AlertOctagon size={18} strokeWidth={2.5} />
            </div>
          </div>
          <div className="relative z-10 flex items-baseline gap-2">
            <h3 className="text-2xl font-semibold font-display text-[var(--color-textPrimary)] tracking-tighter">
              {activeBreakdowns}
            </h3>
            <span className="text-xs font-semibold text-[var(--color-textSecondary)]">unresolved issues</span>
          </div>
        </div>

        <div className="glass-panel p-5 relative group overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-[var(--color-primary-500)]/0 to-[var(--color-primary-500)]/0 group-hover:from-[var(--color-primary-500)]/5 transition-colors duration-500"></div>
          <div className="relative z-10 flex justify-between items-start mb-4">
            <p className="text-xs font-semibold font-display text-[var(--color-textSecondary)] font-semibold text-xs">Scheduled Tasks</p>
            <div className="p-2 rounded-lg border border-[var(--color-borderLight)] bg-[var(--color-surface)] shadow-sm text-sky-400">
              <Clock size={18} strokeWidth={2.5} />
            </div>
          </div>
          <div className="relative z-10 flex items-baseline gap-2">
            <h3 className="text-2xl font-semibold font-display text-[var(--color-textPrimary)] tracking-tighter">
              {scheduledCount}
            </h3>
            <span className="text-xs font-semibold text-[var(--color-textSecondary)]">upcoming services</span>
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
              placeholder="Search maintenance logs..." 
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
                <th className="py-3 px-4 text-xs font-semibold font-display text-[var(--color-textSecondary)] font-semibold text-xs w-48">Equipment</th>
                <th className="py-3 px-4 text-xs font-semibold font-display text-[var(--color-textSecondary)] font-semibold text-xs w-36">Type</th>
                <th className="py-3 px-4 text-xs font-semibold font-display text-[var(--color-textSecondary)] font-semibold text-xs w-28 whitespace-nowrap">Log Date</th>
                <th className="py-3 px-4 text-xs font-semibold font-display text-[var(--color-textSecondary)] font-semibold text-xs w-32">Meter Reading</th>
                <th className="py-3 px-4 text-xs font-semibold font-display text-[var(--color-textSecondary)] font-semibold text-xs w-32 text-right">Cost (LKR)</th>
                <th className="py-3 px-4 text-xs font-semibold font-display text-[var(--color-textSecondary)] font-semibold text-xs w-32">Status</th>
                <th className="py-3 px-4 text-xs font-semibold font-display text-[var(--color-textSecondary)] font-semibold text-xs">Description</th>
              </tr>
            </thead>
            <tbody>
              {filteredLogs.length === 0 ? (
                <tr>
                  <td colSpan="8" className="py-8 text-center text-[var(--color-textSecondary)] font-semibold">
                    No maintenance records found matching the query.
                  </td>
                </tr>
              ) : (
                filteredLogs.map(log => (
                  <tr key={log.id} className="group hover:bg-[var(--color-surface-hover)] transition-colors">
                    <td className="py-3 px-4 font-semibold font-display text-[var(--color-textPrimary)]">
                      {log.rr_id}
                    </td>
                    <td className="py-3 px-4 font-semibold text-[var(--color-textPrimary)]">
                      {log.name}
                    </td>
                    <td className="py-3 px-4">
                      <span className="font-semibold text-[var(--color-textPrimary)]">
                        {log.type}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-semibold text-[var(--color-textSecondary)] whitespace-nowrap">
                      {log.date}
                    </td>
                    <td className="py-3 px-4 font-semibold text-[var(--color-textSecondary)]">
                      {log.meter}
                    </td>
                    <td className="py-3 px-4 text-right font-semibold text-[var(--color-textPrimary)]">
                      LKR {log.cost.toLocaleString()}
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex flex-col gap-1">
                        {log.isBreakdown ? (
                          <select 
                            value={log.status}
                            onChange={(e) => updateBreakdownStatus(log.id, e.target.value)}
                            className={`glass-input h-8 px-2 py-1 text-xs font-bold w-max ${
                              log.status === 'Resolved' ? 'text-emerald-400 border-emerald-500/20' :
                              log.status === 'Parts Allocated' ? 'text-sky-400 border-sky-500/20' :
                              log.status === 'In Progress' ? 'text-orange-400 border-orange-500/20' :
                              'text-rose-400 border-rose-500/20'
                            }`}
                          >
                            <option value="Reported">Reported</option>
                            <option value="In Progress">In Progress</option>
                            <option value="Parts Allocated">Parts Allocated</option>
                            <option value="Resolved">Resolved</option>
                          </select>
                        ) : (
                          <StatusBadge status={log.status} />
                        )}
                        {log.spares && log.spares.length > 0 && (
                          <span className="inline-flex items-center gap-1 text-[9px] font-bold text-sky-500 bg-sky-500/10 border border-sky-500/20 px-1.5 py-0.5 rounded w-max">
                            <Package size={10} /> {log.spares.length} Spares
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-[var(--color-textSecondary)] font-medium max-w-xs" title={log.desc}>
                      <div className="truncate">{log.desc}</div>
                      {log.isBreakdown && (
                        <div className="flex gap-2 mt-2">
                          <button 
                            onClick={() => setSelectedBreakdownForView(log.originalBreakdown)}
                            className="text-[10px] font-bold bg-sky-500/10 text-sky-500 px-2 py-1 rounded hover:bg-sky-500/20 transition shadow-sm w-max"
                          >
                            View Details
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Log Maintenance Draggable Modal */}
      <AnimatePresence>
        {showLogModal && (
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
                  <Wrench size={14} className="text-[var(--color-primary-500)]" strokeWidth={2.5} />
                  <span className="text-xs font-semibold text-[var(--color-textPrimary)] tracking-wide">Log New Maintenance Activity</span>
                </div>
                <button onClick={() => setShowLogModal(false)} className="px-4 py-1.5 text-[var(--color-textSecondary)] hover:bg-[#e81123] hover:text-white transition-colors cursor-pointer">
                  <X size={12} strokeWidth={2.5} />
                </button>
              </div>

              <form onSubmit={handleLogSubmit} className="p-5 space-y-4">
                {/* Equipment Selection - Full Width */}
                <div>
                  <label className="form-label text-[var(--color-textPrimary)]">Equipment</label>
                  <div className="mt-1">
                    <SearchableCombobox 
                      options={fleetDropdown}
                      selectedValue={newLog.rr_id}
                      onChange={val => setNewLog({...newLog, rr_id: val})}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="form-label text-[var(--color-textPrimary)]">Maintenance Type</label>
                    <select 
                      className="glass-input mt-1"
                      value={newLog.type}
                      onChange={e => setNewLog({...newLog, type: e.target.value})}
                    >
                      <option>Scheduled Service</option>
                      <option>Major Repair</option>
                      <option>Breakdown</option>
                      <option>Tire Replacement</option>
                      <option>Oil Change</option>
                      <option>Engine Overhaul</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="form-label text-[var(--color-textPrimary)]">Log Date</label>
                    <div className="relative">
                      <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-textSecondary)]" size={14} />
                      <input 
                        type="date" 
                        required
                        className="glass-input pl-9 text-xs"
                        value={newLog.date}
                        onChange={e => setNewLog({...newLog, date: e.target.value})}
                      />
                    </div>
                  </div>
                  <div>
                    <label className="form-label text-[var(--color-textPrimary)]">Meter Value</label>
                    <div className="relative">
                      <input 
                        type="number" 
                        placeholder={
                          newLog.rr_id === 'RR-1002' ? 'e.g. 2800' : 'e.g. 45000'
                        }
                        className="glass-input pr-12"
                        value={newLog.meterValue}
                        onChange={e => setNewLog({...newLog, meterValue: e.target.value})}
                      />
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-[var(--color-textSecondary)] uppercase">
                        {newLog.rr_id === 'RR-1002' ? 'Hrs' : 'Km'}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="form-label text-[var(--color-textPrimary)]">Labor & Misc Cost (LKR)</label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-[var(--color-textSecondary)]">LKR</span>
                      <input 
                        type="number" 
                        min="0"
                        placeholder="0"
                        className="glass-input pl-12"
                        value={newLog.laborCost}
                        onChange={e => setNewLog({...newLog, laborCost: e.target.value})}
                      />
                    </div>
                  </div>
                  <div>
                    <label className="form-label text-[var(--color-textPrimary)]">Current Status</label>
                    <select 
                      className="glass-input"
                      value={newLog.status}
                      onChange={e => setNewLog({...newLog, status: e.target.value})}
                    >
                      <option>Scheduled</option>
                      <option>In Progress</option>
                      <option>Completed</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="form-label text-[var(--color-textPrimary)]">Description / Actions Taken</label>
                  <textarea 
                    rows="3"
                    className="glass-input resize-none py-2"
                    placeholder="Enter detailed diagnostics, replaced parts, or comments..."
                    value={newLog.desc}
                    onChange={e => setNewLog({...newLog, desc: e.target.value})}
                  />
                </div>

                <div className="pt-2 flex justify-end gap-3">
                  <button 
                    type="button" 
                    onClick={() => setShowLogModal(false)}
                    className="btn-secondary py-1.5 px-4"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit" 
                    className="btn-primary py-1.5 px-4"
                  >
                    Log Activity
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {selectedBreakdownForView && (
          <BreakdownViewModal 
            bd={selectedBreakdownForView} 
            onClose={() => setSelectedBreakdownForView(null)} 
          />
        )}
      </AnimatePresence>
    </div>
  );
}

export const BreakdownViewModal = ({ bd, onClose }) => {
  const partsCost = bd.spares ? bd.spares.reduce((acc, sp) => acc + ((Number(sp.qty) || 0) * (Number(sp.unitCost) || 0)), 0) : 0;
  const totalCost = partsCost + (Number(bd.laborCost) || 0);

  return (
    <div className="modal-backdrop z-[60] print:bg-white print:p-0" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <motion.div
        drag
        dragMomentum={false}
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 15 }}
        className="print-area bg-[var(--color-background)] print:bg-white print:shadow-none border border-[var(--color-borderLight)] print:border-none shadow-2xl rounded-xl w-full max-w-2xl overflow-hidden flex flex-col"
      >
        <div className="flex justify-between items-center bg-[var(--color-surface)] print:bg-white border-b border-[var(--color-borderLight)] print:border-b-2 print:border-black px-6 py-4 cursor-move">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center print:border-none print:bg-transparent">
              <AlertTriangle size={24} className="text-rose-500 print:text-black" />
            </div>
            <div>
              <h2 className="text-lg font-bold font-display text-[var(--color-textPrimary)] print:text-black tracking-tight">Breakdown Service Report</h2>
              <p className="text-xs font-semibold text-[var(--color-textSecondary)] mt-0.5 print:text-gray-600">{bd.rr_id} | Report Generated on {new Date().toLocaleDateString()}</p>
            </div>
          </div>
          <div className="flex items-center gap-2 print:hidden">
            <button onClick={() => window.print()} className="p-2 text-[var(--color-textSecondary)] hover:bg-sky-500/10 hover:text-sky-500 rounded-lg transition-colors shadow-sm bg-white/50 border border-white/20">
              <Printer size={16} />
            </button>
            <button onClick={onClose} className="p-2 text-[var(--color-textSecondary)] hover:bg-rose-500 hover:text-white rounded-lg transition-colors bg-white/50 border border-white/20">
              <X size={16} />
            </button>
          </div>
        </div>
        
        <div className="p-6 space-y-5 print:p-2 print:text-black">
          {/* Equipment Info */}
          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 bg-[var(--color-surface)] print:bg-white border border-[var(--color-borderLight)] print:border-gray-300 rounded-lg shadow-sm">
              <span className="text-[10px] font-bold uppercase text-[var(--color-textSecondary)] print:text-gray-500 tracking-wider">Equipment</span>
              <p className="text-sm font-bold text-[var(--color-textPrimary)] print:text-black mt-1">{bd.name}</p>
            </div>
            <div className="p-4 bg-[var(--color-surface)] print:bg-white border border-[var(--color-borderLight)] print:border-gray-300 rounded-lg shadow-sm">
              <span className="text-[10px] font-bold uppercase text-[var(--color-textSecondary)] print:text-gray-500 tracking-wider">Status</span>
              <p className="text-sm font-bold text-rose-500 print:text-black mt-1 uppercase tracking-wide">{bd.status || 'Reported'}</p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="p-4 bg-[var(--color-surface)] print:bg-white border border-[var(--color-borderLight)] print:border-gray-300 rounded-lg shadow-sm">
              <span className="text-[10px] font-bold uppercase text-[var(--color-textSecondary)] print:text-gray-500 tracking-wider">Incident Date</span>
              <p className="text-sm font-bold text-[var(--color-textPrimary)] print:text-black mt-1">{bd.date}</p>
            </div>
            <div className="p-4 bg-[var(--color-surface)] print:bg-white border border-[var(--color-borderLight)] print:border-gray-300 rounded-lg shadow-sm">
              <span className="text-[10px] font-bold uppercase text-[var(--color-textSecondary)] print:text-gray-500 tracking-wider">Meter Reading</span>
              <p className="text-sm font-bold text-[var(--color-textPrimary)] print:text-black mt-1">{bd.meter || 'N/A'}</p>
            </div>
            <div className="p-4 bg-[var(--color-surface)] print:bg-white border border-[var(--color-borderLight)] print:border-gray-300 rounded-lg shadow-sm">
              <span className="text-[10px] font-bold uppercase text-[var(--color-textSecondary)] print:text-gray-500 tracking-wider">Issue Category</span>
              <p className="text-sm font-bold text-[var(--color-textPrimary)] print:text-black mt-1">{bd.issue_type || 'Unspecified'}</p>
            </div>
          </div>

          <div className="p-4 bg-[var(--color-surface)] print:bg-white border border-[var(--color-borderLight)] print:border-gray-300 rounded-lg shadow-sm">
            <span className="text-[10px] font-bold uppercase text-[var(--color-textSecondary)] print:text-gray-500 tracking-wider">Technician Notes / Description</span>
            <p className="text-sm text-[var(--color-textPrimary)] print:text-black mt-2 font-medium leading-relaxed bg-[var(--color-background)] print:bg-transparent p-3 rounded">{bd.notes || 'No extra notes provided.'}</p>
          </div>

          {bd.spares && bd.spares.length > 0 && (
            <div className="p-4 bg-sky-500/5 print:bg-white border border-sky-500/20 print:border-gray-300 rounded-lg shadow-sm">
              <span className="text-xs font-bold uppercase text-sky-600 print:text-black flex items-center gap-2 mb-3 tracking-wider">
                <Package size={14} /> Parts Requisition
              </span>
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[var(--color-borderLight)] print:border-gray-300 text-[10px] uppercase text-[var(--color-textSecondary)] print:text-gray-500">
                    <th className="py-2 font-bold">Part Description</th>
                    <th className="py-2 font-bold text-center">Qty</th>
                    <th className="py-2 font-bold text-right">Unit Price</th>
                    <th className="py-2 font-bold text-right">Total</th>
                  </tr>
                </thead>
                <tbody className="text-sm font-semibold text-[var(--color-textPrimary)] print:text-black">
                  {bd.spares.map((spare, idx) => (
                    <tr key={idx} className="border-b border-[var(--color-borderLight)]/50 print:border-gray-200">
                      <td className="py-2.5">{spare.name}</td>
                      <td className="py-2.5 text-center text-sky-600 print:text-black">{spare.qty}</td>
                      <td className="py-2.5 text-right font-medium opacity-80">LKR {(Number(spare.unitCost) || 0).toLocaleString()}</td>
                      <td className="py-2.5 text-right">LKR {((Number(spare.qty) || 0) * (Number(spare.unitCost) || 0)).toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Financial Summary */}
          <div className="flex justify-end pt-2">
            <div className="w-1/2 bg-[var(--color-surface)] print:bg-white p-4 rounded-lg border border-[var(--color-borderLight)] print:border-gray-300 shadow-sm">
              <div className="flex justify-between items-center text-xs font-bold text-[var(--color-textSecondary)] print:text-gray-500 mb-2">
                <span>Parts Cost</span>
                <span>LKR {partsCost.toLocaleString()}</span>
              </div>
              <div className="flex justify-between items-center text-xs font-bold text-[var(--color-textSecondary)] print:text-gray-500 mb-3 pb-3 border-b border-[var(--color-borderLight)] print:border-gray-300">
                <span>Labor & Misc</span>
                <span>LKR {(Number(bd.laborCost) || 0).toLocaleString()}</span>
              </div>
              <div className="flex justify-between items-center text-base font-bold font-display text-[var(--color-primary-500)] print:text-black">
                <span>Total Repair Cost</span>
                <span>LKR {totalCost.toLocaleString()}</span>
              </div>
            </div>
          </div>

          <div className="hidden print:block mt-16 pt-8 border-t border-gray-300 text-sm font-bold w-full">
            <div className="flex justify-between">
              <div className="text-center w-48 border-t border-black pt-2">Technician Signature</div>
              <div className="text-center w-48 border-t border-black pt-2">Manager Approval</div>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
