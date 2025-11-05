
import React, { useState, useEffect } from 'react';
import { TreasuryType } from '../types';
import Button from './ui/Button';
import api from '../services/api';

interface TreasuryTypeFormProps {
  treasuryType: TreasuryType | null;
  onSaved: () => void;
  onCancel: () => void;
}

const TreasuryTypeForm: React.FC<TreasuryTypeFormProps> = ({ treasuryType, onSaved, onCancel }) => {
    const [name, setName] = useState(treasuryType?.name || '');

    useEffect(() => {
        setName(treasuryType?.name || '');
    }, [treasuryType]);

    const handleSubmit = async (e: any) => {
        e.preventDefault();
        console.log('Submitting treasury type:', { name });
        try {
            const treasuryTypeData = { name };

            if (treasuryType) {
                await api.patch(`/treasuryTypes/${treasuryType._id}`, treasuryTypeData);
            } else {
                await api.post('/treasuryTypes', treasuryTypeData);
            }

            onSaved();
        } catch (error) {
            console.error("Error creating/updating treasury type:", error);
        }
    };

    return (
        <form className="space-y-4" onSubmit={handleSubmit}>
            <div>
                <label className="block mb-1 font-semibold">اسم النوع</label>
                <input type="text" value={name} onChange={(e) => setName(e.target.value)} className="w-full p-2 border border-[var(--border-color)] rounded-md bg-[var(--background-primary)]"/>
            </div>

            <div className="flex justify-end pt-4 gap-2 border-t border-[var(--border-color)] mt-4">
                <Button type="button" onClick={onCancel} variant="secondary">إلغاء</Button>
                <Button type="submit" variant="primary">حفظ</Button>
            </div>
        </form>
    );
}

export default TreasuryTypeForm;
