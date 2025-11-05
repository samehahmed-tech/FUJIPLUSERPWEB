
import React, { useState, useMemo, useEffect } from 'react';
import { FaPlus, FaEdit, FaTrash } from 'react-icons/fa';
import { IWarehouseType } from '../types';
import Modal from './ui/Modal';
import Button from './ui/Button';
import api from '../services/api';
import WarehouseTypeForm from './WarehouseTypeForm';

interface WarehouseTypesModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const WarehouseTypesModal: React.FC<WarehouseTypesModalProps> = ({ isOpen, onClose }) => {
    const [warehouseTypes, setWarehouseTypes] = useState<IWarehouseType[]>([]);
    const [selectedWarehouseType, setSelectedWarehouseType] = useState<IWarehouseType | null>(null);
    const [isFormModalOpen, setIsFormModalOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        if (isOpen) {
            fetchWarehouseTypes();
        }
    }, [isOpen]);

    const fetchWarehouseTypes = async () => {
        try {
            const response = await api.get('/warehouseTypes');
            setWarehouseTypes(response.data);
        } catch (error) {
            console.error("Error fetching warehouse types:", error);
        }
    };

    const openFormModal = (warehouseType: IWarehouseType | null = null) => {
        setSelectedWarehouseType(warehouseType);
        setIsFormModalOpen(true);
    };
    
    const filteredWarehouseTypes = useMemo(() => {
        if (!searchTerm) return warehouseTypes;
        return warehouseTypes.filter(w => 
            w.name.toLowerCase().includes(searchTerm.toLowerCase())
        );
    }, [searchTerm, warehouseTypes]);

    const handleDeleteWarehouseType = async (warehouseTypeId: string) => {
        if (window.confirm(`هل أنت متأكد من حذف نوع المخزن؟`)) {
            try {
                await api.delete(`/warehouseTypes/${warehouseTypeId}`);
                await fetchWarehouseTypes();
            } catch (error) {
                console.error("Error deleting warehouse type:", error);
            }
        }
    };

    return (
        <Modal title="إدارة أنواع المخازن" isOpen={isOpen} onClose={onClose}>
            <div className="flex flex-col h-full">
                <div className="bg-[var(--background-tertiary)] p-3 rounded-t-lg border-b border-[var(--border-color)] flex items-center justify-between gap-4">
                    <input 
                        type="text" 
                        placeholder="بحث عن نوع مخزن..." 
                        className="p-2 border border-[var(--border-color)] rounded-md bg-[var(--background-secondary)] w-72"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                    <Button onClick={() => openFormModal(null)} icon={FaPlus}>نوع جديد</Button>
                </div>
                
                <div className="flex-1 overflow-auto bg-[var(--background-secondary)] shadow-md">
                    <table className="w-full text-right">
                        <thead className="bg-[var(--background-tertiary)] sticky top-0">
                             <tr>
                                <th className="p-3 font-semibold">اسم النوع</th>
                                <th className="p-3 font-semibold"></th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredWarehouseTypes.map(w => (
                                <tr key={w._id} className={`border-b border-[var(--border-color)]`}>
                                    <td className="p-3 font-semibold">{w.name}</td>
                                    <td className="p-3 flex items-center gap-2">
                                        <Button onClick={() => openFormModal(w)} icon={FaEdit} variant="secondary">تعديل</Button>
                                        <Button onClick={() => handleDeleteWarehouseType(w._id!)} icon={FaTrash} variant="danger">حذف</Button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                     {filteredWarehouseTypes.length === 0 && (
                        <div className="text-center py-16 text-[var(--text-secondary)]">
                            <p className="text-xl">لا يوجد أنواع مخازن معرفة</p>
                        </div>
                    )}
                </div>
            </div>
            <Modal title={selectedWarehouseType ? "تعديل نوع مخزن" : "إضافة نوع مخزن جديد"} isOpen={isFormModalOpen} onClose={() => setIsFormModalOpen(false)}>
              <WarehouseTypeForm
                warehouseType={selectedWarehouseType}
                onSaved={() => {
                  fetchWarehouseTypes();
                  setIsFormModalOpen(false);
                }}
                onCancel={() => setIsFormModalOpen(false)}
              />
            </Modal>
        </Modal>
    );
};

export default WarehouseTypesModal;
