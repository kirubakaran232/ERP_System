import React from 'react';
import { useLocation } from 'react-router-dom';
import { FiMenu, FiBell, FiSearch } from 'react-icons/fi';

const Navbar = ({ toggleSidebar }) => {
  const location = useLocation();
  const pathParts = location.pathname.split('/').filter(Boolean);
  
  const getPageTitle = () => {
    if (pathParts.length === 0) return 'Dashboard';
    const mainPath = pathParts[0];
    return mainPath.charAt(0).toUpperCase() + mainPath.slice(1);
  };

  return (
    <header className="h-16 bg-[var(--bg-primary)]/80 backdrop-blur-md border-b border-[var(--border-color)] sticky top-0 z-20 px-4 flex items-center justify-between">
      <div className="flex items-center gap-4">
        <button 
          onClick={toggleSidebar}
          className="p-2 -ml-2 text-[var(--text-muted)] hover:text-white md:hidden"
        >
          <FiMenu size={20} />
        </button>
        <h1 className="text-xl font-semibold text-white tracking-tight">{getPageTitle()}</h1>
      </div>

      <div className="flex items-center gap-4">
        {/* Search placeholder */}
        <div className="hidden md:flex items-center bg-[var(--bg-tertiary)] border border-[var(--border-color)] rounded-full px-3 py-1.5 focus-within:border-[var(--accent-primary)] focus-within:ring-1 focus-within:ring-[var(--accent-primary)] transition-all">
          <FiSearch className="text-[var(--text-muted)] mr-2" />
          <input 
            type="text" 
            placeholder="Quick search..." 
            className="bg-transparent border-none outline-none text-sm w-48 text-white placeholder-[var(--text-muted)]"
          />
        </div>

        <button className="relative p-2 text-[var(--text-muted)] hover:text-white transition-colors">
          <FiBell size={20} />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[var(--status-danger)] animate-pulse"></span>
        </button>
      </div>
    </header>
  );
};

export default Navbar;
