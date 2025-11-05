
import React, { useState, useMemo, useEffect } from 'react';
import { FaPlus, FaEdit, FaTrash, FaWarehouse, FaSync, FaPowerOff } from 'react-icons/fa';
import { Warehouse, IWarehouseType } from '../types';
import Modal from '../components/ui/Modal';
import Button from '../components/ui/Button';
import api from '../services/api';
import WarehouseTypesModal from '../components/WarehouseTypesModal';

const Warehouses: React.FC = () => {
    const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
    const [selectedWarehouse, setSelectedWarehouse] = useState<Warehouse | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isTypesModalOpen, setIsTypesModalOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [warehouseTypes, setWarehouseTypes] = useState<IWarehouseType[]>([]);

    useEffect(() => {
        fetchWarehouses();
        fetchWarehouseTypes();
    }, []);

    const fetchWarehouseTypes = async () => {
        try {
            const response = await api.get('/warehouseTypes');
            setWarehouseTypes(response.data);
        } catch (error) {
            console.error("Error fetching warehouse types:", error);
        }
    };

    const fetchWarehouses = async () => {
        try {
            const response = await api.get('/warehouses');
            setWarehouses(response.data);
        } catch (error) {
            console.error("Error fetching warehouses:", error);
        }
    };

    const openModal = (warehouse: Warehouse | null = null) => {
        setSelectedWarehouse(warehouse);
        setIsModalOpen(true);
    };
    
    const filteredWarehouses = useMemo(() => {
        if (!searchTerm) return warehouses;
        return warehouses.filter(w => 
            w.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            (w.location && w.location.toLowerCase().includes(searchTerm.toLowerCase()))
        );
    }, [searchTerm, warehouses]);

    const handleSelectWarehouse = (warehouse: Warehouse) => {
        setSelectedWarehouse(warehouse._id === selectedWarehouse?._id ? null : warehouse);
    };

    const handleDeleteWarehouse = async () => {
        if (!selectedWarehouse) return;
        if (window.confirm(`هل أنت متأكد من حذف مخزن "${selectedWarehouse.name}"؟ لا يمكن التراجع عن هذا الإجراء.`)) {
            try {
                await api.delete(`/warehouses/${selectedWarehouse._id}`);
                await fetchWarehouses();
                setSelectedWarehouse(null);
            } catch (error) {
                console.error("Error deleting warehouse:", error);
            }
        }
    };

    return (
        <div className="flex h-full bg-transparent">
            {/* Main Content */}
            <div className="flex-1 flex flex-col p-4">
                <div className="flex justify-between items-center mb-4 text-[var(--text-primary)]">
                    <h2 className="text-2xl font-bold flex items-center"><span className="me-3" style={{color: 'var(--accent-color)'}}><FaWarehouse /></span> المخازن</h2>
                     <div className="flex items-center gap-2"/>
                </div>

                <div className="bg-[var(--background-tertiary)] p-3 rounded-t-lg border-b border-[var(--border-color)] flex items-center gap-4">
                    <input 
                        type="text" 
                        placeholder="بحث عن مخزن..." 
                        className="p-2 border border-[var(--border-color)] rounded-md bg-[var(--background-secondary)] w-72"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
                
                <div className="flex-1 overflow-auto bg-[var(--background-secondary)] shadow-md">
                    <table className="w-full text-right">
                        <thead className="bg-[var(--background-tertiary)] sticky top-0">
                             <tr>
                                <th className="p-3 w-10"><input type="checkbox"/></th>
                                <th className="p-3 font-semibold">الكود</th>
                                <th className="p-3 font-semibold">اسم المخزن</th>
                                <th className="p-3 font-semibold">النوع</th>
                                <th className="p-3 font-semibold">الموقع</th>
                                <th className="p-3 font-semibold">المسؤول</th>
                                <th className="p-3 font-semibold">ملاحظات</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredWarehouses.map(w => (
                                <tr key={w._id} onClick={() => handleSelectWarehouse(w)} className={`border-b border-[var(--border-color)] cursor-pointer ${selectedWarehouse?._id === w._id ? 'bg-[var(--accent-color)] bg-opacity-20' : 'hover:bg-[var(--background-tertiary)]'}`}>
                                    <td className="p-3"><input type="checkbox" checked={selectedWarehouse?._id === w._id} readOnly/></td>
                                    <td className="p-3">{w.warehouseId}</td>
                                    <td className="p-3 font-semibold">{w.name}</td>
                                    <td className="p-3">{w.type?.name}</td>
                                    <td className="p-3">{w.location}</td>
                                    <td className="p-3">{w.manager}</td>
                                    <td className="p-3 text-sm text-[var(--text-secondary)]">{w.notes}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                     {filteredWarehouses.length === 0 && (
                        <div className="text-center py-16 text-[var(--text-secondary)]">
                            <p className="text-xl">لا يوجد مخازن معرفة</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Action Sidebar */}
             <aside className="w-64 bg-[var(--background-secondary)] shadow-lg p-4 flex flex-col gap-3 border-s border-[var(--border-color)]">
                <Button onClick={() => openModal(null)} icon={FaPlus}>مخزن جديد</Button>
                <Button onClick={() => selectedWarehouse && openModal(selectedWarehouse)} icon={FaEdit} variant="secondary" disabled={!selectedWarehouse}>تعديل</Button>
                <Button onClick={handleDeleteWarehouse} icon={FaTrash} variant="danger" disabled={!selectedWarehouse}>حذف</Button>
                <div className="border-t border-[var(--border-color)] my-2"></div>
                <Button onClick={() => setIsTypesModalOpen(true)} variant='outline'>إدارة أنواع المخازن</Button>
            </aside>
            <WarehouseFormModal
              key={JSON.stringify(warehouseTypes)}
              isOpen={isModalOpen}
              onClose={() => setIsModalOpen(false)}
              warehouse={selectedWarehouse}
              warehouseTypes={warehouseTypes}
              onSaved={async () => {
                await fetchWarehouses();
                setIsModalOpen(false);
              }}
            />
            <WarehouseTypesModal 
              isOpen={isTypesModalOpen}
              onClose={() => {
                setIsTypesModalOpen(false);
                fetchWarehouseTypes();
              }}
            />
        </div>
    );
};


const WarehouseFormModal: React.FC<{isOpen: boolean; onClose: () => void; warehouse: Warehouse | null; onSaved: () => void; warehouseTypes: IWarehouseType[]}> = ({ isOpen, onClose, warehouse, onSaved, warehouseTypes }) => {
    console.log('WarehouseFormModal rendered with types:', warehouseTypes);
    const [name, setName] = useState(warehouse?.name || '');
    const [type, setType] = useState(warehouse?.type?._id || '');
    const [location, setLocation] = useState(warehouse?.location || '');
    const [manager, setManager] = useState(warehouse?.manager || '');
    const [notes, setNotes] = useState(warehouse?.notes || '');

    useEffect(() => {
        setName(warehouse?.name || '');
        setType(warehouse?.type?._id || '');
        setLocation(warehouse?.location || '');
        setManager(warehouse?.manager || '');
        setNotes(warehouse?.notes || '');
    }, [warehouse]);

    const handleSubmit = async (e: any) => {
        e.preventDefault();

        try {
            const warehouseData = {
                name,
                type,
                location,
                manager,
                notes
            };

            if (warehouse) {
                // Update existing warehouse
                await api.patch(`/warehouses/${warehouse._id}`, warehouseData);
            } else {
                // Create new warehouse
                await api.post('/warehouses', warehouseData);
            }

            onSaved();
        } catch (error) {
            console.error("Error creating/updating warehouse:", error);
        }
    };

    return (
        <Modal title={warehouse ? "تعديل مخزن" : "إضافة مخزن جديد"} isOpen={isOpen} onClose={onClose}>
            <form className="space-y-4" onSubmit={handleSubmit}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className="block mb-1 font-semibold">اسم المخزن</label>
                        <input type="text" value={name} onChange={(e) => setName(e.target.value)} className="w-full p-2 border border-[var(--border-color)] rounded-md bg-[var(--background-primary)]"/>
                    </div>
                    <div>
                        <label className="block mb-1 font-semibold">نوع المخزن</label>
                        <select value={type} onChange={(e) => setType(e.target.value)} className="w-full p-2 border border-[var(--border-color)] rounded-md bg-[var(--background-primary)]">
                            <option value="">اختر نوع المخزن</option>
                            {warehouseTypes.map(wt => (
                                <option key={wt._id} value={wt._id}>{wt.name}</option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label className="block mb-1 font-semibold">الموقع</label>
                        <input type="text" value={location} onChange={(e) => setLocation(e.target.value)} className="w-full p-2 border border-[var(--border-color)] rounded-md bg-[var(--background-primary)]"/>
                    </div>
                    <div>
                        <label className="block mb-1 font-semibold">المسؤول</label>
                        <input type="text" value={manager} onChange={(e) => setManager(e.target.value)} className="w-full p-2 border border-[var(--border-color)] rounded-md bg-[var(--background-primary)]"/>
                    </div>
                    <div className="md:col-span-2">
                        <label className="block mb-1 font-semibold">ملاحظات</label>
                        <textarea rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} className="w-full p-2 border border-[var(--border-color)] rounded-md bg-[var(--background-primary)]"></textarea>
                    </div>
                </div>

                <div className="flex justify-end pt-4 gap-2 border-t border-[var(--border-color)] mt-4">
                    <Button type="button" onClick={onClose} variant="secondary">إلغاء</Button>
                    <Button type="submit" variant="primary">حفظ</Button>
                </div>
            </form>
        </Modal>
    );
}

export default Warehouses;
