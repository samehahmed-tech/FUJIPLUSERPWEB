
import React from 'react';
import ThemeManager from './ThemeManager';
import { useApp } from '../contexts/AppContext';
import { FaTachometerAlt, FaCog, FaWarehouse } from 'react-icons/fa';
import DropdownMenu from './ui/DropdownMenu';
import WarehouseTypes from '../pages/WarehouseTypes';

const Header: React.FC = () => {
  const { tabs, activeTabId, setActiveTabId, addTab } = useApp();
  const activeTab = tabs.find(t => t.id === activeTabId);

  const handleDashboardClick = () => {
    setActiveTabId('dashboard');
  };

  const openWarehouseTypesTab = () => {
    addTab({
      id: 'warehouse-types',
      title: 'أنواع المخازن',
      icon: FaWarehouse,
      component: <WarehouseTypes />
    });
  };

  return (
    <header className="flex items-center justify-between h-16 px-6 bg-[var(--background-secondary)] border-b border-[var(--border-color)] shadow-sm flex-shrink-0">
      <div className="flex items-center gap-6">
        <div 
          className="flex items-center gap-3 cursor-pointer group"
          onClick={handleDashboardClick}
        >
          <div className="p-2 rounded-full bg-gradient-to-tr from-[var(--primary-color)] to-[var(--accent-color)] text-white transition-transform duration-300 group-hover:scale-110">
              <FaTachometerAlt className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-bold text-[var(--text-primary)]">Fuji Plus ERP</h1>
        </div>
        
        {activeTab && activeTab.id !== 'dashboard' && (
           <div className="flex items-center gap-3 text-2xl font-bold text-[var(--text-primary)] border-s-2 border-[var(--border-color)] ps-6">
             <activeTab.icon className="text-[var(--accent-color)]" />
             <h2>{activeTab.title}</h2>
           </div>
        )}
      </div>

      <div className="flex items-center space-i-6">
        <ThemeManager />
        <DropdownMenu trigger={
          <button className="p-2 rounded-full hover:bg-[var(--background-tertiary)]">
            <FaCog className="text-[var(--text-secondary)] w-6 h-6" />
          </button>
        }>
          <div className="py-1">
            <a href="#" onClick={openWarehouseTypesTab} className="block px-4 py-2 text-sm text-[var(--text-primary)] hover:bg-[var(--background-tertiary)]">أنواع المخازن</a>
          </div>
        </DropdownMenu>
        <div className="flex items-center space-i-3">
          <img src="https://picsum.photos/40/40" alt="User Avatar" className="w-10 h-10 rounded-full" />
          <div>
            <p className="font-semibold">مدير النظام</p>
            <p className="text-sm text-[var(--text-secondary)]">Administrator</p>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;