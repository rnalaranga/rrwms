import { useState, useEffect } from 'react';
import { Plus, Search, MoreHorizontal, Filter, Download, ArrowRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import GenericSearchableCombobox from '../components/GenericSearchableCombobox';

export default function Equipment() {
  const navigate = useNavigate();
  const [equipmentList, setEquipmentList] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  
  const [masterData, setMasterData] = useState({
    classifications: [],
    makes: [],
    fuelTypes: [],
    vehicleModels: {}
  });

  const [newEq, setNewEq] = useState({
    rr_id: '', reg_number: '', classification: '', fuel_type: '', make: '', model: ''
  });

  useEffect(() => {
    setMasterData({
      classifications: JSON.parse(localStorage.getItem('md_classifications')) || [],
      makes: JSON.parse(localStorage.getItem('md_makes')) || [],
      fuelTypes: JSON.parse(localStorage.getItem('md_fuelTypes')) || [],
      vehicleModels: JSON.parse(localStorage.getItem('vehicle_models')) || {}
    });

    const storedEq = JSON.parse(localStorage.getItem('equipment_list'));
    if (storedEq && storedEq.length > 0) {
      setEquipmentList(storedEq);
    } else {
      const initial = [
        { id: 1, rr_id: 'RR-1001', reg_number: 'AB-1234', make: 'Volvo', model: 'FMX Dump Truck', classification: 'Heavy Machinery', eng_no: 'ENG890123', chassis_no: 'CHAS901234', license_expiry: '2026-12-31', insurance_expiry: '2027-01-15', status: 'Working', fuel_type: 'Auto Diesel' },
        { id: 2, rr_id: 'RR-1002', reg_number: 'N/A', make: 'Caterpillar', model: '320 Excavator', classification: 'Heavy Machinery', eng_no: 'ENG123456', chassis_no: 'CHAS234567', license_expiry: '2028-05-20', insurance_expiry: '2027-06-10', status: 'In Maintenance', fuel_type: 'Auto Diesel' },
        { id: 3, rr_id: 'RR-1003', reg_number: 'WP-8899', make: 'Toyota', model: 'Hilux', classification: 'Light Vehicle', eng_no: 'ENG456789', chassis_no: 'CHAS567890', license_expiry: '2027-11-10', insurance_expiry: '2028-02-12', status: 'Parked', fuel_type: 'Petrol 92' },
      ];
      localStorage.setItem('equipment_list', JSON.stringify(initial));
      setEquipmentList(initial);
    }
    setIsLoading(false);
  }, []);

  const StatusBadge = ({ status }) => {
    const styles = {
      Working: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
      Parked: 'bg-sky-500/10 text-sky-400 border-sky-500/20',
      'In Maintenance': 'bg-orange-500/10 text-orange-400 border-orange-500/20'
    };
    const style = styles[status] || styles.Parked;
    return (
      <span className={`px-2 py-0.5 text-[9px] font-bold font-display font-semibold text-xs rounded-md border ${style}`}>
        {status || 'Parked'}
      </span>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-semibold font-display text-[var(--color-textPrimary)] tracking-tight">Equipment</h1>
          <p className="text-sm font-semibold text-[var(--color-textSecondary)] mt-0.5">Manage your vehicle and machinery fleet</p>
        </div>
        <button className="btn-primary" onClick={() => setShowForm(true)}>
          <Plus size={16} strokeWidth={3} /> Add Equipment
        </button>
      </div>

      <div className="glass-panel">
        <div className="p-4 border-b border-[var(--color-borderLight)] flex flex-col sm:flex-row justify-between items-center gap-4 bg-[var(--color-surface)]/20">
          <div className="flex items-center gap-3 w-full sm:w-auto">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-textSecondary)] opacity-70" size={16} />
              <input 
                type="text" 
                placeholder="Search equipment..." 
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="glass-input pl-9 sm:w-72"
              />
            </div>
            <button className="p-2 border border-[var(--color-borderLight)] bg-[var(--color-surface)] rounded-lg text-[var(--color-textSecondary)] hover:bg-[var(--color-surface-hover)] transition-colors shadow-sm">
              <Filter size={16} />
            </button>
          </div>
          <button className="text-xs font-semibold text-[var(--color-textPrimary)] border border-[var(--color-borderLight)] bg-[var(--color-surface)] px-4 py-2 rounded-lg hover:bg-[var(--color-surface-hover)] flex items-center gap-2 transition-colors shadow-sm uppercase tracking-wide font-display">
            <Download size={14} /> Export
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="dense-table text-sm">
            <thead>
              <tr>
                <th className="py-3 px-4 text-xs font-semibold font-display text-[var(--color-textSecondary)] font-semibold text-xs w-24">RR ID</th>
                <th className="py-3 px-4 text-xs font-semibold font-display text-[var(--color-textSecondary)] font-semibold text-xs">Vehicle Details</th>
                <th className="py-3 px-4 text-xs font-semibold font-display text-[var(--color-textSecondary)] font-semibold text-xs">Classification</th>
                <th className="py-3 px-4 text-xs font-semibold font-display text-[var(--color-textSecondary)] font-semibold text-xs">Fuel Type</th>
                <th className="py-3 px-4 text-xs font-semibold font-display text-[var(--color-textSecondary)] font-semibold text-xs">Engine &amp; Chassis</th>
                <th className="py-3 px-4 text-xs font-semibold font-display text-[var(--color-textSecondary)] font-semibold text-xs w-24">Status</th>
                <th className="py-3 px-4 text-xs font-semibold font-display text-[var(--color-textSecondary)] font-semibold text-xs">Expiries</th>
                <th className="py-3 px-4 text-xs font-semibold font-display text-[var(--color-textSecondary)] font-semibold text-xs text-right w-12"></th>
              </tr>
            </thead>
            <tbody>
              {equipmentList.map(item => (
                <tr key={item.id} className="group cursor-pointer hover:bg-[var(--color-surface-hover)] transition-colors" onClick={() => navigate(`/equipment/${item.rr_id}`)}>
                  <td className="py-2.5 px-4 font-semibold font-display text-[var(--color-textPrimary)] group-hover:text-[var(--color-primary-500)] transition-colors">
                    <div className="flex items-center gap-2">
                      {item.rr_id}
                      <ArrowRight size={14} className="opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
                  </td>
                  <td className="py-2.5 px-4">
                    <div className="font-semibold text-[var(--color-textPrimary)]">{item.make} {item.model}</div>
                    <div className="text-[11px] text-[var(--color-textSecondary)] font-medium mt-0.5 font-display tracking-wide">REG: {item.reg_number || 'N/A'}</div>
                  </td>
                  <td className="py-2.5 px-4 font-bold text-[var(--color-textSecondary)]">
                    {item.classification}
                  </td>
                  <td className="py-2.5 px-4">
                    {item.fuel_type ? (
                      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-[9px] font-bold font-semibold text-xs ${
                        item.fuel_type.includes('Petrol')
                          ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
                          : 'bg-orange-500/10 border-orange-500/20 text-orange-400'
                      }`}>
                        {item.fuel_type}
                      </span>
                    ) : (
                      <span className="text-[var(--color-textSecondary)] text-xs">—</span>
                    )}
                  </td>
                  <td className="py-2.5 px-4">
                    <div className="text-[11px] text-[var(--color-textSecondary)] font-medium font-display tracking-wide">ENG: {item.eng_no || 'N/A'}</div>
                    <div className="text-[11px] text-[var(--color-textSecondary)] font-medium mt-0.5 font-display tracking-wide">CHAS: {item.chassis_no || 'N/A'}</div>
                  </td>
                  <td className="py-2.5 px-4">
                    <StatusBadge status={item.status} />
                  </td>
                  <td className="py-2.5 px-4">
                    <div className="text-[10px] text-[var(--color-textSecondary)] font-bold">LIC: <span className="text-[var(--color-textPrimary)]">{item.license_expiry || 'N/A'}</span></div>
                    <div className="text-[10px] text-[var(--color-textSecondary)] font-bold mt-0.5">INS: <span className="text-[var(--color-textPrimary)]">{item.insurance_expiry || 'N/A'}</span></div>
                  </td>
                  <td className="py-2.5 px-4 text-right">
                    <button className="p-1 text-[var(--color-textSecondary)] hover:text-[var(--color-textPrimary)] transition-colors">
                      <MoreHorizontal size={18} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <AnimatePresence>
        {showForm && (
          <div className="modal-backdrop">
            <motion.div
              drag
              dragMomentum={false}
              initial={{ opacity: 0, scale: 0.98, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.98, y: 10 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              className="bg-[var(--color-background)] border border-[var(--color-borderLight)] shadow-2xl rounded-md w-full max-w-4xl overflow-hidden"
            >
              <div className="flex justify-between items-center bg-[var(--color-surface)] border-b border-[var(--color-borderLight)] select-none">
                <div className="flex items-center gap-2 px-3 py-1.5">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-[var(--color-primary-500)]"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><line x1="9" y1="3" x2="9" y2="21"></line></svg>
                  <span className="text-xs font-semibold text-[var(--color-textPrimary)] tracking-wide">Add New Equipment - RRVMS</span>
                </div>
                <div className="flex">
                  <button className="px-4 py-1.5 text-[var(--color-textSecondary)] hover:bg-[var(--color-surface-hover)] transition-colors">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="5" y1="12" x2="19" y2="12"></line></svg>
                  </button>
                  <button className="px-4 py-1.5 text-[var(--color-textSecondary)] hover:bg-[var(--color-surface-hover)] transition-colors">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect></svg>
                  </button>
                  <button onClick={() => setShowForm(false)} className="px-4 py-1.5 text-[var(--color-textSecondary)] hover:bg-[#e81123] hover:text-white transition-colors">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                  </button>
                </div>
              </div>
              <form onSubmit={e => e.preventDefault()} className="p-6">
                <div className="mb-6">
                  <h2 className="text-lg font-semibold font-display text-[var(--color-textPrimary)] tracking-tight">Equipment Registration</h2>
                  <p className="text-xs text-[var(--color-textSecondary)] mt-0.5">Please fill in the required fields below to register a new vehicle or machine into the system.</p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-x-8 gap-y-6">
                  <div>
                    <label className="form-label">RR ID</label>
                    <input type="text" className="glass-input h-[34px] text-xs" placeholder="e.g. RR-1004" value={newEq.rr_id} onChange={e => setNewEq({...newEq, rr_id: e.target.value})} />
                  </div>
                  <div>
                    <label className="form-label">Reg No</label>
                    <input type="text" className="glass-input h-[34px] text-xs" placeholder="e.g. AB-1234" value={newEq.reg_number} onChange={e => setNewEq({...newEq, reg_number: e.target.value})} />
                  </div>
                  <div>
                    <label className="form-label">Classification</label>
                    <GenericSearchableCombobox 
                      options={masterData.classifications} 
                      value={newEq.classification} 
                      onChange={v => setNewEq({...newEq, classification: v})} 
                      placeholder="Select type..."
                    />
                  </div>
                  <div>
                    <label className="form-label">Fuel Type</label>
                    <GenericSearchableCombobox 
                      options={masterData.fuelTypes} 
                      value={newEq.fuel_type} 
                      onChange={v => setNewEq({...newEq, fuel_type: v})} 
                      placeholder="Select fuel..."
                    />
                  </div>
                  <div>
                    <label className="form-label">Make</label>
                    <GenericSearchableCombobox 
                      options={masterData.makes} 
                      value={newEq.make} 
                      onChange={v => setNewEq({...newEq, make: v, model: ''})} 
                      placeholder="Select brand..."
                    />
                  </div>
                  <div>
                    <label className="form-label">Model</label>
                    <GenericSearchableCombobox 
                      options={newEq.make && masterData.vehicleModels[newEq.make]?.models ? Object.keys(masterData.vehicleModels[newEq.make].models) : []} 
                      value={newEq.model} 
                      onChange={v => setNewEq({...newEq, model: v})} 
                      placeholder={newEq.make ? "Select model..." : "Select make first"}
                    />
                  </div>
                  <div>
                    <label className="form-label">ENG No</label>
                    <input type="text" className="glass-input" placeholder="Engine Number" />
                  </div>
                  <div>
                    <label className="form-label">Chassis No</label>
                    <input type="text" className="glass-input" placeholder="Chassis Number" />
                  </div>
                  <div>
                    <label className="form-label">License Date</label>
                    <input type="date" className="glass-input" />
                  </div>
                  <div>
                    <label className="form-label">Insurance Date</label>
                    <input type="date" className="glass-input" />
                  </div>
                </div>
                
                <div className="mt-10 flex justify-end gap-3 pt-6 border-t border-[var(--color-borderLight)]">
                  <button type="button" className="btn-secondary" onClick={() => setShowForm(false)}>Cancel</button>
                  <button type="submit" className="btn-primary">Save Equipment</button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
