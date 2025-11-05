import React from 'react';

export interface Theme {
  name: string;
  colors: {
    '--background-primary': string;
    '--background-secondary': string;
    '--background-tertiary': string;
    '--background-modal': string;
    '--background-overlay': string;
    '--text-primary': string;
    '--text-secondary': string;
    '--text-accent': string;
    '--border-color': string;
    '--primary-color': string;
    '--primary-color-hover': string;
    '--secondary-color': string;
    '--secondary-color-hover': string;
    '--accent-color': string;
    '--accent-color-hover': string;
    '--danger-color': string;
    '--danger-color-hover': string;
  };
  wallpaper?: string; // optional background image URL (CSS url(...))
}

export interface Tab {
  id: string;
  title: string;
  icon: React.ComponentType<{ className?: string }>;
  component: React.ReactNode;
}

export interface Account {
  _id: string;
  id: number;
  name: string;
  code: string;
  accountType: 'عميل' | 'مورد' | 'مندوب بيع' | 'أخرى';
  balance: number;
  status: 'نشط' | 'غير نشط';

  // Detailed fields from the form
  openingBalance: number;
  openingBalanceType: 'عليه/مدين' | 'له/دائن';
  balanceDate: string;
  
  taxNumber?: string;
  category?: string;
  totalItemQuantity?: number;

  phone?: string;
  email?: string;
  address?: string;

  discountPercentage?: number;
  priceType?: 'افتراضي' | 'جملة' | 'خاص';
  maxDebt?: number;

  requiresReview: boolean;
  notes?: string;

  chequesAndInstallments?: {
    debit: number;
    credit: number;
  }
}


export interface Product {
    _id: string; // backend id
    name: string;
    // Legacy optional fields from mock/UI; may not exist in backend
    category?: string;
    price: number;
    cost?: number;
    totalQuantity?: number;
    warehouseQuantities?: {
        warehouseId: number;
        warehouseName: string;
        quantity: number;
    }[];
    barcode?: string;
    code1?: string;
    unit?: string;
    avgCost?: number;
    lastCost?: number;
    isFinalProduct?: boolean;
}

export interface PosItem {
  product: Product;
  quantity: number;
  price: number;
}

export interface BomItem {
  productId: number;
  productName: string;
  code: string;
  quantity: number;
}

export interface BillOfMaterials {
  id: number;
  productId: number;
  productName: string;
  productCode: string;
  items: BomItem[];
}

export interface WorkOrder {
  id: number;
  bomId: number;
  productName: string;
  quantityToProduce: number;
  status: 'جديد' | 'قيد التنفيذ' | 'مكتمل' | 'ملغي';
  creationDate: string;
  completionDate?: string;
}

export interface Warehouse {
  _id?: string; // backend id
  id?: number; // legacy mock id
  warehouseId?: string;
  name: string;
  location?: string;
  manager?: string;
  notes?: string;
  type?: string;
}

export interface IWarehouseType {
  _id?: string;
  name: string;
}

export interface TreasuryType {
  _id?: string;
  name: string;
}

export interface Treasury {
  _id?: string;
  name: string;
  type: TreasuryType;
  openingBalance: number;
  notes?: string;
}

export interface Voucher {
  id: number;
  type: 'receipt' | 'payment';
  date: string;
  accountId: number;
  treasuryId: number;
  amount: number;
  paymentMethod: 'نقدي' | 'شيك' | 'تحويل بنكي';
  notes?: string;
}