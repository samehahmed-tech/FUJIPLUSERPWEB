
import React, { useState, useMemo, useEffect } from 'react';
import { FaPlus, FaEdit, FaTrash, FaShareAlt, FaPrint, FaFileInvoice, FaBook, FaMoneyBillWave, FaSync, FaPowerOff } from 'react-icons/fa';
import { Account } from '../types';
import Modal from '../components/ui/Modal';
import Button from '../components/ui/Button';
import { useApp } from '../contexts/AppContext';
import api from '../services/api';

const ActionButton: React.FC<{icon: React.ElementType, text: string, subtext?: string, onClick?: () => void, disabled?: boolean}> = ({icon: Icon, text, subtext, onClick, disabled}) => (
    <button onClick={onClick} disabled={disabled} className="w-full flex items-center gap-3 p-3 rounded-md bg-gray-100 text-gray-700 hover:bg-gray-200 transition-colors disabled:bg-gray-300 disabled:text-gray-500 disabled:cursor-not-allowed">
        <Icon className={`w-5 h-5 ${subtext ? 'text-yellow-500' : 'text-blue-500'}`} />
        <div className="text-right">
            <span className="font-semibold">{text}</span>
            {subtext && <span className="block text-xs">{subtext}</span>}
        </div>
    </button>
);

const Accounts: React.FC = () => {
    const [accounts, setAccounts] = useState<Account[]>([]);
    const [selectedAccount, setSelectedAccount] = useState<Account | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        fetchAccounts();
    }, []);

    const fetchAccounts = async () => {
        try {
            const response = await api.get('/accounts');
            setAccounts(response.data);
        } catch (error) {
            console.error("Error fetching accounts:", error);
        }
    };

    const openModal = (account: Account | null = null) => {
        setSelectedAccount(account);
        setIsModalOpen(true);
    };
    
    const filteredAccounts = useMemo(() => {
        if (!searchTerm) return accounts;
        return accounts.filter(acc => 
            acc.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            acc.code.toLowerCase().includes(searchTerm.toLowerCase())
        );
    }, [searchTerm, accounts]);


    const handleSelectAccount = (account: Account) => {
        setSelectedAccount(account._id === selectedAccount?._id ? null : account);
    };

    const handleDeleteAccount = async () => {
        if (!selectedAccount) return;
        if (window.confirm(`هل أنت متأكد من حذف حساب "${selectedAccount.name}"؟ لا يمكن التراجع عن هذا الإجراء.`)) {
            try {
                await api.delete(`/accounts/${selectedAccount._id}`);
                await fetchAccounts();
                setSelectedAccount(null);
            } catch (error) {
                console.error("Error deleting account:", error);
            }
        }
    };

    const balanceDebit = useMemo(() => filteredAccounts.reduce((sum, acc) => sum + (acc.balance > 0 ? acc.balance : 0), 0), [filteredAccounts]);
    const balanceCredit = useMemo(() => filteredAccounts.reduce((sum, acc) => sum + (acc.balance < 0 ? -acc.balance : 0), 0), [filteredAccounts]);

    return (
        <div className="flex h-full bg-transparent">
            {/* Main Content */}
            <div className="flex-1 flex flex-col p-4 md:p-8">
                <div className="flex flex-col md:flex-row md:justify-between md:items-end gap-4 mb-4">
                    <h2 className="text-2xl font-bold text-[var(--text-primary)]">الحسابات</h2>
                    <div className="flex flex-row items-center gap-3 w-full md:w-auto">
                        <input 
                            type="text" 
                            placeholder="بحث عن..." 
                            className="flex-grow p-3 border border-[var(--border-color)] rounded-xl bg-[var(--background-secondary)] focus:outline-[var(--primary-color)] text-[var(--text-primary)]"
                            value={searchTerm}
                            onChange={e => setSearchTerm(e.target.value)}
                        />
                        <select className="p-3 rounded-xl border border-[var(--border-color)] bg-[var(--background-secondary)] text-[var(--text-primary)]">
                            <option>الكل</option>
                            <option>عميل</option>
                            <option>مورد</option>
                        </select>
                        <select className="p-3 rounded-xl border border-[var(--border-color)] bg-[var(--background-secondary)] text-[var(--text-primary)]">
                            <option>التصنيف: الكل</option>
                        </select>
                    </div>
                </div>
                <div className="flex flex-wrap gap-4 mb-4">
                    <label className="flex items-center gap-2"><input type="checkbox"/> إخفاء الأرصدة الصفرية</label>
                    <label className="flex items-center gap-2"><input type="checkbox"/> إظهار الحسابات تحت المراجعة فقط</label>
                </div>
                <div className="flex gap-6 flex-1 overflow-auto">
                    {/* Table Area */}
                    <div className="flex-1 bg-[var(--background-secondary)] rounded-lg shadow-sm overflow-auto border border-[var(--border-color)]">
                        <table className="w-full text-right">
                            <thead className="bg-[var(--background-tertiary)] sticky top-0 shadow z-10">
                                <tr>
                                    <th className="p-3"></th>
                                    <th className="p-3 font-semibold">رقم الحساب</th>
                                    <th className="p-3 font-semibold">اسم الحساب</th>
                                    <th className="p-3 font-semibold border-s border-e" colSpan={2}>الرصيد الحالي</th>
                                    <th className="p-3 font-semibold border-s border-e" colSpan={2}>شيكات وأقساط</th>
                                    <th className="p-3 font-semibold">طبيعة الحساب</th>
                                    <th className="p-3 font-semibold">التصنيف</th>
                                    <th className="p-3 font-semibold">إجمالي الأصناف</th>
                                    <th className="p-3 font-semibold">كود الحساب</th>
                                </tr>
                                <tr className="bg-[var(--background-modal)] text-[var(--text-secondary)]">
                                    <th/>
                                    <th/>
                                    <th/>
                                    <th className="p-2 font-semibold border-s">عليه</th>
                                    <th className="p-2 font-semibold border-e">له</th>
                                    <th className="p-2 font-semibold border-s">عليه</th>
                                    <th className="p-2 font-semibold border-e">له</th>
                                    <th/>
                                    <th/>
                                    <th/>
                                    <th/>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredAccounts.map(acc => (
                                    <tr key={acc._id} onClick={() => handleSelectAccount(acc)}
                                        className={`border-b border-[var(--border-color)] cursor-pointer transition-all duration-150 ${selectedAccount?._id === acc._id ? 'bg-[var(--primary-color)] bg-opacity-10 ring ring-[var(--primary-color)]' : 'hover:bg-[var(--background-tertiary)]'}`}>
                                        <td className="p-2"><input type="checkbox" checked={selectedAccount?._id === acc._id} readOnly/></td>
                                        <td className="p-2 font-mono text-xs text-[var(--text-secondary)]">{acc._id}</td>
                                        <td className="p-2 font-semibold">{acc.name}</td>
                                        <td className="p-2 font-mono border-s">{acc.balance > 0 ? acc.balance.toFixed(2) : '0.00'}</td>
                                        <td className="p-2 font-mono border-e text-red-500">{acc.balance < 0 ? (-acc.balance).toFixed(2) : '0.00'}</td>
                                        <td className="p-2 font-mono border-s">{acc.chequesAndInstallments?.debit.toFixed(2) || '0.00'}</td>
                                        <td className="p-2 font-mono border-e text-red-500">{acc.chequesAndInstallments?.credit.toFixed(2) || '0.00'}</td>
                                        <td className="p-2">{acc.accountType}</td>
                                        <td className="p-2">{acc.category}</td>
                                        <td className="p-2 font-bold">{acc.totalItemQuantity || 0}</td>
                                        <td className="p-2 font-mono">{acc.code}</td>
                                    </tr>
                                ))}
                            </tbody>
                            <tfoot className="bg-[var(--background-tertiary)] font-bold sticky bottom-0">
                                <tr>
                                    <td colSpan={3} className="p-3">الإجمالي</td>
                                    <td className="p-3 font-mono border-s">{balanceDebit.toFixed(2)}</td>
                                    <td className="p-3 font-mono border-e text-red-500">{balanceCredit.toFixed(2)}</td>
                                    <td colSpan={6}></td>
                                </tr>
                            </tfoot>
                        </table>
                        {filteredAccounts.length === 0 && (
                            <div className="text-center py-16 text-[var(--text-secondary)]">
                                <p className="text-xl">لا يوجد بيانات</p>
                            </div>
                        )}
                    </div>
                    {/* Sidebar */}
                    <aside className="w-64 min-w-[220px] bg-[var(--background-secondary)] shadow-lg p-4 flex flex-col gap-4 border-s border-[var(--border-color)] rounded-lg self-start mt-2 sticky top-6">
                        <button onClick={() => openModal(null)} className="flex items-center gap-2 px-4 py-2 rounded-lg bg-[var(--primary-color)] hover:bg-[var(--primary-color-hover)] text-white font-bold shadow border border-[var(--primary-color)]"><FaPlus/> حساب جديد</button>
                        <button onClick={() => selectedAccount && openModal(selectedAccount)} disabled={!selectedAccount} className="flex items-center gap-2 px-4 py-2 rounded-lg bg-[var(--accent-color)] hover:bg-[var(--accent-color-hover)] text-white font-bold shadow border border-[var(--accent-color)] disabled:opacity-50"><FaEdit/> تعديل</button>
                        <button onClick={handleDeleteAccount} disabled={!selectedAccount} className="flex items-center gap-2 px-4 py-2 rounded-lg bg-[var(--danger-color)] hover:bg-[var(--danger-color-hover)] text-white font-bold shadow border border-[var(--danger-color)] disabled:opacity-50"><FaTrash/> حذف</button>
                        <hr className="border-[var(--border-color)]"/>
                        <button className="flex items-center gap-2 px-4 py-2 rounded-lg bg-green-600 hover:bg-green-700 text-white shadow"><FaPrint/> طباعة قائمة الحسابات</button>
                        <button className="flex items-center gap-2 px-4 py-2 rounded-lg bg-cyan-700 hover:bg-cyan-800 text-white shadow"><FaShareAlt/> مشاركة البيانات</button>
                        <hr className="border-[var(--border-color)]"/>
                        <button className="flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-800 text-white shadow" disabled={!selectedAccount}><FaBook/> كشف الحساب</button>
                        <button className="flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo-400 hover:bg-indigo-500 text-white shadow" disabled={!selectedAccount}><FaBook/> كشف (بالأصناف)</button>
                    </aside>
                </div>
                {/* Modal remains unchanged */}
                <AccountFormModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} account={selectedAccount} onSaved={() => { setIsModalOpen(false); fetchAccounts(); }} />
            </div>
        </div>
    );
};


const AccountFormModal: React.FC<{isOpen: boolean; onClose: () => void; account: Account | null; onSaved: () => void}> = ({ isOpen, onClose, account, onSaved }) => {
    const [name, setName] = useState(account?.name || '');
    const [email, setEmail] = useState(account?.email || '');
    const [password, setPassword] = useState('');

    useEffect(() => {
        setName(account?.name || '');
        setEmail(account?.email || '');
    }, [account]);

    const handleSubmit = async (e: any) => {
        e.preventDefault();

        try {
            const accountData = { name, email, password };
            if (account) {
                await api.patch(`/accounts/${account._id}`, accountData);
            } else {
                await api.post('/accounts', accountData);
            }
            onSaved();
            onClose();
        } catch (error) {
            console.error("Error creating account:", error);
        }
    };

    return (
        <Modal title={account ? "تعديل حساب" : "إضافة حساب جديد"} isOpen={isOpen} onClose={onClose}>
            <form className="space-y-4 text-sm" onSubmit={handleSubmit}>
                <div className="flex justify-between items-center gap-4">
                    <div className="flex-grow">
                        <label className="block mb-1 font-semibold">اسم الحساب</label>
                        <input type="text" value={name} onChange={(e) => setName(e.target.value)} className="w-full p-2 border border-[var(--border-color)] rounded-md bg-[var(--background-primary)]"/>
                    </div>
                    <div className="flex-shrink-0">
                        <label className="block mb-1 font-semibold">طبيعة الحساب</label>
                        <div className="flex items-center gap-4 p-2 border border-[var(--border-color)] rounded-md">
                           <label className="flex items-center gap-1"><input type="radio" name="accType" defaultChecked={!account || account.accountType === 'عميل'}/> عميل</label>
                           <label className="flex items-center gap-1"><input type="radio" name="accType" defaultChecked={account?.accountType === 'مورد'}/> مورد</label>
                           <label className="flex items-center gap-1"><input type="radio" name="accType" defaultChecked={account?.accountType === 'مندوب بيع'}/> مندوب بيع</label>
                           <label className="flex items-center gap-1"><input type="radio" name="accType" defaultChecked={account?.accountType === 'أخرى'}/> أخرى</label>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {/* Contact Info */}
                    <fieldset className="border border-[var(--border-color)] p-3 rounded-md">
                        <legend className="px-2 font-semibold">بيانات الاتصال</legend>
                        <div className="space-y-2">
                             <div>
                                <label className="block mb-1">موبايل</label>
                                <input type="text" defaultValue={account?.phone} className="w-full p-2 border border-[var(--border-color)] rounded-md bg-[var(--background-primary)]"/>
                            </div>
                            <div>
                                <label className="block mb-1">إيميل</label>
                                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full p-2 border border-[var(--border-color)] rounded-md bg-[var(--background-primary)]"/>
                            </div>
                            <div>
                                <label className="block mb-1">عنوان</label>
                                <input type="text" defaultValue={account?.address} className="w-full p-2 border border-[var(--border-color)] rounded-md bg-[var(--background-primary)]"/>
                            </div>
                        </div>
                    </fieldset>

                    {/* Opening Balance */}
                    <fieldset className="border border-[var(--border-color)] p-3 rounded-md">
                        <legend className="px-2 font-semibold">رصيد الحساب الإفتتاحي</legend>
                        <div className="space-y-2">
                             <div className="grid grid-cols-2 gap-2">
                                <div>
                                    <label className="block mb-1">عليه / مدين</label>
                                    <input type="number" defaultValue={account?.openingBalanceType === 'عليه/مدين' ? account.openingBalance : 0} className="w-full p-2 border border-[var(--border-color)] rounded-md bg-[var(--background-primary)]"/>
                                </div>
                                <div>
                                    <label className="block mb-1">له / دائن</label>
                                    <input type="number" defaultValue={account?.openingBalanceType === 'له/دائن' ? account.openingBalance : 0} className="w-full p-2 border border-[var(--border-color)] rounded-md bg-[var(--background-primary)]"/>
                                </div>
                            </div>
                            <div>
                                <label className="block mb-1">تاريخ الرصيد</label>
                                <input type="date" defaultValue={account?.balanceDate} className="w-full p-2 border border-[var(--border-color)] rounded-md bg-[var(--background-primary)]"/>
                            </div>
                        </div>
                    </fieldset>

                     {/* Codes and classifications */}
                     <fieldset className="border border-[var(--border-color)] p-3 rounded-md">
                        <legend className="px-2 font-semibold">أكواد وتصنيفات</legend>
                        <div className="space-y-2">
                             <div>
                                <label className="block mb-1">كود الحساب</label>
                                <input type="text" defaultValue={account?.code} className="w-full p-2 border border-[var(--border-color)] rounded-md bg-[var(--background-primary)]"/>
                            </div>
                            <div>
                                <label className="block mb-1">الرقم الضريبي</label>
                                <input type="text" defaultValue={account?.taxNumber} className="w-full p-2 border border-[var(--border-color)] rounded-md bg-[var(--background-primary)]"/>
                            </div>
                            <div>
                                <label className="block mb-1">التصنيف</label>
                                <select defaultValue={account?.category} className="w-full p-2 border border-[var(--border-color)] rounded-md bg-[var(--background-primary)]">
                                    <option>مقاولين</option>
                                    <option>قطع غيار</option>
                                    <option>صيانة</option>
                                </select>
                            </div>
                        </div>
                    </fieldset>

                     {/* Sales invoices */}
                     <fieldset className="border border-[var(--border-color)] p-3 rounded-md md:col-span-2">
                        <legend className="px-2 font-semibold">فواتير البيع</legend>
                        <div className="grid grid-cols-3 gap-3">
                             <div>
                                <label className="block mb-1">نسبة الخصم</label>
                                <input type="number" defaultValue={account?.discountPercentage || 0} className="w-full p-2 border border-[var(--border-color)] rounded-md bg-[var(--background-primary)]"/>
                            </div>
                            <div>
                                <label className="block mb-1">سعر البيع</label>
                                <select defaultValue={account?.priceType} className="w-full p-2 border border-[var(--border-color)] rounded-md bg-[var(--background-primary)]">
                                    <option>افتراضي</option>
                                    <option>جملة</option>
                                    <option>خاص</option>
                                </select>
                            </div>
                             <div>
                                <label className="block mb-1">أعلى دين مسموح</label>
                                <input type="number" defaultValue={account?.maxDebt || 0} className="w-full p-2 border border-[var(--border-color)] rounded-md bg-[var(--background-primary)]"/>
                            </div>
                        </div>
                    </fieldset>

                     {/* Other */}
                     <fieldset className="border border-[var(--border-color)] p-3 rounded-md">
                        <legend className="px-2 font-semibold">أخرى</legend>
                        <div className="space-y-2">
                            <label className="flex items-center gap-2"><input type="checkbox" defaultChecked={account?.requiresReview} /> تكوين بمراجعة الحساب</label>
                            <label className="flex items-center gap-2"><input type="checkbox" defaultChecked={account?.status === 'غير نشط'} /> حساب غير نشط</label>
                             <div>
                                <label className="block mb-1">ملاحظات</label>
                                <textarea rows={2} defaultValue={account?.notes} className="w-full p-2 border border-[var(--border-color)] rounded-md bg-[var(--background-primary)]"></textarea>
                            </div>
                        </div>
                    </fieldset>

                </div>

                <div className="flex justify-start pt-4 space-i-reverse space-i-3 border-t border-[var(--border-color)] mt-4">
                    <Button type="submit" variant="primary">حفظ</Button>
                    <Button onClick={onClose} variant="secondary">حفظ | جديد</Button>
                    <button type="button" onClick={onClose} className="px-5 py-2.5 rounded-lg font-semibold bg-gray-200 hover:bg-gray-300">تراجع</button>
                </div>
            </form>
      </Modal>
    );
}

export default Accounts;
