import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import DataTable from '../../components/common/DataTable';
import Button from '../../components/common/Button';
import StatusBadge from '../../components/common/StatusBadge';
import { FiPlus, FiSearch } from 'react-icons/fi';
import toast from 'react-hot-toast';

const BomList = () => {
  const [boms, setBoms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    fetchBoms();
  }, []);

  const fetchBoms = async () => {
    try {
      const { data } = await api.get('/bom');
      setBoms(data);
    } catch (error) {
      toast.error('Failed to load Bill of Materials');
    } finally {
      setLoading(false);
    }
  };

  const filteredBoms = boms.filter(b => 
    b.name.toLowerCase().includes(search.toLowerCase()) || 
    b.product?.name.toLowerCase().includes(search.toLowerCase())
  );

  const columns = [
    { header: 'BoM Name', accessor: row => <span className="font-medium text-white">{row.name}</span> },
    { header: 'Finished Product', accessor: row => (
      <div>
        <span className="text-white">{row.product?.name || 'Unknown'}</span>
        {row.product?.sku && <span className="text-xs text-[var(--text-muted)] block">{row.product.sku}</span>}
      </div>
    )},
    { header: 'Components', accessor: row => <span className="text-[var(--text-secondary)]">{row.components?.length || 0} items</span> },
    { header: 'Operations', accessor: row => <span className="text-[var(--text-secondary)]">{row.operations?.length || 0} steps</span> },
    { header: 'Version', accessor: row => `v${row.version}` },
    { header: 'Status', accessor: row => <StatusBadge status={row.isActive ? 'Active' : 'Inactive'} /> },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white tracking-tight">Bill of Materials</h2>
          <p className="text-[var(--text-secondary)] text-sm mt-1">Manage product recipes and manufacturing operations</p>
        </div>
        <Button onClick={() => navigate('/bom/new')} icon={<FiPlus />}>
          Create BoM
        </Button>
      </div>

      <div className="glass-card p-4">
        <div className="relative">
          <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
          <input
            type="text"
            placeholder="Search by BoM name or product..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full max-w-md pl-10 pr-4 py-2 bg-[var(--bg-tertiary)] border border-[var(--border-color)] rounded-lg text-white focus:outline-none focus:border-[var(--accent-primary)] focus:ring-1 focus:ring-[var(--accent-primary)] transition-colors"
          />
        </div>
      </div>

      <DataTable 
        columns={columns} 
        data={filteredBoms} 
        isLoading={loading}
        onRowClick={(row) => navigate(`/bom/${row._id}`)}
        emptyStateProps={{
          title: "No BoMs found",
          description: "Create a Bill of Materials to define how products are manufactured.",
          action: <Button onClick={() => navigate('/bom/new')}>Create BoM</Button>
        }}
      />
    </div>
  );
};

export default BomList;
