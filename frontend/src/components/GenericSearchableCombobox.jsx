import { useState, useRef, useEffect } from 'react';
import { Search, ChevronDown, Check } from 'lucide-react';

export default function GenericSearchableCombobox({ options, value, onChange, placeholder = "Select..." }) {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState('');
  const containerRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const filteredOptions = options.filter(opt => opt.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="relative" ref={containerRef}>
      <div 
        tabIndex={0}
        onClick={() => { setIsOpen(!isOpen); setSearch(''); }}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            setIsOpen(!isOpen);
            setSearch('');
          }
        }}
        className="glass-input flex items-center justify-between cursor-pointer select-none text-left h-[34px] text-xs focus:outline-none focus:border-[var(--color-primary-500)] focus:ring-2 focus:ring-[var(--color-primary-500)]/20"
      >
        <span className={value ? "text-[var(--color-textPrimary)] truncate pr-2" : "text-[var(--color-textSecondary)] truncate pr-2"}>
          {value || placeholder}
        </span>
        <ChevronDown size={14} className={`text-[var(--color-textSecondary)] shrink-0 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
      </div>

      {isOpen && (
        <div className="absolute z-50 w-full mt-1 glass-panel bg-[var(--color-background)] border border-[var(--color-borderLight)] shadow-2xl max-h-60 overflow-y-auto p-2 space-y-2">
          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[var(--color-textSecondary)] opacity-60" size={12} />
            <input 
              type="text"
              placeholder="Search..."
              className="w-full pl-8 pr-3 py-1.5 text-xs bg-[var(--color-surface)] border border-[var(--color-borderLight)] rounded-md focus:outline-none focus:border-[var(--color-primary-500)] focus:ring-1 focus:ring-[var(--color-primary-500)]/20 text-[var(--color-textPrimary)]"
              value={search}
              onChange={e => setSearch(e.target.value)}
              autoFocus
            />
          </div>

          <div className="space-y-0.5">
            {filteredOptions.length === 0 ? (
              <div className="py-2 px-3 text-[11px] text-[var(--color-textSecondary)] text-center font-medium">
                No results found
              </div>
            ) : (
              filteredOptions.map(opt => {
                const isSelected = opt === value;
                return (
                  <div
                    key={opt}
                    onClick={() => {
                      onChange(opt);
                      setIsOpen(false);
                    }}
                    className={`flex items-center justify-between px-3 py-1.5 text-xs rounded cursor-pointer transition-colors ${
                      isSelected 
                        ? 'bg-[var(--color-primary-500)]/15 text-[var(--color-primary-500)] font-bold' 
                        : 'text-[var(--color-textPrimary)] hover:bg-[var(--color-primary-500)]/10 hover:text-[var(--color-primary-600)]'
                    }`}
                  >
                    <span className="truncate">{opt}</span>
                    {isSelected && <Check size={12} className="text-[var(--color-primary-500)] shrink-0" strokeWidth={3} />}
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
