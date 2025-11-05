import React, { useState, useEffect } from 'react';
import { useTheme } from '../contexts/ThemeContext';
import Modal from './ui/Modal';
import Button from './ui/Button';
import { THEMES } from '../constants/themes';
import { Theme } from '../types';
import api from '../services/api';

interface CustomThemeModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const themeColorKeys: { key: keyof Theme['colors']; label: string }[] = [
    { key: '--background-primary', label: 'الخلفية الرئيسية' },
    { key: '--background-secondary', label: 'الخلفية الثانوية' },
    { key: '--background-overlay', label: 'شفافية الخلفية' },
    { key: '--text-primary', label: 'النص الرئيسي' },
    { key: '--text-secondary', label: 'النص الثانوي' },
    { key: '--primary-color', label: 'اللون الأساسي' },
    { key: '--secondary-color', label: 'اللون الثانوي' },
    { key: '--accent-color', label: 'اللون المميز' },
    { key: '--danger-color', label: 'لون الخطر' },
];

// Helper to calculate hover color.
const darkenColor = (hex: string, amount = 20) => {
    if (!hex) return '#000000';
    let color = hex.startsWith('#') ? hex.slice(1) : hex;
    if (color.length === 3) {
      color = color.split('').map(char => char + char).join('');
    }
    let r = parseInt(color.substring(0, 2), 16);
    let g = parseInt(color.substring(2, 4), 16);
    let b = parseInt(color.substring(4, 6), 16);
    r = Math.max(0, r - amount);
    g = Math.max(0, g - amount);
    b = Math.max(0, b - amount);
    return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
};

const CustomThemeModal: React.FC<CustomThemeModalProps> = ({ isOpen, onClose }) => {
    const { theme, setTheme } = useTheme();
    const [customColors, setCustomColors] = useState(theme.colors);
    const [wallpaper, setWallpaper] = useState(theme.wallpaper || '');
    const [wallpapers, setWallpapers] = useState<any[]>([]);

    useEffect(() => {
        if(isOpen) {
            setCustomColors(theme.colors);
            setWallpaper(theme.wallpaper || '');
            api.get('/wallpapers').then(res => {
                setWallpapers(res.data);
            });
        }
    }, [isOpen, theme.colors, theme.wallpaper])

    const handleColorChange = (key: keyof Theme['colors'], value: string) => {
        setCustomColors(prev => ({ ...prev, [key]: value }));
    };

    const handleWallpaperUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            const formData = new FormData();
            formData.append('wallpaper', file);

            try {
                const res = await api.post('/wallpapers', formData, {
                    headers: {
                        'Content-Type': 'multipart/form-data'
                    }
                });
                setWallpaper(res.data.url);
                setWallpapers(prev => [...prev, res.data]);
            } catch (error) {
                console.error('Error uploading wallpaper', error);
            }
        }
    };
    
    const handleSave = () => {
        const newTheme: Theme = {
            name: 'مخصص',
            colors: {
                ...theme.colors, // Start with existing colors to not lose any
                ...customColors,
                '--primary-color-hover': darkenColor(customColors['--primary-color']),
                '--secondary-color-hover': darkenColor(customColors['--secondary-color']),
                '--accent-color-hover': darkenColor(customColors['--accent-color']),
                '--danger-color-hover': darkenColor(customColors['--danger-color']),
            },
            wallpaper: wallpaper,
        };
        console.log('New theme:', newTheme);
        setTheme(newTheme);
        onClose();
    };

    const handleReset = () => {
        setTheme(THEMES[0]);
        onClose();
    }
    
    return (
        <Modal title="تخصيص الواجهة" isOpen={isOpen} onClose={onClose}>
            <div className="space-y-4">
                <p className="text-[var(--text-secondary)]">اختر الألوان التي تناسبك لتخصيص شكل النظام.</p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {themeColorKeys.map(({key, label}) => (
                         <div key={key} className="flex items-center justify-between p-2 bg-[var(--background-tertiary)] rounded-md">
                            <label htmlFor={key} className="font-semibold">{label}</label>
                            <input
                                id={key}
                                type="color"
                                value={customColors[key]}
                                onChange={(e) => handleColorChange(key, e.target.value)}
                                className="w-10 h-10 p-0 border-none rounded-md cursor-pointer bg-transparent"
                                style={{backgroundColor: customColors[key]}}
                            />
                        </div>
                    ))}
                </div>
                <div className="space-y-2">
                    <label className="font-semibold">خلفية الواجهة</label>
                    <div className="grid grid-cols-3 gap-2">
                        {wallpapers.map(wp => (
                            <button key={wp._id} onClick={() => setWallpaper(wp.url)} className={`rounded-lg overflow-hidden border-2 ${wallpaper === wp.url ? 'border-[var(--primary-color)]' : 'border-transparent'}`}>
                                <img src={wp.url} alt={wp.name} className="h-24 w-full object-cover" />
                            </button>
                        ))}
                        <label htmlFor="wallpaper-upload" className="cursor-pointer rounded-lg border-2 border-dashed border-[var(--border-color)] flex items-center justify-center h-24 text-[var(--text-secondary)] hover:bg-[var(--background-tertiary)]">
                            <span>ارفع صورة</span>
                            <input id="wallpaper-upload" type="file" className="hidden" onChange={handleWallpaperUpload} />
                        </label>
                    </div>
                </div>
                <div className="flex justify-end pt-4 space-i-3">
                    <Button onClick={onClose} variant="secondary">إلغاء</Button>
                    <Button onClick={handleReset} variant="danger">إعادة للوضع الافتراضي</Button>
                    <Button onClick={handleSave} variant="primary">حفظ التغييرات</Button>
                </div>
            </div>
        </Modal>
    );
};

export default CustomThemeModal;
