import re

with open('src/pages/EquipmentProfile.jsx', 'r', encoding='utf-8') as f:
    content = f.read()

# 1. Add states
if 'const [avgFuelConsumption' not in content:
    content = content.replace(
        "const [fuelLogs, setFuelLogs] = useState([]);",
        "const [fuelLogs, setFuelLogs] = useState([]);\n  const [avgFuelConsumption, setAvgFuelConsumption] = useState(0);"
    )

# 2. Replace the Fuel Loading Logic
old_fuel_logic = """    // Load Fuel Logs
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
    setFuelLogs(allFuel);"""

new_fuel_logic = """    // Load Fuel Logs & Calculate Analytics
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
    setAvgFuelConsumption(avgConsumption);"""

content = content.replace(old_fuel_logic, new_fuel_logic)

# 3. Replace the Fuel UI Tab
old_fuel_tab = """          {activeTab === 'fuel' && (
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
          )}"""

new_fuel_tab = """          {activeTab === 'fuel' && (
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
          )}"""

content = content.replace(old_fuel_tab, new_fuel_tab)

# 4. Modify the FuelDetailModal to show AI details
old_fuel_modal_body = """<div className="mt-4 p-4 bg-[var(--color-surface)] border border-[var(--color-borderLight)] rounded-lg shadow-sm">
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
                </div>"""

new_fuel_modal_body = """<div className="mt-4 p-4 bg-[var(--color-surface)] border border-[var(--color-borderLight)] rounded-lg shadow-sm space-y-3">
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
                </div>"""

content = content.replace(old_fuel_modal_body, new_fuel_modal_body)

with open('src/pages/EquipmentProfile.jsx', 'w', encoding='utf-8') as f:
    f.write(content)

print("Updated EquipmentProfile.jsx with Fuel AI")
