import React, { useState } from 'react';
import { useTheme } from '../contexts/ThemeContext';
import { FaPalette, FaPaintBrush, FaImage } from 'react-icons/fa';
import CustomThemeModal from './CustomThemeModal';

const ThemeManager: React.FC = () => {
  const { theme, setTheme, themes } = useTheme();
  const [isOpen, setIsOpen] = useState(false);
  const [isCustomModalOpen, setIsCustomModalOpen] = useState(false);

  const handleThemeChange = (selectedTheme: typeof themes[0]) => {
    setTheme(selectedTheme);
    setIsOpen(false);
  };

  return (
    <>
      <div className="relative">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="p-3 rounded-full hover:bg-[var(--background-tertiary)] transition-colors duration-200"
          aria-label="Change theme"
        >
          <FaPalette className="w-6 h-6 text-[var(--text-secondary)]" />
        </button>
        {isOpen && (
          <div 
            className="absolute top-full left-0 mt-2 w-56 bg-[var(--background-secondary)] border border-[var(--border-color)] rounded-lg shadow-xl z-10 overflow-hidden"
            style={{ transform: 'translateX(-50%)', left: '50%'}}
          >
            <ul className="py-1">
              {themes.map((t) => (
                <li key={t.name}>
                  <button
                    onClick={() => handleThemeChange(t)}
                    className={`w-full text-right px-4 py-2 text-sm transition-colors duration-200 ${
                      theme.name === t.name && theme.name !== 'مخصص'
                        ? 'bg-[var(--primary-color)] text-white'
                        : 'text-[var(--text-primary)] hover:bg-[var(--background-tertiary)]'
                    }`}
                  >
                    {t.name}
                  </button>
                </li>
              ))}
              <li className="border-t border-[var(--border-color)] my-1"></li>
              <li>
                  <button
                    onClick={() => {
                        setIsCustomModalOpen(true);
                        setIsOpen(false);
                    }}
                    className={`w-full text-right px-4 py-2 text-sm flex items-center transition-colors duration-200 ${
                        theme.name === 'مخصص'
                        ? 'bg-[var(--primary-color)] text-white'
                        : 'text-[var(--text-primary)] hover:bg-[var(--background-tertiary)]'
                    }`}
                  >
                      <FaPaintBrush className="me-2"/>
                      تخصيص الواجهة
                  </button>
              </li>
            </ul>
          </div>
        )}
      </div>
      <CustomThemeModal isOpen={isCustomModalOpen} onClose={() => setIsCustomModalOpen(false)} />
    </>
  );
};

export default ThemeManager;
