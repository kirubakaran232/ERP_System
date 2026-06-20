import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import DataTable from '../../components/common/DataTable';
import Button from '../../components/common/Button';
import StatusBadge from '../../components/common/StatusBadge';
import { FiPlus, FiSearch } from 'react-icons/fi';
import toast from 'react-hot-toast';

const ManufacturingOrderList = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const { data } = await api.get('/manufacturing');
      setOrders(data);
    } catch (error) {
      toast.error('Failed to load manufacturing orders');
    } finally {
      setLoading(false);
    }
  };

  const filteredOrders = orders.filter(o => 
    o.orderNumber.toLowerCase().includes(search.toLowerCase()) || 
    o.product?.name.toLowerCase().includes(search.toLowerCase())
  );

  const columns = [
    { header: 'Order Number', accessor: row => (
      <div>
        <span className="font-medium text-white">{row.orderNumber}</span>
        {row.triggeredBy === 'auto' && <span className="ml-2 text-xs bg-[var(--accent-primary)]/20 text-[var(--accent-primary-light)] px-1.5 py-0.5 rounded">Auto</span>}
      </div>
    )},
    { header: 'Product', accessor: row => (
      <div>
        <span className="text-white">{row.product?.name || 'Unknown'}</span>
        {row.product?.sku && <span className="text-xs text-[var(--text-muted)] block">{row.product.sku}</span>}
      </div>
    )},
    { header: 'Qty to Build', accessor: row => <span className="font-medium text-amber-400">{row.quantity} units</span> },
    { header: 'BoM Used', accessor: row => <span className="text-[var(--text-secondary)]">{row.bom?.name || 'N/A'}</span> },
    { header: 'Status', accessor: row => <StatusBadge status={row.status} /> },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white tracking-tight">Manufacturing Orders</h2>
          <p className="text-[var(--text-secondary)] text-sm mt-1">Manage production, work orders, and component consumption</p>
        </div>
        <Button onClick={() => navigate('/manufacturing/new')} icon={<FiPlus />}>
          Create MO
        </Button>
      </div>

      <div className="glass-card p-4">
        <div className="relative">
          <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
          <input
            type="text"
            placeholder="Search by order number or product name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full max-w-md pl-10 pr-4 py-2 bg-[var(--bg-tertiary)] border border-[var(--border-color)] rounded-lg text-white focus:outline-none focus:border-[var(--accent-primary)] focus:ring-1 focus:ring-[var(--accent-primary)] transition-colors"
          />
        </div>
      </div>

      <DataTable 
        columns={columns} 
        data={filteredOrders} 
        isLoading={loading}
        onRowClick={(row) => navigate(`/manufacturing/${row._id}`)}
        emptyStateProps={{
          title: "No manufacturing orders yet",
          description: "Create an MO to start producing goods from your BoMs.",
          action: <Button onClick={() => navigate('/manufacturing/new')}>Create MO</Button>
        }}
      />
    </div>
  );
};

export default ManufacturingOrderList;
