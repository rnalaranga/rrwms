import { useState } from 'react';
import { UserCheck, Plus, Search, Filter, Contact, Phone, MapPin, X, Award, Eye, Clipboard } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import SearchableCombobox from '../components/SearchableCombobox';

export default function Drivers() {
  const [drivers, setDrivers] = useState([
    { id: 1, name: 'A. Ranjith Perera', epf_no: 'EPF-4021', y_no: 'Y-89240', city: 'Kandy', telephone: '0771234567', license_type: 'Heavy Vehicle' },
    { id: 2, name: 'M. Nimal Siriwardena', epf_no: 'EPF-3112', y_no: 'Y-67210', city: 'Colombo', telephone: '0719876543', license_type: 'Heavy Vehicle' },
    { id: 3, name: 'K. Samantha Silva', epf_no: 'EPF-5014', y_no: 'Y-99881', city: 'Galle', telephone: '0751122334', license_type: 'Light Vehicle' },
  ]);

  const SRI_LANKAN_CITIES = [
    { rr_id: 'Colombo', name: 'Colombo', reg_number: 'Western Province', classification: 'City' },
    { rr_id: 'Gampaha', name: 'Gampaha', reg_number: 'Western Province', classification: 'City' },
    { rr_id: 'Kalutara', name: 'Kalutara', reg_number: 'Western Province', classification: 'City' },
    { rr_id: 'Kandy', name: 'Kandy', reg_number: 'Central Province', classification: 'City' },
    { rr_id: 'Matale', name: 'Matale', reg_number: 'Central Province', classification: 'City' },
    { rr_id: 'Nuwara Eliya', name: 'Nuwara Eliya', reg_number: 'Central Province', classification: 'City' },
    { rr_id: 'Galle', name: 'Galle', reg_number: 'Southern Province', classification: 'City' },
    { rr_id: 'Matara', name: 'Matara', reg_number: 'Southern Province', classification: 'City' },
    { rr_id: 'Hambantota', name: 'Hambantota', reg_number: 'Southern Province', classification: 'City' },
    { rr_id: 'Jaffna', name: 'Jaffna', reg_number: 'Northern Province', classification: 'City' },
    { rr_id: 'Mannar', name: 'Mannar', reg_number: 'Northern Province', classification: 'City' },
    { rr_id: 'Vavuniya', name: 'Vavuniya', reg_number: 'Northern Province', classification: 'City' },
    { rr_id: 'Mullaitivu', name: 'Mullaitivu', reg_number: 'Northern Province', classification: 'City' },
    { rr_id: 'Kilinochchi', name: 'Kilinochchi', reg_number: 'Northern Province', classification: 'City' },
    { rr_id: 'Batticaloa', name: 'Batticaloa', reg_number: 'Eastern Province', classification: 'City' },
    { rr_id: 'Trincomalee', name: 'Trincomalee', reg_number: 'Eastern Province', classification: 'City' },
    { rr_id: 'Ampara', name: 'Ampara', reg_number: 'Eastern Province', classification: 'City' },
    { rr_id: 'Kurunegala', name: 'Kurunegala', reg_number: 'North Western Province', classification: 'City' },
    { rr_id: 'Puttalam', name: 'Puttalam', reg_number: 'North Western Province', classification: 'City' },
    { rr_id: 'Anuradhapura', name: 'Anuradhapura', reg_number: 'North Central Province', classification: 'City' },
    { rr_id: 'Polonnaruwa', name: 'Polonnaruwa', reg_number: 'North Central Province', classification: 'City' },
    { rr_id: 'Badulla', name: 'Badulla', reg_number: 'Uva Province', classification: 'City' },
    { rr_id: 'Monaragala', name: 'Monaragala', reg_number: 'Uva Province', classification: 'City' },
    { rr_id: 'Ratnapura', name: 'Ratnapura', reg_number: 'Sabaragamuwa Province', classification: 'City' },
    { rr_id: 'Kegalle', name: 'Kegalle', reg_number: 'Sabaragamuwa Province', classification: 'City' },
    { rr_id: 'Negombo', name: 'Negombo', reg_number: 'Western Province', classification: 'City' }
  ];

  const [searchQuery, setSearchQuery] = useState('');
  const [showRegModal, setShowRegModal] = useState(false);

  // Form State
  const [newDriver, setNewDriver] = useState({
    name: '',
    epf_no: '',
    y_no: '',
    city: 'Colombo',
    telephone: '',
    license_type: 'Heavy Vehicle'
  });

  const handleRegisterSubmit = (e) => {
    e.preventDefault();
    if (!newDriver.name || !newDriver.epf_no || !newDriver.y_no || !newDriver.telephone) return;

    const registered = {
      id: Date.now(),
      name: newDriver.name,
      epf_no: newDriver.epf_no,
      y_no: newDriver.y_no,
      city: newDriver.city,
      telephone: newDriver.telephone,
      license_type: newDriver.license_type
    };

    setDrivers([registered, ...drivers]);
    setShowRegModal(false);

    // Reset Form
    setNewDriver({
      name: '',
      epf_no: '',
      y_no: '',
      city: 'Colombo',
      telephone: '',
      license_type: 'Heavy Vehicle'
    });
  };

  // Calculations
  const totalDrivers = drivers.length;
  const heavyDrivers = drivers.filter(d => d.license_type === 'Heavy Vehicle').length;
  const lightDrivers = drivers.filter(d => d.license_type === 'Light Vehicle').length;

  const LicenseBadge = ({ type }) => {
    const styles = {
      'Heavy Vehicle': 'bg-rose-500/10 text-rose-400 border-rose-500/20',
      'Light Vehicle': 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
    };
    return (
      <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded border text-[9px] font-bold font-display font-semibold text-xs ${styles[type] || styles['Light Vehicle']}`}>
        {type}
      </span>
    );
  };

  const filteredDrivers = drivers.filter(driver => 
    driver.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    driver.epf_no.toLowerCase().includes(searchQuery.toLowerCase()) ||
    driver.y_no.toLowerCase().includes(searchQuery.toLowerCase()) ||
    driver.city.toLowerCase().includes(searchQuery.toLowerCase()) ||
    driver.telephone.includes(searchQuery)
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-[var(--color-primary-500)]/10 text-[var(--color-primary-500)] rounded-lg border border-[var(--color-primary-500)]/20 shadow-sm">
            <UserCheck size={20} strokeWidth={2.5} />
          </div>
          <div>
            <h1 className="text-xl font-bold font-display text-[var(--color-textPrimary)] tracking-tight">Driver Registration</h1>
            <p className="text-xs font-semibold text-[var(--color-textSecondary)] mt-0.5">Register drivers and operator profiles with licensing credentials</p>
          </div>
        </div>
        <button 
          onClick={() => setShowRegModal(true)} 
          className="btn-primary"
        >
          <Plus size={16} strokeWidth={3} /> Register Driver
        </button>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="glass-panel p-5 relative group overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-[var(--color-primary-500)]/0 to-[var(--color-primary-500)]/0 group-hover:from-[var(--color-primary-500)]/5 transition-colors duration-500"></div>
          <div className="relative z-10 flex justify-between items-start mb-4">
            <p className="text-[10px] font-bold font-display text-[var(--color-textSecondary)] font-semibold text-xs">Total Registered Drivers</p>
            <div className="p-2 rounded-lg border border-[var(--color-borderLight)] bg-[var(--color-surface)] shadow-sm text-sky-400">
              <Contact size={18} strokeWidth={2.5} />
            </div>
          </div>
          <div className="relative z-10 flex items-baseline gap-2">
            <h3 className="text-2xl font-bold font-display text-[var(--color-textPrimary)] tracking-tighter">
              {totalDrivers}
            </h3>
            <span className="text-xs font-semibold text-[var(--color-textSecondary)]">active operators</span>
          </div>
        </div>

        <div className="glass-panel p-5 relative group overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-[var(--color-primary-500)]/0 to-[var(--color-primary-500)]/0 group-hover:from-[var(--color-primary-500)]/5 transition-colors duration-500"></div>
          <div className="relative z-10 flex justify-between items-start mb-4">
            <p className="text-[10px] font-bold font-display text-[var(--color-textSecondary)] font-semibold text-xs">Heavy Vehicle Permits</p>
            <div className="p-2 rounded-lg border border-[var(--color-borderLight)] bg-[var(--color-surface)] shadow-sm text-rose-500 bg-rose-500/10 border-rose-500/20">
              <Award size={18} strokeWidth={2.5} />
            </div>
          </div>
          <div className="relative z-10 flex items-baseline gap-2">
            <h3 className="text-2xl font-bold font-display text-[var(--color-textPrimary)] tracking-tighter">
              {heavyDrivers}
            </h3>
            <span className="text-xs font-semibold text-[var(--color-textSecondary)]">licensed operators</span>
          </div>
        </div>

        <div className="glass-panel p-5 relative group overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-[var(--color-primary-500)]/0 to-[var(--color-primary-500)]/0 group-hover:from-[var(--color-primary-500)]/5 transition-colors duration-500"></div>
          <div className="relative z-10 flex justify-between items-start mb-4">
            <p className="text-[10px] font-bold font-display text-[var(--color-textSecondary)] font-semibold text-xs">Light Vehicle Permits</p>
            <div className="p-2 rounded-lg border border-[var(--color-borderLight)] bg-[var(--color-surface)] shadow-sm text-emerald-400">
              <Award size={18} strokeWidth={2.5} />
            </div>
          </div>
          <div className="relative z-10 flex items-baseline gap-2">
            <h3 className="text-2xl font-bold font-display text-[var(--color-textPrimary)] tracking-tighter">
              {lightDrivers}
            </h3>
            <span className="text-xs font-semibold text-[var(--color-textSecondary)]">licensed drivers</span>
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
              placeholder="Search by Name, EPF, Y No, or City..." 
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
                <th className="py-3 px-4 text-xs font-semibold font-display text-[var(--color-textSecondary)] font-semibold text-xs">Driver Name</th>
                <th className="py-3 px-4 text-xs font-semibold font-display text-[var(--color-textSecondary)] font-semibold text-xs w-36">EPF Number</th>
                <th className="py-3 px-4 text-xs font-semibold font-display text-[var(--color-textSecondary)] font-semibold text-xs w-36">Y Number</th>
                <th className="py-3 px-4 text-xs font-semibold font-display text-[var(--color-textSecondary)] font-semibold text-xs w-36">Home City</th>
                <th className="py-3 px-4 text-xs font-semibold font-display text-[var(--color-textSecondary)] font-semibold text-xs w-44">Telephone</th>
                <th className="py-3 px-4 text-xs font-semibold font-display text-[var(--color-textSecondary)] font-semibold text-xs w-40">License Type</th>
              </tr>
            </thead>
            <tbody>
              {filteredDrivers.length === 0 ? (
                <tr>
                  <td colSpan="6" className="py-8 text-center text-[var(--color-textSecondary)] font-semibold">
                    No drivers found matching the search query.
                  </td>
                </tr>
              ) : (
                filteredDrivers.map(driver => (
                  <tr key={driver.id} className="group hover:bg-[var(--color-surface-hover)] transition-colors">
                    <td className="py-3 px-4 font-semibold text-[var(--color-textPrimary)]">
                      {driver.name}
                    </td>
                    <td className="py-3 px-4 font-semibold text-[var(--color-textSecondary)]">
                      {driver.epf_no}
                    </td>
                    <td className="py-3 px-4 font-semibold text-[var(--color-textSecondary)]">
                      {driver.y_no}
                    </td>
                    <td className="py-3 px-4 text-[var(--color-textPrimary)] font-medium">
                      {driver.city}
                    </td>
                    <td className="py-3 px-4 font-semibold text-[var(--color-textSecondary)]">
                      {driver.telephone}
                    </td>
                    <td className="py-3 px-4">
                      <LicenseBadge type={driver.license_type} />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Register Driver Draggable Modal */}
      <AnimatePresence>
        {showRegModal && (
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
              {/* Windows Style Titlebar */}
              <div className="flex justify-between items-center bg-[var(--color-surface)] border-b border-[var(--color-borderLight)] select-none cursor-move">
                <div className="flex items-center gap-2 px-3 py-1.5">
                  <UserCheck size={14} className="text-[var(--color-primary-500)]" strokeWidth={2.5} />
                  <span className="text-xs font-semibold text-[var(--color-textPrimary)] tracking-wide">Register New Driver</span>
                </div>
                <button onClick={() => setShowRegModal(false)} className="px-4 py-1.5 text-[var(--color-textSecondary)] hover:bg-[#e81123] hover:text-white transition-colors cursor-pointer">
                  <X size={12} strokeWidth={2.5} />
                </button>
              </div>

              <form onSubmit={handleRegisterSubmit} className="p-5 space-y-4">
                <div>
                  <label className="form-label text-[var(--color-textPrimary)]">Driver Full Name</label>
                  <input 
                    type="text"
                    required
                    placeholder="e.g. A. Ranjith Perera"
                    className="glass-input mt-1"
                    value={newDriver.name}
                    onChange={e => setNewDriver({...newDriver, name: e.target.value})}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="form-label text-[var(--color-textPrimary)]">EPF Number</label>
                    <input 
                      type="text"
                      required
                      placeholder="e.g. EPF-4021"
                      className="glass-input mt-1"
                      value={newDriver.epf_no}
                      onChange={e => setNewDriver({...newDriver, epf_no: e.target.value})}
                    />
                  </div>
                  <div>
                    <label className="form-label text-[var(--color-textPrimary)]">Y Number</label>
                    <input 
                      type="text"
                      required
                      placeholder="e.g. Y-89240"
                      className="glass-input mt-1"
                      value={newDriver.y_no}
                      onChange={e => setNewDriver({...newDriver, y_no: e.target.value})}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="form-label text-[var(--color-textPrimary)]">Telephone Number</label>
                    <div className="relative mt-1">
                      <Phone className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-textSecondary)] opacity-60" size={12} />
                      <input 
                        type="tel"
                        required
                        placeholder="e.g. 0771234567"
                        className="glass-input pl-9"
                        value={newDriver.telephone}
                        onChange={e => setNewDriver({...newDriver, telephone: e.target.value})}
                      />
                    </div>
                  </div>
                  <div>
                    <label className="form-label text-[var(--color-textPrimary)]">License Permit Type</label>
                    <select 
                      className="glass-input mt-1"
                      value={newDriver.license_type}
                      onChange={e => setNewDriver({...newDriver, license_type: e.target.value})}
                    >
                      <option>Heavy Vehicle</option>
                      <option>Light Vehicle</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="form-label text-[var(--color-textPrimary)]">Home City (Sri Lanka)</label>
                  <div className="mt-1">
                    <SearchableCombobox 
                      options={SRI_LANKAN_CITIES}
                      selectedValue={newDriver.city}
                      onChange={val => setNewDriver({...newDriver, city: val})}
                      placeholder="Select driver home city..."
                    />
                  </div>
                </div>

                <div className="pt-2 flex justify-end gap-3">
                  <button 
                    type="button" 
                    onClick={() => setShowRegModal(false)}
                    className="btn-secondary py-1.5 px-4"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit" 
                    className="btn-primary py-1.5 px-4"
                  >
                    Register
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
