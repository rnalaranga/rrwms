import { useState, useEffect } from 'react';
import { Package, Plus, Search, Trash2, CheckCircle2, Wrench, ArrowRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function Purchasing() {
  const [requests, setRequests] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedReq, setSelectedReq] = useState(null);
  const [spares, setSpares] = useState([]);

  useEffect(() => {
    loadRequests();
    window.addEventListener('storage', loadRequests);
    return () => window.removeEventListener('storage', loadRequests);
  }, []);

  const loadRequests = () => {
    try {
      const bLogsRaw = JSON.parse(localStorage.getItem('breakdown_logs') || '[]');
      const mLogsRaw = JSON.parse(localStorage.getItem('maintenance_logs') || '[]');
      
      const bLogs = Array.isArray(bLogsRaw) ? bLogsRaw : [];
      const mLogs = Array.isArray(mLogsRaw) ? mLogsRaw : [];
      
      const combined = [
        ...bLogs.map(b => ({ ...b, source: 'breakdown', isBreakdown: true })),
        ...mLogs.map(m => ({ ...m, source: 'maintenance', isBreakdown: false }))
      ].filter(r => r.status !== 'Completed' && r.status !== 'Resolved');

      setRequests(combined.sort((a, b) => new Date(b.date) - new Date(a.date)));
    } catch (e) {
      console.error(e);
    }
  };

  const handleSelect = (req) => {
    setSelectedReq(req);
    setSpares(req.spares || []);
  };

  const addSpareRow = () => setSpares([...spares, { id: Date.now(), name: '', qty: 1, unitCost: '' }]);
  const updateSpare = (id, field, val) => setSpares(spares.map(s => s.id === id ? { ...s, [field]: val } : s));
  const removeSpare = (id) => setSpares(spares.filter(s => s.id !== id));

  const handleSaveSpares = () => {
    if (!selectedReq) return;

    const sourceKey = selectedReq.source === 'breakdown' ? 'breakdown_logs' : 'maintenance_logs';
    const logs = JSON.parse(localStorage.getItem(sourceKey) || '[]');
    
    const updatedLogs = logs.map(log => {
      if (log.id === selectedReq.id) {
        return {
          ...log,
          spares: [...spares],
          status: 'Parts Allocated'
        };
      }
      return log;
    });

    localStorage.setItem(sourceKey, JSON.stringify(updatedLogs));
    
    // Refresh
    loadRequests();
    setSelectedReq(null);
    setSpares([]);
  };

  const filtered = requests.filter(r => 
    r.rr_id?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    r.name?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-semibold font-display text-[var(--color-textPrimary)] tracking-tight">Purchasing & Inventory</h1>
          <p className="text-sm font-semibold text-[var(--color-textSecondary)] mt-0.5">Allocate spare parts for pending repairs</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Col: Pending Requests */}
        <div className="lg:col-span-1 glass-panel h-[calc(100vh-140px)] flex flex-col">
          <div className="p-4 border-b border-[var(--color-borderLight)] bg-[var(--color-surface)]/20">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-textSecondary)] opacity-70" size={16} />
              <input 
                type="text" 
                placeholder="Search requests..." 
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="glass-input pl-9 w-full"
              />
            </div>
          </div>
          <div className="flex-1 overflow-y-auto p-3 space-y-2">
            {filtered.length === 0 ? (
              <div className="text-center py-10 text-[var(--color-textSecondary)] text-sm">No pending parts requests.</div>
            ) : (
              filtered.map(req => (
                <div 
                  key={req.id}
                  onClick={() => handleSelect(req)}
                  className={`p-3 rounded-lg border cursor-pointer transition-all ${
                    selectedReq?.id === req.id 
                      ? 'bg-[var(--color-primary-500)]/10 border-[var(--color-primary-500)]/30' 
                      : 'bg-[var(--color-surface)] border-[var(--color-borderLight)] hover:border-[var(--color-primary-500)]/20'
                  }`}
                >
                  <div className="flex justify-between items-start mb-1">
                    <span className="text-xs font-bold font-display text-[var(--color-textPrimary)]">{req.rr_id}</span>
                    <span className={`text-[9px] px-1.5 py-0.5 rounded font-bold border ${
                      req.status === 'Parts Allocated' ? 'bg-sky-500/10 text-sky-500 border-sky-500/20' : 'bg-orange-500/10 text-orange-500 border-orange-500/20'
                    }`}>{req.status || 'Pending'}</span>
                  </div>
                  <div className="text-xs font-semibold text-[var(--color-textSecondary)] truncate">{req.name || req.equipment}</div>
                  <div className="text-[10px] text-[var(--color-textSecondary)] mt-1.5 line-clamp-2">
                    {req.isBreakdown ? `Issue: ${req.issue_type} - ${req.notes || ''}` : req.desc}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Right Col: Spare Parts Allocation */}
        <div className="lg:col-span-2 glass-panel h-[calc(100vh-140px)] flex flex-col">
          {selectedReq ? (
            <>
              <div className="p-5 border-b border-[var(--color-borderLight)]">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[var(--color-primary-500)]/10 flex items-center justify-center text-[var(--color-primary-500)]">
                    <Wrench size={20} />
                  </div>
                  <div>
                    <h2 className="text-lg font-bold font-display text-[var(--color-textPrimary)]">{selectedReq.rr_id} - {selectedReq.name || selectedReq.equipment}</h2>
                    <p className="text-xs text-[var(--color-textSecondary)]">{selectedReq.isBreakdown ? 'Breakdown Report' : 'Scheduled Maintenance'}</p>
                  </div>
                </div>
              </div>
              
              <div className="flex-1 overflow-y-auto p-5">
                <div className="mb-6 p-4 rounded-lg bg-[var(--color-surface)] border border-[var(--color-borderLight)]">
                  <h3 className="text-xs font-bold text-[var(--color-textSecondary)] mb-2 uppercase tracking-wide">Issue Details</h3>
                  <p className="text-sm text-[var(--color-textPrimary)]">
                    {selectedReq.isBreakdown ? `Issue: ${selectedReq.issue_type} - ${selectedReq.notes || 'No description'}` : selectedReq.desc}
                  </p>
                </div>

                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-bold text-[var(--color-textPrimary)] flex items-center gap-2">
                    <Package size={16} className="text-[var(--color-primary-500)]" /> 
                    Allocate Spare Parts
                  </h3>
                  <button 
                    onClick={addSpareRow} 
                    className="text-xs font-bold text-[var(--color-primary-600)] bg-[var(--color-primary-50)] px-3 py-1.5 rounded hover:bg-[var(--color-primary-100)] flex items-center gap-1 transition dark:bg-[var(--color-primary-500)]/20 dark:text-[var(--color-primary-400)]"
                  >
                    <Plus size={14} /> Add Part
                  </button>
                </div>

                {spares.length === 0 ? (
                  <div className="text-center py-10 border border-dashed border-[var(--color-borderLight)] rounded-lg text-[var(--color-textSecondary)]">
                    <Package size={32} className="mx-auto mb-3 opacity-20" />
                    <p className="text-sm font-medium">No spare parts allocated yet.</p>
                    <p className="text-xs mt-1">Click 'Add Part' if materials are required for this repair.</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="flex gap-2 px-2 text-[10px] font-bold text-[var(--color-textSecondary)] uppercase tracking-wide">
                      <div className="flex-1">Part Name / No.</div>
                      <div className="w-20 text-center">Qty</div>
                      <div className="w-28 text-right">Unit Cost (LKR)</div>
                      <div className="w-8"></div>
                    </div>
                    {spares.map((sp, idx) => (
                      <div key={sp.id} className="flex gap-2 items-center">
                        <input 
                          type="text" placeholder="e.g. Oil Filter" 
                          className="glass-input h-9 text-sm flex-1"
                          value={sp.name} onChange={e => updateSpare(sp.id, 'name', e.target.value)}
                        />
                        <input 
                          type="number" placeholder="Qty" min="1" 
                          className="glass-input h-9 text-sm w-20 text-center"
                          value={sp.qty} onChange={e => updateSpare(sp.id, 'qty', e.target.value)}
                        />
                        <input 
                          type="number" placeholder="Cost" min="0" 
                          className="glass-input h-9 text-sm w-28 text-right"
                          value={sp.unitCost} onChange={e => updateSpare(sp.id, 'unitCost', e.target.value)}
                        />
                        <button onClick={() => removeSpare(sp.id)} className="w-8 h-9 flex items-center justify-center text-[var(--color-textSecondary)] hover:text-rose-500 transition hover:bg-rose-500/10 rounded">
                          <Trash2 size={16} />
                        </button>
                      </div>
                    ))}
                    
                    <div className="flex justify-end pt-4 mt-4 border-t border-[var(--color-borderLight)]">
                      <div className="text-right">
                        <span className="text-xs text-[var(--color-textSecondary)] font-medium">Total Parts Cost</span>
                        <div className="text-lg font-bold font-display text-[var(--color-textPrimary)]">
                          LKR {spares.reduce((acc, sp) => acc + ((Number(sp.qty) || 0) * (Number(sp.unitCost) || 0)), 0).toLocaleString()}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
              
              <div className="p-4 border-t border-[var(--color-borderLight)] bg-[var(--color-surface)]/20 flex justify-end">
                <button 
                  onClick={handleSaveSpares}
                  className="btn-primary flex items-center gap-2"
                >
                  <CheckCircle2 size={16} />
                  Confirm Allocation & Send to Maintenance
                </button>
              </div>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-[var(--color-textSecondary)]">
              <Package size={48} className="mb-4 opacity-20" />
              <p className="text-sm font-medium">Select a request from the left to allocate parts.</p>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
