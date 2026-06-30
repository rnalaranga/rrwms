import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Truck, MapPin, Wrench, Droplets, ArrowUpRight, ArrowDownRight, Activity, Zap, AlertTriangle } from 'lucide-react';

export default function Dashboard() {
  const navigate = useNavigate();
  const [showFuelAlert, setShowFuelAlert] = useState(false);

  useEffect(() => {
    const checkFuelPrices = () => {
      const stored = localStorage.getItem('fuel_prices');
      const todayStr = new Date().toISOString().split('T')[0];
      let prices = [];
      if (stored) {
        try {
          prices = JSON.parse(stored);
        } catch (e) {
          // ignore
        }
      }
      const isSet = prices.some(log => log.date === todayStr);
      setShowFuelAlert(!isSet);
    };

    checkFuelPrices();
    
    // Poll checks
    const interval = setInterval(checkFuelPrices, 30000);
    return () => clearInterval(interval);
  }, []);

  const StatCard = ({ title, value, trend, trendValue, icon: Icon, color }) => (
    <div className="glass-panel p-5 relative group overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-[var(--color-primary-500)]/0 to-[var(--color-primary-500)]/0 group-hover:from-[var(--color-primary-500)]/5 transition-colors duration-500"></div>
      
      <div className="relative z-10 flex justify-between items-start mb-4">
        <p className="text-xs font-semibold font-display text-[var(--color-textSecondary)] font-semibold text-xs">{title}</p>
        <div className={`p-2 rounded-lg border border-[var(--color-borderLight)] bg-[var(--color-surface)] shadow-sm`} style={{ color }}>
          <Icon size={18} strokeWidth={2.5} />
        </div>
      </div>
      
      <div className="relative z-10 flex items-baseline gap-2">
        <h3 className="text-3xl font-semibold font-display text-[var(--color-textPrimary)] tracking-tighter">{value}</h3>
      </div>
      
      <div className={`relative z-10 flex items-center gap-1.5 mt-2 text-xs font-semibold ${trend === 'up' ? 'text-emerald-500' : 'text-rose-500'}`}>
        <div className={`p-0.5 rounded-full ${trend === 'up' ? 'bg-emerald-500/20' : 'bg-rose-500/20'}`}>
          {trend === 'up' ? <ArrowUpRight size={10} strokeWidth={4} /> : <ArrowDownRight size={10} strokeWidth={4} />}
        </div>
        <span>{trendValue}</span>
        <span className="text-[var(--color-textSecondary)] font-semibold ml-1">vs last month</span>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 bg-[var(--color-primary-500)]/10 text-[var(--color-primary-500)] rounded-lg border border-[var(--color-primary-500)]/20 shadow-sm">
          <Activity size={20} strokeWidth={2.5} />
        </div>
        <div>
          <h1 className="text-xl font-semibold font-display text-[var(--color-textPrimary)] tracking-tight">System Overview</h1>
          <p className="text-xs font-semibold text-[var(--color-textSecondary)] mt-0.5">Real-time telemetry and fleet metrics</p>
        </div>
      </div>

      {showFuelAlert && (
        <div 
          onClick={() => navigate('/master-data?tab=fuel')}
          className="p-4 bg-orange-500/10 border border-orange-500/20 text-orange-700 dark:text-orange-400 rounded-lg flex items-start gap-3 cursor-pointer hover:bg-orange-500/15 transition-all shadow-sm duration-300"
        >
          <AlertTriangle className="shrink-0 mt-0.5 animate-bounce" size={16} />
          <div className="flex-1">
            <h4 className="text-sm font-bold font-display">Action Required: Today's Fuel Prices Not Set!</h4>
            <p className="text-xs font-semibold text-orange-600/90 dark:text-orange-400/80 mt-0.5">The daily fuel rates for today have not been configured in the system. Click here to configure today's fuel prices.</p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Active Equipment" value="124" trend="up" trendValue="+12%" icon={Truck} color="#38bdf8" />
        <StatCard title="Active Sites" value="18" trend="up" trendValue="+2" icon={MapPin} color="#6366f1" />
        <StatCard title="Pending Repairs" value="8" trend="down" trendValue="-3" icon={Wrench} color="#fbbf24" />
        <StatCard title="Monthly Fuel" value="1,240L" trend="up" trendValue="+8.4%" icon={Droplets} color="#f43f5e" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 glass-panel p-6 flex flex-col relative overflow-hidden">
          <div className="flex justify-between items-center mb-8 relative z-10">
            <div>
              <h3 className="text-base font-semibold font-display text-[var(--color-textPrimary)]">Equipment Utilization</h3>
              <p className="text-xs text-[var(--color-textSecondary)] font-semibold mt-1">Operating hours across all active sites</p>
            </div>
            <select className="glass-input text-xs w-auto py-1.5 font-bold font-display tracking-wide uppercase bg-[var(--color-surface)]">
              <option>This Year</option>
              <option>Last 6 Months</option>
            </select>
          </div>
          
          <div className="flex-1 relative border-b border-[var(--color-borderLight)] mt-2 min-h-[250px] flex items-end justify-between px-2 gap-2">
            {/* Clean Bar Chart using pure HTML/CSS */}
            {[45, 60, 35, 75, 50, 85, 65, 90, 70, 80, 55, 65].map((h, i) => (
              <div key={i} className="relative w-full flex flex-col justify-end h-full group">
                <div 
                  className="w-full bg-gradient-to-t from-[var(--color-primary-600)] to-[var(--color-primary-400)] rounded-t-sm opacity-80 group-hover:opacity-100 transition-opacity" 
                  style={{ height: `${h}%` }}
                ></div>
                {/* Tooltip on hover */}
                <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-[var(--color-surface)] border border-[var(--color-borderLight)] px-2 py-1 rounded text-xs font-semibold text-[var(--color-textPrimary)] opacity-0 group-hover:opacity-100 transition-opacity shadow-sm pointer-events-none">
                  {h * 10}h
                </div>
              </div>
            ))}
          </div>
          <div className="flex justify-between text-xs font-semibold font-display text-[var(--color-textSecondary)] mt-3 px-2 font-semibold text-xs relative z-10">
            <span>Jan</span><span>Feb</span><span>Mar</span><span>Apr</span><span>May</span><span>Jun</span><span>Jul</span><span>Aug</span><span>Sep</span><span>Oct</span><span>Nov</span><span>Dec</span>
          </div>
        </div>
        
        <div className="glass-panel p-6 flex flex-col relative overflow-hidden">
          <h3 className="text-base font-semibold font-display text-[var(--color-textPrimary)]">Critical Alerts</h3>
          <p className="text-xs text-[var(--color-textSecondary)] font-semibold mt-1 mb-6">Requires immediate operational attention</p>
          
          <div className="flex-1 space-y-3">
            {[
              { title: 'Emission Test Expiring', desc: 'FMX Dump Truck AB-1234', time: '14d', color: 'text-orange-500', bg: 'bg-orange-500/10 border-orange-500/20', icon: Zap },
              { title: 'Revenue License Overdue', desc: 'Toyota Hilux WP-8899', time: '-2d', color: 'text-rose-500', bg: 'bg-rose-500/10 border-rose-500/20', icon: Wrench },
              { title: 'Insurance Expiring', desc: 'Caterpillar 320 Excavator', time: '21d', color: 'text-orange-500', bg: 'bg-orange-500/10 border-orange-500/20', icon: Zap },
            ].map((alert, i) => (
              <div key={i} className="group flex gap-3 items-start p-3 bg-[var(--color-surface)]/40 border border-[var(--color-borderLight)] rounded-lg hover:bg-[var(--color-surface-hover)] hover:border-[var(--color-textSecondary)] transition-all cursor-pointer shadow-sm">
                <div className={`p-2 rounded-md shrink-0 border ${alert.bg} ${alert.color}`}>
                  <alert.icon size={14} strokeWidth={2.5} />
                </div>
                <div className="flex-1 min-w-0 pt-0.5">
                  <p className="text-xs font-semibold text-[var(--color-textPrimary)] truncate tracking-tight">{alert.title}</p>
                  <p className="text-[10px] font-semibold text-[var(--color-textSecondary)] truncate mt-0.5">{alert.desc}</p>
                </div>
                <span className="text-[9px] font-bold font-display text-[var(--color-textSecondary)] bg-[var(--color-background)] px-1.5 py-0.5 rounded-sm border border-[var(--color-borderLight)] uppercase">{alert.time}</span>
              </div>
            ))}
          </div>
          <button className="w-full mt-4 py-2 text-xs font-bold font-display font-semibold text-xs text-[var(--color-textPrimary)] hover:text-[var(--color-primary-500)] transition-colors text-center border border-[var(--color-borderLight)] bg-[var(--color-surface)] rounded-lg hover:bg-[var(--color-surface-hover)] shadow-sm">
            View All Alerts
          </button>
        </div>
      </div>
    </div>
  );
}
