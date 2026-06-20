import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../../services/api';
import Button from '../../components/common/Button';
import toast from 'react-hot-toast';
import { FiArrowLeft, FiSave } from 'react-icons/fi';

const ProductForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);
  
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(isEdit);
  const [vendors, setVendors] = useState([]);
  const [boms, setBoms] = useState([]);

  const [formData, setFormData] = useState({
    name: '', sku: '', category: 'General', description: '',
    salesPrice: 0, costPrice: 0,
    procurementStrategy: 'MTS', procureOnDemand: false, procurementType: 'purchase',
    defaultVendor: '', defaultBom: '',
    reorderLevel: 10, reorderQty: 50, isActive: true
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [vendorsRes, bomsRes] = await Promise.all([
          api.get('/vendors').catch(() => ({ data: [] })),
          api.get('/bom').catch(() => ({ data: [] }))
        ]);
        setVendors(vendorsRes.data);
        setBoms(bomsRes.data);

        if (isEdit) {
          const { data } = await api.get(`/products/${id}`);
          setFormData({
            ...data,
            defaultVendor: data.defaultVendor?._id || '',
            defaultBom: data.defaultBom?._id || ''
          });
        }
      } catch (error) {
        toast.error('Failed to load data');
      } finally {
        setInitialLoading(false);
      }
    };
    fetchData();
  }, [id, isEdit]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : type === 'number' ? Number(value) : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = { ...formData };
      if (!payload.defaultVendor) delete payload.defaultVendor;
      if (!payload.defaultBom) delete payload.defaultBom;

      if (isEdit) {
        await api.put(`/products/${id}`, payload);
        toast.success('Product updated');
      } else {
        await api.post('/products', payload);
        toast.success('Product created');
      }
      navigate('/products');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to save product');
    } finally {
      setLoading(false);
    }
  };

  if (initialLoading) return <div className="p-8 text-center text-[var(--text-muted)]">Loading...</div>;

  return (
    <div className="space-y-6 max-w-4xl mx-auto animate-fadeIn">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate(-1)} className="p-2 text-[var(--text-muted)] hover:text-white bg-[var(--bg-card)] rounded-lg transition-colors">
            <FiArrowLeft />
          </button>
          <div>
            <h2 className="text-2xl font-bold text-white tracking-tight">{isEdit ? 'Edit Product' : 'New Product'}</h2>
          </div>
        </div>
        <Button onClick={handleSubmit} isLoading={loading} icon={<FiSave />}>
          Save Product
        </Button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="glass-card p-6">
          <h3 className="text-lg font-semibold text-white mb-4 border-b border-[var(--border-color)] pb-2">Basic Information</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-[var(--text-secondary)] mb-2">Product Name *</label>
              <input type="text" name="name" required value={formData.name} onChange={handleChange} className="w-full px-3 py-2 bg-[var(--bg-tertiary)] border border-[var(--border-color)] rounded-lg text-white" />
            </div>
            <div>
              <label className="block text-sm font-medium text-[var(--text-secondary)] mb-2">SKU *</label>
              <input type="text" name="sku" required value={formData.sku} onChange={handleChange} className="w-full px-3 py-2 bg-[var(--bg-tertiary)] border border-[var(--border-color)] rounded-lg text-white uppercase" />
            </div>
            <div>
              <label className="block text-sm font-medium text-[var(--text-secondary)] mb-2">Category</label>
              <input type="text" name="category" value={formData.category} onChange={handleChange} className="w-full px-3 py-2 bg-[var(--bg-tertiary)] border border-[var(--border-color)] rounded-lg text-white" />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-[var(--text-secondary)] mb-2">Description</label>
              <textarea name="description" rows="3" value={formData.description} onChange={handleChange} className="w-full px-3 py-2 bg-[var(--bg-tertiary)] border border-[var(--border-color)] rounded-lg text-white" />
            </div>
          </div>
        </div>

        <div className="glass-card p-6">
          <h3 className="text-lg font-semibold text-white mb-4 border-b border-[var(--border-color)] pb-2">Pricing & Inventory</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-[var(--text-secondary)] mb-2">Sales Price *</label>
              <input type="number" name="salesPrice" min="0" step="0.01" required value={formData.salesPrice} onChange={handleChange} className="w-full px-3 py-2 bg-[var(--bg-tertiary)] border border-[var(--border-color)] rounded-lg text-white" />
            </div>
            <div>
              <label className="block text-sm font-medium text-[var(--text-secondary)] mb-2">Cost Price *</label>
              <input type="number" name="costPrice" min="0" step="0.01" required value={formData.costPrice} onChange={handleChange} className="w-full px-3 py-2 bg-[var(--bg-tertiary)] border border-[var(--border-color)] rounded-lg text-white" />
            </div>
            <div>
              <label className="block text-sm font-medium text-[var(--text-secondary)] mb-2">Reorder Level</label>
              <input type="number" name="reorderLevel" min="0" value={formData.reorderLevel} onChange={handleChange} className="w-full px-3 py-2 bg-[var(--bg-tertiary)] border border-[var(--border-color)] rounded-lg text-white" />
            </div>
            <div>
              <label className="block text-sm font-medium text-[var(--text-secondary)] mb-2">Reorder Quantity</label>
              <input type="number" name="reorderQty" min="0" value={formData.reorderQty} onChange={handleChange} className="w-full px-3 py-2 bg-[var(--bg-tertiary)] border border-[var(--border-color)] rounded-lg text-white" />
            </div>
          </div>
        </div>

        <div className="glass-card p-6">
          <h3 className="text-lg font-semibold text-white mb-4 border-b border-[var(--border-color)] pb-2">Procurement Strategy</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-[var(--text-secondary)] mb-2">Strategy</label>
              <select name="procurementStrategy" value={formData.procurementStrategy} onChange={handleChange} className="w-full px-3 py-2 bg-[var(--bg-tertiary)] border border-[var(--border-color)] rounded-lg text-white">
                <option value="MTS">Make To Stock (MTS)</option>
                <option value="MTO">Make To Order (MTO)</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-[var(--text-secondary)] mb-2">Procurement Type</label>
              <select name="procurementType" value={formData.procurementType} onChange={handleChange} className="w-full px-3 py-2 bg-[var(--bg-tertiary)] border border-[var(--border-color)] rounded-lg text-white">
                <option value="purchase">Purchase</option>
                <option value="manufacturing">Manufacturing</option>
              </select>
            </div>
            
            <div className="md:col-span-2 flex items-center gap-3 bg-[var(--bg-tertiary)] p-4 rounded-lg border border-[var(--border-color)]">
              <input type="checkbox" id="procureOnDemand" name="procureOnDemand" checked={formData.procureOnDemand} onChange={handleChange} className="w-5 h-5 accent-[var(--accent-primary)]" />
              <div>
                <label htmlFor="procureOnDemand" className="text-sm font-medium text-white cursor-pointer">Enable Auto-Procurement on Demand</label>
                <p className="text-xs text-[var(--text-muted)] mt-1">If enabled, system will automatically create Purchase/Manufacturing Orders when stock is short during Sales confirmation.</p>
              </div>
            </div>

            {formData.procurementType === 'purchase' && (
              <div>
                <label className="block text-sm font-medium text-[var(--text-secondary)] mb-2">Default Vendor</label>
                <select name="defaultVendor" value={formData.defaultVendor} onChange={handleChange} className="w-full px-3 py-2 bg-[var(--bg-tertiary)] border border-[var(--border-color)] rounded-lg text-white">
                  <option value="">-- Select Vendor --</option>
                  {vendors.map(v => <option key={v._id} value={v._id}>{v.name}</option>)}
                </select>
              </div>
            )}

            {formData.procurementType === 'manufacturing' && (
              <div>
                <label className="block text-sm font-medium text-[var(--text-secondary)] mb-2">Default BoM</label>
                <select name="defaultBom" value={formData.defaultBom} onChange={handleChange} className="w-full px-3 py-2 bg-[var(--bg-tertiary)] border border-[var(--border-color)] rounded-lg text-white">
                  <option value="">-- Select BoM --</option>
                  {boms.filter(b => isEdit ? b.product?._id === id || !b.product : true).map(b => <option key={b._id} value={b._id}>{b.name}</option>)}
                </select>
              </div>
            )}
          </div>
        </div>
      </form>
    </div>
  );
};

export default ProductForm;
