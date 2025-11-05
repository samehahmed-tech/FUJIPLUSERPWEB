
import React, { useState, useEffect } from 'react';
import { FaPlus, FaSitemap } from 'react-icons/fa';
import Button from '../../components/ui/Button';
import Modal from '../../components/ui/Modal';
import api from '../../services/api';
import { useApp } from '../../contexts/AppContext';

const BomList: React.FC = () => {
  const { boms, setBoms } = useApp();
  const [products, setProducts] = useState([]);
  const [warehouses, setWarehouses] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ name: '', product: '', items: [{ warehouse: '', product: '', quantity: 1, productOptions: [] as any[] }] });

  useEffect(() => {
    fetchBase();
  }, []);

  async function fetchBase() {
    const [ps, ws] = await Promise.all([
      api.get('/products?final=true'),
      api.get('/warehouses'),
    ]);
    setProducts(ps.data);
    setWarehouses(ws.data);
  }

  // Get the raw materials warehouse (type contains 'مكونات خام')
  const rawWarehouse = warehouses.find(w => w.type?.name?.includes('مكونات خام'));
  const [rawProducts, setRawProducts] = useState([]);

  useEffect(() => {
    async function fetchRawProducts() {
      if (rawWarehouse?._id) {
        const resp = await api.get('/products?warehouse=' + rawWarehouse._id);
        setRawProducts(resp.data);
      } else {
        // Filter products by warehouse type if no specific raw warehouse
        const filtered = products.filter(p => {
          const productWarehouse = warehouses.find(w => w._id === p.warehouse);
          return productWarehouse?.type?.name?.includes('مكونات خام');
        });
        setRawProducts(filtered);
      }
    }
    fetchRawProducts();
    // eslint-disable-next-line
  }, [rawWarehouse?._id, products, warehouses]);

  const handleItemChange = (idx, field, value) => {
    setForm(f => {
      const items = f.items.map((it, i) => i === idx ? { ...it, [field]: value } : it);
      return { ...f, items };
    });
  };
  const handleAddRow = () => {
    setForm(f => ({ ...f, items: [...f.items, { warehouse: '', product: '', quantity: 1, productOptions: [] }] }));
  };
  const handleRemoveRow = idx => {
    setForm(f => ({ ...f, items: f.items.filter((_, i) => i !== idx) }));
  };
  const handleSubmit = async(e) => {
    e.preventDefault();
    // Strip productOptions from payload
    const payload = { ...form, items: form.items.map(({warehouse, product, quantity})=>({warehouse, product, quantity})) } as any;
    await api.post('/billOfMaterials', payload);
    setShowModal(false);
    setForm({ name: '', product: '', items: [{ product: '', quantity: 1 }] });
    const resp = await api.get('/billOfMaterials');
    setBoms(resp.data);
  };
  return (
    <div className="animate-fade-in">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-xl font-bold text-[var(--text-primary)] flex items-center"><FaSitemap className="me-3 text-[var(--primary-color)]" /> قائمة المواد (BOM)</h3>
        <Button icon={FaPlus} onClick={()=>setShowModal(true)}>إضافة قائمة مواد</Button>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-right">
          <thead className="bg-[var(--background-tertiary)]">
            <tr>
              <th className="p-4 font-semibold">#</th>
              <th className="p-4 font-semibold">اسم القائمة</th>
              <th className="p-4 font-semibold">المنتج النهائي</th>
              <th className="p-4 font-semibold">عدد المكونات</th>
            </tr>
          </thead>
          <tbody>
            {boms.map((bom, index) => (
              <tr key={bom._id||index} className="border-b border-[var(--border-color)] hover:bg-[var(--background-tertiary)]">
                <td className="p-4">{index + 1}</td>
                <td className="p-4 font-bold">{bom.name}</td>
                <td className="p-4 font-bold">{products.find(p=>p._id===bom.product)?.name||'---'}</td>
                <td className="p-4">{bom.items.length}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Modal title="إضافة قائمة مواد" isOpen={showModal} onClose={()=>setShowModal(false)}>
        <form className="space-y-2" onSubmit={handleSubmit}>
          <input value={form.name} required onChange={e=>setForm(f=>({...f,name:e.target.value}))} placeholder="اسم القائمة (مثلاً منتج مخصص)" className="w-full border rounded p-2 mb-2" />
          <select value={form.product} required onChange={e=>setForm(f=>({...f, product:e.target.value}))} className="w-full border rounded p-2 mb-2">
            <option value="">اختر المنتج النهائي</option>
            {products.map((p:any)=>(<option key={p._id} value={p._id}>{p.name}</option>))}
          </select>
          {products.length === 0 && (
            <div className="text-xs text-[var(--text-secondary)] mb-2">
              لا توجد منتجات نهائية حالياً. قم بتمييز المنتج كـ "منتج نهائي" من شاشة البضاعة، أو ألغ تفعيل خيار "منتج نهائي فقط" لعرض جميع الأصناف.
            </div>
          )}
          <div>
            <div className="mb-1 font-bold">المكونات (اختر مخزن لكل مكون):</div>
            {form.items.map((item,idx)=>(
              <div key={idx} className="flex items-center gap-2 mb-1">
                <select value={item.warehouse} required onChange={async e=>{
                  const wid = e.target.value; handleItemChange(idx,'warehouse',wid);
                  const resp = await api.get('/products?warehouse='+wid);
                  handleItemChange(idx,'productOptions',resp.data);
                }} className="border rounded p-1">
                  <option value="">اختر مخزن</option>
                  {warehouses.map((w:any)=>(<option key={w._id} value={w._id}>{w.name}</option>))}
                </select>
                <select value={item.product} required onChange={e=>handleItemChange(idx,'product',e.target.value)} className="border rounded p-1">
                  <option value="">اختر صنف</option>
                  {(item.productOptions?.length? item.productOptions : rawProducts).map((p:any)=>(<option key={p._id} value={p._id}>{p.name}</option>))}
                </select>
                <input type="number" min={1} value={item.quantity} required onChange={e=>handleItemChange(idx,'quantity',e.target.value)} className="border rounded p-1 w-20"/>
                <button type="button" onClick={()=>handleRemoveRow(idx)} className="px-2 rounded bg-red-200">-</button>
              </div>
            ))}
            <button type="button" onClick={handleAddRow} className="mt-1 px-3 py-1 rounded bg-green-200">+ إضافة مكون</button>
          </div>
          <div className="flex gap-4 pt-2">
            <button type="submit" className="flex-1 px-4 py-2 rounded bg-[var(--primary-color)] text-white font-bold">حفظ</button>
            <button type="button" onClick={()=>setShowModal(false)} className="flex-1 px-4 py-2 rounded bg-gray-200">إلغاء</button>
          </div>
        </form>
      </Modal>
      <style>{`
         @keyframes fade-in { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
         .animate-fade-in { animation: fade-in 0.3s ease-out forwards; }
      `}</style>
    </div>
  );
};

export default BomList;
