import React from 'react';
import { useApp } from '../contexts/AppContext';
import { 
    FaChartBar, FaFileInvoice, FaCashRegister, FaUsers, FaBoxOpen, FaChartPie, FaClipboardList, 
    FaUserPlus, FaPlusSquare, FaWrench, FaChalkboardTeacher, FaClipboardCheck, FaArrowCircleUp, 
    FaShoppingCart, FaCartPlus, FaSlidersH, FaTruckLoading, FaArrowCircleDown, FaUndo, FaCalculator,
    FaTachometerAlt, FaRegHourglass, FaWarehouse, FaIndustry
} from 'react-icons/fa';
import Accounts from './Accounts';
import Inventory from './Inventory';
import Manufacturing from './Manufacturing';
import Reports from './Reports';
import POS from './POS';
import Warehouses from './Warehouses';
import Treasuries from './Treasuries';
import ReceiptVoucher from './vouchers/ReceiptVoucher';
import PaymentVoucher from './vouchers/PaymentVoucher';

// Placeholder for missing components
const PlaceholderPage = ({ title }: { title: string }) => (
    <div className="flex flex-col items-center justify-center h-full p-8 text-center bg-[var(--background-secondary)]">
        <div className="mb-6" style={{ color: 'var(--accent-color)' }}>
            <FaRegHourglass size={96} />
        </div>
        <h2 className="text-4xl font-bold mb-2 text-[var(--text-primary)]">{title}</h2>
        <p className="text-lg text-[var(--text-secondary)]">هذه الصفحة قيد التطوير وستكون متاحة قريباً.</p>
    </div>
);


// A reusable Tile component to build the dashboard
// FIX: Explicitly type the props for the Tile component to resolve type inference issues with the 'key' prop.
const Tile: React.FC<{
    title: string;
    icon: React.ComponentType<{ className?: string }>;
    color: string; // CSS color or gradient
    onClick: () => void;
    className?: string;
}> = ({ title, icon: Icon, color, onClick, className = '' }) => {
    return (
        <div
            onClick={onClick}
            className={`text-white rounded-md p-4 flex flex-col items-center justify-center cursor-pointer transform hover:-translate-y-1 transition-transform duration-200 shadow-lg hover:shadow-xl w-full min-h-[110px] sm:min-h-[130px]`}
            style={{ background: color }}
        >
            <Icon className="w-10 h-10 mb-3" />
            <h3 className="text-md font-semibold text-center">{title}</h3>
        </div>
    );
};

// Data for all tiles, grouped by sections as in the image
const tileData = {
    main: [
        { id: 'reports', title: 'تقارير', icon: FaChartBar, color: 'var(--primary-color)', component: <Reports />, className: '' },
        { id: 'invoices', title: 'الفواتير', icon: FaFileInvoice, color: 'var(--primary-color)', component: <PlaceholderPage title="الفواتير" />, className: '' },
        { id: 'treasury', title: 'الخزينة', icon: FaCashRegister, color: 'var(--primary-color)', component: <Treasuries />, className: '' },
        { id: 'accounts', title: 'الحسابات', icon: FaUsers, color: 'var(--primary-color)', component: <Accounts />, className: '' },
        { id: 'inventory', title: 'البضاعة', icon: FaBoxOpen, color: 'var(--primary-color)', component: <Inventory />, className: '' },
        { id: 'warehouses', title: 'المخازن', icon: FaWarehouse, color: 'var(--primary-color)', component: <Warehouses />, className: '' },
        { id: 'manufacturing', title: 'التصنيع', icon: FaIndustry, color: 'var(--primary-color)', component: <Manufacturing />, className: '' },
    ],
    reports: [
        { id: 'sales-analysis', title: 'تحليل المبيعات', icon: FaChartPie, color: 'var(--accent-color)', component: <Reports />, className: '' },
        { id: 'daily-movement', title: 'الحركة اليومية', icon: FaClipboardList, color: 'var(--accent-color)', component: <PlaceholderPage title="الحركة اليومية" />, className: '' },
    ],
    quickTour: [
        { id: 'add-account', title: 'إدخال الحسابات', icon: FaUserPlus, color: 'var(--secondary-color)', component: <Accounts />, className: '' },
        { id: 'add-item', title: 'إدخال الأصناف', icon: FaPlusSquare, color: 'var(--secondary-color)', component: <Inventory />, className: '' },
        { id: 'setup', title: 'إعداد النظام', icon: FaWrench, color: 'var(--secondary-color)', component: <Reports />, className: '' },
        { id: 'welcome', title: 'أهلاً بكم', icon: FaChalkboardTeacher, color: 'var(--secondary-color)', component: null, className: '' },
    ],
    stock: [
        { id: 'stock-taking', title: 'جرد مخزن', icon: FaClipboardCheck, color: 'bg-teal-600', component: <Inventory />, className: '' },
        { id: 'stock-adjustment', title: 'تسوية مخزن', icon: FaSlidersH, color: 'bg-teal-600', component: <Inventory />, className: '' },
        { id: 'stock-transfer', title: 'تحويل لمخزن', icon: FaTruckLoading, color: 'bg-teal-600', component: <Inventory />, className: '' },
    ],
    docs: [
        { id: 'sale', title: 'بيع', icon: FaCartPlus, color: 'var(--primary-color)', component: <POS />, className: '' },
        { id: 'purchase', title: 'شراء', icon: FaShoppingCart, color: 'var(--danger-color)', component: <POS />, className: '' },
        { id: 'payment-voucher', title: 'صرف', icon: FaArrowCircleUp, color: 'var(--danger-color)', component: <PaymentVoucher />, className: '' },
    ],
    returnsAndReceipts: [
        { id: 'sales-return', title: 'مرتجع بيع', icon: FaUndo, color: 'var(--primary-color)', component: <PlaceholderPage title="مرتجع بيع" />, className: '' },
        { id: 'purchase-return', title: 'مرتجع شراء', icon: FaUndo, color: 'var(--danger-color)', component: <PlaceholderPage title="مرتجع شراء" />, className: '' },
        { id: 'price-offer', title: 'عرض أسعار', icon: FaCalculator, color: 'var(--primary-color)', component: <PlaceholderPage title="عرض أسعار" />, className: '' },
        { id: 'receipt-voucher', title: 'قبض', icon: FaArrowCircleDown, color: 'var(--primary-color)', component: <ReceiptVoucher />, className: '' },
    ]
};



const Dashboard: React.FC = () => {
    const { addTab } = useApp();

    const handleTileClick = (item: any) => {
        if (item.component) {
            addTab({ 
                id: item.id, 
                title: item.title, 
                icon: item.icon, 
                component: item.component 
            });
        }
    };
    
  return (
    <div className="h-full text-[var(--text-primary)] bg-[var(--background-primary)] overflow-auto">
      <div className="p-4 sm:p-6 md:p-8 h-full">
        <div className="flex flex-col md:flex-row gap-8 md:gap-12 h-full">
          {/* Main content on the left */}
          <div className="flex-grow flex flex-col gap-6 min-h-0">
            {/* Top row of tiles */}
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {tileData.main.map(item => <Tile key={item.id} title={item.title} icon={item.icon} color={item.color} className={item.className} onClick={() => handleTileClick(item)} />)}
            </div>
            
            {/* Second row: Reports and Quick Tour */}
            <div className="flex flex-col md:flex-row gap-10 flex-grow">
              <div className="space-y-2 min-w-0">
                <h4 className="text-gray-300 font-semibold">تقارير</h4>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                   {tileData.reports.map(item => <Tile key={item.id} title={item.title} icon={item.icon} color={item.color} className={item.className} onClick={() => handleTileClick(item)} />)}
                </div>
              </div>
              
              <div className="space-y-2 min-w-0">
                <h4 className="text-gray-300 font-semibold">ابدأ بمشاهدة الجولة السريعة</h4>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                   {tileData.quickTour.map(item => <Tile key={item.id} title={item.title} icon={item.icon} color={item.color} className={item.className} onClick={() => handleTileClick(item)} />)}
                </div>
              </div>
            </div>
            
            {/* Third row: Mixed actions */}
            <div className="flex flex-col md:flex-row gap-10 flex-grow">
              <div className="flex-grow space-y-3 min-w-0">
                <h4 className="text-gray-300 font-semibold">حدد نوع المستند</h4>
                <div className="flex flex-col gap-4">
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                    {tileData.docs.map(item => <Tile key={item.id} title={item.title} icon={item.icon} color={item.color} className={item.className} onClick={() => handleTileClick(item)} />)}
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                    {tileData.returnsAndReceipts.map(item => <Tile key={item.id} title={item.title} icon={item.icon} color={item.color} className={item.className} onClick={() => handleTileClick(item)} />)}
                  </div>
                </div>
              </div>
              
              <div className="space-y-3 min-w-0">
                <h4 className="text-gray-300 font-semibold">&nbsp;</h4> {/* Empty title for alignment */}
                <div className="grid grid-cols-2 gap-4">
                    <Tile title={tileData.stock[0].title} icon={tileData.stock[0].icon} color={tileData.stock[0].color} className={tileData.stock[0].className} onClick={() => handleTileClick(tileData.stock[0])} />
                   <div className="flex flex-col gap-4">
                      <Tile title={tileData.stock[1].title} icon={tileData.stock[1].icon} color={tileData.stock[1].color} className={tileData.stock[1].className} onClick={() => handleTileClick(tileData.stock[1])} />
                      <Tile title={tileData.stock[2].title} icon={tileData.stock[2].icon} color={tileData.stock[2].color} className={tileData.stock[2].className} onClick={() => handleTileClick(tileData.stock[2])} />
                   </div>
                </div>
              </div>
            </div>
          </div>
          
          {/* Right side branding */}
          <div className="w-full md:w-80 flex-shrink-0 text-right">
            <h1 className="text-5xl font-bold leading-tight" style={{textShadow: '2px 2px 4px rgba(0,0,0,0.5)'}}>Fuji Plus ERP</h1>
            <p className="mt-4 text-lg text-gray-300">
              النظام المتكامل لإدارة شركات تصنيع وتوريد كروت المصاعد والمخازن في العالم العربي
            </p>
            <div className="mt-8 bg-green-600 w-40 h-40 sm:w-48 sm:h-48 ms-auto flex flex-col items-center justify-center rounded-lg shadow-2xl">
              <FaTachometerAlt size={70} />
              <span className="text-2xl font-bold mt-2">Fuji Plus</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;