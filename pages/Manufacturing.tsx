import React, { useState } from 'react';
import { FaClipboardList, FaSitemap, FaTasks, FaIndustry } from 'react-icons/fa';
import BomList from './manufacturing/BomList';
import WorkOrders from './manufacturing/WorkOrders';

type ManufacturingView = 'overview' | 'bom' | 'work_orders';

const Manufacturing: React.FC = () => {
  const [activeView, setActiveView] = useState<ManufacturingView>('overview');

  const renderContent = () => {
    switch (activeView) {
      case 'bom':
        return <BomList />;
      case 'work_orders':
        return <WorkOrders />;
      case 'overview':
      default:
        return <Overview onNavigate={setActiveView} />;
    }
  };

  return (
    <div className="h-full">
      <div className="bg-transparent rounded-lg shadow-lg">
        <div className="p-6 flex justify-between items-center border-b border-[var(--border-color)]">
            <h2 className="text-3xl font-bold text-[var(--text-primary)] flex items-center">
              <FaIndustry className="me-4 text-[var(--accent-color)]" />
              وحدة التصنيع
            </h2>
            <div className="flex space-i-2 rounded-lg p-1 bg-[var(--background-tertiary)]">
                <TabButton title="نظرة عامة" isActive={activeView === 'overview'} onClick={() => setActiveView('overview')} />
                <TabButton title="قائمة المواد" isActive={activeView === 'bom'} onClick={() => setActiveView('bom')} />
                <TabButton title="أوامر العمل" isActive={activeView === 'work_orders'} onClick={() => setActiveView('work_orders')} />
            </div>
        </div>
        <div className="min-h-[60vh]">
            {renderContent()}
        </div>
      </div>
    </div>
  );
};

const TabButton: React.FC<{title: string; isActive: boolean; onClick: () => void}> = ({ title, isActive, onClick}) => (
    <button
        onClick={onClick}
        className={`px-4 py-2 rounded-md font-semibold transition-colors duration-200
            ${isActive ? 'bg-[var(--primary-color)] text-white shadow' : 'text-[var(--text-secondary)] hover:bg-[var(--background-primary)]'}
        `}
    >
        {title}
    </button>
)

const Overview: React.FC<{onNavigate: (view: ManufacturingView) => void}> = ({ onNavigate }) => (
    <div className="p-8">
        <p className="text-lg text-[var(--text-secondary)] mb-8">
          هذه الوحدة مخصصة لإدارة عمليات تصنيع كروت المصاعد، من تحديد المكونات إلى تتبع أوامر العمل.
        </p>

        <div className="grid md:grid-cols-3 gap-8">
          <OverviewCard 
            icon={FaSitemap}
            title="قائمة المواد (BOM)"
            description="قم بتحديد المكونات الأولية والكميات المطلوبة لتصنيع كل منتج نهائي."
            color="text-[var(--primary-color)]"
            onClick={() => onNavigate('bom')}
          />
           <OverviewCard 
            icon={FaClipboardList}
            title="أوامر العمل"
            description="أنشئ أوامر عمل لبدء عملية تصنيع كميات محددة من المنتجات."
            color="text-[var(--secondary-color)]"
            onClick={() => onNavigate('work_orders')}
          />
           <OverviewCard 
            icon={FaTasks}
            title="تتبع الإنتاج"
            description="راقب مراحل الإنتاج لكل أمر عمل واستهلاك المواد الخام من المخزون."
            color="text-[var(--accent-color)]"
            onClick={() => onNavigate('work_orders')}
          />
        </div>
    </div>
);

const OverviewCard: React.FC<{icon: React.ElementType, title: string, description: string, color: string, onClick: () => void}> = ({ icon: Icon, title, description, color, onClick}) => (
    <div 
        onClick={onClick}
        className="p-6 rounded-lg bg-[var(--background-tertiary)] text-center transition-transform transform hover:-translate-y-2 cursor-pointer"
    >
        <Icon className={`w-12 h-12 mx-auto mb-4 ${color}`} />
        <h3 className="text-xl font-bold mb-2">{title}</h3>
        <p className="text-[var(--text-secondary)]">
            {description}
        </p>
    </div>
);


export default Manufacturing;
