
import React, { createContext, useContext, useState, ReactNode, useCallback } from 'react';
import { Tab, Account, Product, BillOfMaterials, WorkOrder, Warehouse, Treasury } from '../types';
import Dashboard from '../pages/Dashboard';
import Warehouses from '../pages/Warehouses';
import Invoices from '../pages/Invoices';
import { FaHome, FaWarehouse, FaFileInvoice } from 'react-icons/fa';

const mockAccounts: Account[] = [];
const mockProducts: Product[] = [];
const mockBOMs: BillOfMaterials[] = [];
const mockWorkOrders: WorkOrder[] = [];
const mockWarehouses: Warehouse[] = [];
const mockTreasuries: Treasury[] = [];

// --- APP CONTEXT INTERFACE ---
interface AppContextType {
  tabs: Tab[];
  activeTabId: string;
  addTab: (tab: Omit<Tab, 'id' | 'component'> & { id: string; component: React.ReactNode }) => void;
  removeTab: (tabId: string) => void;
  setActiveTabId: (tabId: string) => void;
  
  accounts: Account[];
  setAccounts: React.Dispatch<React.SetStateAction<Account[]>>;
  products: Product[];
  setProducts: React.Dispatch<React.SetStateAction<Product[]>>;
  boms: BillOfMaterials[];
  setBoms: React.Dispatch<React.SetStateAction<BillOfMaterials[]>>;
  workOrders: WorkOrder[];
  setWorkOrders: React.Dispatch<React.SetStateAction<WorkOrder[]>>;
  warehouses: Warehouse[];
  setWarehouses: React.Dispatch<React.SetStateAction<Warehouse[]>>;
  treasuries: Treasury[];
  setTreasuries: React.Dispatch<React.SetStateAction<Treasury[]>>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const warehousesTab: Tab = {
  id: 'warehouses',
  title: 'المخازن',
  icon: FaWarehouse,
  component: <Warehouses />,
};

const invoicesTab: Tab = {
  id: 'invoices',
  title: 'الفواتير',
  icon: FaFileInvoice,
  component: <Invoices />,
};

const initialTab: Tab = {
  id: 'dashboard',
  title: 'الرئيسية',
  icon: FaHome,
  component: <Dashboard />,
};

export const AppContextProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  // Navigation state
  const [tabs, setTabs] = useState<Tab[]>([initialTab, warehousesTab, invoicesTab]);
  const [activeTabId, setActiveTabId] = useState<string>('dashboard');

  // Centralized application state
  const [accounts, setAccounts] = useState<Account[]>(mockAccounts);
  const [products, setProducts] = useState<Product[]>(mockProducts);
  const [boms, setBoms] = useState<BillOfMaterials[]>(mockBOMs);
  const [workOrders, setWorkOrders] = useState<WorkOrder[]>(mockWorkOrders);
  const [warehouses, setWarehouses] = useState<Warehouse[]>(mockWarehouses);
  const [treasuries, setTreasuries] = useState<Treasury[]>(mockTreasuries);
  const addTab = useCallback((tab: Tab) => {
    setTabs((prevTabs) => {
      if (prevTabs.find((t) => t.id === tab.id)) {
        return prevTabs;
      }
      return [...prevTabs, tab];
    });
    setActiveTabId(tab.id);
  }, []);

  const removeTab = useCallback((tabId: string) => {
    if (tabId === 'dashboard') return; 

    setTabs((prevTabs) => {
      const tabIndex = prevTabs.findIndex((t) => t.id === tabId);
      if (tabIndex === -1) return prevTabs;

      if (activeTabId === tabId) {
        setActiveTabId(prevTabs[tabIndex - 1]?.id || 'dashboard');
      }

      return prevTabs.filter((t) => t.id !== tabId);
    });
  }, [activeTabId]);

  const value = {
    tabs, activeTabId, addTab, removeTab, setActiveTabId,
    accounts, setAccounts,
    products, setProducts,
    boms, setBoms,
    workOrders, setWorkOrders,
    warehouses, setWarehouses,
    treasuries, setTreasuries,
  };

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = (): AppContextType => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppContextProvider');
  }
  return context;
};
