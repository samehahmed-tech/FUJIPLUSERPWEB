import React, { useState, useEffect } from 'react';
import { Warehouse, Product } from '../types';
import api from '../services/api';

interface ImportReviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (products: any[]) => void;
  productsToImport: any[];
  warehouses: Warehouse[];
}

const ImportReviewModal: React.FC<ImportReviewModalProps> = ({ isOpen, onClose, onConfirm, productsToImport, warehouses }) => {
  const [products, setProducts] = useState<any[]>([]);
  const [globalWarehouse, setGlobalWarehouse] = useState<string>('');

  useEffect(() => {
    // Initialize products with a default warehouse if available
    const initialWarehouseId = warehouses.length > 0 ? warehouses[0]._id : '';
    setProducts(productsToImport.map(p => ({ ...p, warehouseId: initialWarehouseId })));
    setGlobalWarehouse(initialWarehouseId);
  }, [productsToImport, warehouses]);

  const handleProductWarehouseChange = (index: number, warehouseId: string) => {
    const updatedProducts = [...products];
    updatedProducts[index].warehouseId = warehouseId;
    setProducts(updatedProducts);
  };

  const handleGlobalWarehouseChange = (warehouseId: string) => {
    setGlobalWarehouse(warehouseId);
    setProducts(products.map(p => ({ ...p, warehouseId })));
  };

  const handleConfirm = () => {
    onConfirm(products);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
      <div className="bg-[var(--background-secondary)] p-6 rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] flex flex-col">
        <h2 className="text-2xl font-bold mb-4 text-[var(--text-primary)]">مراجعة الأصناف المستوردة</h2>
        
        <div className="mb-4">
          <label className="block text-[var(--text-secondary)] mb-2">تطبيق مخزن واحد على الكل:</label>
          <select
            value={globalWarehouse}
            onChange={(e) => handleGlobalWarehouseChange(e.target.value)}
            className="w-full p-2 border border-[var(--border-color)] rounded-md bg-[var(--background-secondary)]"
          >
            {warehouses.map(w => (
              <option key={w._id} value={w._id}>{w.name}</option>
            ))}
          </select>
        </div>

        <div className="flex-1 overflow-y-auto">
          <table className="w-full text-right">
            <thead className="bg-[var(--background-tertiary)] sticky top-0">
              <tr>
                <th className="p-3 font-semibold">اسم الصنف</th>
                <th className="p-3 font-semibold">الكمية</th>
                <th className="p-3 font-semibold">سعر البيع</th>
                <th className="p-3 font-semibold">المخزن</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p, index) => (
                <tr key={index} className="border-b border-[var(--border-color)]">
                  <td className="p-3">{p.name}</td>
                  <td className="p-3">{p.quantity}</td>
                  <td className="p-3">{p.price}</td>
                  <td className="p-3">
                    <select
                      value={p.warehouseId}
                      onChange={(e) => handleProductWarehouseChange(index, e.target.value)}
                      className="w-full p-1 border border-[var(--border-color)] rounded-md bg-[var(--background-secondary)]"
                    >
                      {warehouses.map(w => (
                        <option key={w._id} value={w._id}>{w.name}</option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-6 flex justify-end gap-4">
          <button onClick={onClose} className="p-2 rounded-md bg-gray-600 text-white font-semibold hover:bg-gray-700">
            إلغاء
          </button>
          <button onClick={handleConfirm} className="p-2 rounded-md bg-blue-600 text-white font-semibold hover:bg-blue-700">
            تأكيد الاستيراد
          </button>
        </div>
      </div>
    </div>
  );
};

export default ImportReviewModal;
