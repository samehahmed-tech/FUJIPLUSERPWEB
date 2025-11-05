import React, { useState } from 'react';
import { FaPlus, FaTrash, FaPrint, FaFileExport, FaSearch, FaFileExcel, FaShareAlt } from 'react-icons/fa';

const TAB_CONFIG = [
  { id: 'sale', label: 'بيع' },
  { id: 'sales-return', label: 'مرتجع بيع' },
  { id: 'offer', label: 'عرض أسعار' },
  { id: 'purchase', label: 'شراء' },
  { id: 'purchase-return', label: 'مرتجع شراء' },
  { id: 'receipt', label: 'قبض' },
  { id: 'payment', label: 'صرف' },
  { id: 'inventory-transfer', label: 'تحويل لمخزن' },
  { id: 'stock-take', label: 'جرد مخزن' },
  { id: 'stock-adjust', label: 'تسوية مخزن' },
];

const Invoices: React.FC = () => {
  const [activeTab, setActiveTab] = useState('sale');

  return (
    <div className="flex flex-col min-h-[70vh] bg-[var(--background-primary)]">
      {/* Tab Bar */}
      <div className="flex gap-1 border-b border-[var(--border-color)] bg-[var(--background-secondary)] text-[var(--text-primary)] sticky top-0 z-10">
        {TAB_CONFIG.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-6 py-3 font-bold focus:outline-none transition relative ${activeTab === tab.id ? 'bg-[var(--primary-color)] text-white shadow-sm' : 'hover:bg-[var(--background-tertiary)]'}`}
            style={activeTab === tab.id ? { borderBottom: '2px solid var(--accent-color)' } : {}}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Search/filter bar */}
      <form className="flex flex-wrap items-end gap-4 px-6 py-5 bg-[var(--background-secondary)] border-b border-[var(--border-color)] shadow-sm">
        {/* Add inputs/filters as needed here based on active tab */}
        <div>
          <label className="block text-xs mb-1">رقم الفاتورة / المرجع</label>
          <input type="text" className="p-2 rounded-lg border border-[var(--border-color)] bg-[var(--background-primary)] w-32"/>
        </div>
        <div>
          <label className="block text-xs mb-1">من التاريخ</label>
          <input type="date" className="p-2 rounded-lg border border-[var(--border-color)] bg-[var(--background-primary)]"/>
        </div>
        <div>
          <label className="block text-xs mb-1">إلى التاريخ</label>
          <input type="date" className="p-2 rounded-lg border border-[var(--border-color)] bg-[var(--background-primary)]"/>
        </div>
        <div>
          <label className="block text-xs mb-1">المخزن</label>
          <select className="p-2 rounded-lg border border-[var(--border-color)] bg-[var(--background-primary)]">
            <option value="">الكل</option>
            <option value="main">رئيسي</option>
            <option value="branch">فرعي</option>
          </select>
        </div>
        <div>
          <label className="block text-xs mb-1">طريقة الدفع</label>
          <select className="p-2 rounded-lg border border-[var(--border-color)] bg-[var(--background-primary)]">
            <option value="">الكل</option>
            <option value="cash">نقدي</option>
            <option value="credit">آجل</option>
          </select>
        </div>
        <button type="submit" className="flex items-center gap-2 px-6 py-2 rounded-xl bg-[var(--primary-color)] hover:bg-[var(--primary-color-hover)] text-white font-bold shadow">
          <FaSearch/>
          عرض الفواتير
        </button>
      </form>

      {/* Main actions */}
      <div className="flex items-center gap-4 p-4 border-b border-[var(--border-color)] bg-[var(--background-secondary)]">
        <button className="flex items-center gap-2 px-4 py-2 rounded bg-[var(--primary-color)] text-white font-bold"><FaPlus/> فاتورة جديدة</button>
        <button className="flex items-center gap-2 px-4 py-2 rounded bg-[var(--danger-color)] text-white"><FaTrash/> حذف</button>
        <button className="flex items-center gap-2 px-4 py-2 rounded bg-[var(--accent-color)] text-white"><FaPrint/> طباعة</button>
        <button className="flex items-center gap-2 px-4 py-2 rounded bg-green-600 text-white"><FaFileExcel/> تصدير Excel</button>
        <button className="flex items-center gap-2 px-4 py-2 rounded bg-cyan-700 text-white"><FaShareAlt/> مشاركة</button>
      </div>

      {/* Results grid placeholder */}
      <div className="flex-1 p-8 bg-[var(--background-primary)] text-center text-[var(--text-secondary)] flex items-center justify-center min-h-[300px]">
        <div>
          <h2 className="text-2xl font-bold mb-3">حدد ما تبحث عنه أولاً .. ثم اضغط عرض الفواتير</h2>
          <p className="text-lg">سوف تظهر الفواتير هنا بشكل متقدم وقابل لفلترة/تصدير/طباعة</p>
        </div>
      </div>
      {/* Table/grid + pagination will go here in next steps */}
    </div>
  );
};

export default Invoices;

