
import React, { useState, useEffect } from 'react';
import { Product, Warehouse } from '../types';
import Modal from './ui/Modal';
import Button from './ui/Button';
import { FaImage, FaPlus, FaTrash, FaSave, FaWarehouse } from 'react-icons/fa';
import api from '../services/api';

interface ProductFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  product: Product | null;
  onSaved?: () => void;
}

const ProductFormModal: React.FC<ProductFormModalProps> = ({ isOpen, onClose, product, onSaved }) => {
    const [activeTab, setActiveTab] = useState('general');

    const [name, setName] = useState(product?.name || '');
    const [price, setPrice] = useState<number>(product?.price ?? 0);
    const [quantity, setQuantity] = useState<number>((product as any)?.quantity ?? product?.totalQuantity ?? 0);
    const [isFinalProduct, setIsFinalProduct] = useState<boolean>((product as any)?.isFinalProduct ?? false);
    const [warehouseId, setWarehouseId] = useState<string>('');
    const [warehouses, setWarehouses] = useState<Warehouse[]>([]);

    useEffect(() => {
        const loadWarehouses = async () => {
            try {
                const res = await api.get('/warehouses');
                setWarehouses(res.data);
                if (!warehouseId && res.data.length > 0) setWarehouseId(res.data[0]._id);
            } catch (e) {
                console.error('Error loading warehouses', e);
            }
        };
        if (isOpen) loadWarehouses();
    }, [isOpen]);

    useEffect(() => {
        setName(product?.name || '');
        setPrice(product?.price ?? 0);
        setQuantity((product as any)?.quantity ?? product?.totalQuantity ?? 0);
        // If editing, try to infer warehouse from product
        const inferredWarehouse = (product as any)?.warehouse;
        if (typeof inferredWarehouse === 'string') setWarehouseId(inferredWarehouse);
        if (typeof inferredWarehouse === 'object' && inferredWarehouse?._id) setWarehouseId(inferredWarehouse._id);
    }, [product]);

    const handleSubmit = async (e: any) => {
        e.preventDefault();
        try {
            const payload: any = {
                name,
                price: Number(price) || 0,
                quantity: Number(quantity) || 0,
                warehouse: warehouseId,
                isFinalProduct,
            };
            if (product?._id) {
                await api.patch(`/products/${product._id}`, payload);
            } else {
                await api.post('/products', payload);
            }
            onSaved?.();
            onClose();
        } catch (err) {
            console.error('Error saving product', err);
        }
    };

    const renderGeneralTab = () => (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-4">
                <div>
                    <label className="block mb-1 font-semibold">اسم الصنف</label>
                    <input type="text" value={name} onChange={(e) => setName(e.target.value)} className="w-full p-3 rounded-xl bg-[var(--background-primary)] border border-[var(--border-color)] focus:outline-none focus:border-[var(--primary-color)] transition-all"/>
                </div>
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block mb-1 font-semibold">سعر البيع</label>
                        <input type="number" value={price} onChange={(e)=> setPrice(parseFloat(e.target.value)||0)} className="w-full p-3 rounded-xl bg-[var(--background-primary)] border border-[var(--border-color)] focus:outline-none focus:border-[var(--primary-color)]"/>
                    </div>
                    <div>
                        <label className="block mb-1 font-semibold">الكمية</label>
                        <input type="number" value={quantity} onChange={(e)=> setQuantity(parseInt(e.target.value)||0)} className="w-full p-3 rounded-xl bg-[var(--background-primary)] border border-[var(--border-color)] focus:outline-none focus:border-[var(--primary-color)]"/>
                    </div>
                </div>
            </div>
            <div className="flex flex-col items-center justify-center rounded-xl p-6 border border-[var(--border-color)] bg-gradient-to-tr from-[var(--background-tertiary)] to-transparent">
                <FaImage className="w-24 h-24 text-[var(--text-secondary)] mb-4"/>
                <Button variant="secondary">تحميل صورة</Button>
            </div>
            <div className="md:col-span-2">
                <fieldset className="p-4 rounded-xl border border-[var(--border-color)]">
                    <legend className="px-2 font-semibold">المخزن</legend>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block mb-1">اختر المخزن</label>
                            <select value={warehouseId} onChange={(e)=> setWarehouseId(e.target.value)} className="w-full p-3 rounded-xl bg-[var(--background-primary)] border border-[var(--border-color)] focus:outline-none focus:border-[var(--primary-color)]">
                                {warehouses.map(wh => (
                                    <option key={wh._id} value={wh._id}>{wh.name}</option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className="block mb-1">الكمية</label>
                            <input type="number" value={quantity} onChange={(e)=> setQuantity(parseInt(e.target.value)||0)} className="w-full p-3 rounded-xl bg-[var(--background-primary)] border border-[var(--border-color)] focus:outline-none focus:border-[var(--primary-color)]"/>
                        </div>
                    </div>
                    <div className="mt-3">
                      <label className="flex items-center gap-2 text-sm">
                        <input type="checkbox" checked={isFinalProduct} onChange={(e)=>setIsFinalProduct(e.target.checked)} />
                        هذا الصنف منتج نهائي (يظهر في قوائم التصنيع/BOM)
                      </label>
                    </div>
                </fieldset>
            </div>
        </div>
    );

    return (
        <Modal title={product ? "تعديل صنف" : "إضافة صنف جديد"} isOpen={isOpen} onClose={onClose}>
            <div>
                <div className="flex border-b border-[var(--border-color)] mb-4">
                    <TabButton title="بيانات عامة" isActive={activeTab === 'general'} onClick={() => setActiveTab('general')} />
                </div>
                <div className="p-4 min-h-[300px]">
                    {activeTab === 'general' && renderGeneralTab()}
                </div>
                <div className="flex justify-end pt-4 space-i-3 border-t border-[var(--border-color)] mt-4">
                    <Button onClick={onClose} variant="secondary">إلغاء</Button>
                    <Button onClick={handleSubmit} variant="primary" icon={FaSave}>حفظ</Button>
                </div>
            </div>
        </Modal>
    );
};

const TabButton: React.FC<{title: string; isActive: boolean; onClick: () => void}> = ({ title, isActive, onClick }) => (
    <button
        onClick={onClick}
        className={`px-4 py-2 font-semibold border-b-2 transition-colors duration-200
            ${isActive 
                ? 'border-[var(--primary-color)] text-[var(--primary-color)]' 
                : 'border-transparent text-[var(--text-secondary)] hover:border-gray-400'
            }
        `}
    >
        {title}
    </button>
);

export default ProductFormModal;
