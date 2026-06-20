import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import DataTable from '../../components/common/DataTable';
import Button from '../../components/common/Button';
import StatusBadge from '../../components/common/StatusBadge';
import { FiPlus, FiSearch, FiFilter } from 'react-icons/fi';
import toast from 'react-hot-toast';

const ProductList = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const { data } = await api.get('/products');
      setProducts(data);
    } catch (error) {
      toast.error('Failed to load products');
    } finally {
      setLoading(false);
    }
  };

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(search.toLowerCase()) || 
    p.sku.toLowerCase().includes(search.toLowerCase())
  );

  const columns = [
    { header: 'Product', accessor: row => (
      <div>
        <div className="font-medium text-white">{row.name}</div>
        <div className="text-xs text-[var(--text-muted)]">{row.sku}</div>
      </div>
    )},
    { header: 'Category', accessor: 'category' },
    { header: 'Price', accessor: row => `$${row.salesPrice.toFixed(2)}` },
    { header: 'Stock', accessor: row => (
      <div className="flex flex-col gap-1">
        <div className="flex items-center gap-2">
          <span className="text-xs text-[var(--text-muted)] w-16">On Hand:</span>
          <span className={`font-medium ${row.onHandQty <= row.reorderLevel ? 'text-[var(--status-danger)]' : 'text-emerald-400'}`}>
            {row.onHandQty}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-[var(--text-muted)] w-16">Reserved:</span>
          <span className="text-amber-400">{row.reservedQty}</span>
        </div>
      </div>
    )},
    { header: 'Procurement', accessor: row => (
      <div className="flex flex-col gap-1">
        <span className="text-xs font-medium text-[var(--accent-primary-light)]">{row.procurementStrategy}</span>
        <span className="text-xs text-[var(--text-muted)] capitalize">{row.procurementType}</span>
      </div>
    )},
    { header: 'Status', accessor: row => (
      <StatusBadge status={row.isActive ? 'Active' : 'Inactive'} />
    )}
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white tracking-tight">Products</h2>
          <p className="text-[var(--text-secondary)] text-sm mt-1">Manage inventory items and procurement rules</p>
        </div>
        <Button onClick={() => navigate('/products/new')} icon={<FiPlus />}>
          Add Product
        </Button>
      </div>

      <div className="glass-card p-4 flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
          <input
            type="text"
            placeholder="Search products by name or SKU..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-[var(--bg-tertiary)] border border-[var(--border-color)] rounded-lg text-white focus:outline-none focus:border-[var(--accent-primary)] focus:ring-1 focus:ring-[var(--accent-primary)] transition-colors"
          />
        </div>
        <Button variant="secondary" icon={<FiFilter />}>Filters</Button>
      </div>

      <DataTable 
        columns={columns} 
        data={filteredProducts} 
        isLoading={loading}
        onRowClick={(row) => navigate(`/products/${row._id}`)}
        emptyStateProps={{
          title: "No products found",
          description: "Get started by adding your first product to the inventory.",
          action: <Button onClick={() => navigate('/products/new')}>Add Product</Button>
        }}
      />
    </div>
  );
};

export default ProductList;
