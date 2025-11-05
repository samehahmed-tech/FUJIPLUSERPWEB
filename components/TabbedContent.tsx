
import React from 'react';
import { useApp } from '../contexts/AppContext';
import { FaTimes } from 'react-icons/fa';
import ThemeManager from './ThemeManager';

const TabbedContent: React.FC = () => {
  const { tabs, activeTabId, setActiveTabId, removeTab } = useApp();

  return (
    <div className="flex flex-col h-full">
      <div className="flex border-b border-[var(--border-color)] bg-[var(--background-primary)]">
        {tabs.map((tab) => (
          <div
            key={tab.id}
            onClick={() => setActiveTabId(tab.id)}
            className={`flex items-center cursor-pointer p-3 border-s border-[var(--border-color)] transition-all duration-200
              ${activeTabId === tab.id
                ? 'bg-[var(--background-secondary)] text-[var(--primary-color)]'
                : 'bg-[var(--background-tertiary)] text-[var(--text-secondary)] hover:bg-[var(--background-secondary)]'
              }`}
          >
            <tab.icon className="me-2" />
            <span className="font-semibold">{tab.title}</span>
            {tab.id !== 'dashboard' && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  removeTab(tab.id);
                }}
                className="ms-3 p-1 rounded-full text-xs hover:bg-[var(--danger-color)] hover:text-white"
              >
                <FaTimes />
              </button>
            )}
          </div>
        ))}
        <div className="flex-grow border-b border-[var(--border-color)]"></div>
        <div className="flex items-center px-4 border-b border-[var(--border-color)]">
          <ThemeManager />
        </div>
      </div>
      <div className="flex-1 overflow-hidden relative bg-[var(--background-primary)]">
        {tabs.map((tab) => (
          <div
            key={tab.id}
            className={`absolute inset-0 w-full h-full transition-all duration-300 ease-in-out overflow-auto
              ${activeTabId === tab.id
                ? 'opacity-100 translate-x-0'
                : 'opacity-0 -translate-x-5 pointer-events-none'
              }`}
          >
            {tab.component}
          </div>
        ))}
      </div>
    </div>
  );
};

export default TabbedContent;