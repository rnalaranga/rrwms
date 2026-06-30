import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Upload, FileText, Calendar, AlertCircle, CheckCircle2, FileUp, X, Activity } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { BreakdownViewModal } from './Maintenance';
import { Wrench, Droplet, DollarSign, MapPin } from 'lucide-react';

export default function EquipmentProfile() {
  const { id } = useParams();
  const navigate = useNavigate();

  // Load equipment from localStorage
  const [equipment, setEquipment] = useState(() => {
    const stored = JSON.parse(localStorage.getItem('equipment_list') || '[]');
    const found = stored.find(e => e.rr_id === id);
    if (found) return found;
    return {
      rr_id: id,
      make: 'Volvo',
      model: 'FMX Dump Truck',
      classification: 'Heavy Machinery',
      reg_number: 'AB-1234',
      eng_no: 'ENG890123',
      chassis_no: 'CHAS901234',
      status: 'Working'
    };
  });
  
  const handleStatusChange = (e) => {
    const newStatus = e.target.value;
    const updated = { ...equipment, status: newStatus };
    setEquipment(updated);
    
    // Persist to localStorage
    const stored = JSON.parse(localStorage.getItem('equipment_list') || '[]');
    const updatedList = stored.map(item => item.rr_id === id ? updated : item);
    
    // If it's a new mock equipment not in list, we add it
    if (!stored.some(item => item.rr_id === id)) {
      updatedList.push(updated);
    }
    
    localStorage.setItem('equipment_list', JSON.stringify(updatedList));
  };

  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState(equipment);

  // Mock documents
  const [documents, setDocuments] = useState([
    { id: 1, type: 'Revenue License', issueDate: '2025-01-10', expiryDate: '2026-01-10', file: 'license_2025.pdf' },
    { id: 2, type: 'Insurance Policy', issueDate: '2025-06-15', expiryDate: '2026-06-15', file: 'insurance_2025.pdf' },
    { id: 3, type: 'Emission Test', issueDate: '2025-03-20', expiryDate: '2026-03-20', file: 'emission_2025.pdf' },
  ]);

  // Mock transfer history
  const [transferHistory, setTransferHistory] = useState([
    { id: 1, date: '2026-06-25', project: 'Colombo Port City', location: 'Site Alpha', driver: 'M. Nimal Siriwardena', status: 'Working', remarks: 'Assigned for dual-axle sand hauling duties.' },
    { id: 2, date: '2026-05-12', project: 'Kandy Highway', location: 'Bridge Site 2', driver: 'A. Ranjith Perera', status: 'Working', remarks: 'Relocated for primary concrete deck haulage.' },
    { id: 3, date: '2026-04-01', project: 'Unassigned (Yard)', location: 'Main Yard', driver: 'No Driver Assigned', status: 'Parked', remarks: 'Returned to central yard for general checkup.' },
  ]);

  const [showUploadForm, setShowUploadForm] = useState(false);
  
  const [activeTab, setActiveTab] = useState('transfers'); // 'transfers', 'maintenance', 'fuel'
  const [serviceLogs, setServiceLogs] = useState([]);
  const [fuelLogs, setFuelLogs] = useState([]);
  const [avgFuelConsumption, setAvgFuelConsumption] = useState(0);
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

    // Load Fuel Logs & Calculate Analytics
    const meterLogsRaw = JSON.parse(localStorage.getItem('meter_logs') || '[]');
    const vehicleMeterLogs = Array.isArray(meterLogsRaw) 
      ? meterLogsRaw.filter(log => log.rr_id === id).sort((a, b) => new Date(a.date) - new Date(b.date))
      : [];
    
    let allFuel = [];
    let lastPumpReading = null;
    let totalConsumptions = [];

    vehicleMeterLogs.forEach(log => {
      if (log.fuel_records && log.fuel_records.length > 0) {
        let currentReading = Number(log.end_reading);
        let totalPumped = log.fuel_records.reduce((sum, r) => sum + (Number(r.liters) || 0), 0);
        
        let distance = 0;
        let consumption = null;

        if (lastPumpReading !== null && totalPumped > 0) {
          distance = currentReading - lastPumpReading;
          if (distance > 0) {
            consumption = distance / totalPumped;
            totalConsumptions.push(consumption);
          }
        }

        log.fuel_records.forEach((fr, idx) => {
          allFuel.push({
            ...fr,
            date: log.date,
            site: log.site,
            log_id: log.id,
            parent_log: log,
            calculated_distance: idx === 0 ? distance : 0,
            consumption: idx === 0 ? consumption : null
          });
        });

        lastPumpReading = currentReading; 
      }
    });

    const avgConsumption = totalConsumptions.length > 0 
      ? totalConsumptions.reduce((a, b) => a + b, 0) / totalConsumptions.length 
      : 0;

    allFuel = allFuel.map(f => {
      if (f.consumption !== null && avgConsumption > 0) {
         if (f.consumption < avgConsumption * 0.7) {
            f.ai_flag = 'High Risk';
            f.ai_risk = 'red';
         } else if (f.consumption > avgConsumption * 1.5) {
            f.ai_flag = 'Anomaly';
            f.ai_risk = 'orange';
         } else {
            f.ai_flag = 'Normal';
            f.ai_risk = 'green';
         }
      } else {
         f.ai_flag = 'Analyzing...';
         f.ai_risk = 'gray';
      }
      return f;
    });

    allFuel.sort((a, b) => new Date(b.date) - new Date(a.date));
    setFuelLogs(allFuel);
    setAvgFuelConsumption(avgConsumption);
  }, [id]);

  const [uploadData, setUploadData] = useState({
    type: 'Revenue License',
    issueDate: '',
    file: null
  });

  const calculateExpiry = (issueDateStr) => {
    if (!issueDateStr) return '';
    const date = new Date(issueDateStr);
    date.setFullYear(date.getFullYear() + 1);
    return date.toISOString().split('T')[0];
  };

  const getDaysUntilExpiry = (expiryDateStr) => {
    const expiry = new Date(expiryDateStr);
    const today = new Date();
    const diffTime = expiry - today;
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  const handleUploadSubmit = (e) => {
    e.preventDefault();
    if (!uploadData.issueDate) return;

    const expiryDate = calculateExpiry(uploadData.issueDate);
    
    setDocuments([
      {
        id: Date.now(),
        type: uploadData.type,
        issueDate: uploadData.issueDate,
        expiryDate: expiryDate,
        file: uploadData.file ? uploadData.file.name : 'scanned_doc.pdf'
      },
      ...documents
    ]);

    setUploadData({ type: 'Revenue License', issueDate: '', file: null });
    setShowUploadForm(false);
  };

  return (
    <div className="space-y-6 pb-12">
      <div className="flex items-center gap-4 mb-4">
        <button 
          onClick={() => navigate('/equipment')}
          className="p-2 border border-[var(--color-borderLight)] bg-[var(--color-surface)] rounded-lg text-[var(--color-textSecondary)] hover:text-[var(--color-primary-500)] hover:bg-[var(--color-surface-hover)] transition-colors shadow-sm"
        >
          <ArrowLeft size={20} strokeWidth={2.5} />
        </button>
        <div>
          <h1 className="text-2xl font-semibold font-display text-[var(--color-textPrimary)] tracking-tight">Equipment Profile: {equipment.rr_id}</h1>
          <div className="flex items-center gap-3 mt-1">
            <span className="text-xs font-bold text-[var(--color-primary-500)] font-semibold text-xs">{equipment.make} {equipment.model}</span>
            <div className="flex items-center gap-2">
              <span className={`text-[10px] px-2 py-0.5 rounded border font-bold font-semibold text-xs ${
                equipment.status === 'Working'
                  ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-500'
                  : equipment.status === 'Parked'
                  ? 'border-sky-500/30 bg-sky-500/10 text-sky-400'
                  : 'border-orange-500/30 bg-orange-500/10 text-orange-500'
              }`}>{equipment.status}</span>
              
              <select
                value={equipment.status}
                onChange={handleStatusChange}
                className="glass-input text-[10px] py-0.5 px-2 w-auto font-bold uppercase bg-[var(--color-surface)] border-[var(--color-borderLight)] cursor-pointer"
              >
                <option value="Working">Working</option>
                <option value="Parked">Parked</option>
                <option value="In Maintenance">In Maintenance</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Core Details Panel */}
        <div className="md:col-span-1 glass-panel p-6 h-fit relative group">
          <div className="flex items-center justify-between mb-6 border-b border-[var(--color-borderLight)] pb-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-[var(--color-primary-500)]/10 text-[var(--color-primary-500)] rounded-lg border border-[var(--color-primary-500)]/20 shadow-sm">
                <Activity size={20} strokeWidth={2.5} />
              </div>
              <h2 className="text-lg font-semibold font-display text-[var(--color-textPrimary)]">Identification</h2>
            </div>
            {!isEditing ? (
              <button 
                onClick={() => { setEditForm(equipment); setIsEditing(true); }}
                className="text-[10px] font-bold text-[var(--color-primary-600)] bg-[var(--color-primary-50)] px-2 py-1 rounded hover:bg-[var(--color-primary-100)] transition dark:bg-[var(--color-primary-500)]/20 dark:text-[var(--color-primary-400)] dark:hover:bg-[var(--color-primary-500)]/30"
              >
                EDIT
              </button>
            ) : (
              <div className="flex gap-1.5">
                <button 
                  onClick={() => setIsEditing(false)}
                  className="text-[10px] font-bold text-[var(--color-textSecondary)] bg-[var(--color-surface-hover)] px-2 py-1 rounded hover:text-[var(--color-textPrimary)] transition"
                >
                  CANCEL
                </button>
                <button 
                  onClick={() => { setEquipment(editForm); setIsEditing(false); }}
                  className="text-[10px] font-bold text-white bg-[var(--color-primary-600)] px-2 py-1 rounded hover:bg-[var(--color-primary-700)] transition shadow-sm"
                >
                  SAVE
                </button>
              </div>
            )}
          </div>
          
          <div className="space-y-4">
            {!isEditing ? (
              <>
                <div>
                  <p className="text-xs font-semibold font-display text-[var(--color-textSecondary)] font-semibold text-xs">Registration</p>
                  <p className="text-sm font-semibold text-[var(--color-textPrimary)] mt-0.5">{equipment.reg_number}</p>
                </div>
                <div>
                  <p className="text-xs font-semibold font-display text-[var(--color-textSecondary)] font-semibold text-xs">Classification</p>
                  <p className="text-sm font-semibold text-[var(--color-textPrimary)] mt-0.5">{equipment.classification}</p>
                </div>
                <div className="grid grid-cols-2 gap-4 pt-2 border-t border-[var(--color-borderLight)]">
                  <div>
                    <p className="text-xs font-semibold font-display text-[var(--color-textSecondary)] font-semibold text-xs">Engine No.</p>
                    <p className="text-xs font-semibold text-[var(--color-textPrimary)] mt-0.5">{equipment.eng_no}</p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold font-display text-[var(--color-textSecondary)] font-semibold text-xs">Chassis No.</p>
                    <p className="text-xs font-semibold text-[var(--color-textPrimary)] mt-0.5">{equipment.chassis_no}</p>
                  </div>
                </div>
              </>
            ) : (
              <div className="space-y-3 animate-in fade-in zoom-in-95 duration-200">
                <div>
                  <label className="text-xs font-semibold text-[var(--color-textSecondary)]">Registration</label>
                  <input type="text" className="glass-input h-8 text-sm mt-1" value={editForm.reg_number} onChange={e => setEditForm({...editForm, reg_number: e.target.value})} />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[var(--color-textSecondary)]">Classification</label>
                  <input type="text" className="glass-input h-8 text-sm mt-1" value={editForm.classification} onChange={e => setEditForm({...editForm, classification: e.target.value})} />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[var(--color-textSecondary)]">Make</label>
                  <input type="text" className="glass-input h-8 text-sm mt-1" value={editForm.make} onChange={e => setEditForm({...editForm, make: e.target.value})} />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[var(--color-textSecondary)]">Model</label>
                  <input type="text" className="glass-input h-8 text-sm mt-1" value={editForm.model} onChange={e => setEditForm({...editForm, model: e.target.value})} />
                </div>
                <div className="grid grid-cols-2 gap-3 pt-2">
                  <div>
                    <label className="text-xs font-semibold text-[var(--color-textSecondary)]">Engine No.</label>
                    <input type="text" className="glass-input h-8 text-xs mt-1" value={editForm.eng_no} onChange={e => setEditForm({...editForm, eng_no: e.target.value})} />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-[var(--color-textSecondary)]">Chassis No.</label>
                    <input type="text" className="glass-input h-8 text-xs mt-1" value={editForm.chassis_no} onChange={e => setEditForm({...editForm, chassis_no: e.target.value})} />
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Document Management Panel */}
        <div className="md:col-span-2 space-y-6">
          <div className="glass-panel">
            <div className="p-5 border-b border-[var(--color-borderLight)] flex justify-between items-center bg-[var(--color-surface)]/20">
              <div className="flex items-center gap-3">
                <FileText size={20} className="text-[var(--color-primary-500)]" strokeWidth={2.5} />
                <div>
                  <h2 className="text-base font-semibold font-display text-[var(--color-textPrimary)]">Document Vault</h2>
                  <p className="text-xs font-semibold text-[var(--color-textSecondary)] font-semibold text-xs mt-0.5">Yearly renewals & certificates</p>
                </div>
              </div>
              <button onClick={() => setShowUploadForm(true)} className="btn-primary py-1.5 px-4 text-xs">
                <Upload size={14} strokeWidth={3} /> Upload Document
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="dense-table text-sm">
                <thead>
                  <tr>
                    <th className="py-3 px-4 text-xs font-semibold font-display text-[var(--color-textSecondary)] font-semibold text-xs">Type & File</th>
                    <th className="py-3 px-4 text-xs font-semibold font-display text-[var(--color-textSecondary)] font-semibold text-xs w-32 whitespace-nowrap">Issue Date</th>
                    <th className="py-3 px-4 text-xs font-semibold font-display text-[var(--color-textSecondary)] font-semibold text-xs w-32 whitespace-nowrap">Expiry Date</th>
                    <th className="py-3 px-4 text-xs font-semibold font-display text-[var(--color-textSecondary)] font-semibold text-xs w-32">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {documents.length === 0 ? (
                    <tr>
                      <td colSpan="4" className="py-8 text-center text-[var(--color-textSecondary)] text-xs font-semibold">No documents uploaded yet.</td>
                    </tr>
                  ) : documents.map(doc => {
                    const daysLeft = getDaysUntilExpiry(doc.expiryDate);
                    let statusColor = 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20';
                    let StatusIcon = CheckCircle2;
                    let statusText = `${daysLeft} Days Left`;
                    
                    if (daysLeft <= 0) {
                      statusColor = 'text-rose-500 bg-rose-500/10 border-rose-500/20';
                      StatusIcon = AlertCircle;
                      statusText = 'Expired';
                    } else if (daysLeft <= 30) {
                      statusColor = 'text-orange-500 bg-orange-500/10 border-orange-500/20';
                      StatusIcon = AlertCircle;
                    }

                    return (
                      <tr key={doc.id}>
                        <td className="py-3 px-4">
                          <div className="text-sm font-semibold font-display text-[var(--color-textPrimary)] tracking-wide">{doc.type}</div>
                          <div className="text-xs text-[var(--color-primary-500)] font-semibold mt-1 hover:underline cursor-pointer flex items-center gap-1.5">
                            <FileUp size={12} /> {doc.file}
                          </div>
                        </td>
                        <td className="py-3 px-4 font-semibold text-[var(--color-textSecondary)] whitespace-nowrap">
                          {doc.issueDate}
                        </td>
                        <td className="py-3 px-4 font-semibold text-[var(--color-textSecondary)] whitespace-nowrap">
                          {doc.expiryDate}
                        </td>
                        <td className="py-3 px-4">
                          <div className={`inline-flex items-center gap-1.5 px-2 py-1 rounded border text-[9px] font-bold font-display font-semibold text-xs ${statusColor}`}>
                            <StatusIcon size={12} strokeWidth={3} /> {statusText}
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>

          </div>
      </div>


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
            <div className="p-4 space-y-6">
              {/* Analytics Dashboard */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-4 bg-[var(--color-surface)] border border-[var(--color-borderLight)] rounded-lg shadow-sm flex items-center justify-between">
                  <div>
                    <p className="text-[10px] font-bold font-display uppercase tracking-wider text-[var(--color-textSecondary)]">Avg Consumption</p>
                    <p className="text-xl font-bold font-display text-[var(--color-primary-500)] mt-1">
                      {avgFuelConsumption > 0 ? avgFuelConsumption.toFixed(2) : '--'} <span className="text-xs font-semibold text-[var(--color-textSecondary)]">{equipment.metric || 'Km'}/L</span>
                    </p>
                  </div>
                  <div className="w-10 h-10 rounded-full bg-[var(--color-primary-500)]/10 text-[var(--color-primary-500)] flex items-center justify-center">
                    <Activity size={18} />
                  </div>
                </div>
                <div className="p-4 bg-[var(--color-surface)] border border-[var(--color-borderLight)] rounded-lg shadow-sm flex items-center justify-between">
                  <div>
                    <p className="text-[10px] font-bold font-display uppercase tracking-wider text-[var(--color-textSecondary)]">Total Fuel Cost</p>
                    <p className="text-xl font-bold font-display text-[var(--color-textPrimary)] mt-1">
                      <span className="text-xs font-semibold text-[var(--color-textSecondary)] mr-1">LKR</span>
                      {fuelLogs.reduce((sum, log) => sum + (Number(log.total_cost) || 0), 0).toLocaleString()}
                    </p>
                  </div>
                  <div className="w-10 h-10 rounded-full bg-sky-500/10 text-sky-500 flex items-center justify-center">
                    <DollarSign size={18} />
                  </div>
                </div>
                <div className="p-4 bg-[var(--color-surface)] border border-[var(--color-borderLight)] rounded-lg shadow-sm flex items-center justify-between">
                  <div>
                    <p className="text-[10px] font-bold font-display uppercase tracking-wider text-[var(--color-textSecondary)]">AI Risk Status</p>
                    <div className="mt-1 flex items-center gap-2">
                      {fuelLogs.some(f => f.ai_risk === 'red') ? (
                        <>
                           <span className="text-rose-500 font-bold text-sm">Anomalies Detected</span>
                        </>
                      ) : (
                        <>
                           <span className="text-emerald-500 font-bold text-sm">Normal</span>
                        </>
                      )}
                    </div>
                  </div>
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center ${fuelLogs.some(f => f.ai_risk === 'red') ? 'bg-rose-500/10 text-rose-500' : 'bg-emerald-500/10 text-emerald-500'}`}>
                    <AlertCircle size={18} />
                  </div>
                </div>
              </div>

              <div className="overflow-x-auto border border-[var(--color-borderLight)] rounded-lg">
                <table className="dense-table text-sm w-full">
                  <thead>
                    <tr className="bg-[var(--color-surface)]/50">
                      <th className="py-3 px-4 text-xs font-semibold font-display text-[var(--color-textSecondary)] w-28 whitespace-nowrap">Date</th>
                      <th className="py-3 px-4 text-xs font-semibold font-display text-[var(--color-textSecondary)] w-36">Location</th>
                      <th className="py-3 px-4 text-xs font-semibold font-display text-[var(--color-textSecondary)] w-24 text-right">Liters</th>
                      <th className="py-3 px-4 text-xs font-semibold font-display text-[var(--color-textSecondary)] w-32 text-right">Efficiency</th>
                      <th className="py-3 px-4 text-xs font-semibold font-display text-[var(--color-textSecondary)] text-center">AI Assessment</th>
                    </tr>
                  </thead>
                  <tbody>
                    {fuelLogs.length === 0 ? (
                      <tr><td colSpan="5" className="py-8 text-center text-[var(--color-textSecondary)] text-xs font-bold">No fuel records found.</td></tr>
                    ) : fuelLogs.map((log, idx) => (
                      <tr 
                        key={idx} 
                        className={`hover:bg-[var(--color-surface-hover)] transition-colors cursor-pointer ${log.ai_risk === 'red' ? 'bg-rose-500/5' : ''}`}
                        onClick={() => setSelectedFuel(log)}
                      >
                        <td className="py-3 px-4 font-semibold text-[var(--color-textSecondary)] whitespace-nowrap">{log.date}</td>
                        <td className="py-3 px-4 font-semibold text-[var(--color-textPrimary)] truncate max-w-[120px]">{log.site}</td>
                        <td className="py-3 px-4 text-right font-bold text-[var(--color-textPrimary)]">{log.liters} L</td>
                        <td className="py-3 px-4 text-right">
                          {log.consumption ? (
                            <span className="font-bold font-display text-[var(--color-textPrimary)]">{log.consumption.toFixed(2)} <span className="text-[10px] text-[var(--color-textSecondary)]">/L</span></span>
                          ) : (
                            <span className="text-xs text-[var(--color-textSecondary)]">--</span>
                          )}
                        </td>
                        <td className="py-3 px-4 text-center">
                          <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded border text-[9px] font-bold font-display uppercase tracking-wider ${
                            log.ai_risk === 'red' ? 'bg-rose-500/10 text-rose-500 border-rose-500/20' :
                            log.ai_risk === 'orange' ? 'bg-orange-500/10 text-orange-500 border-orange-500/20' :
                            log.ai_risk === 'green' ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' :
                            'bg-[var(--color-surface)] text-[var(--color-textSecondary)] border-[var(--color-borderLight)]'
                          }`}>
                            {log.ai_flag}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>

      <AnimatePresence>
        {showUploadForm && (
          <div className="modal-backdrop">
            <motion.div
              drag
              dragMomentum={false}
              initial={{ opacity: 0, scale: 0.98, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.98, y: 10 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              className="bg-[var(--color-background)] border border-[var(--color-borderLight)] shadow-2xl rounded-md w-full max-w-md overflow-hidden"
            >
              <div className="flex justify-between items-center bg-[var(--color-surface)] border-b border-[var(--color-borderLight)] select-none cursor-move">
                <div className="flex items-center gap-2 px-3 py-1.5">
                  <Upload size={14} className="text-[var(--color-primary-500)]" strokeWidth={2.5} />
                  <span className="text-xs font-semibold text-[var(--color-textPrimary)] tracking-wide">Upload Document</span>
                </div>
                <button onClick={() => setShowUploadForm(false)} className="px-4 py-1.5 text-[var(--color-textSecondary)] hover:bg-[#e81123] hover:text-white transition-colors">
                  <X size={12} strokeWidth={2.5} />
                </button>
              </div>
              <form onSubmit={handleUploadSubmit} className="p-6">
                <div className="space-y-5">
                  <div>
                    <label className="form-label text-[var(--color-textPrimary)]">Document Type</label>
                    <select 
                      className="glass-input" 
                      value={uploadData.type}
                      onChange={e => setUploadData({...uploadData, type: e.target.value})}
                    >
                      <option>Revenue License</option>
                      <option>Insurance Policy</option>
                      <option>Emission Test</option>
                      <option>Fitness Certificate</option>
                    </select>
                  </div>
                  <div>
                    <label className="form-label text-[var(--color-textPrimary)]">Issue Date</label>
                    <div className="relative">
                      <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-textSecondary)]" size={14} />
                      <input 
                        type="date" 
                        required
                        className="glass-input pl-9"
                        value={uploadData.issueDate}
                        onChange={e => setUploadData({...uploadData, issueDate: e.target.value})}
                      />
                    </div>
                    {uploadData.issueDate && (
                      <p className="text-[10px] text-[var(--color-primary-500)] font-bold mt-2">
                        Will expire exactly 1 year later: {calculateExpiry(uploadData.issueDate)}
                      </p>
                    )}
                  </div>
                  <div>
                    <label className="form-label text-[var(--color-textPrimary)]">File Attachment</label>
                    <input 
                      type="file" 
                      required
                      className="w-full text-xs text-[var(--color-textSecondary)] file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:text-xs file:font-bold file:font-display file:uppercase file:bg-[var(--color-surface)] file:text-[var(--color-textPrimary)] hover:file:bg-[var(--color-surface-hover)] file:transition-colors border border-dashed border-[var(--color-borderLight)] rounded-lg p-2"
                      onChange={e => setUploadData({...uploadData, file: e.target.files[0]})}
                    />
                  </div>
                </div>
                <div className="mt-8 flex justify-end gap-3">
                  <button type="button" className="btn-secondary" onClick={() => setShowUploadForm(false)}>Cancel</button>
                  <button type="submit" className="btn-primary">Save Document</button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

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
                <div className="mt-4 p-4 bg-[var(--color-surface)] border border-[var(--color-borderLight)] rounded-lg shadow-sm space-y-3">
                  <div className="flex justify-between items-center text-xs font-bold text-[var(--color-textSecondary)]">
                    <span>Pumped Liters</span>
                    <span className="text-[var(--color-textPrimary)]">{selectedFuel.liters} L</span>
                  </div>
                  <div className="flex justify-between items-center text-xs font-bold text-[var(--color-textSecondary)]">
                    <span>Rate per Liter</span>
                    <span className="text-[var(--color-textPrimary)]">LKR {selectedFuel.cost_per_liter.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between items-center text-xs font-bold text-[var(--color-textSecondary)] pb-3 border-b border-[var(--color-borderLight)]">
                    <span>Distance Since Last Fill</span>
                    <span className="text-[var(--color-textPrimary)]">{selectedFuel.calculated_distance ? selectedFuel.calculated_distance : 'N/A'}</span>
                  </div>
                  <div className="flex justify-between items-center text-sm font-bold font-display text-[var(--color-primary-500)]">
                    <span>Total Cost</span>
                    <span>LKR {selectedFuel.total_cost.toLocaleString()}</span>
                  </div>
                  {selectedFuel.ai_risk === 'red' && (
                     <div className="mt-3 p-3 bg-rose-500/10 border border-rose-500/20 rounded-md text-xs text-rose-500 font-semibold flex items-start gap-2">
                        <AlertCircle size={14} className="shrink-0 mt-0.5" />
                        <p><strong>AI Theft Alert:</strong> Consumption ({selectedFuel.consumption?.toFixed(2)}/L) is abnormally low compared to the historical average ({avgFuelConsumption.toFixed(2)}/L). Check distance driven vs actual tank capacity.</p>
                     </div>
                  )}
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
