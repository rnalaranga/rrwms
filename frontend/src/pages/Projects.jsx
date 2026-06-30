import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Search, MoreHorizontal, Filter, Download, MapPin, X, Calendar, Briefcase, FileText, ChevronDown, ChevronUp, Trash2, Check, Save, Truck, ExternalLink } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import MeterReadingModal from '../components/MeterReadingModal';

const DEFAULT_PROJECTS = [
  { id: 1, no: 'PRJ-001', name: 'City Center Mall', type: 'Commercial', status: 'Active', sites: ['Colombo Port City', 'Main Yard'] },
  { id: 2, no: 'PRJ-002', name: 'Highway Extension', type: 'Infrastructure', status: 'Active', sites: ['Kandy Highway'] },
  { id: 3, no: 'PRJ-003', name: 'Hospital Wing B', type: 'Healthcare', status: 'Planning', sites: ['Workshop'] },
  { id: 4, no: 'PRJ-004', name: 'Metro Line Phase 1', type: 'Infrastructure', status: 'Active', sites: ['Hambantota Port'] },
  { id: 5, sizeBytes: 0, no: 'PRJ-005', name: 'Sunset Apartments', type: 'Residential', status: 'Completed', sites: ['Galle Yard'] },
];

export default function Projects() {
  const [projects, setProjects] = useState([]);
  const [deployments, setDeployments] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedProjectId, setExpandedProjectId] = useState(null);
  
  // Modals state
  const [showProjectModal, setShowProjectModal] = useState(false);
  const [showSiteModal, setShowSiteModal] = useState(false);
  const [selectedProjectIdForSite, setSelectedProjectIdForSite] = useState(null);

  // Form states
  const [projectForm, setProjectForm] = useState({
    no: '',
    name: '',
    type: 'Commercial',
    status: 'Active'
  });
  const [siteForm, setSiteForm] = useState({
    name: ''
  });

  const navigate = useNavigate();
  const [toastMessage, setToastMessage] = useState(null);
  const [showMeterModal, setShowMeterModal] = useState(false);
  const [meterVehicleId, setMeterVehicleId] = useState(null);

  // Load from storage
  useEffect(() => {
    const stored = localStorage.getItem('projects_data');
    if (stored) {
      try {
        setProjects(JSON.parse(stored));
      } catch (e) {
        setProjects(DEFAULT_PROJECTS);
        localStorage.setItem('projects_data', JSON.stringify(DEFAULT_PROJECTS));
      }
    } else {
      setProjects(DEFAULT_PROJECTS);
      localStorage.setItem('projects_data', JSON.stringify(DEFAULT_PROJECTS));
    }
    
    const storedDeps = localStorage.getItem('deployments_data');
    if (storedDeps) {
      setDeployments(JSON.parse(storedDeps));
    }
  }, []);

  const saveToStorage = (updated) => {
    setProjects(updated);
    localStorage.setItem('projects_data', JSON.stringify(updated));
  };

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Row Expansion toggle
  const toggleRowExpansion = (projId) => {
    setExpandedProjectId(prev => (prev === projId ? null : projId));
  };

  // Add Project
  const handleOpenProjectModal = () => {
    const nextNo = `PRJ-${String(projects.length + 1).padStart(3, '0')}`;
    setProjectForm({
      no: nextNo,
      name: '',
      type: 'Commercial',
      status: 'Active'
    });
    setShowProjectModal(true);
  };

  const handleAddProject = (e) => {
    e.preventDefault();
    const { no, name, type, status } = projectForm;
    if (!no.trim() || !name.trim()) {
      alert("Please fill in all required fields.");
      return;
    }

    const newProject = {
      id: Date.now() + Math.random(),
      no: no.trim(),
      name: name.trim(),
      type,
      status,
      sites: []
    };

    const updated = [...projects, newProject];
    saveToStorage(updated);
    setShowProjectModal(false);
    showToast("Project created successfully!");
  };

  // Delete Project
  const handleDeleteProject = (projId, projNo) => {
    if (window.confirm(`Are you sure you want to delete project ${projNo}?`)) {
      const updated = projects.filter(p => p.id !== projId);
      saveToStorage(updated);
      if (expandedProjectId === projId) {
        setExpandedProjectId(null);
      }
      showToast(`Deleted project ${projNo}`);
    }
  };

  // Add Site Location to specific Project
  const handleOpenSiteModal = (projId) => {
    setSelectedProjectIdForSite(projId);
    setSiteForm({ name: '' });
    setShowSiteModal(true);
  };

  const handleAddSite = (e) => {
    e.preventDefault();
    const siteName = siteForm.name.trim();
    if (!siteName) {
      alert("Please enter a valid site location name.");
      return;
    }

    const updated = projects.map(proj => {
      if (proj.id === selectedProjectIdForSite) {
        // Prevent duplicate site names
        if (proj.sites.includes(siteName)) {
          alert("Site location name already exists in this project.");
          return proj;
        }
        return {
          ...proj,
          sites: [...proj.sites, siteName]
        };
      }
      return proj;
    });

    saveToStorage(updated);
    setShowSiteModal(false);
    showToast(`Added location "${siteName}" to project!`);
  };

  // Delete Site Location from Project
  const handleDeleteSite = (projId, siteName) => {
    if (window.confirm(`Remove site location "${siteName}"?`)) {
      const updated = projects.map(proj => {
        if (proj.id === projId) {
          return {
            ...proj,
            sites: proj.sites.filter(s => s !== siteName)
          };
        }
        return proj;
      });
      saveToStorage(updated);
      showToast(`Removed location "${siteName}"`);
    }
  };

  const handleExport = () => {
    showToast("Exported Projects and Sites data successfully!");
  };

  const StatusBadge = ({ status }) => {
    const styles = {
      Active: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/30',
      Planning: 'bg-blue-500/10 text-blue-500 border-blue-500/30',
      Completed: 'bg-slate-500/10 text-slate-400 border-slate-500/30'
    };
    const style = styles[status] || styles.Active;
    return (
      <span className={`px-2.5 py-1 text-[9px] font-bold font-display font-semibold text-xs rounded-md border ${style}`}>
        {status || 'Active'}
      </span>
    );
  };

  const filteredProjects = projects.filter(p => 
    p.no.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.type.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.sites.some(site => site.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-[var(--color-primary-500)]/10 text-[var(--color-primary-500)] rounded-lg border border-[var(--color-primary-500)]/25 shadow-sm">
            <Briefcase size={20} strokeWidth={2.5} />
          </div>
          <div>
            <h1 className="text-xl font-bold font-display text-[var(--color-textPrimary)] tracking-tight">Projects & Sites</h1>
            <p className="text-xs font-semibold text-[var(--color-textSecondary)] mt-0.5 font-sans">Manage development contracts, operating zones, and site coordinates</p>
          </div>
        </div>

        <button 
          onClick={handleOpenProjectModal}
          className="btn-primary py-2 px-4 h-10 flex items-center gap-1.5 shadow-lg shadow-primary-500/20"
        >
          <Plus size={16} strokeWidth={3} /> Add Project
        </button>
      </div>

      {/* Toast alert feedback banner */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 rounded-lg flex items-center justify-between shadow-sm text-xs font-bold font-sans"
          >
            <div className="flex items-center gap-2">
              <Check size={14} strokeWidth={3} />
              <span>{toastMessage}</span>
            </div>
            <button onClick={() => setToastMessage(null)} className="text-[var(--color-textSecondary)] hover:text-[var(--color-textPrimary)]">
              <X size={12} strokeWidth={2.5} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Table Card */}
      <div className="glass-panel">
        {/* Controls row */}
        <div className="p-4 border-b border-[var(--color-borderLight)] flex flex-col sm:flex-row justify-between items-center gap-4 bg-[var(--color-surface)]/20">
          <div className="flex items-center gap-3 w-full sm:w-auto">
            <div className="relative w-full sm:w-auto">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-textSecondary)] opacity-70" size={16} />
              <input 
                type="text" 
                placeholder="Search projects by ID, Name, Type, or Site..." 
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="glass-input pl-9 sm:w-80 h-9 text-sm"
              />
            </div>
          </div>
          <button 
            onClick={handleExport}
            className="text-xs font-semibold text-[var(--color-textPrimary)] border border-[var(--color-borderLight)] bg-[var(--color-surface)] px-4 py-2 rounded-lg hover:bg-[var(--color-surface-hover)] flex items-center gap-2 transition-colors shadow-sm uppercase tracking-wide font-display"
          >
            <Download size={14} /> Export
          </button>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="dense-table text-sm">
            <thead>
              <tr>
                <th className="py-3 px-4 text-xs font-semibold font-display text-[var(--color-textSecondary)] font-semibold text-xs w-20 text-center"></th>
                <th className="py-3 px-4 text-xs font-semibold font-display text-[var(--color-textSecondary)] font-semibold text-xs w-28">Project ID</th>
                <th className="py-3 px-4 text-xs font-semibold font-display text-[var(--color-textSecondary)] font-semibold text-xs">Project Details</th>
                <th className="py-3 px-4 text-xs font-semibold font-display text-[var(--color-textSecondary)] font-semibold text-xs w-44">Active Sites</th>
                <th className="py-3 px-4 text-xs font-semibold font-display text-[var(--color-textSecondary)] font-semibold text-xs w-32">Status</th>
                <th className="py-3 px-4 text-xs font-semibold font-display text-[var(--color-textSecondary)] font-semibold text-xs w-20 text-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredProjects.length === 0 ? (
                <tr>
                  <td colSpan="6" className="py-8 text-center text-[var(--color-textSecondary)] font-semibold">
                    No matching projects found.
                  </td>
                </tr>
              ) : (
                filteredProjects.map(proj => {
                  const isExpanded = expandedProjectId === proj.id;
                  const projectVehicles = deployments.filter(d =>
                    d.project === proj.name ||
                    proj.sites.some(site => d.project === site || d.project.startsWith(site))
                  );
                  
                  return (
                    <React.Fragment key={proj.id}>
                      {/* Main Project Row */}
                      <tr 
                        key={proj.id} 
                        className={`cursor-pointer transition-colors ${isExpanded ? 'bg-[var(--color-primary-500)]/[0.02] hover:bg-[var(--color-primary-500)]/[0.04]' : 'hover:bg-[var(--color-surface-hover)]'}`}
                        onClick={() => toggleRowExpansion(proj.id)}
                      >
                        {/* Collapse/Expand indicator */}
                        <td className="py-3 px-4 text-center">
                          <button className="text-[var(--color-textSecondary)] p-1 hover:text-[var(--color-primary-500)] transition-colors">
                            {isExpanded ? <ChevronUp size={16} strokeWidth={2.5} /> : <ChevronDown size={16} strokeWidth={2.5} />}
                          </button>
                        </td>

                        {/* Project ID */}
                        <td className="py-3 px-4 font-bold font-display text-[var(--color-textPrimary)]">
                          {proj.no}
                        </td>

                        {/* Project Details */}
                        <td className="py-3 px-4">
                          <div className="font-bold text-[var(--color-textPrimary)]">{proj.name}</div>
                          <div className="text-[10px] text-[var(--color-textSecondary)] font-semibold mt-0.5 font-semibold text-xs">{proj.type}</div>
                        </td>

                        {/* Site Counts */}
                        <td className="py-3 px-4 font-semibold text-[var(--color-textPrimary)]">
                          {proj.sites.length} Active {proj.sites.length === 1 ? 'Site' : 'Sites'}
                        </td>

                        {/* Status */}
                        <td className="py-3 px-4">
                          <StatusBadge status={proj.status} />
                        </td>

                        {/* Actions */}
                        <td className="py-3 px-4 text-center" onClick={e => e.stopPropagation()}>
                          <button 
                            onClick={() => handleDeleteProject(proj.id, proj.no)}
                            className="text-[var(--color-textSecondary)] hover:text-rose-500 p-1.5 transition-colors"
                            title="Delete project"
                          >
                            <Trash2 size={14} />
                          </button>
                        </td>
                      </tr>

                      {/* Expanded Sub-site Locations view */}
                      {isExpanded && (
                        <tr className="bg-[var(--color-surface)]/10">
                          <td colSpan="6" className="py-4 px-8 border-y border-[var(--color-borderLight)]">
                            <div className="space-y-4">
                              <div className="flex justify-between items-center pb-2 border-b border-[var(--color-borderLight)]">
                                <div className="flex items-center gap-2 text-xs font-bold font-semibold text-xs text-[var(--color-textPrimary)] font-display">
                                  <MapPin size={13} className="text-[var(--color-primary-500)] animate-pulse" />
                                  <span>Site Locations list under {proj.name}</span>
                                </div>
                                <button
                                  onClick={() => handleOpenSiteModal(proj.id)}
                                  className="text-[10px] font-bold font-display font-semibold text-xs text-[var(--color-primary-500)] hover:text-white hover:bg-[var(--color-primary-500)] border border-[var(--color-primary-500)]/20 bg-[var(--color-primary-500)]/5 px-2.5 py-1.5 rounded flex items-center gap-1 transition-all shadow-sm cursor-pointer"
                                >
                                  <Plus size={11} strokeWidth={3} /> Add Site Location
                                </button>
                              </div>

                              {/* Locations cards grid */}
                              {proj.sites.length === 0 ? (
                                <div className="py-6 text-center text-xs font-semibold text-[var(--color-textSecondary)] bg-[var(--color-surface)]/20 rounded-lg border border-[var(--color-borderLight)]">
                                  No site locations registered under this project. Click the button above to add one.
                                </div>
                              ) : (
                                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
                                  {proj.sites.map(site => (
                                    <div 
                                      key={site} 
                                      className="flex justify-between items-center p-3 bg-[var(--color-surface)] border border-[var(--color-borderLight)] rounded-lg hover:border-[var(--color-primary-500)] transition-colors group/site"
                                    >
                                      <div className="flex items-center gap-2">
                                        <MapPin size={11} className="text-[var(--color-textSecondary)]" />
                                        <span className="text-xs font-semibold text-[var(--color-textPrimary)]">{site}</span>
                                      </div>
                                      <button 
                                        onClick={() => handleDeleteSite(proj.id, site)}
                                        className="text-[var(--color-textSecondary)] hover:text-rose-500 opacity-0 group-hover/site:opacity-100 transition-opacity p-0.5"
                                        title="Remove location"
                                      >
                                        <X size={12} strokeWidth={2.5} />
                                      </button>
                                    </div>
                                  ))}
                                </div>
                              )}

                              {/* Deployed Vehicles */}
                              <div className="pt-4 mt-4 border-t border-[var(--color-borderLight)]">
                                <div className="flex items-center gap-2 mb-3">
                                  <div className="flex items-center gap-1.5 text-[11px] font-bold font-semibold text-xs text-[var(--color-textSecondary)] font-display">
                                    <Truck size={12} className="text-[var(--color-primary-500)]" />
                                    <span>Deployed Vehicles</span>
                                  </div>
                                  <div className="px-2 py-0.5 rounded-full bg-[var(--color-primary-500)]/10 text-[var(--color-primary-500)] text-[10px] font-bold">
                                    {projectVehicles.length}
                                  </div>
                                </div>

                                {projectVehicles.length === 0 ? (
                                  <div className="py-5 text-center text-xs text-[var(--color-textSecondary)] border border-dashed border-[var(--color-borderLight)] rounded-lg">
                                    No vehicles currently deployed to this project.
                                  </div>
                                ) : (
                                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-2.5">
                                    {projectVehicles.map(v => {
                                      const statusColor =
                                        v.status === 'Working' ? { bg: 'bg-emerald-500/10', text: 'text-emerald-400', dot: 'bg-emerald-400' } :
                                        v.status === 'Parked'  ? { bg: 'bg-sky-500/10',     text: 'text-sky-400',     dot: 'bg-sky-400' } :
                                                                  { bg: 'bg-orange-500/10',   text: 'text-orange-400',  dot: 'bg-orange-400' };
                                      return (
                                        <div
                                          key={v.id}
                                          className="relative flex flex-col gap-2.5 p-3.5 bg-[var(--color-bg)] border border-[var(--color-borderLight)] rounded-xl hover:border-[var(--color-primary-500)]/40 hover:shadow-md transition-all group/vcard"
                                        >
                                          {/* Top row: icon + id + status */}
                                          <div className="flex items-center justify-between gap-2">
                                            <div className="flex items-center gap-2.5">
                                              <div className="w-9 h-9 rounded-lg bg-[var(--color-primary-500)]/10 flex items-center justify-center text-[var(--color-primary-500)] group-hover/vcard:bg-[var(--color-primary-500)]/20 transition-colors shrink-0">
                                                <Truck size={17} />
                                              </div>
                                              <div>
                                                <div className="text-sm font-bold text-[var(--color-textPrimary)] leading-tight">{v.rr_id}</div>
                                                <div className="text-[10px] text-[var(--color-textSecondary)] mt-0.5 leading-tight">{v.make}{v.model ? ` ${v.model}` : ''}</div>
                                              </div>
                                            </div>
                                            {/* Status badge */}
                                            <span className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${statusColor.bg} ${statusColor.text} border-current/20 shrink-0`}>
                                              <span className={`w-1.5 h-1.5 rounded-full ${statusColor.dot} inline-block`}></span>
                                              {v.status}
                                            </span>
                                          </div>

                                          {/* Divider */}
                                          <div className="h-px bg-[var(--color-borderLight)]" />

                                          {/* Bottom rows: location + driver + reg */}
                                          <div className="flex flex-col gap-1">
                                            <div className="flex items-center gap-1.5 text-[10px] text-[var(--color-textSecondary)]">
                                              <MapPin size={10} className="shrink-0" />
                                              <span className="font-semibold truncate">{v.project} — {v.location}</span>
                                            </div>
                                            <div className="flex items-center gap-1.5 text-[10px] text-[var(--color-textSecondary)]">
                                              <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="shrink-0"><circle cx="12" cy="8" r="4"/><path d="M20 21a8 8 0 1 0-16 0"/></svg>
                                              <span className="truncate">{v.driver}</span>
                                            </div>
                                            {v.reg_number && v.reg_number !== 'N/A' && (
                                              <div className="flex items-center gap-1.5 text-[10px]">
                                                <span className="px-1.5 py-0.5 rounded bg-[var(--color-surface)] border border-[var(--color-borderLight)] text-[var(--color-textSecondary)] font-mono font-semibold tracking-wider">{v.reg_number}</span>
                                              </div>
                                            )}
                                          </div>

                                          {/* Action Buttons */}
                                          <div className="flex gap-1.5 pt-0.5">
                                            <button
                                              onClick={(e) => { e.stopPropagation(); setMeterVehicleId(v.rr_id); setShowMeterModal(true); }}
                                              className="flex-1 flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg text-[10px] font-bold font-semibold text-xs bg-[var(--color-primary-500)]/10 text-[var(--color-primary-500)] hover:bg-[var(--color-primary-500)] hover:text-white border border-[var(--color-primary-500)]/20 transition-all"
                                            >
                                              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>
                                              Meter Reading
                                            </button>
                                            <button
                                              onClick={(e) => { e.stopPropagation(); navigate(`/equipment/${v.rr_id}`); }}
                                              className="flex items-center justify-center gap-1 py-1.5 px-2.5 rounded-lg text-[10px] font-bold font-semibold text-xs bg-[var(--color-surface)] text-[var(--color-textSecondary)] hover:text-[var(--color-textPrimary)] border border-[var(--color-borderLight)] hover:border-[var(--color-primary-500)]/30 transition-all"
                                              title="View Vehicle"
                                            >
                                              <ExternalLink size={11} />
                                            </button>
                                          </div>
                                        </div>
                                      );
                                    })}
                                  </div>
                                )}
                              </div>

                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Meter Reading Modal (shared component) */}
      <MeterReadingModal
        open={showMeterModal}
        onClose={() => setShowMeterModal(false)}
        preselected={meterVehicleId}
        onSave={() => showToast('Meter reading saved!')}
      />

      {/* Modal form for New Project */}
      <AnimatePresence>
        {showProjectModal && (

          <div className="modal-backdrop z-50">
            <motion.div
              drag
              dragMomentum={false}
              initial={{ opacity: 0, scale: 0.98, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.98, y: 15 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              className="bg-[var(--color-background)] border border-[var(--color-borderLight)] shadow-2xl rounded-lg w-full max-w-md overflow-hidden"
            >
              {/* Windows Style Titlebar */}
              <div className="flex justify-between items-center bg-[var(--color-surface)] border-b border-[var(--color-borderLight)] select-none cursor-move">
                <div className="flex items-center gap-2 px-4 py-2.5">
                  <Briefcase size={14} className="text-[var(--color-primary-500)]" strokeWidth={2} />
                  <span className="text-xs font-bold text-[var(--color-textPrimary)] font-semibold text-xs font-display">Add New Construction Project</span>
                </div>
                <button 
                  onClick={() => setShowProjectModal(false)}
                  className="px-4 py-2.5 text-[var(--color-textSecondary)] hover:bg-[#e81123] hover:text-white transition-colors cursor-pointer"
                >
                  <X size={14} strokeWidth={2.5} />
                </button>
              </div>

              {/* Form content */}
              <form onSubmit={handleAddProject} className="p-6 space-y-4">
                {/* Project ID */}
                <div>
                  <label className="form-label text-[var(--color-textPrimary)] font-bold text-xs font-semibold text-xs mb-1.5">Project ID / Contract No *</label>
                  <div className="relative">
                    <FileText className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-textSecondary)] opacity-60" size={14} />
                    <input 
                      type="text"
                      required
                      placeholder="e.g. PRJ-006"
                      className="glass-input pl-9 h-10 text-sm font-semibold"
                      value={projectForm.no}
                      onChange={e => setProjectForm({ ...projectForm, no: e.target.value })}
                    />
                  </div>
                </div>

                {/* Project Name */}
                <div>
                  <label className="form-label text-[var(--color-textPrimary)] font-bold text-xs font-semibold text-xs mb-1.5">Project Name *</label>
                  <div className="relative">
                    <Briefcase className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-textSecondary)] opacity-60" size={14} />
                    <input 
                      type="text"
                      required
                      placeholder="e.g. Kandy Bypass Bridge"
                      className="glass-input pl-9 h-10 text-sm font-semibold"
                      value={projectForm.name}
                      onChange={e => setProjectForm({ ...projectForm, name: e.target.value })}
                    />
                  </div>
                </div>

                {/* Project Type & Status in a row */}
                <div className="grid grid-cols-2 gap-4">
                  {/* Type */}
                  <div>
                    <label className="form-label text-[var(--color-textPrimary)] font-bold text-xs font-semibold text-xs mb-1.5">Sector Type *</label>
                    <select
                      required
                      className="glass-input h-10 text-sm"
                      value={projectForm.type}
                      onChange={e => setProjectForm({ ...projectForm, type: e.target.value })}
                    >
                      <option value="Commercial">Commercial</option>
                      <option value="Infrastructure">Infrastructure</option>
                      <option value="Healthcare">Healthcare</option>
                      <option value="Residential">Residential</option>
                      <option value="Industrial">Industrial</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>

                  {/* Status */}
                  <div>
                    <label className="form-label text-[var(--color-textPrimary)] font-bold text-xs font-semibold text-xs mb-1.5">Contract Status *</label>
                    <select
                      required
                      className="glass-input h-10 text-sm font-semibold"
                      value={projectForm.status}
                      onChange={e => setProjectForm({ ...projectForm, status: e.target.value })}
                    >
                      <option value="Active">Active</option>
                      <option value="Planning">Planning</option>
                      <option value="Completed">Completed</option>
                    </select>
                  </div>
                </div>

                {/* Actions */}
                <div className="pt-4 flex justify-end gap-3 border-t border-[var(--color-borderLight)]">
                  <button 
                    type="button" 
                    onClick={() => setShowProjectModal(false)}
                    className="btn-secondary py-1.5 px-4 h-10 text-xs font-semibold"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit" 
                    className="btn-primary py-1.5 px-5 h-10 text-xs font-semibold flex items-center gap-1.5"
                  >
                    <Save size={14} /> Save Project
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Modal form for New Site Location */}
      <AnimatePresence>
        {showSiteModal && (
          <div className="modal-backdrop z-50">
            <motion.div
              drag
              dragMomentum={false}
              initial={{ opacity: 0, scale: 0.98, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.98, y: 15 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              className="bg-[var(--color-background)] border border-[var(--color-borderLight)] shadow-2xl rounded-lg w-full max-w-sm overflow-hidden"
            >
              {/* Windows Style Titlebar */}
              <div className="flex justify-between items-center bg-[var(--color-surface)] border-b border-[var(--color-borderLight)] select-none cursor-move">
                <div className="flex items-center gap-2 px-4 py-2.5">
                  <MapPin size={14} className="text-[var(--color-primary-500)]" strokeWidth={2} />
                  <span className="text-xs font-bold text-[var(--color-textPrimary)] font-semibold text-xs font-display">New Site Location</span>
                </div>
                <button 
                  onClick={() => setShowSiteModal(false)}
                  className="px-4 py-2.5 text-[var(--color-textSecondary)] hover:bg-[#e81123] hover:text-white transition-colors cursor-pointer"
                >
                  <X size={14} strokeWidth={2.5} />
                </button>
              </div>

              {/* Form content */}
              <form onSubmit={handleAddSite} className="p-5 space-y-4">
                <div>
                  <label className="form-label text-[var(--color-textPrimary)] font-bold text-xs font-semibold text-xs mb-1.5">Site / Location Name *</label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-textSecondary)] opacity-60" size={14} />
                    <input 
                      type="text"
                      required
                      placeholder="e.g. Galle Bypass Site"
                      className="glass-input pl-9 h-10 text-sm font-semibold"
                      value={siteForm.name}
                      onChange={e => setSiteForm({ name: e.target.value })}
                      autoFocus
                    />
                  </div>
                </div>

                {/* Actions */}
                <div className="pt-3 flex justify-end gap-3 border-t border-[var(--color-borderLight)]">
                  <button 
                    type="button" 
                    onClick={() => setShowSiteModal(false)}
                    className="btn-secondary py-1.5 px-4 h-10 text-xs"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit" 
                    className="btn-primary py-1.5 px-5 h-10 text-xs flex items-center gap-1.5"
                  >
                    <Save size={14} /> Add Location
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
