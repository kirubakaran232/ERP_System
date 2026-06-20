import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import DataTable from '../../components/common/DataTable';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import { FiSearch, FiEdit3, FiTrendingUp, FiTrendingDown, FiAlertCircle } from 'react-icons/fi';
import toast from 'react-hot-toast';

const StockOverview = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  
  const [isAdjModalOpen, setIsAdjModalOpen] = useState(false);
  const [adjData, setAdjData] = useState({ productId: '', quantity: 0, notes: '' });
  const [adjLoading, setAdjLoading] = useState(false);

  useEffect(() => {
    fetchStock();
  }, []);

  const fetchStock = async () => {
    try {
      const { data } = await api.get('/inventory/stock');
      setProducts(data);
    } catch (error) {
      toast.error('Failed to load stock overview');
    } finally {
      setLoading(false);
    }
  };

  const handleAdjustStock = async (e) => {
    e.preventDefault();
    if (!adjData.productId) return toast.error('Select a product');
    if (adjData.quantity === 0) return toast.error('Quantity cannot be 0');

    setAdjLoading(true);
    try {
      await api.post('/inventory/adjust', adjData);
      toast.success('Stock adjusted successfully');
      setIsAdjModalOpen(false);
      setAdjData({ productId: '', quantity: 0, notes: '' });
      fetchStock();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to adjust stock');
    } finally {
      setAdjLoading(false);
    }
  };

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(search.toLowerCase()) || 
    p.sku.toLowerCase().includes(search.toLowerCase())
  );

  const getStockStatus = (onHand, reorderLevel) => {
    if (onHand === 0) return <span className="text-red-400 font-medium flex items-center gap-1"><FiAlertCircle/> Out of Stock</span>;
    if (onHand <= reorderLevel) return <span className="text-amber-400 font-medium flex items-center gap-1"><FiAlertCircle/> Low Stock</span>;
    return <span className="text-emerald-400 font-medium">In Stock</span>;
  };

  const columns = [
    { header: 'Product', accessor: row => (
      <div>
        <span className="font-medium text-white">{row.name}</span>
        <span className="text-xs text-[var(--text-muted)] block">{row.sku}</span>
      </div>
    )},
    { header: 'Status', accessor: row => getStockStatus(row.onHandQty, row.reorderLevel) },
    { header: 'On Hand', accessor: row => (
      <span className={`text-lg font-bold ${row.onHandQty <= row.reorderLevel ? 'text-amber-400' : 'text-white'}`}>
        {row.onHandQty}
      </span>
    )},
    { header: 'Reserved', accessor: row => <span className="font-medium text-[var(--text-secondary)]">{row.reservedQty}</span> },
    { header: 'Free to Use', accessor: row => <span className="font-medium text-emerald-400">{row.onHandQty - row.reservedQty}</span> },
    { header: 'Reorder Level', accessor: row => <span className="text-[var(--text-muted)]">{row.reorderLevel}</span> },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white tracking-tight">Stock Overview</h2>
          <p className="text-[var(--text-secondary)] text-sm mt-1">Real-time inventory levels and status</p>
        </div>
        <Button onClick={() => setIsAdjModalOpen(true)} icon={<FiEdit3 />} variant="secondary">
          Manual Adjustment
        </Button>
      </div>

      <div className="glass-card p-4">
        <div className="relative">
          <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
          <input
            type="text"
            placeholder="Search products..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full max-w-md pl-10 pr-4 py-2 bg-[var(--bg-tertiary)] border border-[var(--border-color)] rounded-lg text-white focus:outline-none focus:border-[var(--accent-primary)] focus:ring-1 focus:ring-[var(--accent-primary)] transition-colors"
          />
        </div>
      </div>

      <DataTable 
        columns={columns} 
        data={filteredProducts} 
        isLoading={loading}
      />

      <Modal 
        isOpen={isAdjModalOpen} 
        onClose={() => setIsAdjModalOpen(false)}
        title="Manual Stock Adjustment"
      >
        <form onSubmit={handleAdjustStock} className="space-y-4">
          <div className="bg-blue-500/10 border border-blue-500/20 text-blue-400 p-3 rounded-lg text-sm mb-4">
            Use this for initial stock entry, shrinkage, or audit corrections. Positive numbers add stock, negative numbers reduce stock.
          </div>

          <div>
            <label className="block text-sm font-medium text-[var(--text-secondary)] mb-2">Product *</label>
            <select 
              required 
              value={adjData.productId} 
              onChange={(e) => setAdjData(prev => ({ ...prev, productId: e.target.value }))}
              className="w-full px-3 py-2 bg-[var(--bg-tertiary)] border border-[var(--border-color)] rounded-lg text-white"
            >
              <option value="">-- Select Product --</option>
              {products.map(p => <option key={p._id} value={p._id}>{p.name} (Current: {p.onHandQty})</option>)}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-[var(--text-secondary)] mb-2">Quantity Adjustment *</label>
            <div className="relative">
              <input 
                type="number" 
                required
                value={adjData.quantity} 
                onChange={(e) => setAdjData(prev => ({ ...prev, quantity: Number(e.target.value) }))}
                className="w-full pl-10 px-3 py-2 bg-[var(--bg-tertiary)] border border-[var(--border-color)] rounded-lg text-white"
              />
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                {adjData.quantity > 0 ? <FiTrendingUp className="text-emerald-400" /> : adjData.quantity < 0 ? <FiTrendingDown className="text-red-400" /> : <FiEdit3 className="text-[var(--text-muted)]" />}
              </div>
            </div>
            <p className="text-xs text-[var(--text-muted)] mt-1">
              New Balance will be: {adjData.productId ? (products.find(p => p._id === adjData.productId)?.onHandQty || 0) + adjData.quantity : 0}
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-[var(--text-secondary)] mb-2">Notes</label>
            <input 
              type="text" 
              required
              value={adjData.notes} 
              onChange={(e) => setAdjData(prev => ({ ...prev, notes: e.target.value }))}
              placeholder="Reason for adjustment..."
              className="w-full px-3 py-2 bg-[var(--bg-tertiary)] border border-[var(--border-color)] rounded-lg text-white"
            />
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-[var(--border-color)] mt-6">
            <Button variant="ghost" type="button" onClick={() => setIsAdjModalOpen(false)}>Cancel</Button>
            <Button type="submit" isLoading={adjLoading}>Confirm Adjustment</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default StockOverview;
