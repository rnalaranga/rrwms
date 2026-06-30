import { useState, useEffect } from 'react';
import { Repeat, Plus, Search, Filter, Calendar, MapPin, User, Check, X, ShieldAlert, Award, Truck, ChevronDown, MessageSquare } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import SearchableCombobox from '../components/SearchableCombobox';

export default function Transfers() {
  const [deployments, setDeployments] = useState(() => {
    const stored = localStorage.getItem('deployments_data');
    if (stored) {
      try {
        return JSON.parse(stored);
      } catch (e) {}
    }
    return [
      { id: 1, rr_id: 'RR-1001', make: 'Volvo', model: 'FMX Dump Truck', reg_number: 'AB-1234', project: 'Colombo Port City', location: 'Site Alpha', driver: 'M. Nimal Siriwardena', status: 'Working', date: '2026-06-25' },
      { id: 2, rr_id: 'RR-1002', make: 'Caterpillar', model: '320 Excavator', reg_number: 'N/A', project: 'Kandy Highway', location: 'Bridge Site 2', driver: 'A. Ranjith Perera', status: 'Working', date: '2026-06-24' },
      { id: 3, rr_id: 'RR-1003', make: 'Toyota Hilux', reg_number: 'WP-8899', project: 'Unassigned (Yard)', location: 'Main Yard', driver: 'K. Samantha Silva', status: 'Parked', date: '2026-06-26' },
    ];
  });

  // Stateful lookup dictionary of transfer history logs per vehicle
  const [histories, setHistories] = useState(() => {
    const stored = localStorage.getItem('deployments_histories');
    if (stored) {
      try {
        return JSON.parse(stored);
      } catch (e) {}
    }
    return {
      'RR-1001': [
        { id: 101, date: '2026-06-25', from: 'Kandy Highway (Base Camp)', to: 'Colombo Port City (Site Alpha)', driver: 'M. Nimal Siriwardena', notes: 'Assigned for sand transport duties.', active: true },
        { id: 102, date: '2026-05-12', from: 'Unassigned (Yard) (Workshop)', to: 'Kandy Highway (Base Camp)', driver: 'A. Ranjith Perera', notes: 'Bridge deck construction transport.', active: false },
        { id: 103, date: '2026-04-01', from: 'Colombo Port City (Dry Dock)', to: 'Unassigned (Yard) (Main Yard)', driver: 'No Driver Assigned', notes: 'Returned to yard for oil change and tire inspection.', active: false }
      ],
      'RR-1002': [
        { id: 201, date: '2026-06-24', from: 'Unassigned (Yard) (Main Yard)', to: 'Kandy Highway (Bridge Site 2)', driver: 'A. Ranjith Perera', notes: 'Primary bridge site excavation work.', active: true },
        { id: 202, date: '2026-03-10', from: 'Colombo Port City (Dry Dock)', to: 'Unassigned (Yard) (Workshop)', driver: 'No Driver Assigned', notes: 'Hydraulic seal overhaul at workshop.', active: false }
      ],
      'RR-1003': [
        { id: 301, date: '2026-06-26', from: 'Colombo Port City (Sector 3)', to: 'Unassigned (Yard) (Main Yard)', driver: 'K. Samantha Silva', notes: 'Parked at yard. Available for deployment.', active: true },
        { id: 302, date: '2026-06-01', from: 'Unassigned (Yard) (Main Yard)', to: 'Colombo Port City (Sector 3)', driver: 'K. Samantha Silva', notes: 'Site office transit vehicle.', active: false }
      ]
    };
  });

  useEffect(() => {
    localStorage.setItem('deployments_data', JSON.stringify(deployments));
  }, [deployments]);

  useEffect(() => {
    localStorage.setItem('deployments_histories', JSON.stringify(histories));
  }, [histories]);

  const fleetOptions = [
    { rr_id: 'RR-1001', make: 'Volvo', model: 'FMX Dump Truck', name: 'Volvo FMX Dump Truck', reg_number: 'AB-1234', classification: 'Heavy Machinery' },
    { rr_id: 'RR-1002', make: 'Caterpillar', model: '320 Excavator', name: 'Caterpillar 320 Excavator', reg_number: 'N/A', classification: 'Heavy Machinery' },
    { rr_id: 'RR-1003', make: 'Toyota Hilux', name: 'Toyota Hilux', reg_number: 'WP-8899', classification: 'Light Vehicle' },
    { rr_id: 'RR-1004', make: 'Komatsu', model: 'D85 Bulldozer', name: 'Komatsu D85 Bulldozer', reg_number: 'N/A', classification: 'Heavy Machinery' },
    { rr_id: 'RR-1005', make: 'Isuzu', model: 'Elf Crew Cab', name: 'Isuzu Elf Crew Cab', reg_number: 'WP-1234', classification: 'Light Vehicle' },
  ];

  const driverOptions = [
    { rr_id: 'M. Nimal Siriwardena', name: 'M. Nimal Siriwardena', reg_number: 'EPF-3112', classification: 'Driver' },
    { rr_id: 'A. Ranjith Perera', name: 'A. Ranjith Perera', reg_number: 'EPF-4021', classification: 'Driver' },
    { rr_id: 'K. Samantha Silva', name: 'K. Samantha Silva', reg_number: 'EPF-5014', classification: 'Driver' },
  ];

  const projectLocations = {
    'Colombo Port City': ['Site Alpha', 'Dry Dock', 'Sector 3'],
    'Kandy Highway': ['Bridge Site 2', 'Tunnelling Zone', 'Base Camp'],
    'Hambantota Port': ['Pier A', 'Terminal 2'],
    'Unassigned (Yard)': ['Main Yard', 'Workshop']
  };

  const [searchQuery, setSearchQuery] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [expandedId, setExpandedId] = useState(null);

  // Form State
  const [formData, setFormData] = useState({
    rr_id: 'RR-1001',
    project: 'Colombo Port City',
    location: 'Site Alpha',
    driver: 'M. Nimal Siriwardena',
    status: 'Working',
    date: '',
    notes: ''
  });

  // Update location dropdown options when project changes
  useEffect(() => {
    const locs = projectLocations[formData.project] || [];
    setFormData(prev => ({ ...prev, location: locs[0] || '' }));
  }, [formData.project]);

  const handleTransferSubmit = (e) => {
    e.preventDefault();
    if (!formData.date) return;

    const selectedEquip = fleetOptions.find(item => item.rr_id === formData.rr_id);
    if (!selectedEquip) return;

    // Check if equipment already exists in deployments list
    const previousDeployment = deployments.find(d => d.rr_id === formData.rr_id);
    const exists = !!previousDeployment;

    const fromProject = previousDeployment 
      ? `${previousDeployment.project} (${previousDeployment.location})` 
      : 'Unassigned (Yard) (Main Yard)';

    if (exists) {
      // Reassign/Transfer existing record
      setDeployments(prev => prev.map(item => {
        if (item.rr_id === formData.rr_id) {
          return {
            ...item,
            project: formData.project,
            location: formData.location,
            driver: formData.driver,
            status: formData.status,
            date: formData.date
          };
        }
        return item;
      }));
    } else {
      // Add new deployment record
      const newDeployment = {
        id: Date.now(),
        rr_id: formData.rr_id,
        make: selectedEquip.make,
        model: selectedEquip.model,
        reg_number: selectedEquip.reg_number,
        project: formData.project,
        location: formData.location,
        driver: formData.driver,
        status: formData.status,
        date: formData.date
      };
      setDeployments([newDeployment, ...deployments]);
    }

    // Update stateful histories dictionary for this specific vehicle
    const selectedHistory = histories[formData.rr_id] || [];
    const newHistoryLog = {
      id: Date.now(),
      date: formData.date,
      from: fromProject,
      to: `${formData.project} (${formData.location})`,
      driver: formData.driver,
      notes: formData.notes || 'Deployment transfer updated.',
      active: true
    };

    setHistories({
      ...histories,
      [formData.rr_id]: [newHistoryLog, ...selectedHistory.map(h => ({ ...h, active: false }))]
    });

    setShowModal(false);
    
    // Reset Form
    setFormData({
      rr_id: 'RR-1001',
      project: 'Colombo Port City',
      location: 'Site Alpha',
      driver: 'M. Nimal Siriwardena',
      status: 'Working',
      date: '',
      notes: ''
    });
  };

  const handleReassignClick = (item, e) => {
    e.stopPropagation(); // prevent row expansion when clicking assign button
    setFormData({
      rr_id: item.rr_id,
      project: item.project,
      location: item.location,
      driver: item.driver,
      status: item.status,
      date: new Date().toISOString().split('T')[0],
      notes: ''
    });
    setShowModal(true);
  };

  const handleRowClick = (rrId) => {
    setExpandedId(prev => (prev === rrId ? null : rrId));
  };

  // Calculations for KPI Cards
  const totalWorking = deployments.filter(d => d.status === 'Working').length;
  const totalParked = deployments.filter(d => d.status === 'Parked').length;
  const totalMaintenance = deployments.filter(d => d.status === 'In Maintenance').length;

  const StatusBadge = ({ status }) => {
    const styles = {
      Working: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
      Parked: 'bg-sky-500/10 text-sky-400 border-sky-500/20',
      'In Maintenance': 'bg-orange-500/10 text-orange-400 border-orange-500/20'
    };
    return (
      <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded border text-[9px] font-bold font-display font-semibold text-xs ${styles[status] || styles.Parked}`}>
        {status}
      </span>
    );
  };

  const filteredDeployments = deployments.filter(d => 
    d.rr_id.toLowerCase().includes(searchQuery.toLowerCase()) ||
    `${d.make} ${d.model}`.toLowerCase().includes(searchQuery.toLowerCase()) ||
    d.project.toLowerCase().includes(searchQuery.toLowerCase()) ||
    d.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
    d.driver.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-[var(--color-primary-500)]/10 text-[var(--color-primary-500)] rounded-lg border border-[var(--color-primary-500)]/20 shadow-sm">
            <Repeat size={20} strokeWidth={2.5} />
          </div>
          <div>
            <h1 className="text-xl font-bold font-display text-[var(--color-textPrimary)] tracking-tight">Deployments & Transfers</h1>
            <p className="text-xs font-semibold text-[var(--color-textSecondary)] mt-0.5">Deploy machinery, transfer equipment between sites, and assign active operators</p>
          </div>
        </div>
        <button 
          onClick={() => setShowModal(true)} 
          className="btn-primary"
        >
          <Plus size={16} strokeWidth={3} /> Reassign / Transfer
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="glass-panel p-5 relative group overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-[var(--color-primary-500)]/0 to-[var(--color-primary-500)]/0 group-hover:from-[var(--color-primary-500)]/5 transition-colors duration-500"></div>
          <div className="relative z-10 flex justify-between items-start mb-4">
            <p className="text-[10px] font-bold font-display text-[var(--color-textSecondary)] font-semibold text-xs">Active Deployments</p>
            <div className="p-2 rounded-lg border border-[var(--color-borderLight)] bg-[var(--color-surface)] text-emerald-400 shadow-sm">
              <Truck size={18} strokeWidth={2.5} />
            </div>
          </div>
          <div className="relative z-10 flex items-baseline gap-2">
            <h3 className="text-2xl font-bold font-display text-[var(--color-textPrimary)] tracking-tighter">
              {totalWorking} Units
            </h3>
            <span className="text-xs font-semibold text-[var(--color-textSecondary)]">Working on-site</span>
          </div>
        </div>

        <div className="glass-panel p-5 relative group overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-[var(--color-primary-500)]/0 to-[var(--color-primary-500)]/0 group-hover:from-[var(--color-primary-500)]/5 transition-colors duration-500"></div>
          <div className="relative z-10 flex justify-between items-start mb-4">
            <p className="text-[10px] font-bold font-display text-[var(--color-textSecondary)] font-semibold text-xs">Idle / Yard Status</p>
            <div className="p-2 rounded-lg border border-[var(--color-borderLight)] bg-[var(--color-surface)] text-sky-400 shadow-sm">
              <MapPin size={18} strokeWidth={2.5} />
            </div>
          </div>
          <div className="relative z-10 flex items-baseline gap-2">
            <h3 className="text-2xl font-bold font-display text-[var(--color-textPrimary)] tracking-tighter">
              {totalParked} Units
            </h3>
            <span className="text-xs font-semibold text-[var(--color-textSecondary)]">Parked at yard</span>
          </div>
        </div>

        <div className="glass-panel p-5 relative group overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-[var(--color-primary-500)]/0 to-[var(--color-primary-500)]/0 group-hover:from-[var(--color-primary-500)]/5 transition-colors duration-500"></div>
          <div className="relative z-10 flex justify-between items-start mb-4">
            <p className="text-[10px] font-bold font-display text-[var(--color-textSecondary)] font-semibold text-xs">In Workshop</p>
            <div className="p-2 rounded-lg border border-[var(--color-borderLight)] bg-[var(--color-surface)] text-orange-500 bg-orange-500/10 border-orange-500/20 shadow-sm">
              <ShieldAlert size={18} strokeWidth={2.5} />
            </div>
          </div>
          <div className="relative z-10 flex items-baseline gap-2">
            <h3 className="text-2xl font-bold font-display text-[var(--color-textPrimary)] tracking-tighter">
              {totalMaintenance} Units
            </h3>
            <span className="text-xs font-semibold text-[var(--color-textSecondary)]">In maintenance</span>
          </div>
        </div>
      </div>

      {/* Main Table */}
      <div className="glass-panel">
        <div className="p-4 border-b border-[var(--color-borderLight)] flex flex-col sm:flex-row justify-between items-center gap-4 bg-[var(--color-surface)]/20">
          <div className="relative w-full sm:w-auto">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-textSecondary)] opacity-70" size={16} />
            <input 
              type="text" 
              placeholder="Search by ID, Vehicle, Project, or Driver..." 
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="glass-input pl-9 sm:w-80"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="dense-table text-sm">
            <thead>
              <tr>
                <th className="py-3 px-4 text-xs font-semibold font-display text-[var(--color-textSecondary)] font-semibold text-xs w-12"></th>
                <th className="py-3 px-4 text-xs font-semibold font-display text-[var(--color-textSecondary)] font-semibold text-xs w-28">RR ID</th>
                <th className="py-3 px-4 text-xs font-semibold font-display text-[var(--color-textSecondary)] font-semibold text-xs w-48">Equipment</th>
                <th className="py-3 px-4 text-xs font-semibold font-display text-[var(--color-textSecondary)] font-semibold text-xs">Assigned Project</th>
                <th className="py-3 px-4 text-xs font-semibold font-display text-[var(--color-textSecondary)] font-semibold text-xs w-44">Site Location</th>
                <th className="py-3 px-4 text-xs font-semibold font-display text-[var(--color-textSecondary)] font-semibold text-xs w-48">Assigned Driver</th>
                <th className="py-3 px-4 text-xs font-semibold font-display text-[var(--color-textSecondary)] font-semibold text-xs w-36">Status</th>
                <th className="py-3 px-4 text-xs font-semibold font-display text-[var(--color-textSecondary)] font-semibold text-xs w-28">Last Transfer</th>
                <th className="py-3 px-4 text-xs font-semibold font-display text-[var(--color-textSecondary)] font-semibold text-xs w-16 text-right"></th>
              </tr>
            </thead>
            {filteredDeployments.length === 0 ? (
              <tbody>
                <tr>
                  <td colSpan="9" className="py-8 text-center text-[var(--color-textSecondary)] font-semibold">
                    No active assignments found matching search criteria.
                  </td>
                </tr>
              </tbody>
            ) : (
              filteredDeployments.map(item => {
                const isExpanded = expandedId === item.rr_id;
                const historyList = histories[item.rr_id] || [];

                return (
                  <tbody key={item.id} className="border-b border-[var(--color-borderLight)]">
                    {/* Primary Row */}
                    <tr 
                      onClick={() => handleRowClick(item.rr_id)}
                      className={`group transition-colors cursor-pointer ${
                        isExpanded 
                          ? 'bg-[var(--color-primary-500)]/[0.04] hover:bg-[var(--color-primary-500)]/[0.06]' 
                          : 'hover:bg-[var(--color-surface-hover)]'
                      }`}
                    >
                      <td className="py-3 px-4 text-center relative">
                        {isExpanded && (
                          <span className="absolute left-0 top-0 bottom-0 w-1 bg-[var(--color-primary-500)]" />
                        )}
                        <ChevronDown 
                          size={14} 
                          className={`text-[var(--color-textSecondary)] transition-transform duration-200 ${isExpanded ? 'rotate-180 text-[var(--color-primary-500)]' : ''}`} 
                        />
                      </td>
                      <td className="py-3 px-4 font-bold font-display text-[var(--color-textPrimary)]">
                        {item.rr_id}
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-semibold text-[var(--color-textPrimary)]">{item.make} {item.model}</div>
                        {item.reg_number && item.reg_number !== 'N/A' && (
                          <div className="text-[10px] text-[var(--color-textSecondary)] font-semibold mt-0.5">REG: {item.reg_number}</div>
                        )}
                      </td>
                      <td className="py-3 px-4 text-[var(--color-textPrimary)] font-medium">
                        {item.project}
                      </td>
                      <td className="py-3 px-4 text-[var(--color-textSecondary)] font-semibold">
                        <div className="flex items-center gap-1.5">
                          <MapPin size={12} className="text-[var(--color-primary-400)] shrink-0" />
                          <span>{item.location}</span>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-[var(--color-textPrimary)] font-semibold">
                        {item.driver || 'No Driver Assigned'}
                      </td>
                      <td className="py-3 px-4">
                        <StatusBadge status={item.status} />
                      </td>
                      <td className="py-3 px-4 font-semibold text-[var(--color-textSecondary)]">
                        {item.date}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button 
                          onClick={(e) => handleReassignClick(item, e)}
                          className="p-1.5 border border-[var(--color-borderLight)] bg-[var(--color-surface)] rounded text-[var(--color-textSecondary)] hover:text-[var(--color-primary-500)] hover:bg-[var(--color-surface-hover)] transition-colors shadow-sm cursor-pointer"
                          title="Reassign / Transfer Equipment"
                        >
                          <Repeat size={12} />
                        </button>
                      </td>
                    </tr>

                    {/* Expandable Accordion Subrow containing animated timeline artwork */}
                    <AnimatePresence initial={false}>
                      {isExpanded && (
                        <tr>
                          <td colSpan="9" className="p-0 border-none bg-[var(--color-background)]/60">
                            <motion.div
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: "auto", opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{ duration: 0.3, ease: "easeInOut" }}
                              className="overflow-hidden"
                            >
                              <div className="p-4 border-y border-[var(--color-borderLight)] bg-[var(--color-background)]/90 shadow-[inset_0_2px_4px_rgba(0,0,0,0.02)]">
                                <div className="w-full space-y-3 pl-12 pr-6">
                                  <div className="flex items-center gap-2 mb-1">
                                    <Repeat size={14} className="text-[var(--color-primary-500)] animate-spin" style={{ animationDuration: '4s' }} />
                                    <span className="text-xs uppercase font-bold text-[var(--color-textPrimary)] tracking-widest">Assignment & Location History</span>
                                  </div>

                                  {historyList.length === 0 ? (
                                    <div className="text-center py-6 text-xs font-semibold text-[var(--color-textSecondary)]">
                                      No historical deployments recorded for this vehicle.
                                    </div>
                                  ) : (
                                    /* Scrollable container for handling large transfer logs */
                                    <div className="max-h-[300px] overflow-y-auto pr-2">
                                      {/* Vertical Timeline Graphic Artwork */}
                                      <div className="relative border-l-2 border-dashed border-[var(--color-borderLight)] ml-4 pl-7 py-1 space-y-3">
                                        {historyList.map((log, index) => {
                                          return (
                                            <div key={log.id} className="relative group">
                                              {/* Node Marker on Line */}
                                              <div className="absolute -left-[35px] top-3.5 flex items-center justify-center">
                                                {log.active ? (
                                                  <div className="relative flex h-3.5 w-3.5">
                                                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                                                    <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-emerald-500 border border-white/20 shadow-[0_0_10px_rgba(16,185,129,0.8)]"></span>
                                                  </div>
                                                ) : (
                                                  <div className="h-2.5 w-2.5 rounded-full bg-[var(--color-borderLight)] border border-[var(--color-textSecondary)]/30 group-hover:bg-[var(--color-primary-400)] transition-colors"></div>
                                                )}
                                              </div>

                                              {/* Node Card Content */}
                                              <div className={`p-2.5 px-3 rounded-lg border transition-all duration-300 ${
                                                log.active 
                                                  ? 'bg-[var(--color-primary-500)]/[0.04] border-[var(--color-primary-500)]/30 shadow-[0_0_15px_rgba(239,68,68,0.05)]' 
                                                  : 'bg-[var(--color-surface)]/20 border-[var(--color-borderLight)] hover:border-[var(--color-textSecondary)]/40 hover:bg-[var(--color-surface)]/30'
                                              }`}>
                                                <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                                                  <div className="flex items-center gap-2">
                                                    <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${
                                                      log.active 
                                                        ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
                                                        : 'bg-[var(--color-surface)] text-[var(--color-textSecondary)] border border-[var(--color-borderLight)]'
                                                    }`}>
                                                      {log.active ? 'Current Deployment' : 'Past Assignment'}
                                                    </span>
                                                    <div className="flex items-center gap-1 text-[10px] font-semibold text-[var(--color-textSecondary)]">
                                                      <Calendar size={10} />
                                                      <span>{log.date}</span>
                                                    </div>
                                                  </div>
                                                </div>

                                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                                                  <div>
                                                    <span className="text-[9px] uppercase font-bold text-[var(--color-textSecondary)] tracking-wide">Destination Site</span>
                                                    <div className="flex items-center gap-1.5 mt-0.5 font-bold text-[var(--color-textPrimary)]">
                                                      <MapPin size={11} className="text-[var(--color-primary-500)]" />
                                                      <span>{log.to}</span>
                                                    </div>
                                                    <span className="text-[9px] font-semibold text-[var(--color-textSecondary)] block mt-0.5">Origin: {log.from}</span>
                                                  </div>

                                                  <div>
                                                    <span className="text-[9px] uppercase font-bold text-[var(--color-textSecondary)] tracking-wide">Assigned Operator</span>
                                                    <div className="flex items-center gap-1.5 mt-0.5 font-bold text-[var(--color-textPrimary)]">
                                                      <User size={11} className="text-[var(--color-primary-500)]" />
                                                      <span>{log.driver}</span>
                                                    </div>
                                                  </div>

                                                  <div className="sm:border-l sm:border-[var(--color-borderLight)] sm:pl-4">
                                                    <span className="text-[9px] uppercase font-bold text-[var(--color-textSecondary)] tracking-wide">Transfer Notes</span>
                                                    {log.notes ? (
                                                      <div className="flex items-start gap-1.5 mt-0.5 text-[11px] text-[var(--color-textSecondary)]">
                                                        <MessageSquare size={10} className="mt-0.5 text-[var(--color-primary-500)] shrink-0" />
                                                        <p className="italic font-medium">{log.notes}</p>
                                                      </div>
                                                    ) : (
                                                      <p className="text-[11px] text-[var(--color-textSecondary)] italic">No additional notes.</p>
                                                    )}
                                                  </div>
                                                </div>
                                              </div>
                                            </div>
                                          );
                                        })}
                                      </div>
                                    </div>
                                  )}
                                </div>
                              </div>
                            </motion.div>
                          </td>
                        </tr>
                      )}
                    </AnimatePresence>
                  </tbody>
                );
              })
            )}
          </table>
        </div>
      </div>

      {/* Transfer / Reassign Modal */}
      <AnimatePresence>
        {showModal && (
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
                  <Repeat size={14} className="text-[var(--color-primary-500)]" strokeWidth={2.5} />
                  <span className="text-xs font-semibold text-[var(--color-textPrimary)] tracking-wide">Configure Equipment Assignment</span>
                </div>
                <button onClick={() => setShowModal(false)} className="px-4 py-1.5 text-[var(--color-textSecondary)] hover:bg-[#e81123] hover:text-white transition-colors cursor-pointer">
                  <X size={12} strokeWidth={2.5} />
                </button>
              </div>

              <form onSubmit={handleTransferSubmit} className="p-5 space-y-4">
                <div>
                  <label className="form-label text-[var(--color-textPrimary)]">Equipment</label>
                  <div className="mt-1">
                    <SearchableCombobox 
                      options={fleetOptions}
                      selectedValue={formData.rr_id}
                      onChange={val => setFormData({ ...formData, rr_id: val })}
                      placeholder="Select equipment to assign..."
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="form-label text-[var(--color-textPrimary)]">Destination Project</label>
                    <select
                      className="glass-input mt-1"
                      value={formData.project}
                      onChange={e => setFormData({ ...formData, project: e.target.value })}
                    >
                      {Object.keys(projectLocations).map(proj => (
                        <option key={proj} value={proj}>{proj}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="form-label text-[var(--color-textPrimary)]">Site Location</label>
                    <select
                      className="glass-input mt-1"
                      value={formData.location}
                      onChange={e => setFormData({ ...formData, location: e.target.value })}
                    >
                      {(projectLocations[formData.project] || []).map(loc => (
                        <option key={loc} value={loc}>{loc}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="form-label text-[var(--color-textPrimary)]">Assign Driver</label>
                    <div className="mt-1">
                      <SearchableCombobox 
                        options={driverOptions}
                        selectedValue={formData.driver}
                        onChange={val => setFormData({ ...formData, driver: val })}
                        placeholder="Choose driver..."
                      />
                    </div>
                  </div>
                  <div>
                    <label className="form-label text-[var(--color-textPrimary)]">Deployment Status</label>
                    <select
                      className="glass-input mt-1"
                      value={formData.status}
                      onChange={e => setFormData({ ...formData, status: e.target.value })}
                    >
                      <option value="Working">Working (Active Site)</option>
                      <option value="Parked">Parked (Idle/Yard)</option>
                      <option value="In Maintenance">In Maintenance (Workshop)</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4">
                  <div>
                    <label className="form-label text-[var(--color-textPrimary)]">Transfer Date</label>
                    <div className="relative mt-1">
                      <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-textSecondary)] opacity-60" size={14} />
                      <input 
                        type="date"
                        required
                        className="glass-input pl-9 text-xs"
                        value={formData.date}
                        onChange={e => setFormData({ ...formData, date: e.target.value })}
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="form-label text-[var(--color-textPrimary)]">Transfer / Assignment Notes</label>
                  <textarea
                    rows="3"
                    className="glass-input resize-none py-2 mt-1"
                    placeholder="Enter reason for transfer, assignment conditions, or details..."
                    value={formData.notes}
                    onChange={e => setFormData({ ...formData, notes: e.target.value })}
                  />
                </div>

                <div className="pt-2 flex justify-end gap-3">
                  <button 
                    type="button" 
                    onClick={() => setShowModal(false)}
                    className="btn-secondary py-1.5 px-4"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit" 
                    className="btn-primary py-1.5 px-4"
                  >
                    Save Assignment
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
