import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import DataTable from '../../components/common/DataTable';
import Button from '../../components/common/Button';
import StatusBadge from '../../components/common/StatusBadge';
import { FiPlus, FiSearch } from 'react-icons/fi';
import toast from 'react-hot-toast';

const PurchaseOrderList = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const { data } = await api.get('/purchase');
      setOrders(data);
    } catch (error) {
      toast.error('Failed to load purchase orders');
    } finally {
      setLoading(false);
    }
  };

  const filteredOrders = orders.filter(o => 
    o.orderNumber.toLowerCase().includes(search.toLowerCase()) || 
    o.vendor?.name.toLowerCase().includes(search.toLowerCase())
  );

  const columns = [
    { header: 'Order Number', accessor: row => (
      <div>
        <span className="font-medium text-white">{row.orderNumber}</span>
        {row.triggeredBy === 'auto' && <span className="ml-2 text-xs bg-[var(--accent-primary)]/20 text-[var(--accent-primary-light)] px-1.5 py-0.5 rounded">Auto</span>}
      </div>
    )},
    { header: 'Vendor', accessor: row => row.vendor?.name || 'Unknown' },
    { header: 'Date', accessor: row => new Date(row.createdAt).toLocaleDateString() },
    { header: 'Total Amount', accessor: row => <span className="font-medium text-emerald-400">${row.totalAmount?.toFixed(2)}</span> },
    { header: 'Status', accessor: row => <StatusBadge status={row.status} /> },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white tracking-tight">Purchase Orders</h2>
          <p className="text-[var(--text-secondary)] text-sm mt-1">Manage vendor purchases and stock receipts</p>
        </div>
        <Button onClick={() => navigate('/purchase/new')} icon={<FiPlus />}>
          New PO
        </Button>
      </div>

      <div className="glass-card p-4">
        <div className="relative">
          <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
          <input
            type="text"
            placeholder="Search by order number or vendor..."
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
        onRowClick={(row) => navigate(`/purchase/${row._id}`)}
        emptyStateProps={{
          title: "No purchase orders yet",
          description: "Create your first PO to restock inventory.",
          action: <Button onClick={() => navigate('/purchase/new')}>Create PO</Button>
        }}
      />
    </div>
  );
};

export default PurchaseOrderList;
