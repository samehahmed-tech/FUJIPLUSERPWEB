
import React from 'react';
import TabbedContent from './TabbedContent';

const Layout: React.FC = () => {
  return (
    <div className="h-screen bg-transparent text-[var(--text-primary)] flex flex-col">
      <TabbedContent />
    </div>
  );
};

export default Layout;