
import React, { useState, useMemo } from 'react';
import { FaArrowCircleUp, FaSave, FaPrint, FaSync, FaPowerOff, FaUserTie, FaBuilding } from 'react-icons/fa';
import { Account, Treasury } from '../../types';
import Button from '../../components/ui/Button';
import { useApp } from '../../contexts/AppContext';

const PaymentVoucher: React.FC = () => {
    const { accounts: mockAccounts, treasuries: mockTreasuries } = useApp();
    const [selectedAccountId, setSelectedAccountId] = useState<number | null>(null);
    
    const selectedAccount = useMemo(() => {
        return mockAccounts.find(a => a.id === selectedAccountId) || null;
    }, [selectedAccountId, mockAccounts]);

    const handleSave = () => {
        // Form submission logic
        alert("تم حفظ سند الصرف بنجاح!");
    };

    return (
        <div className="h-full bg-transparent">
            <div className="max-w-4xl mx-auto bg-[var(--background-secondary)] rounded-lg shadow-lg p-6">
                {/* Header */}
                <div className="flex justify-between items-center pb-4 border-b border-[var(--border-color)]">
                    <h2 className="text-2xl font-bold text-[var(--text-primary)] flex items-center">
                        <FaArrowCircleUp className="me-3 text-red-500"/>
                        سند صرف
                    </h2>
                    <div className="flex items-center gap-2">
                        <Button onClick={handleSave} icon={FaSave} variant="primary">حفظ</Button>
                        <Button icon={FaPrint} variant="secondary">طباعة</Button>
                         <button className="p-2 rounded-md hover:bg-[var(--background-tertiary)]">
                            <FaSync/>
                        </button>
                        <button className="p-2 rounded-md hover:bg-[var(--background-tertiary)]">
                            <FaPowerOff/>
                        </button>
                    </div>
                </div>

                {/* Form */}
                <div className="py-6 grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
                    {/* Voucher Info */}
                    <div className="md:col-span-2 grid grid-cols-2 gap-4">
                         <div>
                            <label className="block mb-1 font-semibold text-sm">رقم السند</label>
                            <input type="text" readOnly value="PV-00087" className="w-full p-2 border border-[var(--border-color)] rounded-md bg-[var(--background-tertiary)]"/>
                        </div>
                        <div>
                            <label className="block mb-1 font-semibold text-sm">التاريخ</label>
                            <input type="date" defaultValue={new Date().toISOString().slice(0,10)} className="w-full p-2 border border-[var(--border-color)] rounded-md bg-[var(--background-primary)]"/>
                        </div>
                    </div>

                    {/* Account Details */}
                    <div className="space-y-4 p-4 border border-[var(--border-color)] rounded-lg md:col-span-2">
                        <h3 className="font-bold text-lg flex items-center gap-2"><FaUserTie className="text-[var(--accent-color)]"/> بيانات الحساب</h3>
                         <div>
                            <label className="block mb-1 font-semibold text-sm">اسم الحساب (مورد، مصروف، ...)</label>
                            <select 
                                onChange={(e) => setSelectedAccountId(Number(e.target.value))}
                                className="w-full p-2 border border-[var(--border-color)] rounded-md bg-[var(--background-primary)]"
                            >
                                <option value="">اختر حساب...</option>
                                {mockAccounts.map(acc => (
                                    <option key={acc.id} value={acc.id}>{acc.name} ({acc.code})</option>
                                ))}
                            </select>
                        </div>
                        {selectedAccount && (
                            <div className="p-3 bg-[var(--background-tertiary)] rounded-md text-sm">
                                الرصيد الحالي: <span className="font-bold font-mono">{Math.abs(selectedAccount.balance).toFixed(2)}</span>
                                 <span className={selectedAccount.balance >= 0 ? 'text-blue-600' : 'text-red-600'}>
                                    {selectedAccount.balance > 0 ? ' (مدين)' : selectedAccount.balance < 0 ? ' (دائن)' : ''}
                                </span>
                            </div>
                        )}
                    </div>
                    
                    {/* Payment Details */}
                     <div className="space-y-4 p-4 border border-[var(--border-color)] rounded-lg md:col-span-2">
                         <h3 className="font-bold text-lg flex items-center gap-2"><FaBuilding className="text-[var(--accent-color)]"/> تفاصيل الصرف</h3>
                         <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block mb-1 font-semibold text-sm">المبلغ</label>
                                <input type="number" placeholder="0.00" className="w-full p-2 text-lg font-mono border border-[var(--border-color)] rounded-md bg-[var(--background-primary)]"/>
                            </div>
                            <div>
                                <label className="block mb-1 font-semibold text-sm">صرف من خزينة</label>
                                <select className="w-full p-2 border border-[var(--border-color)] rounded-md bg-[var(--background-primary)]">
                                    {mockTreasuries.map(t => (
                                        <option key={t.id} value={t.id}>{t.name}</option>
                                    ))}
                                </select>
                            </div>
                        </div>
                        <div>
                             <label className="block mb-1 font-semibold text-sm">طريقة الصرف</label>
                             <div className="flex items-center gap-4 p-2 border border-[var(--border-color)] rounded-md">
                                <label className="flex items-center gap-1"><input type="radio" name="paymentMethod" defaultChecked/> نقدي</label>
                                <label className="flex items-center gap-1"><input type="radio" name="paymentMethod"/> شيك</label>
                                <label className="flex items-center gap-1"><input type="radio" name="paymentMethod"/> تحويل بنكي</label>
                             </div>
                        </div>
                    </div>

                    {/* Notes */}
                    <div className="md:col-span-2">
                        <label className="block mb-1 font-semibold text-sm">ملاحظات</label>
                        <textarea rows={3} placeholder="اكتب ملاحظاتك هنا (مثال: سداد فاتورة مشتريات رقم PUR-021)" className="w-full p-2 border border-[var(--border-color)] rounded-md bg-[var(--background-primary)]"></textarea>
                    </div>

                </div>
            </div>
        </div>
    );
};

export default PaymentVoucher;
