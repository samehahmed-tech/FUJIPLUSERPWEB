
import React from 'react';
import { FaChartBar, FaChartPie, FaFileAlt, FaBalanceScale, FaWarehouse } from 'react-icons/fa';

const reportItems = [
  { title: "تقرير الحركة اليومية", description: "يعرض جميع الفواتير والسندات التي تم تسجيلها خلال يوم أو أي فترة.", icon: FaFileAlt, color: 'text-yellow-500' },
  { title: "تحليل المبيعات", description: "يتيح لك هذا التقرير إمكانية تحليل المبيعات حسب الصنف أو العميل أو المندوب.", icon: FaChartBar, color: 'text-green-500' },
  { title: "تحليل المشتريات", description: "تحليل المشتريات والمردودات حسب المورد أو الصنف.", icon: FaChartPie, color: 'text-blue-500' },
  { title: "الأرباح والخسائر", description: "يعرض صافي الربح من خلال تحليل الإيرادات والمصروفات.", icon: FaBalanceScale, color: 'text-red-500' },
  { title: "تقرير المخزون", description: "يعرض تفاصيل كميات الأصناف المتوفرة في كل مخزن.", icon: FaWarehouse, color: 'text-indigo-500' }
];

const Reports: React.FC = () => {
  return (
    <div className="h-full">
      <div className="bg-transparent rounded-lg shadow-lg p-6">
        <h2 className="text-3xl font-bold text-[var(--text-primary)] mb-6 border-b border-[var(--border-color)] pb-4">
          التقارير
        </h2>
        <div className="space-y-6">
          {reportItems.map((item, index) => (
            <div key={index} className="flex items-center p-6 bg-[var(--background-tertiary)] rounded-lg cursor-pointer hover:shadow-md hover:bg-[var(--background-secondary)] transition-all duration-300">
              <item.icon className={`w-12 h-12 me-6 ${item.color}`} />
              <div>
                <h3 className="text-xl font-bold text-[var(--text-primary)]">{item.title}</h3>
                <p className="text-[var(--text-secondary)]">{item.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Reports;