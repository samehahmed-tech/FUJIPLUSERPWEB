
import React, { useState, useEffect } from 'react';
import { FaPlus, FaIndustry, FaArrowRight, FaCheck, FaClipboardList, FaBoxes } from 'react-icons/fa';
import api from '../../services/api';

const STEPS = [
  { id: 'raw', label: 'سحب خامات', icon: FaBoxes },
  { id: 'manufacturing', label: 'تصنيع', icon: FaIndustry },
  { id: 'testing', label: 'اختبار/تعديل', icon: FaClipboardList },
  { id: 'completed', label: 'جاهز للبيع', icon: FaCheck },
];

// Helper function to get step index
const getStepIndex = (status: string) => {
  return STEPS.findIndex(step => step.id === status);
};

const WorkOrders = () => {
  const [tab, setTab] = useState('details');
  const [workOrders, setWorkOrders] = useState([]); // List
  const [selected, setSelected] = useState(null);
  const [products, setProducts] = useState([]);
  const [boms, setBoms] = useState([]);
  const [warehouses, setWarehouses] = useState([]);
  const [movements, setMovements] = useState([]);
  const [newOrder, setNewOrder] = useState({ product: '', bom: '', quantity: 1, rawWarehouse: '', manufacturingWarehouse: '', testingWarehouse: '', salesWarehouse: '' });

  useEffect(() => { fetchAll(); }, []);
  async function fetchAll() {
    const [pr, ws, bs, wo] = await Promise.all([
      api.get('/products'),
      api.get('/warehouses'),
      api.get('/billOfMaterials'),
      api.get('/workOrders'),
    ]);
    setProducts(pr.data); setWarehouses(ws.data); setBoms(bs.data); setWorkOrders(wo.data);
  }
  useEffect(() => { if(selected) fetchMovements(selected._id); }, [selected]);
  async function fetchMovements(workOrderId) {
    const resp = await api.get('/warehouses/movements', { params: { workOrder: workOrderId } });
    setMovements(resp.data);
  }
  // Short helper for warehouse name
  const wName = id => (warehouses.find(w=>w._id===id)?.name || '-');
  const pName = id => (products.find(p=>p._id===id)?.name || '-');
  // For BOM preview
  const selectedBom = boms.find(b=>b._id===newOrder.bom);

  async function handleCreate(e) {
    e.preventDefault();
    // Will need validation!
    const resp = await api.post('/workOrders', newOrder);
    setWorkOrders(wos=>[...wos, resp.data]);
    setNewOrder({ product: '', bom: '', quantity: 1, rawWarehouse: '', manufacturingWarehouse: '', testingWarehouse: '', salesWarehouse: '' });
  }

  async function handleProgress(id: string) {
    const body = {
      rawWarehouse: (selected && selected.rawWarehouse) || newOrder.rawWarehouse,
      manufacturingWarehouse: (selected && selected.manufacturingWarehouse) || newOrder.manufacturingWarehouse,
      testingWarehouse: (selected && selected.testingWarehouse) || newOrder.testingWarehouse,
      salesWarehouse: (selected && selected.salesWarehouse) || newOrder.salesWarehouse,
      product: (selected && selected.product) || newOrder.product,
    };
    await api.patch(`/workOrders/${id}/progress`, body);
    const wo = await api.get(`/workOrders/${id}`);
    setSelected(wo.data);
    await fetchMovements(id);
  }

  async function handleProgress(workOrderId) {
    const workOrder = workOrders.find(wo => wo._id === workOrderId);
    if (!workOrder) return;

    try {
      const resp = await api.patch(`/workOrders/${workOrderId}/progress`, {
        rawWarehouse: workOrder.rawWarehouse,
        manufacturingWarehouse: workOrder.manufacturingWarehouse,
        testingWarehouse: workOrder.testingWarehouse,
        salesWarehouse: workOrder.salesWarehouse,
        product: workOrder.product
      });
      setWorkOrders(wos => wos.map(wo => wo._id === workOrderId ? resp.data : wo));
      setSelected(resp.data);
      fetchMovements(workOrderId); // Refresh movements
    } catch (error) {
      console.error('Error progressing work order:', error);
      alert('حدث خطأ في تقدم أمر العمل');
    }
  }

    return (
    <div className="flex h-full bg-transparent text-[var(--text-primary)]">
      {/* Sidebar/Table */}
      <aside className="w-80 min-w-[220px] bg-[var(--background-secondary)] p-4 border-s border-[var(--border-color)] shadow-sm flex flex-col gap-4">
        <form className="mb-4" onSubmit={handleCreate}>
          <div className="flex flex-col gap-2 mb-2">
            <select required value={newOrder.product} onChange={e=>setNewOrder(o=>({...o, product: e.target.value}))} className="p-2 rounded border border-[var(--border-color)]">
              <option value="">اختر المنتج النهائي</option>
              {products.map(p=>(<option key={p._id} value={p._id}>{p.name}</option>))}
            </select>
            <select required value={newOrder.bom} onChange={e=>setNewOrder(o=>({...o, bom: e.target.value}))} className="p-2 rounded border border-[var(--border-color)]">
              <option value="">قائمة المواد (BOM)</option>
              {boms.map(b=>(<option key={b._id} value={b._id}>{b.name}</option>))}
            </select>
            <input type="number" min={1} required value={newOrder.quantity} onChange={e=>setNewOrder(o=>({...o, quantity: e.target.value}))} className="p-2 rounded border border-[var(--border-color)]" placeholder="الكمية المطلوبة" />
            <select required value={newOrder.rawWarehouse} onChange={e=>setNewOrder(o=>({...o, rawWarehouse: e.target.value}))} className="p-2 rounded border border-[var(--border-color)]">
              <option value="">مخزن المواد الخام</option>
              {warehouses.map(w=>(<option key={w._id} value={w._id}>{w.name}</option>))}
            </select>
            <select required value={newOrder.manufacturingWarehouse} onChange={e=>setNewOrder(o=>({...o, manufacturingWarehouse: e.target.value}))} className="p-2 rounded border border-[var(--border-color)]">
              <option value="">مخزن التصنيع</option>
              {warehouses.map(w=>(<option key={w._id} value={w._id}>{w.name}</option>))}
            </select>
            <select required value={newOrder.testingWarehouse} onChange={e=>setNewOrder(o=>({...o, testingWarehouse: e.target.value}))} className="p-2 rounded border border-[var(--border-color)]">
              <option value="">مخزن الاختبار</option>
              {warehouses.map(w=>(<option key={w._id} value={w._id}>{w.name}</option>))}
            </select>
            <select required value={newOrder.salesWarehouse} onChange={e=>setNewOrder(o=>({...o, salesWarehouse: e.target.value}))} className="p-2 rounded border border-[var(--border-color)]">
              <option value="">مخزن المبيعات</option>
              {warehouses.map(w=>(<option key={w._id} value={w._id}>{w.name}</option>))}
            </select>
          </div>
          {/* Preview BOM smartly */}
          {selectedBom && (
            <div className="bg-[var(--background-tertiary)] p-2 rounded mb-2">
              <div className="text-sm mb-1 font-bold text-[var(--primary-color)]">المكونات المطلوبة للكمية:</div>
              <ul className="text-xs">
                {selectedBom.items.map((item,i)=>(<li key={i}>- {pName(item.product)} : {item.quantity*newOrder.quantity}</li>))}
              </ul>
            </div>
          )}
          <button type="submit" className="flex items-center gap-2 px-3 py-2 rounded-xl bg-[var(--primary-color)] text-white font-bold w-full justify-center"><FaPlus/> إضافة أمر شغل</button>
        </form>
        <h3 className="font-bold mb-2">كل أوامر الشغل</h3>
        <ul className="flex-1 divide-y divide-[var(--border-color)] overflow-auto">
          {workOrders.length === 0 && <li className="text-[var(--text-secondary)] text-center py-4">لا يوجد أوامر</li>}
          {workOrders.map(wo=>(
            <li key={wo._id} className={`p-2 cursor-pointer hover:bg-[var(--background-tertiary)] rounded ${selected?._id===wo._id?'bg-[var(--primary-color)] bg-opacity-10':''}`} onClick={()=>setSelected(wo)}>{wo.name || wo._id}</li>
          ))}
        </ul>
      </aside>
      <div className="flex-1 px-8 py-6 flex flex-col gap-6">
        {/* Stepper progress */}
        <div className="flex items-center gap-8 mb-6">
          {STEPS.map((step, idx) => {
            const isActive = selected?.status === step.id;
            const isCompleted = getStepIndex(selected?.status) > idx;
            const isPending = getStepIndex(selected?.status) < idx;

            return (
              <div key={step.id} className="flex flex-col items-center flex-1">
                <div className={`rounded-full p-3 mb-2 text-2xl ${
                  isActive ? 'bg-[var(--primary-color)] text-white' :
                  isCompleted ? 'bg-green-500 text-white' :
                  'bg-[var(--background-tertiary)] text-[var(--primary-color)]'
                }`}>
                  <step.icon />
                </div>
                <div className={`text-sm font-bold ${
                  isActive ? 'text-[var(--primary-color)]' :
                  isCompleted ? 'text-green-500' :
                  'text-[var(--text-secondary)]'
                }`}>{step.label}</div>
                {idx < STEPS.length - 1 && <span className="mt-2 text-[var(--border-color)]"><FaArrowRight/></span>}
              </div>
            );
          })}
        </div>
        <div className="bg-[var(--background-secondary)] p-6 rounded-xl border border-[var(--border-color)] mb-4">
           {selected ? (
             <>
               <div className="text-lg font-bold mb-2 text-[var(--primary-color)]">تفاصيل أمر التصنيع</div>
               <ul className="text-sm mb-4">
                 <li>المنتج النهائي: <span className="font-bold">{pName(selected.product)}</span></li>
                 <li>الكمية: <span className="font-bold">{selected.quantity}</span></li>
                 <li>التكلفة الإجمالية: <span className="font-bold text-green-600">{selected.totalCost?.toFixed(2)} ج.م</span></li>
                 <li>الحالة: <span className={`font-bold ${selected.status === 'completed' ? 'text-green-600' : 'text-[var(--primary-color)]'}`}>
                   {selected.status === 'raw' ? 'في انتظار سحب المواد الخام' :
                    selected.status === 'manufacturing' ? 'قيد التصنيع' :
                    selected.status === 'testing' ? 'قيد الاختبار' :
                    'مكتمل'}
                 </span></li>
                 <li>المخازن: خام ({wName(selected.rawWarehouse)}), تصنيع ({wName(selected.manufacturingWarehouse)}), اختبار ({wName(selected.testingWarehouse)}), مبيعات ({wName(selected.salesWarehouse)})</li>
               </ul>
               {selected.status !== 'completed' && (
                 <button
                   onClick={() => handleProgress(selected._id)}
                   className="px-4 py-2 bg-[var(--primary-color)] text-white rounded-lg font-bold hover:bg-opacity-80 transition-colors"
                 >
                   انتقل للمرحلة التالية: {selected.status === 'raw' ? 'بدء التصنيع' : selected.status === 'manufacturing' ? 'بدء الاختبار' : 'إنهاء ونقل للمبيعات'}
                 </button>
               )}
             </>
           ) : (
             <div className="text-[var(--text-secondary)]">اختر أمر شغل من القائمة أو أنشئ أمرًا جديدًا.</div>
           )}
         </div>
        <div className="bg-[var(--background-secondary)] rounded-xl p-4">
          <div className="flex gap-8 border-b mb-4">
            <button className={`pb-2 font-bold ${tab==='details'?'border-b-2 border-[var(--primary-color)] text-[var(--primary-color)]':'text-[var(--text-secondary)]'}`} onClick={()=>setTab('details')}>تفاصيل التنفيذ</button>
            <button className={`pb-2 font-bold ${tab==='movements'?'border-b-2 border-[var(--primary-color)] text-[var(--primary-color)]':'text-[var(--text-secondary)]'}`} onClick={()=>{setTab('movements');selected&&fetchMovements(selected._id)}}>سجل حركات المخزون</button>
          </div>
          {tab==='details' ? (
            <div>
              <p className="mb-2">هنا تفاصيل وتقدم الخطوات لأمر التصنيع، ويمكن إضافة أزرار تحكم لاحقًا.</p>
            </div>
          ) : (
            <table className="w-full text-right border mt-2">
            <thead className="bg-[var(--background-tertiary)]">
              <tr>
                  <th className="p-2">الصنف</th><th className="p-2">من مخزن</th><th className="p-2">إلى مخزن</th><th className="p-2">الكمية</th><th className="p-2">الخطوة</th><th className="p-2">الوقت</th>
              </tr>
            </thead>
            <tbody>
                {movements.length === 0 && <tr><td colSpan={6} className="text-center py-4 text-[var(--text-secondary)]">لا يوجد حركات بعد</td></tr>}
                {movements.map((m,i)=>(
                  <tr key={m._id||i}>
                    <td className="p-2">{pName(m.product)}</td>
                    <td className="p-2">{wName(m.fromWarehouse)}</td>
                    <td className="p-2">{wName(m.toWarehouse)}</td>
                    <td className="p-2">{m.quantity}</td>
                    <td className="p-2">{m.movementType}</td>
                    <td className="p-2">{new Date(m.createdAt).toLocaleString('ar-EG')}</td>
                </tr>
              ))}
            </tbody>
          </table>
          )}
        </div>
      </div>
      </div>
    );
};

export default WorkOrders;
