import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import Button from '../../components/common/Button';
import toast from 'react-hot-toast';
import { FiArrowLeft, FiSave, FiLayers } from 'react-icons/fi';

const ManufacturingOrderForm = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [products, setProducts] = useState([]);
  const [boms, setBoms] = useState([]);
  
  const [formData, setFormData] = useState({
    product: '',
    bom: '',
    quantity: 1,
    assignee: ''
  });

  const [selectedBom, setSelectedBom] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [prodRes, bomRes] = await Promise.all([
          api.get('/products'),
          api.get('/bom')
        ]);
        setProducts(prodRes.data.filter(p => p.isActive && (p.procurementStrategy === 'MTO' || p.procurementType === 'manufacturing')));
        setBoms(bomRes.data.filter(b => b.isActive));
      } catch (error) {
        toast.error('Failed to load form data');
      }
    };
    fetchData();
  }, []);

  const handleProductChange = (e) => {
    const productId = e.target.value;
    const availableBoms = boms.filter(b => b.product?._id === productId);
    
    setFormData(prev => ({
      ...prev,
      product: productId,
      bom: availableBoms.length === 1 ? availableBoms[0]._id : ''
    }));
    
    if (availableBoms.length === 1) {
      setSelectedBom(availableBoms[0]);
    } else {
      setSelectedBom(null);
    }
  };

  const handleBomChange = (e) => {
    const bomId = e.target.value;
    setFormData(prev => ({ ...prev, bom: bomId }));
    setSelectedBom(boms.find(b => b._id === bomId) || null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.product || !formData.bom) {
      return toast.error('Please select both product and BoM');
    }

    setLoading(true);
    try {
      const { data } = await api.post('/manufacturing', formData);
      toast.success('Manufacturing order created');
      navigate(`/manufacturing/${data._id}`);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create MO');
    } finally {
      setLoading(false);
    }
  };

  const availableBoms = boms.filter(b => !formData.product || b.product?._id === formData.product);

  return (
    <div className="space-y-6 max-w-5xl mx-auto animate-fadeIn">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate('/manufacturing')} className="p-2 text-[var(--text-muted)] hover:text-white bg-[var(--bg-card)] rounded-lg transition-colors">
            <FiArrowLeft />
          </button>
          <h2 className="text-2xl font-bold text-white tracking-tight">New Manufacturing Order</h2>
        </div>
        <Button onClick={handleSubmit} isLoading={loading} icon={<FiSave />}>
          Create MO
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="glass-card p-6 h-fit">
          <h3 className="text-lg font-semibold text-white mb-4 border-b border-[var(--border-color)] pb-2">Production Details</h3>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-[var(--text-secondary)] mb-2">Product to Manufacture *</label>
              <select 
                required 
                value={formData.product} 
                onChange={handleProductChange}
                className="w-full px-3 py-2 bg-[var(--bg-tertiary)] border border-[var(--border-color)] rounded-lg text-white"
              >
                <option value="">-- Select Product --</option>
                {products.map(p => <option key={p._id} value={p._id}>{p.name} ({p.sku})</option>)}
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-[var(--text-secondary)] mb-2">Bill of Materials (BoM) *</label>
              <select 
                required 
                value={formData.bom} 
                onChange={handleBomChange}
                disabled={!formData.product && availableBoms.length === 0}
                className="w-full px-3 py-2 bg-[var(--bg-tertiary)] border border-[var(--border-color)] rounded-lg text-white disabled:opacity-50"
              >
                <option value="">-- Select BoM --</option>
                {availableBoms.map(b => <option key={b._id} value={b._id}>{b.name} (v{b.version})</option>)}
              </select>
              {formData.product && availableBoms.length === 0 && (
                <p className="text-xs text-amber-400 mt-2">No active BoM found for this product. You must create one first.</p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-[var(--text-secondary)] mb-2">Quantity to Build *</label>
                <input 
                  type="number" 
                  min="1" 
                  required
                  value={formData.quantity} 
                  onChange={(e) => setFormData(prev => ({ ...prev, quantity: Number(e.target.value) }))}
                  className="w-full px-3 py-2 bg-[var(--bg-tertiary)] border border-[var(--border-color)] rounded-lg text-white font-medium text-lg"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[var(--text-secondary)] mb-2">Assignee</label>
                <input 
                  type="text" 
                  value={formData.assignee} 
                  onChange={(e) => setFormData(prev => ({ ...prev, assignee: e.target.value }))}
                  className="w-full px-3 py-2 bg-[var(--bg-tertiary)] border border-[var(--border-color)] rounded-lg text-white"
                  placeholder="Optional..."
                />
              </div>
            </div>
          </form>
        </div>

        {selectedBom ? (
          <div className="glass-card p-6 h-fit">
            <h3 className="text-lg font-semibold text-white mb-4 border-b border-[var(--border-color)] pb-2 flex items-center gap-2">
              <FiLayers className="text-[var(--accent-primary)]"/> Material Requirements
            </h3>
            <div className="space-y-4">
              <div className="flex text-xs font-medium text-[var(--text-secondary)] px-1">
                <div className="flex-1">Component</div>
                <div className="w-24 text-center">Required</div>
              </div>
              {selectedBom.components.map((comp, i) => (
                <div key={i} className="flex items-center gap-3 bg-[var(--bg-tertiary)] p-3 rounded-lg border border-[var(--border-color)]">
                  <div className="flex-1">
                    <p className="text-sm font-medium text-white">{comp.product?.name || 'Unknown'}</p>
                    {comp.product?.sku && <p className="text-xs text-[var(--text-muted)]">{comp.product.sku}</p>}
                  </div>
                  <div className="w-24 text-center">
                    <span className="text-lg font-bold text-amber-400">{comp.quantity * formData.quantity}</span>
                    <span className="text-xs text-[var(--text-muted)] block">Total</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="glass-card p-6 border-dashed flex flex-col items-center justify-center text-[var(--text-muted)] h-64">
            <FiLayers size={48} className="mb-4 opacity-50" />
            <p>Select a product and BoM to preview material requirements</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ManufacturingOrderForm;
