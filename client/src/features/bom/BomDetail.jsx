import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../services/api';
import Button from '../../components/common/Button';
import StatusBadge from '../../components/common/StatusBadge';
import { FiArrowLeft, FiEdit2, FiLayers, FiSettings, FiPackage, FiClock } from 'react-icons/fi';
import toast from 'react-hot-toast';

const BomDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [bom, setBom] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBom = async () => {
      try {
        const { data } = await api.get(`/bom/${id}`);
        setBom(data);
      } catch (error) {
        toast.error('Failed to load BoM');
        navigate('/bom');
      } finally {
        setLoading(false);
      }
    };
    fetchBom();
  }, [id, navigate]);

  if (loading) return <div className="p-8 text-center">Loading...</div>;
  if (!bom) return null;

  const totalCost = bom.components.reduce((sum, c) => sum + ((c.product?.costPrice || 0) * c.quantity), 0);
  const totalDuration = bom.operations.reduce((sum, o) => sum + o.duration, 0);

  return (
    <div className="space-y-6 max-w-5xl mx-auto animate-fadeIn">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate('/bom')} className="p-2 text-[var(--text-muted)] hover:text-white bg-[var(--bg-card)] rounded-lg transition-colors">
            <FiArrowLeft />
          </button>
          <div>
            <div className="flex items-center gap-3">
              <h2 className="text-2xl font-bold text-white tracking-tight">{bom.name}</h2>
              <StatusBadge status={bom.isActive ? 'Active' : 'Inactive'} />
              <span className="bg-[var(--bg-tertiary)] border border-[var(--border-color)] text-[var(--text-secondary)] text-xs px-2 py-1 rounded-full">v{bom.version}</span>
            </div>
          </div>
        </div>
        <Button onClick={() => navigate(`/bom/${id}/edit`)} icon={<FiEdit2 />}>
          Edit BoM
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass-card p-6 md:col-span-1 border-t-4 border-t-[var(--accent-primary)]">
          <h3 className="text-sm font-semibold text-[var(--text-secondary)] uppercase tracking-wider mb-4 flex items-center gap-2">
            <FiPackage /> Finished Product
          </h3>
          <div className="space-y-4">
            <div>
              <p className="text-xl font-bold text-white">{bom.product?.name || 'Unknown'}</p>
              <p className="text-sm text-[var(--text-muted)] mt-1">{bom.product?.sku}</p>
            </div>
            <div className="pt-4 border-t border-[var(--border-color)]">
              <p className="text-sm text-[var(--text-muted)] mb-1">Total Component Cost</p>
              <p className="text-2xl font-bold text-emerald-400">${totalCost.toFixed(2)}</p>
            </div>
            <div className="pt-4 border-t border-[var(--border-color)]">
              <p className="text-sm text-[var(--text-muted)] mb-1">Total Est. Duration</p>
              <p className="text-xl font-semibold text-amber-400 flex items-center gap-2">
                <FiClock /> {totalDuration} mins
              </p>
            </div>
          </div>
        </div>

        <div className="md:col-span-2 space-y-6">
          <div className="glass-card p-6">
            <h3 className="text-lg font-semibold text-white mb-4 border-b border-[var(--border-color)] pb-2 flex items-center gap-2">
              <FiLayers className="text-[var(--accent-primary)]" /> Materials / Components
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="text-[var(--text-secondary)] border-b border-[var(--border-color)]">
                  <tr>
                    <th className="pb-3 font-medium">Component</th>
                    <th className="pb-3 font-medium text-center">Required Qty</th>
                    <th className="pb-3 font-medium text-right">Unit Cost</th>
                    <th className="pb-3 font-medium text-right">Subtotal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-color)]">
                  {bom.components.map((item, i) => (
                    <tr key={i}>
                      <td className="py-3 text-white">
                        {item.product?.name || 'Unknown'}
                        {item.product?.sku && <span className="text-xs text-[var(--text-muted)] block">{item.product.sku}</span>}
                      </td>
                      <td className="py-3 text-center text-white font-medium">{item.quantity}</td>
                      <td className="py-3 text-right text-[var(--text-muted)]">${item.product?.costPrice?.toFixed(2) || '0.00'}</td>
                      <td className="py-3 text-right text-emerald-400 font-medium">
                        ${((item.product?.costPrice || 0) * item.quantity).toFixed(2)}
                      </td>
                    </tr>
                  ))}
                  {bom.components.length === 0 && (
                    <tr><td colSpan="4" className="py-4 text-center text-[var(--text-muted)]">No components defined</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="glass-card p-6">
            <h3 className="text-lg font-semibold text-white mb-4 border-b border-[var(--border-color)] pb-2 flex items-center gap-2">
              <FiSettings className="text-[var(--accent-secondary)]" /> Routing / Operations
            </h3>
            <div className="space-y-4">
              {bom.operations.sort((a, b) => a.sequence - b.sequence).map((op, i) => (
                <div key={i} className="flex items-center gap-4 p-4 bg-[var(--bg-tertiary)] rounded-lg border border-[var(--border-color)] relative overflow-hidden">
                  <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-[var(--accent-secondary)] to-transparent"></div>
                  <div className="w-8 h-8 rounded-full bg-[var(--bg-secondary)] border border-[var(--border-color)] flex items-center justify-center text-white font-bold shrink-0 shadow-md">
                    {op.sequence}
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold text-white text-lg">{op.name}</p>
                    <p className="text-sm text-[var(--text-muted)] mt-1 flex items-center gap-1">
                      {op.workCenter?.name || 'Any Work Center'} 
                      {op.workCenter?.code && <span className="bg-[var(--bg-primary)] px-1.5 py-0.5 rounded text-xs ml-2">{op.workCenter.code}</span>}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[var(--bg-secondary)] border border-[var(--border-color)] text-amber-400 font-medium text-sm">
                      <FiClock /> {op.duration} mins
                    </span>
                  </div>
                </div>
              ))}
              {bom.operations.length === 0 && (
                <div className="text-center py-4 text-[var(--text-muted)]">No operations defined</div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BomDetail;
