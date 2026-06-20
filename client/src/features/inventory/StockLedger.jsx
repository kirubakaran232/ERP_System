import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import DataTable from '../../components/common/DataTable';
import StatusBadge from '../../components/common/StatusBadge';
import { FiFilter, FiTrendingUp, FiTrendingDown, FiRefreshCw } from 'react-icons/fi';
import toast from 'react-hot-toast';

const StockLedger = () => {
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [products, setProducts] = useState([]);
  
  const [filters, setFilters] = useState({
    product: '',
    movementType: ''
  });

  useEffect(() => {
    fetchProducts();
    fetchLedger();
  }, [filters]);

  const fetchProducts = async () => {
    try {
      const { data } = await api.get('/products');
      setProducts(data);
    } catch (error) {}
  };

  const fetchLedger = async () => {
    setLoading(true);
    try {
      const query = new URLSearchParams(filters).toString();
      const { data } = await api.get(`/inventory/ledger?${query}`);
      setEntries(data);
    } catch (error) {
      toast.error('Failed to load ledger');
    } finally {
      setLoading(false);
    }
  };

  const getMovementIcon = (type, qty) => {
    if (qty > 0) return <FiTrendingUp className="text-emerald-400" />;
    if (qty < 0) return <FiTrendingDown className="text-red-400" />;
    return <FiRefreshCw className="text-[var(--text-muted)]" />;
  };

  const formatMovementType = (type) => {
    return type.split('_').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
  };

  const columns = [
    { header: 'Date', accessor: row => new Date(row.createdAt).toLocaleString() },
    { header: 'Product', accessor: row => (
      <div>
        <span className="font-medium text-white">{row.product?.name || 'Unknown'}</span>
        <span className="text-xs text-[var(--text-muted)] block">{row.product?.sku}</span>
      </div>
    )},
    { header: 'Type', accessor: row => <span className="text-sm text-[var(--text-secondary)]">{formatMovementType(row.movementType)}</span> },
    { header: 'Qty', accessor: row => (
      <div className="flex items-center gap-2 font-medium">
        {getMovementIcon(row.movementType, row.quantity)}
        <span className={row.quantity > 0 ? 'text-emerald-400' : 'text-red-400'}>
          {row.quantity > 0 ? '+' : ''}{row.quantity}
        </span>
      </div>
    )},
    { header: 'Balance', accessor: row => <span className="font-bold text-white">{row.balanceAfter}</span> },
    { header: 'Reference', accessor: row => (
      <div className="text-sm">
        <span className="text-[var(--text-muted)]">{row.reference?.type}: </span>
        <span className="text-white">{row.reference?.orderNumber || 'Manual'}</span>
      </div>
    )},
    { header: 'User', accessor: row => row.createdBy?.displayName || 'System' }
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white tracking-tight">Stock Ledger</h2>
          <p className="text-[var(--text-secondary)] text-sm mt-1">Audit trail of all inventory movements</p>
        </div>
      </div>

      <div className="glass-card p-4 flex flex-col sm:flex-row gap-4 items-center">
        <FiFilter className="text-[var(--text-muted)] hidden sm:block" />
        <select 
          value={filters.product} 
          onChange={(e) => setFilters(prev => ({ ...prev, product: e.target.value }))}
          className="w-full sm:w-auto px-3 py-2 bg-[var(--bg-tertiary)] border border-[var(--border-color)] rounded-lg text-white"
        >
          <option value="">All Products</option>
          {products.map(p => <option key={p._id} value={p._id}>{p.name}</option>)}
        </select>

        <select 
          value={filters.movementType} 
          onChange={(e) => setFilters(prev => ({ ...prev, movementType: e.target.value }))}
          className="w-full sm:w-auto px-3 py-2 bg-[var(--bg-tertiary)] border border-[var(--border-color)] rounded-lg text-white"
        >
          <option value="">All Movement Types</option>
          <option value="sale">Sale (Out)</option>
          <option value="purchase">Purchase (In)</option>
          <option value="manufacturing_consume">Manufacturing Consume (Out)</option>
          <option value="manufacturing_produce">Manufacturing Produce (In)</option>
          <option value="adjustment">Manual Adjustment</option>
        </select>
      </div>

      <DataTable 
        columns={columns} 
        data={entries} 
        isLoading={loading}
      />
    </div>
  );
};

export default StockLedger;
