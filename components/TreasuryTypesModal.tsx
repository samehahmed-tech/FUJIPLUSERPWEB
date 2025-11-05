
import React, { useState, useMemo, useEffect } from 'react';
import { FaPlus, FaEdit, FaTrash } from 'react-icons/fa';
import { TreasuryType } from '../types';
import Modal from './ui/Modal';
import Button from './ui/Button';
import api from '../services/api';
import TreasuryTypeForm from './TreasuryTypeForm';

interface TreasuryTypesModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const TreasuryTypesModal: React.FC<TreasuryTypesModalProps> = ({ isOpen, onClose }) => {
    const [treasuryTypes, setTreasuryTypes] = useState<TreasuryType[]>([]);
    const [selectedTreasuryType, setSelectedTreasuryType] = useState<TreasuryType | null>(null);
    const [isFormModalOpen, setIsFormModalOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        if (isOpen) {
            fetchTreasuryTypes();
        }
    }, [isOpen]);

    const fetchTreasuryTypes = async () => {
        try {
            const response = await api.get('/treasuryTypes');
            setTreasuryTypes(response.data);
        } catch (error) {
            console.error("Error fetching treasury types:", error);
        }
    };

    const openFormModal = (treasuryType: TreasuryType | null = null) => {
        setSelectedTreasuryType(treasuryType);
        setIsFormModalOpen(true);
    };
    
    const filteredTreasuryTypes = useMemo(() => {
        if (!searchTerm) return treasuryTypes;
        return treasuryTypes.filter(t => 
            t.name.toLowerCase().includes(searchTerm.toLowerCase())
        );
    }, [searchTerm, treasuryTypes]);

    const handleDeleteTreasuryType = async (treasuryTypeId: string) => {
        if (window.confirm(`هل أنت متأكد من حذف نوع الخزينة؟`)) {
            try {
                await api.delete(`/treasuryTypes/${treasuryTypeId}`);
                await fetchTreasuryTypes();
            } catch (error) {
                console.error("Error deleting treasury type:", error);
            }
        }
    };

    return (
        <Modal title="إدارة أنواع الخزائن" isOpen={isOpen} onClose={onClose}>
            <div className="flex flex-col h-full">
                <div className="bg-[var(--background-tertiary)] p-3 rounded-t-lg border-b border-[var(--border-color)] flex items-center justify-between gap-4">
                    <input 
                        type="text" 
                        placeholder="بحث عن نوع خزينة..." 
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
                            {filteredTreasuryTypes.map(t => (
                                <tr key={t._id} className={`border-b border-[var(--border-color)]`}>
                                    <td className="p-3 font-semibold">{t.name}</td>
                                    <td className="p-3 flex items-center gap-2">
                                        <Button onClick={() => openFormModal(t)} icon={FaEdit} variant="secondary">تعديل</Button>
                                        <Button onClick={() => handleDeleteTreasuryType(t._id!)} icon={FaTrash} variant="danger">حذف</Button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                     {filteredTreasuryTypes.length === 0 && (
                        <div className="text-center py-16 text-[var(--text-secondary)]">
                            <p className="text-xl">لا يوجد أنواع خزائن معرفة</p>
                        </div>
                    )}
                </div>
            </div>
            <Modal title={selectedTreasuryType ? "تعديل نوع خزينة" : "إضافة نوع خزينة جديد"} isOpen={isFormModalOpen} onClose={() => setIsFormModalOpen(false)}>
              <TreasuryTypeForm
                treasuryType={selectedTreasuryType}
                onSaved={() => {
                  fetchTreasuryTypes();
                  setIsFormModalOpen(false);
                }}
                onCancel={() => setIsFormModalOpen(false)}
              />
            </Modal>
        </Modal>
    );
};

export default TreasuryTypesModal;
