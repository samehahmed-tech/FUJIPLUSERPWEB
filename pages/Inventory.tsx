
import React, { useState, useMemo, useRef, useEffect } from 'react';
import { FaPlus, FaEdit, FaTrash, FaShareAlt, FaPrint, FaFileAlt, FaWarehouse, FaSync, FaPowerOff, FaSearch, FaEllipsisH, FaFileCsv } from 'react-icons/fa';
import * as XLSX from 'xlsx';
import { Product, Warehouse } from '../types';
import ProductFormModal from '../components/ProductFormModal';
import ImportReviewModal from '../components/ImportReviewModal';
import api from '../services/api';

const Inventory: React.FC = () => {
    const [products, setProducts] = useState<Product[]>([]);
    const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
    const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
    const [warehouseTypes, setWarehouseTypes] = useState<{_id: string; name: string}[]>([]);
    const [selectedWarehouseType, setSelectedWarehouseType] = useState<string>('');
    // Load products from API
    const loadProducts = async () => {
        try {
            const res = await api.get('/products');
            setProducts(res.data);
        } catch (e) {
            console.error('Error loading products', e);
        }
    };
    const loadWarehouses = async () => {
        try {
            const res = await api.get('/warehouses');
            setWarehouses(res.data);
        } catch (e) {
            console.error('Error loading warehouses', e);
        }
    };
    const loadWarehouseTypes = async () => {
        try { const res = await api.get('/warehouseTypes'); setWarehouseTypes(res.data);} catch(e){ console.error(e); }
    };
    useEffect(() => { loadProducts(); loadWarehouses(); loadWarehouseTypes(); }, []);

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isImportModalOpen, setIsImportModalOpen] = useState(false);
    const [productsToImport, setProductsToImport] = useState<any[]>([]);
    const [searchTerm, setSearchTerm] = useState('');
    const fileInputRef = useRef<HTMLInputElement>(null);

    const getWarehouseNameForProduct = (p: Product): string => {
        const anyP = p as any;
        const wh = anyP.warehouse;
        if (wh && typeof wh === 'object' && wh.name) return wh.name as string;
        if (wh && typeof wh === 'string') {
            const found = warehouses.find(w => w._id === wh);
            return found?.name || '';
        }
        return '';
    };

    const renderSelectedProductWarehouseRow = (p: Product | null) => {
        if (!p) return null;
        return (
            <tr>
                <td className="p-1">{getWarehouseNameForProduct(p)}</td>
                <td className="p-1 font-bold">{(p.totalQuantity ?? (p as any).quantity ?? 0)}</td>
            </tr>
        );
    };

    const handleSelectProduct = (product: Product) => {
        setSelectedProduct(product._id === selectedProduct?._id ? null : product);
    };
    
    const filteredProducts = useMemo(() => {
        const lowercasedTerm = (searchTerm || '').toLowerCase();
        const base = (!searchTerm ? products : products.filter(p =>
            p.name?.toLowerCase().includes(lowercasedTerm) ||
            p.barcode?.toLowerCase().includes(lowercasedTerm) ||
            p.category?.toLowerCase().includes(lowercasedTerm) ||
            (p.code1 && p.code1.toLowerCase().includes(lowercasedTerm))
        ));
        if (!selectedWarehouseType) return base;
        return base.filter(p => {
            const anyP = p as any;
            const wid = typeof anyP.warehouse === 'object' ? anyP.warehouse?._id : anyP.warehouse;
            const wh = warehouses.find(w => w._id === wid);
            const typeName = (wh as any)?.type?.name;
            return typeName === selectedWarehouseType;
        });
    }, [searchTerm, products, selectedWarehouseType, warehouses]);


    const openModal = (product: Product | null) => {
        setSelectedProduct(product);
        setIsModalOpen(true);
    };
    
    const handleDeleteProduct = async () => {
        if (!selectedProduct) return;
        if (window.confirm(`هل أنت متأكد من حذف صنف "${selectedProduct.name}"؟ لا يمكن التراجع عن هذا الإجراء.`)) {
            // Note: backend uses Mongo _id; Inventory model here uses demo fields. Adjust when modal integrates.
            // For now, if backend returns _id, prefer that path; else code-based delete not supported server-side.
            try {
                const id = selectedProduct._id;
                if (id) {
                    await api.delete(`/products/${id}`);
                    const res = await api.get('/products');
                    setProducts(res.data);
                }
            setSelectedProduct(null);
            } catch (e) {
                console.error('Error deleting product', e);
            }
        }
    };

    const handleExportCSV = () => {
        const rows = products.map(p => ({
            'الاسم': p.name || '',
            'الكمية': p.totalQuantity ?? (p as any).quantity ?? 0,
            'السعر': p.price ?? 0,
        }));
        const ws = XLSX.utils.json_to_sheet(rows);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'الأصناف');
        XLSX.writeFile(wb, 'products_template.xlsx');
    };

    const handlePrintList = () => {
        const w = window.open('', '_blank');
        if (!w) return;
        const rows = products.map(p => `
            <tr>
              <td>${p._id}</td>
              <td>${p.name || ''}</td>
              <td>${(p.price ?? 0).toFixed(2)}</td>
              <td>${(p.totalQuantity ?? (p as any).quantity ?? 0)}</td>
              <td>${getWarehouseNameForProduct(p)}</td>
            </tr>
        `).join('');
        w.document.write(`
          <html><head><title>قائمة الأصناف</title>
            <style>
              body{font-family: sans-serif; direction: rtl}
              table{width:100%; border-collapse: collapse}
              th,td{border:1px solid #ccc; padding:6px; text-align:right}
            </style>
          </head><body>
            <h2>قائمة الأصناف</h2>
            <table>
              <thead><tr><th>#</th><th>الصنف</th><th>السعر</th><th>الكمية</th><th>المخزن</th></tr></thead>
              <tbody>${rows}</tbody>
            </table>
          </body></html>
        `);
        w.document.close();
        w.focus();
        w.print();
    };

    const handleProductMovementReport = (p: Product) => {
        const w = window.open('', '_blank');
        if (!w) return;
        w.document.write(`
          <html><head><title>تقرير حركة الصنف</title>
            <style>body{font-family:sans-serif; direction: rtl} table{width:100%; border-collapse: collapse} th,td{border:1px solid #ccc; padding:6px; text-align:right}</style>
          </head><body>
            <h2>تقرير حركة الصنف</h2>
            <p><strong>الصنف:</strong> ${p.name} — <strong>المخزن:</strong> ${getWarehouseNameForProduct(p)}</p>
            <p><strong>الرصيد الحالي:</strong> ${(p.totalQuantity ?? (p as any).quantity ?? 0)}</p>
            <table>
              <thead><tr><th>التاريخ</th><th>البيان</th><th>وارد</th><th>صادر</th><th>الرصيد</th></tr></thead>
              <tbody>
                <tr><td colspan="5" style="text-align:center;color:#888">لا توجد حركة مسجلة — عرض رصيد لحظي</td></tr>
              </tbody>
            </table>
          </body></html>
        `);
        w.document.close(); w.focus(); w.print();
    };

    const handleWarehouseStockReport = () => {
        const grouped: Record<string, { name: string; items: Product[] }> = {};
        products.forEach(p => {
            const name = getWarehouseNameForProduct(p) || 'غير محدد';
            grouped[name] = grouped[name] || { name, items: [] };
            grouped[name].items.push(p);
        });
        const w = window.open('', '_blank');
        if (!w) return;
        const sections = Object.values(grouped).map(g => {
            const rows = g.items.map(p => `<tr><td>${p.name}</td><td>${(p.price ?? 0).toFixed(2)}</td><td>${(p.totalQuantity ?? (p as any).quantity ?? 0)}</td></tr>`).join('');
            return `<h3>${g.name}</h3><table><thead><tr><th>الصنف</th><th>السعر</th><th>الكمية</th></tr></thead><tbody>${rows}</tbody></table>`;
        }).join('<hr/>');
        w.document.write(`
          <html><head><title>تقرير بضاعة مخزن</title>
            <style>body{font-family:sans-serif; direction: rtl} table{width:100%; border-collapse: collapse} th,td{border:1px solid #ccc; padding:6px; text-align:right} h3{margin-top:20px}</style>
          </head><body>
            <h2>تقرير بضاعة مخزن</h2>
            ${sections}
          </body></html>
        `);
        w.document.close(); w.focus(); w.print();
    };

    const handleImportClick = () => {
        fileInputRef.current?.click();
    };

    const handleFileImport = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;
        const data = await file.arrayBuffer();
        const workbook = XLSX.read(data);
        const sheet = workbook.Sheets[workbook.SheetNames[0]];
        const json = XLSX.utils.sheet_to_json<any>(sheet, { defval: '' });
        
        const products = json.map(row => ({
            name: row.name || row['الاسم'] || row['Name'],
            price: parseFloat(row.price || row['السعر'] || '0') || 0,
            quantity: parseFloat(row.quantity || row['الكمية'] || '0') || 0,
        }));

        setProductsToImport(products);
        setIsImportModalOpen(true);
        event.target.value = '';
    };

    const handleConfirmImport = async (products: any[]) => {
        try {
            await api.post('/products/bulk-import', { products });
            await loadProducts();
            alert(`تم استيراد ${products.length} صنف بنجاح.`);
        } catch (e) {
            console.error('Bulk import failed', e);
            alert('حدث خطأ أثناء استيراد الأصناف.');
        } finally {
            setIsImportModalOpen(false);
        }
    };


    return (
        <div className="flex h-full bg-transparent">
            {/* Main Content */}
            <div className="flex-1 flex flex-col p-6">
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-2xl font-bold text-[var(--text-primary)]">البضاعة</h2>
                    <div className="flex items-center gap-2">
                        <input 
                            type="text" 
                            placeholder="بحث عن..." 
                            className="p-2 border border-[var(--border-color)] rounded-md bg-[var(--background-secondary)] w-64"
                            value={searchTerm}
                            onChange={e => setSearchTerm(e.target.value)}
                        />
                        <select className="p-2 border border-[var(--border-color)] rounded-md bg-[var(--background-secondary)]" value={selectedWarehouseType} onChange={(e)=> setSelectedWarehouseType(e.target.value)}>
                            <option value="">نوع المخزن: الكل</option>
                            {warehouseTypes.map(t => (
                                <option key={t._id} value={t.name}>{t.name}</option>
                            ))}
                        </select>
                    </div>
                </div>

                <div className="flex items-center justify-between bg-[var(--background-tertiary)] p-2 rounded-t-lg border-b border-[var(--border-color)]">
                    <div className="flex items-center gap-2">
                        <button onClick={handleExportCSV} className="flex items-center gap-2 p-2 rounded-md bg-green-600 text-white font-semibold hover:bg-green-700">
                            <FaFileCsv/>
                            <span>تصدير Excel</span>
                        </button>
                        <button onClick={handleImportClick} className="flex items-center gap-2 p-2 rounded-md bg-blue-600 text-white font-semibold hover:bg-blue-700">
                            <FaFileCsv/>
                            <span>استيراد Excel</span>
                        </button>
                        <input type="file" ref={fileInputRef} onChange={handleFileImport} className="hidden" accept=".csv,.xlsx,.xls" />
                    </div>
                     <div className="flex items-center gap-2">
                        <button className="flex items-center gap-2 p-2 rounded-md bg-yellow-500 text-white font-semibold hover:bg-yellow-600">
                            <FaSearch/>
                            <span>بحث متقدم</span>
                        </button>
                         <button className="p-2 rounded-md hover:bg-[var(--background-secondary)]">
                            <FaEllipsisH/>
                        </button>
                        {/* removed Refresh/Close as requested */}
                    </div>
                </div>

                <div className="flex-1 overflow-auto bg-[var(--background-secondary)] rounded-b-lg shadow-md">
                    <table className="w-full text-right">
                        <thead className="bg-[var(--background-tertiary)] sticky top-0">
                            <tr>
                                <th className="p-3"><input type="checkbox"/></th>
                                <th className="p-3 font-semibold">#</th>
                                <th className="p-3 font-semibold">اسم الصنف</th>
                                <th className="p-3 font-semibold">الكمية</th>
                                <th className="p-3 font-semibold">السعر</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredProducts.map((p) => (
                                <tr 
                                    key={p._id} 
                                    className={`border-b border-[var(--border-color)] cursor-pointer
                                        ${selectedProduct?._id === p._id ? 'bg-[var(--accent-color)] bg-opacity-20' : 'hover:bg-[var(--background-tertiary)]'}
                                    `}
                                    onClick={() => handleSelectProduct(p)}
                                >
                                    <td className="p-3"><input type="checkbox" checked={selectedProduct?._id === p._id} readOnly/></td>
                                    <td className="p-3 font-mono">{p._id}</td>
                                    <td className="p-3 font-semibold">{p.name}</td>
                                    <td className="p-3 font-bold">{p.totalQuantity ?? (p as any).quantity ?? 0}</td>
                                    <td className="p-3 font-mono text-green-500">{(p.price ?? 0).toFixed(2)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                     {filteredProducts.length === 0 && (
                        <div className="text-center py-16 text-[var(--text-secondary)]">
                            <p className="text-xl">لا يوجد بيانات</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Action Sidebar */}
            <aside className="w-64 bg-[var(--background-secondary)] shadow-lg p-4 flex flex-col gap-3 border-s border-[var(--border-color)]">
                <button onClick={() => openModal(null)} className="w-full flex items-center justify-center gap-2 p-3 rounded-md bg-blue-500 text-white font-bold hover:bg-blue-600 transition-colors"><FaPlus/> جديد</button>
                <button onClick={() => selectedProduct && openModal(selectedProduct)} disabled={!selectedProduct} className="w-full flex items-center justify-center gap-2 p-3 rounded-md bg-yellow-500 text-white font-bold hover:bg-yellow-600 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"><FaEdit/> تعديل</button>
                <button onClick={handleDeleteProduct} disabled={!selectedProduct} className="w-full flex items-center justify-center gap-2 p-3 rounded-md bg-red-500 text-white font-bold hover:bg-red-600 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"><FaTrash/> حذف</button>
                
                <hr className="my-2 border-[var(--border-color)]"/>

                <div>
                    <h4 className="font-bold mb-2 text-center text-[var(--text-primary)]">موقع الصنف في المخازن</h4>
                    <div className="bg-[var(--background-tertiary)] rounded-xl p-3 text-center shadow-sm border border-[var(--border-color)]">
                        {selectedProduct ? (
                             <div className="flex items-center justify-between gap-3">
                                <div className="flex items-center gap-3 text-right">
                                    <div className="p-2 rounded-lg bg-gradient-to-tr from-[var(--primary-color)] to-[var(--accent-color)] text-white"><FaWarehouse/></div>
                                    <div className="text-right">
                                        <div className="text-xs text-[var(--text-secondary)]">المخزن</div>
                                        <div className="font-bold">{getWarehouseNameForProduct(selectedProduct) || 'غير محدد'}</div>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <div className="text-xs text-[var(--text-secondary)]">الكمية</div>
                                    <div className="font-mono text-lg font-bold">{(selectedProduct.totalQuantity ?? (selectedProduct as any).quantity ?? 0)}</div>
                                </div>
                             </div>
                        ) : (
                            <p className="text-sm text-[var(--text-secondary)] p-2">حدد صنفاً لعرض موقعه</p>
                        )}
                    </div>
                </div>

                <button onClick={() => handlePrintList()} className="w-full flex items-center gap-2 p-3 rounded-md bg-gray-100 text-gray-700 hover:bg-gray-200 transition-colors"><FaShareAlt/> <FaPrint/> طباعة قائمة الأصناف</button>
                
                <hr className="my-2 border-[var(--border-color)]"/>
                
                <button onClick={() => selectedProduct && handleProductMovementReport(selectedProduct)} className="w-full flex items-center gap-2 p-3 rounded-md bg-gray-100 text-gray-700 hover:bg-gray-200 transition-colors"><FaFileAlt/> تقرير حركة الصنف</button>
                <button onClick={() => handleWarehouseStockReport()} className="w-full flex items-center gap-2 p-3 rounded-md bg-gray-100 text-gray-700 hover:bg-gray-200 transition-colors"><FaFileAlt/> تقرير بضاعة مخزن</button>
                
            </aside>
            <ProductFormModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} product={selectedProduct} onSaved={loadProducts} />
            <ImportReviewModal 
                isOpen={isImportModalOpen}
                onClose={() => setIsImportModalOpen(false)}
                onConfirm={handleConfirmImport}
                productsToImport={productsToImport}
                warehouses={warehouses}
            />
        </div>
    );
};

export default Inventory;
