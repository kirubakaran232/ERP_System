import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import Button from '../../components/common/Button';
import toast from 'react-hot-toast';
import { FiArrowLeft, FiPlus, FiTrash2, FiSave } from 'react-icons/fi';

const PurchaseOrderForm = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [vendors, setVendors] = useState([]);
  const [products, setProducts] = useState([]);
  
  const [formData, setFormData] = useState({
    vendor: '',
    notes: '',
    items: []
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [vendorRes, prodRes] = await Promise.all([
          api.get('/vendors'),
          api.get('/products')
        ]);
        setVendors(vendorRes.data);
        setProducts(prodRes.data.filter(p => p.isActive));
      } catch (error) {
        toast.error('Failed to load form data');
      }
    };
    fetchData();
  }, []);

  const handleAddItem = () => {
    setFormData(prev => ({
      ...prev,
      items: [...prev.items, { product: '', quantity: 1, unitPrice: 0, total: 0 }]
    }));
  };

  const handleRemoveItem = (index) => {
    setFormData(prev => ({
      ...prev,
      items: prev.items.filter((_, i) => i !== index)
    }));
  };

  const handleItemChange = (index, field, value) => {
    const newItems = [...formData.items];
    const item = newItems[index];
    
    if (field === 'product') {
      const product = products.find(p => p._id === value);
      item.product = value;
      item.unitPrice = product ? product.costPrice : 0; // PO uses costPrice
    } else {
      item[field] = Number(value);
    }
    
    item.total = item.quantity * item.unitPrice;
    
    setFormData(prev => ({ ...prev, items: newItems }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.items.length === 0) {
      return toast.error('Please add at least one item');
    }
    if (formData.items.some(item => !item.product)) {
      return toast.error('Please select a product for all items');
    }

    setLoading(true);
    try {
      const { data } = await api.post('/purchase', formData);
      toast.success('Purchase order created successfully');
      navigate(`/purchase/${data._id}`);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create PO');
    } finally {
      setLoading(false);
    }
  };

  const totalAmount = formData.items.reduce((sum, item) => sum + item.total, 0);

  return (
    <div className="space-y-6 max-w-5xl mx-auto animate-fadeIn">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate('/purchase')} className="p-2 text-[var(--text-muted)] hover:text-white bg-[var(--bg-card)] rounded-lg transition-colors">
            <FiArrowLeft />
          </button>
          <h2 className="text-2xl font-bold text-white tracking-tight">New Purchase Order</h2>
        </div>
        <Button onClick={handleSubmit} isLoading={loading} icon={<FiSave />}>
          Create PO
        </Button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="glass-card p-6">
          <h3 className="text-lg font-semibold text-white mb-4 border-b border-[var(--border-color)] pb-2">Order Details</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-[var(--text-secondary)] mb-2">Vendor *</label>
              <select 
                required 
                value={formData.vendor} 
                onChange={(e) => setFormData(prev => ({ ...prev, vendor: e.target.value }))}
                className="w-full px-3 py-2 bg-[var(--bg-tertiary)] border border-[var(--border-color)] rounded-lg text-white"
              >
                <option value="">-- Select Vendor --</option>
                {vendors.map(v => <option key={v._id} value={v._id}>{v.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-[var(--text-secondary)] mb-2">Notes</label>
              <input 
                type="text" 
                value={formData.notes} 
                onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
                className="w-full px-3 py-2 bg-[var(--bg-tertiary)] border border-[var(--border-color)] rounded-lg text-white"
                placeholder="Optional notes..."
              />
            </div>
          </div>
        </div>

        <div className="glass-card p-6">
          <div className="flex items-center justify-between mb-4 border-b border-[var(--border-color)] pb-2">
            <h3 className="text-lg font-semibold text-white">Line Items</h3>
            <Button variant="secondary" size="sm" type="button" onClick={handleAddItem} icon={<FiPlus />}>
              Add Item
            </Button>
          </div>

          {formData.items.length === 0 ? (
            <div className="text-center py-8 text-[var(--text-muted)]">No items added yet.</div>
          ) : (
            <div className="space-y-4">
              <div className="grid grid-cols-12 gap-4 text-sm font-medium text-[var(--text-secondary)] px-2">
                <div className="col-span-5">Product</div>
                <div className="col-span-2 text-center">Stock</div>
                <div className="col-span-2 text-center">Quantity</div>
                <div className="col-span-2 text-right">Unit Cost</div>
                <div className="col-span-1"></div>
              </div>

              {formData.items.map((item, index) => {
                const selectedProduct = products.find(p => p._id === item.product);
                return (
                  <div key={index} className="grid grid-cols-12 gap-4 items-center bg-[var(--bg-tertiary)] p-2 rounded-lg border border-[var(--border-color)]">
                    <div className="col-span-5">
                      <select 
                        required
                        value={item.product}
                        onChange={(e) => handleItemChange(index, 'product', e.target.value)}
                        className="w-full px-3 py-2 bg-[var(--bg-secondary)] border border-[var(--border-color)] rounded-md text-white text-sm"
                      >
                        <option value="">Select Product...</option>
                        {products.map(p => (
                          <option key={p._id} value={p._id}>{p.name} ({p.sku})</option>
                        ))}
                      </select>
                    </div>
                    <div className="col-span-2 text-center text-sm">
                      {selectedProduct ? (
                        <span className={selectedProduct.onHandQty <= selectedProduct.reorderLevel ? 'text-amber-400' : 'text-[var(--text-muted)]'}>
                          {selectedProduct.onHandQty} On Hand
                        </span>
                      ) : '-'}
                    </div>
                    <div className="col-span-2">
                      <input 
                        type="number" 
                        min="1" 
                        required
                        value={item.quantity}
                        onChange={(e) => handleItemChange(index, 'quantity', e.target.value)}
                        className="w-full px-3 py-2 bg-[var(--bg-secondary)] border border-[var(--border-color)] rounded-md text-white text-sm text-center"
                      />
                    </div>
                    <div className="col-span-2">
                      <input 
                        type="number" 
                        min="0"
                        step="0.01" 
                        required
                        value={item.unitPrice}
                        onChange={(e) => handleItemChange(index, 'unitPrice', e.target.value)}
                        className="w-full px-3 py-2 bg-[var(--bg-secondary)] border border-[var(--border-color)] rounded-md text-white text-sm text-right"
                      />
                    </div>
                    <div className="col-span-1 text-center">
                      <button 
                        type="button" 
                        onClick={() => handleRemoveItem(index)}
                        className="text-red-400 hover:text-red-300 p-2"
                      >
                        <FiTrash2 />
                      </button>
                    </div>
                  </div>
                );
              })}

              <div className="border-t border-[var(--border-color)] pt-4 mt-6 flex justify-end">
                <div className="text-right">
                  <p className="text-sm text-[var(--text-muted)] mb-1">Total Amount</p>
                  <p className="text-2xl font-bold text-emerald-400">${totalAmount.toFixed(2)}</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </form>
    </div>
  );
};

export default PurchaseOrderForm;
