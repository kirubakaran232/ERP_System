import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import DataTable from '../../components/common/DataTable';
import { FiFilter, FiActivity } from 'react-icons/fi';
import toast from 'react-hot-toast';

const AuditLogList = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [filters, setFilters] = useState({
    module: '',
    action: ''
  });

  useEffect(() => {
    fetchLogs();
  }, [filters]);

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const query = new URLSearchParams(filters).toString();
      const { data } = await api.get(`/audit?${query}`);
      setLogs(data);
    } catch (error) {
      toast.error('Failed to load audit logs');
    } finally {
      setLoading(false);
    }
  };

  const getModuleColor = (module) => {
    switch (module) {
      case 'product': return 'text-purple-400 border-purple-400/20 bg-purple-400/10';
      case 'sales': return 'text-blue-400 border-blue-400/20 bg-blue-400/10';
      case 'purchase': return 'text-emerald-400 border-emerald-400/20 bg-emerald-400/10';
      case 'manufacturing': return 'text-amber-400 border-amber-400/20 bg-amber-400/10';
      case 'bom': return 'text-orange-400 border-orange-400/20 bg-orange-400/10';
      case 'inventory': return 'text-cyan-400 border-cyan-400/20 bg-cyan-400/10';
      default: return 'text-slate-400 border-slate-400/20 bg-slate-400/10';
    }
  };

  const columns = [
    { header: 'Timestamp', accessor: row => <span className="text-[var(--text-muted)] whitespace-nowrap">{new Date(row.createdAt).toLocaleString()}</span> },
    { header: 'User', accessor: row => (
      <div>
        <span className="font-medium text-white">{row.performedByName || 'System'}</span>
        {row.performedBy?.email && <span className="text-xs text-[var(--text-muted)] block">{row.performedBy.email}</span>}
      </div>
    )},
    { header: 'Module', accessor: row => (
      <span className={`px-2 py-1 rounded text-xs font-medium border capitalize ${getModuleColor(row.module)}`}>
        {row.module}
      </span>
    )},
    { header: 'Action', accessor: row => <span className="text-white capitalize">{row.action.replace('_', ' ')}</span> },
    { header: 'Document', accessor: row => <span className="font-medium text-[var(--accent-primary-light)]">{row.documentNumber || row.documentId}</span> },
    { header: 'Description', accessor: row => <span className="text-[var(--text-secondary)] text-sm">{row.description}</span> },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2">
            <FiActivity className="text-[var(--accent-primary)]" /> System Audit Logs
          </h2>
          <p className="text-[var(--text-secondary)] text-sm mt-1">Track all critical actions and changes across the ERP</p>
        </div>
      </div>

      <div className="glass-card p-4 flex flex-col sm:flex-row gap-4 items-center">
        <FiFilter className="text-[var(--text-muted)] hidden sm:block" />
        <select 
          value={filters.module} 
          onChange={(e) => setFilters(prev => ({ ...prev, module: e.target.value }))}
          className="w-full sm:w-auto px-3 py-2 bg-[var(--bg-tertiary)] border border-[var(--border-color)] rounded-lg text-white"
        >
          <option value="">All Modules</option>
          <option value="product">Products</option>
          <option value="sales">Sales</option>
          <option value="purchase">Purchase</option>
          <option value="manufacturing">Manufacturing</option>
          <option value="bom">Bill of Materials</option>
          <option value="inventory">Inventory</option>
          <option value="user">Users</option>
        </select>

        <select 
          value={filters.action} 
          onChange={(e) => setFilters(prev => ({ ...prev, action: e.target.value }))}
          className="w-full sm:w-auto px-3 py-2 bg-[var(--bg-tertiary)] border border-[var(--border-color)] rounded-lg text-white"
        >
          <option value="">All Actions</option>
          <option value="created">Created</option>
          <option value="updated">Updated</option>
          <option value="deleted">Deleted</option>
          <option value="status_changed">Status Changed</option>
          <option value="delivered">Delivered (Sales)</option>
          <option value="received">Received (Purchase)</option>
          <option value="auto_created">Auto-Created (Procurement)</option>
        </select>
      </div>

      <DataTable 
        columns={columns} 
        data={logs} 
        isLoading={loading}
      />
    </div>
  );
};

export default AuditLogList;
