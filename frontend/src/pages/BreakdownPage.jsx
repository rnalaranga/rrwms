import React, { useState, useEffect } from 'react';
import { Wrench, Plus, Trash2, Save, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const BREAKDOWN_KEY = 'breakdown_logs';

/**
 * BreakdownModal — inline modal for logging breakdown records for one equipment.
 *
 * Props:
 *   equipId  — the RR ID string, e.g. "RR-1001"
 *   equipName — display name
 *   onClose  — callback to close the modal
 */
const BreakdownModal = ({ equipId, equipName, meterReading, metric, onClose }) => {
  const [breakdowns, setBreakdowns] = useState([]);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem(BREAKDOWN_KEY);
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          setBreakdowns(parsed.filter(r => r.rr_id === equipId));
        }
      } catch (_) {}
    }
    // Prevent body scroll while modal is open
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = ''; };
  }, [equipId]);

  const addRow = () => {
    setBreakdowns(prev => [...prev, {
      id: Date.now(),
      rr_id: equipId,
      name: equipName,
      date: new Date().toISOString().slice(0, 10),
      meter: meterReading && metric ? `${meterReading} ${metric}` : 'N/A',
      issue_type: '',
      notes: '',
      status: 'Reported'
    }]);
  };

  const updateRow = (rowId, field, value) => {
    setBreakdowns(prev => prev.map(r => r.id === rowId ? { ...r, [field]: value } : r));
  };

  const removeRow = rowId => {
    setBreakdowns(prev => prev.filter(r => r.id !== rowId));
  };

  const handleSave = () => {
    const stored = localStorage.getItem(BREAKDOWN_KEY);
    let data = [];
    if (stored) { 
      try { 
        data = JSON.parse(stored); 
        if (!Array.isArray(data)) data = [];
      } catch (_) {} 
    }
    
    // Remove old entries for this equipId
    const otherData = data.filter(r => r.rr_id !== equipId);
    
    // Add current entries
    localStorage.setItem(BREAKDOWN_KEY, JSON.stringify([...otherData, ...breakdowns]));
    setSaved(true);
    setTimeout(() => { setSaved(false); onClose(); }, 900);
  };

  return (
    <div className="modal-backdrop" onClick={e => e.target === e.currentTarget && onClose()}>
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 16 }}
        transition={{ duration: 0.22, ease: [0.4, 0, 0.2, 1] }}
        className="glass-modal w-full max-w-3xl max-h-[90vh] flex flex-col"
        style={{ overflow: 'hidden' }}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--color-borderLight)] bg-primary-500/5">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-primary-500/10 border border-primary-500/20 flex items-center justify-center">
              <Wrench size={16} className="text-primary-600" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[var(--color-textPrimary)] leading-none">
                Breakdown Log
              </h2>
              <p className="text-xs text-[var(--color-textSecondary)] mt-0.5">
                {equipId} — {equipName}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-lg text-[var(--color-textSecondary)] hover:text-[var(--color-textPrimary)] hover:bg-[var(--color-surface-hover)] border border-[var(--color-borderLight)] transition"
          >
            <X size={15} />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-3">
          {breakdowns.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-10 gap-3 text-[var(--color-textSecondary)]">
              <Wrench size={28} className="opacity-20" />
              <p className="text-sm">No breakdown entries yet.</p>
              <button
                type="button"
                onClick={addRow}
                className="mt-1 flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-primary-600 bg-primary-50 border border-primary-200 rounded-lg hover:bg-primary-100 transition dark:bg-primary-500/10 dark:border-primary-500/20 dark:text-primary-300"
              >
                <Plus size={13} /> Add First Entry
              </button>
            </div>
          ) : (
            breakdowns.map((row, idx) => (
              <div
                key={row.id}
                className="relative grid grid-cols-12 gap-3 p-4 rounded-xl border bg-[var(--color-surface)] border-[var(--color-borderLight)]"
              >
                {/* Row number badge */}
                <span className="absolute -top-2.5 -left-2.5 w-6 h-6 rounded-full bg-primary-500 text-white text-[10px] font-bold flex items-center justify-center shadow-sm">
                  {idx + 1}
                </span>

                {/* Date */}
                <div className="col-span-3">
                  <label className="form-label">Date</label>
                  <input
                    type="date"
                    value={row.date}
                    onChange={e => updateRow(row.id, 'date', e.target.value)}
                    className="glass-input h-8 text-xs"
                  />
                </div>

                {/* Description */}
                <div className="col-span-5">
                  <label className="form-label">Description</label>
                  <input
                    type="text"
                    placeholder="Describe the breakdown..."
                    value={row.issue_type || ''}
                    onChange={e => updateRow(row.id, 'issue_type', e.target.value)}
                    className="glass-input h-8 text-xs"
                  />
                </div>

                {/* Notes */}
                <div className="col-span-3">
                  <label className="form-label">Notes</label>
                  <input
                    type="text"
                    placeholder="Extra info..."
                    value={row.notes}
                    onChange={e => updateRow(row.id, 'notes', e.target.value)}
                    className="glass-input h-8 text-xs"
                  />
                </div>

                {/* Remove */}
                <div className="col-span-1 flex items-end">
                  <button
                    type="button"
                    onClick={() => removeRow(row.id)}
                    className="h-8 w-8 flex items-center justify-center rounded-lg text-[var(--color-textSecondary)] hover:text-rose-600 hover:bg-rose-50 border border-[var(--color-borderLight)] transition dark:hover:bg-rose-500/10"
                    title="Remove"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-6 py-4 border-t border-[var(--color-borderLight)] bg-[var(--color-surface)]/30">
          <button
            type="button"
            onClick={addRow}
            className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-primary-600 bg-primary-50 border border-primary-200 rounded-lg hover:bg-primary-100 transition dark:bg-primary-500/10 dark:border-primary-500/20 dark:text-primary-300 dark:hover:bg-primary-500/20"
          >
            <Plus size={13} /> Add Entry
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="btn-secondary h-9 px-4 text-xs"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={saved}
              className="btn-primary h-9 px-4 text-xs gap-1.5"
            >
              {saved ? (
                <span className="flex items-center gap-1.5">
                  <span className="w-4 h-4 rounded-full border-2 border-white/40 border-t-white animate-spin" />
                  Saving…
                </span>
              ) : (
                <>
                  <Save size={13} /> Save Breakdowns
                </>
              )}
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default BreakdownModal;
