import re

with open('src/pages/EquipmentProfile.jsx', 'r') as f:
    content = f.read()

# 1. Add imports
content = content.replace(
    "import { motion, AnimatePresence } from 'framer-motion';",
    "import { motion, AnimatePresence } from 'framer-motion';\nimport { BreakdownViewModal } from './Maintenance';\nimport { Wrench, Droplet, DollarSign, MapPin } from 'lucide-react';"
)

# 2. Add state for tabs, logs, and selected items
state_injections = """
  const [activeTab, setActiveTab] = useState('transfers'); // 'transfers', 'maintenance', 'fuel'
  const [serviceLogs, setServiceLogs] = useState([]);
  const [fuelLogs, setFuelLogs] = useState([]);
  const [selectedBreakdown, setSelectedBreakdown] = useState(null);
  const [selectedFuel, setSelectedFuel] = useState(null);

  useEffect(() => {
    // Load Service & Repairs (Maintenance + Breakdowns)
    const storedMaintRaw = JSON.parse(localStorage.getItem('maintenance_logs') || '[]');
    const storedBreakdownsRaw = JSON.parse(localStorage.getItem('breakdown_logs') || '[]');
    const storedMaint = Array.isArray(storedMaintRaw) ? storedMaintRaw : [];
    const storedBreakdowns = Array.isArray(storedBreakdownsRaw) ? storedBreakdownsRaw : [];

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

    const combined = [...storedMaint, ...mappedBreakdowns]
      .filter(log => log.rr_id === id)
      .sort((a, b) => new Date(b.date) - new Date(a.date));
    setServiceLogs(combined);

    // Load Fuel Logs
    const meterLogsRaw = JSON.parse(localStorage.getItem('meter_logs') || '[]');
    const meterLogs = Array.isArray(meterLogsRaw) ? meterLogsRaw : [];
    
    let allFuel = [];
    meterLogs.filter(log => log.rr_id === id).forEach(log => {
      if (log.fuel_records && log.fuel_records.length > 0) {
        log.fuel_records.forEach(fr => {
          allFuel.push({
            ...fr,
            date: log.date,
            site: log.site,
            log_id: log.id,
            parent_log: log
          });
        });
      }
    });
    allFuel.sort((a, b) => new Date(b.date) - new Date(a.date));
    setFuelLogs(allFuel);
  }, [id]);

"""
content = content.replace(
    "const [uploadData, setUploadData] = useState({",
    state_injections + "  const [uploadData, setUploadData] = useState({"
)

# 3. Restructure the layout. 
# We have `<div className="md:col-span-2 space-y-6">` that wraps both Documents and Transfer History.
# We will split it so Documents is in `md:col-span-2`, and below the grid, we have the new Tabs.

tab_ui = """
      {/* History Tabs Section */}
      <div className="glass-panel mt-6">
        <div className="flex items-center gap-4 border-b border-[var(--color-borderLight)] px-2 bg-[var(--color-surface)]/20">
          <button 
            onClick={() => setActiveTab('transfers')}
            className={`px-4 py-4 text-sm font-bold font-display uppercase tracking-wide border-b-2 transition-colors ${activeTab === 'transfers' ? 'border-[var(--color-primary-500)] text-[var(--color-primary-500)]' : 'border-transparent text-[var(--color-textSecondary)] hover:text-[var(--color-textPrimary)]'}`}
          >
            Deployments
          </button>
          <button 
            onClick={() => setActiveTab('maintenance')}
            className={`px-4 py-4 text-sm font-bold font-display uppercase tracking-wide border-b-2 transition-colors ${activeTab === 'maintenance' ? 'border-[var(--color-primary-500)] text-[var(--color-primary-500)]' : 'border-transparent text-[var(--color-textSecondary)] hover:text-[var(--color-textPrimary)]'}`}
          >
            Service & Repairs
          </button>
          <button 
            onClick={() => setActiveTab('fuel')}
            className={`px-4 py-4 text-sm font-bold font-display uppercase tracking-wide border-b-2 transition-colors ${activeTab === 'fuel' ? 'border-[var(--color-primary-500)] text-[var(--color-primary-500)]' : 'border-transparent text-[var(--color-textSecondary)] hover:text-[var(--color-textPrimary)]'}`}
          >
            Fuel Logs
          </button>
        </div>

        <div className="p-0">
          {activeTab === 'transfers' && (
            <div className="overflow-x-auto">
              <table className="dense-table text-sm">
                <thead>
                  <tr>
                    <th className="py-3 px-4 text-xs font-semibold font-display text-[var(--color-textSecondary)] w-32 whitespace-nowrap">Date</th>
                    <th className="py-3 px-4 text-xs font-semibold font-display text-[var(--color-textSecondary)]">Project Location</th>
                    <th className="py-3 px-4 text-xs font-semibold font-display text-[var(--color-textSecondary)] w-48">Assigned Driver</th>
                    <th className="py-3 px-4 text-xs font-semibold font-display text-[var(--color-textSecondary)] w-32">Status</th>
                    <th className="py-3 px-4 text-xs font-semibold font-display text-[var(--color-textSecondary)]">Remarks</th>
                  </tr>
                </thead>
                <tbody>
                  {transferHistory.map(log => (
                    <tr key={log.id} className="hover:bg-[var(--color-surface-hover)]/30 transition-colors">
                      <td className="py-3 px-4 font-semibold text-[var(--color-textSecondary)] whitespace-nowrap">{log.date}</td>
                      <td className="py-3 px-4">
                        <div className="font-semibold text-[var(--color-textPrimary)]">{log.project}</div>
                        <div className="text-[10px] text-[var(--color-textSecondary)] font-semibold mt-0.5">{log.location}</div>
                      </td>
                      <td className="py-3 px-4 text-xs font-semibold text-[var(--color-textPrimary)]">{log.driver}</td>
                      <td className="py-3 px-4">
                        <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded border text-[9px] font-bold font-display uppercase ${
                          log.status === 'Working' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
                          log.status === 'Parked' ? 'bg-sky-500/10 text-sky-400 border-sky-500/20' :
                          'bg-orange-500/10 text-orange-400 border-orange-500/20'
                        }`}>
                          {log.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-[var(--color-textSecondary)] font-medium text-xs max-w-xs truncate" title={log.remarks}>{log.remarks}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {activeTab === 'maintenance' && (
             <div className="overflow-x-auto">
              <table className="dense-table text-sm">
                <thead>
                  <tr>
                    <th className="py-3 px-4 text-xs font-semibold font-display text-[var(--color-textSecondary)] w-28 whitespace-nowrap">Date</th>
                    <th className="py-3 px-4 text-xs font-semibold font-display text-[var(--color-textSecondary)] w-36">Type</th>
                    <th className="py-3 px-4 text-xs font-semibold font-display text-[var(--color-textSecondary)] w-32 text-right">Cost (LKR)</th>
                    <th className="py-3 px-4 text-xs font-semibold font-display text-[var(--color-textSecondary)] w-32">Status</th>
                    <th className="py-3 px-4 text-xs font-semibold font-display text-[var(--color-textSecondary)]">Description</th>
                  </tr>
                </thead>
                <tbody>
                  {serviceLogs.length === 0 ? (
                    <tr><td colSpan="5" className="py-8 text-center text-[var(--color-textSecondary)] text-xs font-bold">No service records found.</td></tr>
                  ) : serviceLogs.map(log => (
                    <tr 
                      key={log.id} 
                      className={`hover:bg-[var(--color-surface-hover)] transition-colors ${log.isBreakdown ? 'cursor-pointer' : ''}`}
                      onClick={() => { if(log.isBreakdown) setSelectedBreakdown(log.originalBreakdown) }}
                    >
                      <td className="py-3 px-4 font-semibold text-[var(--color-textSecondary)] whitespace-nowrap">{log.date}</td>
                      <td className="py-3 px-4">
                        <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded border text-[10px] font-bold font-display uppercase ${log.type === 'Breakdown' ? 'bg-rose-500/10 text-rose-500 border-rose-500/20' : 'bg-[var(--color-primary-500)]/10 text-[var(--color-primary-500)] border-[var(--color-primary-500)]/20'}`}>
                          {log.type === 'Breakdown' ? <AlertCircle size={10} /> : <Wrench size={10} />}
                          {log.type}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right font-bold text-[var(--color-textPrimary)]">LKR {log.cost.toLocaleString()}</td>
                      <td className="py-3 px-4 text-xs font-bold font-display uppercase text-[var(--color-textSecondary)]">{log.status}</td>
                      <td className="py-3 px-4 text-[var(--color-textSecondary)] font-medium text-xs max-w-xs truncate">{log.desc}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
             </div>
          )}

          {activeTab === 'fuel' && (
             <div className="overflow-x-auto">
              <table className="dense-table text-sm">
                <thead>
                  <tr>
                    <th className="py-3 px-4 text-xs font-semibold font-display text-[var(--color-textSecondary)] w-28 whitespace-nowrap">Date</th>
                    <th className="py-3 px-4 text-xs font-semibold font-display text-[var(--color-textSecondary)] w-36">Location</th>
                    <th className="py-3 px-4 text-xs font-semibold font-display text-[var(--color-textSecondary)] w-32">Fuel Type</th>
                    <th className="py-3 px-4 text-xs font-semibold font-display text-[var(--color-textSecondary)] w-24 text-right">Liters</th>
                    <th className="py-3 px-4 text-xs font-semibold font-display text-[var(--color-textSecondary)] w-32 text-right">Total (LKR)</th>
                  </tr>
                </thead>
                <tbody>
                  {fuelLogs.length === 0 ? (
                    <tr><td colSpan="5" className="py-8 text-center text-[var(--color-textSecondary)] text-xs font-bold">No fuel records found.</td></tr>
                  ) : fuelLogs.map((log, idx) => (
                    <tr 
                      key={idx} 
                      className="hover:bg-[var(--color-surface-hover)] transition-colors cursor-pointer"
                      onClick={() => setSelectedFuel(log)}
                    >
                      <td className="py-3 px-4 font-semibold text-[var(--color-textSecondary)] whitespace-nowrap">{log.date}</td>
                      <td className="py-3 px-4 font-semibold text-[var(--color-textPrimary)]">{log.site}</td>
                      <td className="py-3 px-4 text-xs font-bold text-[var(--color-textSecondary)]">
                        <span className="flex items-center gap-1"><Droplet size={12} className="text-orange-500"/> {log.fuel_type}</span>
                      </td>
                      <td className="py-3 px-4 text-right font-bold text-[var(--color-textPrimary)]">{log.liters} L</td>
                      <td className="py-3 px-4 text-right font-bold text-[var(--color-textPrimary)]">LKR {log.total_cost.toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
             </div>
          )}
        </div>
      </div>
"""

# Replace the Transfer History Panel with the tab_ui, and close the grid div above it.
transfer_start = content.find('{/* Transfer History Panel */}')
transfer_end = content.find('</div>\n        </div>\n      </div>', transfer_start)

content = content[:transfer_start] + "</div>\n      </div>\n\n" + tab_ui + content[transfer_end + 32:]

# Add Modals
modals = """
      <AnimatePresence>
        {selectedBreakdown && (
          <BreakdownViewModal 
            bd={selectedBreakdown} 
            onClose={() => setSelectedBreakdown(null)} 
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {selectedFuel && (
          <div className="modal-backdrop z-[60]" onClick={(e) => { if (e.target === e.currentTarget) setSelectedFuel(null); }}>
            <motion.div
              drag dragMomentum={false}
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="bg-[var(--color-background)] border border-[var(--color-borderLight)] shadow-2xl rounded-xl w-full max-w-sm overflow-hidden flex flex-col"
            >
              <div className="flex justify-between items-center bg-[var(--color-surface)] border-b border-[var(--color-borderLight)] px-5 py-3 cursor-move">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-orange-500/10 border border-orange-500/20 flex items-center justify-center">
                    <Droplet size={16} className="text-orange-500" />
                  </div>
                  <div>
                    <h2 className="text-sm font-bold font-display text-[var(--color-textPrimary)]">Fuel Pumping Receipt</h2>
                    <p className="text-[10px] text-[var(--color-textSecondary)] font-semibold mt-0.5">{equipment.rr_id} • {selectedFuel.date}</p>
                  </div>
                </div>
                <button onClick={() => setSelectedFuel(null)} className="p-1.5 text-[var(--color-textSecondary)] hover:bg-rose-500 hover:text-white rounded-md transition-colors">
                  <X size={14} />
                </button>
              </div>
              <div className="p-5 space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 bg-[var(--color-surface)] border border-[var(--color-borderLight)] rounded-lg">
                    <span className="text-[9px] font-bold uppercase text-[var(--color-textSecondary)] tracking-wider">Site / Project</span>
                    <p className="text-xs font-bold text-[var(--color-textPrimary)] mt-0.5 flex items-center gap-1"><MapPin size={12} className="text-[var(--color-primary-500)]"/> {selectedFuel.site}</p>
                  </div>
                  <div className="p-3 bg-[var(--color-surface)] border border-[var(--color-borderLight)] rounded-lg">
                    <span className="text-[9px] font-bold uppercase text-[var(--color-textSecondary)] tracking-wider">Meter Reading</span>
                    <p className="text-xs font-bold text-[var(--color-textPrimary)] mt-0.5">{selectedFuel.meter_reading || 'N/A'}</p>
                  </div>
                  <div className="p-3 bg-[var(--color-surface)] border border-[var(--color-borderLight)] rounded-lg">
                    <span className="text-[9px] font-bold uppercase text-[var(--color-textSecondary)] tracking-wider">Fuel Type</span>
                    <p className="text-xs font-bold text-[var(--color-textPrimary)] mt-0.5">{selectedFuel.fuel_type}</p>
                  </div>
                  <div className="p-3 bg-[var(--color-surface)] border border-[var(--color-borderLight)] rounded-lg">
                    <span className="text-[9px] font-bold uppercase text-[var(--color-textSecondary)] tracking-wider">Supplier / Station</span>
                    <p className="text-xs font-bold text-[var(--color-textPrimary)] mt-0.5">{selectedFuel.supplier || 'Internal Bowser'}</p>
                  </div>
                </div>
                <div className="mt-4 p-4 bg-[var(--color-surface)] border border-[var(--color-borderLight)] rounded-lg shadow-sm">
                  <div className="flex justify-between items-center text-xs font-bold text-[var(--color-textSecondary)] mb-2">
                    <span>Pumped Liters</span>
                    <span className="text-[var(--color-textPrimary)]">{selectedFuel.liters} L</span>
                  </div>
                  <div className="flex justify-between items-center text-xs font-bold text-[var(--color-textSecondary)] mb-3 pb-3 border-b border-[var(--color-borderLight)]">
                    <span>Rate per Liter</span>
                    <span className="text-[var(--color-textPrimary)]">LKR {selectedFuel.cost_per_liter.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between items-center text-sm font-bold font-display text-[var(--color-primary-500)]">
                    <span>Total Cost</span>
                    <span>LKR {selectedFuel.total_cost.toLocaleString()}</span>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
"""

content = content.replace(
    "</AnimatePresence>\n    </div>",
    "</AnimatePresence>\n" + modals + "\n    </div>"
)

with open('src/pages/EquipmentProfile.jsx', 'w') as f:
    f.write(content)

print("Updated EquipmentProfile.jsx successfully")
