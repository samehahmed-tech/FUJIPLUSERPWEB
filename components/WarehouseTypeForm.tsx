
import React, { useState, useEffect } from 'react';
import { IWarehouseType } from '../types';
import Button from './ui/Button';
import api from '../services/api';

interface WarehouseTypeFormProps {
  warehouseType: IWarehouseType | null;
  onSaved: () => void;
  onCancel: () => void;
}

const WarehouseTypeForm: React.FC<WarehouseTypeFormProps> = ({ warehouseType, onSaved, onCancel }) => {
    const [name, setName] = useState(warehouseType?.name || '');

    useEffect(() => {
        setName(warehouseType?.name || '');
    }, [warehouseType]);

    const handleSubmit = async (e: any) => {
        e.preventDefault();
        console.log('Submitting warehouse type:', { name });
        try {
            const warehouseTypeData = { name };

            if (warehouseType) {
                await api.patch(`/warehouseTypes/${warehouseType._id}`, warehouseTypeData);
            } else {
                await api.post('/warehouseTypes', warehouseTypeData);
            }

            onSaved();
        } catch (error) {
            console.error("Error creating/updating warehouse type:", error);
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

export default WarehouseTypeForm;
