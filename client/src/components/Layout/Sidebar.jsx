import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { 
  FiHome, FiBox, FiShoppingCart, FiTruck, 
  FiTool, FiLayers, FiList, FiSettings, FiLogOut, FiMenu, FiX, FiActivity
} from 'react-icons/fi';

const Sidebar = ({ isOpen, toggleSidebar }) => {
  const { dbUser, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const navItems = [
    { name: 'Dashboard', path: '/dashboard', icon: <FiHome />, roles: ['admin', 'sales', 'purchase', 'manufacturing', 'inventory', 'owner'] },
    { name: 'Products', path: '/products', icon: <FiBox />, roles: ['admin', 'inventory', 'owner'] },
    { name: 'Sales', path: '/sales', icon: <FiShoppingCart />, roles: ['admin', 'sales', 'owner'] },
    { name: 'Purchase', path: '/purchase', icon: <FiTruck />, roles: ['admin', 'purchase', 'owner'] },
    { name: 'BoM', path: '/bom', icon: <FiLayers />, roles: ['admin', 'manufacturing', 'owner'] },
    { name: 'Manufacturing', path: '/manufacturing', icon: <FiTool />, roles: ['admin', 'manufacturing', 'owner'] },
    { name: 'Inventory', path: '/inventory', icon: <FiList />, roles: ['admin', 'inventory', 'owner'] },
    { name: 'Audit Logs', path: '/audit', icon: <FiActivity />, roles: ['admin', 'owner'] },
  ];

  const filteredNav = navItems.filter(item => item.roles.includes(dbUser?.role || 'user'));

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-20 md:hidden backdrop-blur-sm"
          onClick={toggleSidebar}
        />
      )}

      {/* Sidebar */}
      <div className={`fixed inset-y-0 left-0 z-30 w-64 bg-[var(--bg-secondary)] border-r border-[var(--border-color)] transform transition-transform duration-300 ease-in-out flex flex-col ${isOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0`}>
        <div className="h-16 flex items-center justify-between px-4 border-b border-[var(--border-color)]">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-[var(--accent-primary)] to-[var(--accent-secondary)] flex items-center justify-center shadow-[var(--shadow-glow)]">
              <span className="font-bold text-white text-lg">F</span>
            </div>
            <span className="font-bold text-lg tracking-tight text-white">FlowForge ERP</span>
          </div>
          <button className="md:hidden text-[var(--text-muted)] hover:text-white" onClick={toggleSidebar}>
            <FiX size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto py-4 px-3 space-y-1 custom-scrollbar">
          {filteredNav.map((item) => (
            <NavLink
              key={item.name}
              to={item.path}
              className={({ isActive }) => `
                flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all
                ${isActive 
                  ? 'bg-gradient-to-r from-[var(--accent-primary)/10] to-transparent text-[var(--accent-primary-light)] border-l-2 border-[var(--accent-primary)]' 
                  : 'text-[var(--text-secondary)] hover:bg-[var(--bg-tertiary)] hover:text-white'}
              `}
              onClick={() => {
                if (window.innerWidth < 768) toggleSidebar();
              }}
            >
              <span className="text-lg">{item.icon}</span>
              {item.name}
            </NavLink>
          ))}
        </div>

        <div className="p-4 border-t border-[var(--border-color)]">
          <div className="flex items-center gap-3 mb-4 p-2 rounded-lg bg-[var(--bg-tertiary)]">
            <div className="w-8 h-8 rounded-full bg-[var(--accent-primary)/20] flex items-center justify-center text-[var(--accent-primary-light)] font-bold">
              {dbUser?.displayName?.charAt(0) || 'U'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-white truncate">{dbUser?.displayName}</p>
              <p className="text-xs text-[var(--text-muted)] truncate capitalize">{dbUser?.role}</p>
            </div>
          </div>
          <button 
            onClick={handleLogout}
            className="flex items-center gap-2 w-full px-3 py-2 text-sm font-medium text-[var(--text-muted)] hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-colors"
          >
            <FiLogOut />
            Sign Out
          </button>
        </div>
      </div>
    </>
  );
};

export default Sidebar;
