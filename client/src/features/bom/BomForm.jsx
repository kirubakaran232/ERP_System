import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../../services/api';
import Button from '../../components/common/Button';
import toast from 'react-hot-toast';
import { FiArrowLeft, FiPlus, FiTrash2, FiSave, FiLayers, FiSettings } from 'react-icons/fi';

const BomForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(isEdit);
  const [products, setProducts] = useState([]);
  const [workCenters, setWorkCenters] = useState([]);
  
  const [formData, setFormData] = useState({
    name: '',
    product: '',
    isActive: true,
    version: 1,
    components: [],
    operations: []
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [prodRes, wcRes] = await Promise.all([
          api.get('/products'),
          api.get('/work-centers').catch(() => ({ data: [] }))
        ]);
        setProducts(prodRes.data.filter(p => p.isActive));
        setWorkCenters(wcRes.data);

        if (isEdit) {
          const { data } = await api.get(`/bom/${id}`);
          setFormData({
            ...data,
            product: data.product?._id || '',
            components: data.components.map(c => ({ product: c.product._id, quantity: c.quantity })),
            operations: data.operations.map(o => ({ 
              name: o.name, 
              workCenter: o.workCenter?._id || '', 
              duration: o.duration, 
              sequence: o.sequence 
            }))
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

  const handleAddComponent = () => {
    setFormData(prev => ({
      ...prev,
      components: [...prev.components, { product: '', quantity: 1 }]
    }));
  };

  const handleRemoveComponent = (index) => {
    setFormData(prev => ({
      ...prev,
      components: prev.components.filter((_, i) => i !== index)
    }));
  };

  const handleComponentChange = (index, field, value) => {
    const newComps = [...formData.components];
    newComps[index][field] = field === 'quantity' ? Number(value) : value;
    setFormData(prev => ({ ...prev, components: newComps }));
  };

  const handleAddOperation = () => {
    setFormData(prev => ({
      ...prev,
      operations: [...prev.operations, { name: '', workCenter: '', duration: 30, sequence: prev.operations.length + 1 }]
    }));
  };

  const handleRemoveOperation = (index) => {
    setFormData(prev => {
      const newOps = prev.operations.filter((_, i) => i !== index);
      // Re-sequence
      return { ...prev, operations: newOps.map((op, i) => ({ ...op, sequence: i + 1 })) };
    });
  };

  const handleOperationChange = (index, field, value) => {
    const newOps = [...formData.operations];
    newOps[index][field] = field === 'duration' ? Number(value) : value;
    setFormData(prev => ({ ...prev, operations: newOps }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.components.length === 0) return toast.error('Add at least one component');
    if (formData.operations.length === 0) return toast.error('Add at least one operation');
    if (formData.components.some(c => !c.product)) return toast.error('Select product for all components');
    if (formData.operations.some(o => !o.name)) return toast.error('Enter name for all operations');

    setLoading(true);
    try {
      if (isEdit) {
        await api.put(`/bom/${id}`, formData);
        toast.success('BoM updated successfully');
      } else {
        await api.post('/bom', formData);
        toast.success('BoM created successfully');
      }
      navigate('/bom');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to save BoM');
    } finally {
      setLoading(false);
    }
  };

  if (initialLoading) return <div className="p-8 text-center text-[var(--text-muted)]">Loading...</div>;

  return (
    <div className="space-y-6 max-w-5xl mx-auto animate-fadeIn">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate('/bom')} className="p-2 text-[var(--text-muted)] hover:text-white bg-[var(--bg-card)] rounded-lg transition-colors">
            <FiArrowLeft />
          </button>
          <h2 className="text-2xl font-bold text-white tracking-tight">{isEdit ? 'Edit BoM' : 'New Bill of Materials'}</h2>
        </div>
        <Button onClick={handleSubmit} isLoading={loading} icon={<FiSave />}>
          Save BoM
        </Button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="glass-card p-6">
          <h3 className="text-lg font-semibold text-white mb-4 border-b border-[var(--border-color)] pb-2">Basic Info</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-[var(--text-secondary)] mb-2">BoM Name *</label>
              <input 
                type="text" 
                required 
                value={formData.name} 
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                className="w-full px-3 py-2 bg-[var(--bg-tertiary)] border border-[var(--border-color)] rounded-lg text-white"
                placeholder="e.g., Standard Assembly v1"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-[var(--text-secondary)] mb-2">Finished Product *</label>
              <select 
                required 
                value={formData.product} 
                onChange={(e) => setFormData(prev => ({ ...prev, product: e.target.value }))}
                className="w-full px-3 py-2 bg-[var(--bg-tertiary)] border border-[var(--border-color)] rounded-lg text-white"
              >
                <option value="">-- Select Product to Manufacture --</option>
                {products.filter(p => p.procurementStrategy === 'MTO' || p.procurementType === 'manufacturing').map(p => (
                  <option key={p._id} value={p._id}>{p.name} ({p.sku})</option>
                ))}
              </select>
            </div>
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-2">
                <input 
                  type="checkbox" 
                  id="isActive" 
                  checked={formData.isActive} 
                  onChange={(e) => setFormData(prev => ({ ...prev, isActive: e.target.checked }))}
                  className="w-4 h-4 accent-[var(--accent-primary)]"
                />
                <label htmlFor="isActive" className="text-sm text-white">Active</label>
              </div>
              <div>
                <label className="text-sm font-medium text-[var(--text-secondary)] mr-2">Version</label>
                <input 
                  type="number" 
                  min="1" 
                  value={formData.version} 
                  onChange={(e) => setFormData(prev => ({ ...prev, version: Number(e.target.value) }))}
                  className="w-20 px-2 py-1 bg-[var(--bg-tertiary)] border border-[var(--border-color)] rounded text-white text-center"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Components Section */}
          <div className="glass-card p-6">
            <div className="flex items-center justify-between mb-4 border-b border-[var(--border-color)] pb-2">
              <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                <FiLayers className="text-[var(--accent-primary)]"/> Components
              </h3>
              <Button variant="secondary" size="sm" type="button" onClick={handleAddComponent} icon={<FiPlus />}>Add</Button>
            </div>

            {formData.components.length === 0 ? (
              <div className="text-center py-6 text-[var(--text-muted)] text-sm">No raw materials added.</div>
            ) : (
              <div className="space-y-3">
                <div className="flex text-xs font-medium text-[var(--text-secondary)] px-1">
                  <div className="flex-1">Material</div>
                  <div className="w-24 text-center">Qty</div>
                  <div className="w-8"></div>
                </div>
                {formData.components.map((comp, index) => (
                  <div key={index} className="flex items-center gap-3 bg-[var(--bg-tertiary)] p-2 rounded-lg border border-[var(--border-color)]">
                    <div className="flex-1">
                      <select 
                        required
                        value={comp.product}
                        onChange={(e) => handleComponentChange(index, 'product', e.target.value)}
                        className="w-full px-2 py-1.5 bg-[var(--bg-secondary)] border border-[var(--border-color)] rounded text-white text-sm"
                      >
                        <option value="">Select component...</option>
                        {products.filter(p => p._id !== formData.product).map(p => (
                          <option key={p._id} value={p._id}>{p.name}</option>
                        ))}
                      </select>
                    </div>
                    <div className="w-24">
                      <input 
                        type="number" 
                        min="1" 
                        required
                        value={comp.quantity}
                        onChange={(e) => handleComponentChange(index, 'quantity', e.target.value)}
                        className="w-full px-2 py-1.5 bg-[var(--bg-secondary)] border border-[var(--border-color)] rounded text-white text-sm text-center"
                      />
                    </div>
                    <button type="button" onClick={() => handleRemoveComponent(index)} className="text-red-400 hover:text-red-300 w-8 flex justify-center">
                      <FiTrash2 />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Operations Section */}
          <div className="glass-card p-6">
            <div className="flex items-center justify-between mb-4 border-b border-[var(--border-color)] pb-2">
              <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                <FiSettings className="text-[var(--accent-secondary)]"/> Operations
              </h3>
              <Button variant="secondary" size="sm" type="button" onClick={handleAddOperation} icon={<FiPlus />}>Add</Button>
            </div>

            {formData.operations.length === 0 ? (
              <div className="text-center py-6 text-[var(--text-muted)] text-sm">No operations added.</div>
            ) : (
              <div className="space-y-3">
                <div className="flex text-xs font-medium text-[var(--text-secondary)] px-1 gap-2">
                  <div className="w-6 text-center">#</div>
                  <div className="flex-1">Operation / Work Center</div>
                  <div className="w-20 text-center">Mins</div>
                  <div className="w-8"></div>
                </div>
                {formData.operations.map((op, index) => (
                  <div key={index} className="flex items-start gap-2 bg-[var(--bg-tertiary)] p-2 rounded-lg border border-[var(--border-color)]">
                    <div className="w-6 pt-2 text-center text-sm font-medium text-[var(--text-muted)]">{op.sequence}</div>
                    <div className="flex-1 space-y-2">
                      <input 
                        type="text" 
                        required
                        placeholder="Operation Name (e.g. Assembly)"
                        value={op.name}
                        onChange={(e) => handleOperationChange(index, 'name', e.target.value)}
                        className="w-full px-2 py-1.5 bg-[var(--bg-secondary)] border border-[var(--border-color)] rounded text-white text-sm"
                      />
                      <select 
                        value={op.workCenter}
                        onChange={(e) => handleOperationChange(index, 'workCenter', e.target.value)}
                        className="w-full px-2 py-1.5 bg-[var(--bg-secondary)] border border-[var(--border-color)] rounded text-[var(--text-secondary)] text-sm"
                      >
                        <option value="">Any Work Center</option>
                        {workCenters.map(wc => <option key={wc._id} value={wc._id}>{wc.name}</option>)}
                      </select>
                    </div>
                    <div className="w-20 pt-1">
                      <input 
                        type="number" 
                        min="1" 
                        required
                        value={op.duration}
                        onChange={(e) => handleOperationChange(index, 'duration', e.target.value)}
                        className="w-full px-2 py-1.5 bg-[var(--bg-secondary)] border border-[var(--border-color)] rounded text-white text-sm text-center"
                      />
                    </div>
                    <button type="button" onClick={() => handleRemoveOperation(index)} className="text-red-400 hover:text-red-300 w-8 pt-2 flex justify-center">
                      <FiTrash2 />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </form>
    </div>
  );
};

export default BomForm;
