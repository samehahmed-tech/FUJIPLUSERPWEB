
import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { FaShoppingCart, FaBarcode, FaTrash, FaSave, FaPrint, FaUser, FaMoneyBill } from 'react-icons/fa';
import { Product, PosItem, Account } from '../types';
import api from '../services/api';

const POS: React.FC = () => {
    const [products, setProducts] = useState<Product[]>([]);
    const [accounts, setAccounts] = useState<Account[]>([]);
    const [items, setItems] = useState<PosItem[]>([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [searchResults, setSearchResults] = useState<Product[]>([]);
    const [activeResultIndex, setActiveResultIndex] = useState(-1);

    const [discount, setDiscount] = useState(0);
    const [paidAmount, setPaidAmount] = useState(0);

    // --- Search Logic ---
    // Load products and accounts from API once
    useEffect(() => {
        const load = async () => {
            try {
                const [prods, accs] = await Promise.all([
                    api.get('/products'),
                    api.get('/accounts'),
                ]);
                setProducts(prods.data);
                setAccounts(accs.data);
            } catch (e) {
                console.error('Error loading POS data', e);
            }
        };
        load();
    }, []);

    useEffect(() => {
        if (searchTerm) {
            const filtered = products.filter(p => 
                p.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                p.barcode?.includes(searchTerm)
            );
            setSearchResults(filtered);
            setActiveResultIndex(0);
        } else {
            setSearchResults([]);
        }
    }, [searchTerm, products]);

    const handleSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'ArrowDown') {
            e.preventDefault();
            setActiveResultIndex(prev => Math.min(prev + 1, searchResults.length - 1));
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            setActiveResultIndex(prev => Math.max(prev - 1, 0));
        } else if (e.key === 'Enter' && activeResultIndex > -1 && searchResults[activeResultIndex]) {
            e.preventDefault();
            addItemToInvoice(searchResults[activeResultIndex]);
        }
    };
    
    // --- Invoice Logic ---
    const addItemToInvoice = (product: Product) => {
        setItems(prevItems => {
            const existingItem = prevItems.find(item => (item.product._id || item.product.id) === (product._id || product.id));
            if (existingItem) {
                return prevItems.map(item => 
                    (item.product._id || item.product.id) === (product._id || product.id)
                        ? { ...item, quantity: item.quantity + 1 }
                        : item
                );
            }
            return [...prevItems, { product, quantity: 1, price: product.price ?? 0 }];
        });
        setSearchTerm('');
        setSearchResults([]);
    };

    const updateItem = (productId: number | string | undefined, newQuantity: number, newPrice: number) => {
        setItems(items.map(item => 
            (item.product._id || item.product.id) === productId
                ? { ...item, quantity: newQuantity, price: newPrice }
                : item
        ));
    };

    const removeItem = (productId: number | string | undefined) => {
        setItems(items.filter(item => (item.product._id || item.product.id) !== productId));
    };
    
    const handleSave = useCallback(() => {
        console.log("Saving invoice...", { items, discount, paidAmount });
        alert("تم حفظ الفاتورة (F12)");
    }, [items, discount, paidAmount]);

    // --- Calculations ---
    const subtotal = useMemo(() => items.reduce((sum, item) => sum + (item.quantity * item.price), 0), [items]);
    const total = useMemo(() => subtotal - discount, [subtotal, discount]);
    const remaining = useMemo(() => total - paidAmount, [total, paidAmount]);

    // --- Keyboard Shortcuts ---
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'F12') {
                e.preventDefault();
                handleSave();
            }
        };
        document.addEventListener('keydown', handleKeyDown);
        return () => document.removeEventListener('keydown', handleKeyDown);
    }, [handleSave]);


    return (
        <div className="flex h-full bg-transparent p-4 gap-4">
            {/* Main Transaction Area */}
            <div className="flex-grow flex flex-col bg-[var(--background-secondary)] rounded-lg shadow-lg overflow-hidden">
                {/* Header */}
                <div className="p-4 border-b border-[var(--border-color)] relative">
                    <div className="flex items-center bg-[var(--background-tertiary)] p-2 rounded-lg">
                        <FaBarcode className="text-[var(--text-secondary)] me-3"/>
                        <input 
                            type="text" 
                            placeholder="ابحث عن صنف بالاسم أو الباركود..." 
                            className="w-full bg-transparent focus:outline-none text-lg"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            onKeyDown={handleSearchKeyDown}
                        />
                    </div>
                    {searchResults.length > 0 && (
                        <div className="absolute top-full left-4 right-4 bg-[var(--background-secondary)] border border-[var(--border-color)] mt-1 rounded-lg shadow-lg z-10 max-h-60 overflow-y-auto">
                           {searchResults.map((p, index) => (
                               <div 
                                    key={p.id}
                                    onClick={() => addItemToInvoice(p)}
                                    className={`p-3 cursor-pointer border-b border-[var(--border-color)] last:border-b-0
                                        ${index === activeResultIndex ? 'bg-[var(--accent-color)] text-white' : 'hover:bg-[var(--background-tertiary)]'}
                                    `}
                                >
                                    <span className="font-bold">{p.name}</span>
                                    <span className="text-sm font-mono ms-4 text-gray-500">{p.price.toFixed(2)}</span>
                                </div>
                           ))}
                        </div>
                    )}
                </div>

                {/* Items Table */}
                <div className="flex-grow overflow-auto">
                     <table className="w-full text-right">
                        <thead className="sticky top-0 bg-[var(--background-tertiary)]">
                            <tr>
                                <th className="p-3 font-semibold w-1/12">#</th>
                                <th className="p-3 font-semibold w-4/12">الصنف</th>
                                <th className="p-3 font-semibold w-2/12">السعر</th>
                                <th className="p-3 font-semibold w-2/12">الكمية</th>
                                <th className="p-3 font-semibold w-2/12">الإجمالي</th>
                                <th className="p-3 font-semibold w-1/12"></th>
                            </tr>
                        </thead>
                        <tbody>
                            {items.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="text-center text-[var(--text-secondary)] p-10">
                                        <FaShoppingCart className="mx-auto text-5xl mb-4"/>
                                        <p>ابدأ بإضافة الأصناف إلى الفاتورة</p>
                                    </td>
                                </tr>
                            ) : (
                                items.map((item, index) => (
                                    <tr key={item.product.id} className="border-b border-[var(--border-color)]">
                                        <td className="p-3">{index + 1}</td>
                                        <td className="p-3 font-semibold">{item.product.name}</td>
                                        <td className="p-3 font-mono">
                                            <input 
                                                type="number" 
                                                value={item.price} 
                                                onChange={(e) => updateItem(item.product._id || item.product.id, item.quantity, parseFloat(e.target.value) || 0)}
                                                className="w-24 text-right bg-[var(--background-primary)] border border-[var(--border-color)] rounded-md p-1"
                                            />
                                        </td>
                                        <td className="p-3">
                                            <input 
                                                type="number" 
                                                value={item.quantity} 
                                                onChange={(e) => updateItem(item.product._id || item.product.id, parseInt(e.target.value) || 0, item.price)}
                                                className="w-20 text-center bg-[var(--background-primary)] border border-[var(--border-color)] rounded-md p-1"
                                            />
                                        </td>
                                        <td className="p-3 font-mono">{(item.quantity * item.price).toFixed(2)}</td>
                                        <td className="p-3">
                                            <button onClick={() => removeItem(item.product._id || item.product.id)} className="text-[var(--danger-color)] hover:text-[var(--danger-color-hover)]"><FaTrash/></button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                     </table>
                </div>

                {/* Footer with totals */}
                 <div className="p-4 border-t border-[var(--border-color)] bg-[var(--background-tertiary)] flex justify-between items-center">
                    <div>
                        <span className="font-bold">الخصم:</span>
                        <input 
                            type="number" 
                            value={discount}
                            onChange={(e) => setDiscount(parseFloat(e.target.value) || 0)}
                            className="w-24 font-mono text-right p-1 ms-2 rounded-md border border-[var(--border-color)] bg-[var(--background-primary)]"
                        />
                    </div>
                     <div className="text-2xl font-bold">
                         <span>الإجمالي: </span>
                         <span className="text-[var(--primary-color)] font-mono">{subtotal.toFixed(2)}</span>
                     </div>
                 </div>
            </div>

            {/* Side Panel */}
            <div className="w-1/3 max-w-sm flex-shrink-0 flex flex-col gap-4">
                <div className="bg-[var(--background-secondary)] rounded-lg shadow-lg p-4 flex-grow">
                    <h3 className="text-xl font-bold mb-4 flex items-center"><FaUser className="me-2 text-[var(--accent-color)]"/> العميل</h3>
                     <select className="w-full p-2 border border-[var(--border-color)] rounded-md bg-[var(--background-primary)] mb-4">
                        {accounts.map(acc => <option key={acc._id || acc.id}>{acc.name}</option>)}
                    </select>
                    <textarea placeholder="ملاحظات..." rows={3} className="w-full p-2 border border-[var(--border-color)] rounded-md bg-[var(--background-primary)]"></textarea>
                </div>
                 <div className="bg-[var(--background-secondary)] rounded-lg shadow-lg p-4">
                     <h3 className="text-xl font-bold mb-4 flex items-center"><FaMoneyBill className="me-2 text-[var(--accent-color)]"/> الدفع</h3>
                    <div className="space-y-3">
                         <div className="flex justify-between items-center text-lg">
                             <span>المطلوب:</span>
                             <span className="font-mono font-bold">{total.toFixed(2)}</span>
                         </div>
                        <div className="flex justify-between items-center text-lg">
                             <label htmlFor="paid">المدفوع:</label>
                             <input 
                                id="paid" 
                                type="number" 
                                value={paidAmount}
                                onChange={(e) => setPaidAmount(parseFloat(e.target.value) || 0)}
                                className="w-32 font-mono text-right p-1 rounded-md border border-[var(--border-color)] bg-[var(--background-primary)]"
                            />
                         </div>
                        <div className="flex justify-between items-center text-lg">
                             <span>المتبقي:</span>
                             <span className={`font-mono font-bold ${remaining < 0 ? 'text-[var(--secondary-color)]' : 'text-[var(--text-primary)]'}`}>{remaining.toFixed(2)}</span>
                         </div>
                    </div>
                 </div>
                 <div className="grid grid-cols-2 gap-4">
                    <button className="flex items-center justify-center p-4 rounded-lg bg-[var(--accent-color)] text-white font-bold text-lg hover:bg-[var(--accent-color-hover)] transition-all transform hover:scale-105">
                        <FaPrint className="me-2"/> طباعة
                    </button>
                    <button onClick={handleSave} className="flex items-center justify-center p-4 rounded-lg bg-[var(--primary-color)] text-white font-bold text-lg hover:bg-[var(--primary-color-hover)] transition-all transform hover:scale-105">
                        <FaSave className="me-2"/> حفظ F12
                    </button>
                </div>
            </div>
        </div>
    );
};

export default POS;
