
import React, { useState, useMemo, useEffect } from 'react';
import { FaPlus, FaEdit, FaTrash, FaCashRegister, FaSync, FaPowerOff } from 'react-icons/fa';
import { Treasury } from '../types';
import Modal from '../components/ui/Modal';
import Button from '../components/ui/Button';
import api from '../services/api';
import TreasuryTypesModal from '../components/TreasuryTypesModal';

const Treasuries: React.FC = () => {
    const [treasuries, setTreasuries] = useState<(Treasury & { _id?: string })[]>([]);
    const [selectedTreasury, setSelectedTreasury] = useState<(Treasury & { _id?: string }) | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isTreasuryTypesModalOpen, setIsTreasuryTypesModalOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        fetchTreasuries();
    }, []);

    const fetchTreasuries = async () => {
        try {
            const res = await api.get('/treasuries');
            setTreasuries(res.data);
        } catch (e) {
            console.error('Error fetching treasuries', e);
        }
    };

    const openModal = (treasury: Treasury | null = null) => {
        setSelectedTreasury(treasury);
        setIsModalOpen(true);
    };
    
    const filteredTreasuries = useMemo(() => {
        if (!searchTerm) return treasuries;
        return treasuries.filter(t => 
            t.name.toLowerCase().includes(searchTerm.toLowerCase())
        );
    }, [searchTerm, treasuries]);

    const handleSelectTreasury = (treasury: Treasury) => {
        setSelectedTreasury(treasury._id === selectedTreasury?._id ? null : treasury);
    };

    const handleDeleteTreasury = async () => {
        if (!selectedTreasury) return;
        if (window.confirm(`هل أنت متأكد من حذف "${selectedTreasury.name}"؟ لا يمكن التراجع عن هذا الإجراء.`)) {
            try {
                if (selectedTreasury._id) {
                    await api.delete(`/treasuries/${selectedTreasury._id}`);
                }
                await fetchTreasuries();
                setSelectedTreasury(null);
            } catch (e) {
                console.error('Error deleting treasury', e);
            }
        }
    };

    return (
        <div className="flex h-full bg-transparent">
            {/* Main Content */}
            <div className="flex-1 flex flex-col p-6">
                <div className="flex justify-between items-center mb-4 text-[var(--text-primary)]">
                    <h2 className="text-2xl font-bold flex items-center"><FaCashRegister className="me-3 text-[var(--accent-color)]" /> الخزائن</h2>
                     <div className="flex items-center gap-2">
                        <button className="flex items-center gap-2 p-2 rounded-md hover:bg-[var(--background-secondary)]">
                            <FaSync/>
                            <span>تحديث</span>
                        </button>
                        <button className="flex items-center gap-2 p-2 rounded-md hover:bg-[var(--background-secondary)]">
                            <FaPowerOff/>
                            <span>إغلاق</span>
                        </button>
                    </div>
                </div>

                <div className="bg-[var(--background-tertiary)] p-3 rounded-t-lg border-b border-[var(--border-color)] flex items-center gap-4">
                    <input 
                        type="text" 
                        placeholder="بحث عن خزينة..." 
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
                                <th className="p-3 font-semibold">#</th>
                                <th className="p-3 font-semibold">اسم الخزينة</th>
                                <th className="p-3 font-semibold">النوع</th>
                                <th className="p-3 font-semibold">الرصيد الافتتاحي</th>
                                <th className="p-3 font-semibold">ملاحظات</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredTreasuries.map((t, i) => (
                                <tr key={t._id} onClick={() => handleSelectTreasury(t)} className={`border-b border-[var(--border-color)] cursor-pointer ${selectedTreasury?._id === t._id ? 'bg-[var(--accent-color)] bg-opacity-20' : 'hover:bg-[var(--background-tertiary)]'}`}>
                                    <td className="p-3"><input type="checkbox" checked={selectedTreasury?._id === t._id} readOnly/></td>
                                    <td className="p-3">{`tres${(i + 1).toString().padStart(3, '0')}`}</td>
                                    <td className="p-3 font-semibold">{t.name}</td>
                                    <td className="p-3">{t.type.name}</td>
                                    <td className="p-3 font-mono">{t.openingBalance.toFixed(2)}</td>
                                    <td className="p-3 text-sm text-[var(--text-secondary)]">{t.notes}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                     {filteredTreasuries.length === 0 && (
                        <div className="text-center py-16 text-[var(--text-secondary)]">
                            <p className="text-xl">لا يوجد خزائن معرفة</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Action Sidebar */}
             <aside className="w-64 bg-[var(--background-secondary)] shadow-lg p-4 flex flex-col gap-3 border-s border-[var(--border-color)]">
                <Button onClick={() => setIsTreasuryTypesModalOpen(true)} icon={FaPlus}>أنواع الخزائن</Button>
                <Button onClick={() => openModal(null)} icon={FaPlus}>خزينة جديدة</Button>
                <Button onClick={() => selectedTreasury && openModal(selectedTreasury)} icon={FaEdit} variant="secondary" disabled={!selectedTreasury}>تعديل</Button>
                <Button onClick={handleDeleteTreasury} icon={FaTrash} variant="danger" disabled={!selectedTreasury}>حذف</Button>
            </aside>
            <TreasuryFormModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} treasury={selectedTreasury} onSaved={fetchTreasuries} />
            <TreasuryTypesModal isOpen={isTreasuryTypesModalOpen} onClose={() => setIsTreasuryTypesModalOpen(false)} />
        </div>
    );
};


const TreasuryFormModal: React.FC<{isOpen: boolean; onClose: () => void; treasury: (Treasury & { _id?: string }) | null; onSaved: () => void}> = ({ isOpen, onClose, treasury, onSaved }) => {
    const [treasuryTypes, setTreasuryTypes] = useState<any[]>([]);
    const [name, setName] = useState(treasury?.name || '');
    const [type, setType] = useState(treasury?.type?._id || '');
    const [openingBalance, setOpeningBalance] = useState<number>(treasury?.openingBalance || 0);
    const [notes, setNotes] = useState<string>(treasury?.notes || '');

    useEffect(() => {
        if (isOpen) {
            api.get('/treasuryTypes').then(res => {
                setTreasuryTypes(res.data);
                if (!treasury) {
                    setType(res.data[0]?._id || '');
                }
            });
        }
    }, [isOpen, treasury]);
    return (
        <Modal title={treasury ? "تعديل خزينة" : "إضافة خزينة جديدة"} isOpen={isOpen} onClose={onClose}>
            <form className="space-y-4" onSubmit={async (e) => {
                e.preventDefault();
                try {
                    const payload = { name, type, openingBalance, notes };
                    if (treasury?._id) {
                        await api.patch(`/treasuries/${treasury._id}`, payload);
                    } else {
                        await api.post('/treasuries', payload);
                    }
                    onSaved();
                    onClose();
                } catch (e) {
                    console.error('Error saving treasury', e);
                }
            }}>
                <div>
                    <label className="block mb-1 font-semibold">اسم الخزينة</label>
                    <input type="text" value={name} onChange={(e)=>setName(e.target.value)} className="w-full p-2 border border-[var(--border-color)] rounded-md bg-[var(--background-primary)]"/>
                </div>
                <div>
                    <label className="block mb-1 font-semibold">النوع</label>
                    <select value={type} onChange={(e)=>setType(e.target.value)} className="w-full p-2 border border-[var(--border-color)] rounded-md bg-[var(--background-primary)]">
                        {treasuryTypes.map(t => (
                            <option key={t._id} value={t._id}>{t.name}</option>
                        ))}
                    </select>
                </div>
                 <div>
                    <label className="block mb-1 font-semibold">الرصيد الافتتاحي</label>
                    <input type="number" value={openingBalance} onChange={(e)=>setOpeningBalance(parseFloat(e.target.value)||0)} className="w-full p-2 border border-[var(--border-color)] rounded-md bg-[var(--background-primary)]"/>
                </div>
                 <div>
                    <label className="block mb-1 font-semibold">ملاحظات</label>
                    <textarea rows={3} value={notes} onChange={(e)=>setNotes(e.target.value)} className="w-full p-2 border border-[var(--border-color)] rounded-md bg-[var(--background-primary)]"></textarea>
                </div>

                <div className="flex justify-end pt-4 space-i-3 border-t border-[var(--border-color)] mt-4">
                    <Button type="button" onClick={onClose} variant="secondary">إلغاء</Button>
                    <Button type="submit" variant="primary">حفظ</Button>
                </div>
            </form>
      </Modal>
    );
}

export default Treasuries;
