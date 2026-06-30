import { useState } from 'react';
import { Plus, Search, MoreHorizontal, Filter, Download, UserCheck, Shield } from 'lucide-react';

export default function UserManagement() {
  const [users] = useState([
    { id: 1, no: 'USR-001', name: 'John Doe', nic: '198812345678', contact: '0771234567', email: 'john@rrconstruction.com', role: 'System Admin', status: 'Active' },
    { id: 2, no: 'USR-002', name: 'Sarah Smith', nic: '199023456789', contact: '0712345678', email: 'sarah@rrconstruction.com', role: 'Manager', status: 'Active' },
    { id: 3, no: 'USR-003', name: 'Mike Johnson', nic: '198534567890', contact: '0751234567', email: 'mike@rrconstruction.com', role: 'Operator', status: 'Inactive' },
    { id: 4, no: 'USR-004', name: 'Alice Brown', nic: '199245678901', contact: '0723456789', email: 'alice@rrconstruction.com', role: 'Engineer', status: 'Active' },
  ]);

  const StatusBadge = ({ status }) => {
    const styles = {
      Active: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/30',
      Inactive: 'bg-slate-500/10 text-slate-400 border-slate-500/30'
    };
    const style = styles[status] || styles.Active;
    return (
      <span className={`px-2 py-0.5 text-[9px] font-bold font-display font-semibold text-xs rounded-md border ${style}`}>
        {status || 'Active'}
      </span>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-semibold font-display text-[var(--color-textPrimary)] tracking-tight">System Users</h1>
          <p className="text-sm font-semibold text-[var(--color-textSecondary)] mt-0.5">Manage platform access and roles</p>
        </div>
        <button className="btn-primary shadow-lg shadow-primary-500/20">
          <Plus size={16} strokeWidth={3} /> Add User
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <div className="glass-panel p-4 flex items-center gap-4">
          <div className="p-3 bg-emerald-500/10 text-emerald-500 rounded-lg border border-emerald-500/20">
            <UserCheck size={20} strokeWidth={2.5} />
          </div>
          <div>
            <p className="text-xs font-semibold font-display text-[var(--color-textSecondary)] font-semibold text-xs">Active Users</p>
            <p className="text-2xl font-semibold text-[var(--color-textPrimary)]">24</p>
          </div>
        </div>
        <div className="glass-panel p-4 flex items-center gap-4">
          <div className="p-3 bg-[var(--color-primary-500)]/10 text-[var(--color-primary-500)] rounded-lg border border-[var(--color-primary-500)]/20">
            <Shield size={20} strokeWidth={2.5} />
          </div>
          <div>
            <p className="text-xs font-semibold font-display text-[var(--color-textSecondary)] font-semibold text-xs">Admins</p>
            <p className="text-2xl font-semibold text-[var(--color-textPrimary)]">3</p>
          </div>
        </div>
      </div>

      <div className="glass-panel">
        <div className="p-4 border-b border-[var(--color-borderLight)] flex flex-col sm:flex-row justify-between items-center gap-4 bg-[var(--color-surface)]/20">
          <div className="flex items-center gap-3 w-full sm:w-auto">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-textSecondary)] opacity-70" size={16} />
              <input 
                type="text" 
                placeholder="Search users..." 
                className="glass-input pl-9 sm:w-64"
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
                <th className="py-3 px-4 text-xs font-semibold font-display text-[var(--color-textSecondary)] font-semibold text-xs">User Details</th>
                <th className="py-3 px-4 text-xs font-semibold font-display text-[var(--color-textSecondary)] font-semibold text-xs">Contact</th>
                <th className="py-3 px-4 text-xs font-semibold font-display text-[var(--color-textSecondary)] font-semibold text-xs w-32">Role</th>
                <th className="py-3 px-4 text-xs font-semibold font-display text-[var(--color-textSecondary)] font-semibold text-xs w-24">Status</th>
                <th className="py-3 px-4 text-xs font-semibold font-display text-[var(--color-textSecondary)] font-semibold text-xs text-right w-16"></th>
              </tr>
            </thead>
            <tbody>
              {users.map(item => (
                <tr key={item.id}>
                  <td className="py-2.5 px-4">
                    <div className="flex items-center gap-4">
                      <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-primary-400 to-primary-600 text-white flex items-center justify-center font-bold font-display text-xs shadow-md border border-white/10">
                        {item.name.split(' ').map(n => n[0]).join('')}
                      </div>
                      <div>
                        <div className="font-semibold text-[var(--color-textPrimary)]">{item.name}</div>
                        <div className="text-[11px] text-[var(--color-textSecondary)] font-medium mt-0.5 font-display tracking-wide">{item.no} &middot; NIC: {item.nic}</div>
                      </div>
                    </div>
                  </td>
                  <td className="py-2.5 px-4">
                    <div className="font-semibold text-[var(--color-textPrimary)]">{item.email}</div>
                    <div className="text-[11px] text-[var(--color-textSecondary)] font-medium mt-0.5 font-display tracking-wide">{item.contact}</div>
                  </td>
                  <td className="py-2.5 px-4 font-bold font-display text-[var(--color-textSecondary)] uppercase tracking-wide">
                    {item.role}
                  </td>
                  <td className="py-2.5 px-4">
                    <StatusBadge status={item.status} />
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
    </div>
  );
}
