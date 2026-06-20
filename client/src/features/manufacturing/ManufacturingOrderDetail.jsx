import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../services/api';
import Button from '../../components/common/Button';
import StatusBadge from '../../components/common/StatusBadge';
import { FiArrowLeft, FiCheck, FiPlay, FiCheckSquare, FiXCircle, FiTool, FiClock, FiLayers } from 'react-icons/fi';
import toast from 'react-hot-toast';

const ManufacturingOrderDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    fetchOrder();
  }, [id]);

  const fetchOrder = async () => {
    try {
      const { data } = await api.get(`/manufacturing/${id}`);
      setOrder(data);
    } catch (error) {
      toast.error('Failed to load MO');
      navigate('/manufacturing');
    } finally {
      setLoading(false);
    }
  };

  const handleAction = async (actionPath, successMsg) => {
    setActionLoading(true);
    try {
      await api.post(`/manufacturing/${id}/${actionPath}`);
      toast.success(successMsg);
      fetchOrder();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Action failed');
    } finally {
      setActionLoading(false);
    }
  };

  const handleWorkOrderAction = async (woId, action) => {
    try {
      await api.post(`/work-centers/work-orders/${woId}/${action}`);
      toast.success(`Work order ${action === 'start' ? 'started' : 'completed'}`);
      fetchOrder();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update work order');
    }
  };

  if (loading) return <div className="p-8 text-center">Loading...</div>;
  if (!order) return null;

  return (
    <div className="space-y-6 max-w-6xl mx-auto animate-fadeIn">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate('/manufacturing')} className="p-2 text-[var(--text-muted)] hover:text-white bg-[var(--bg-card)] rounded-lg transition-colors">
            <FiArrowLeft />
          </button>
          <div>
            <div className="flex items-center gap-3">
              <h2 className="text-2xl font-bold text-white tracking-tight">{order.orderNumber}</h2>
              <StatusBadge status={order.status} />
              {order.triggeredBy === 'auto' && <span className="bg-[var(--accent-primary)]/20 text-[var(--accent-primary-light)] text-xs px-2 py-1 rounded-full font-medium">Auto-Created</span>}
            </div>
          </div>
        </div>
        
        <div className="flex gap-2">
          {order.status === 'draft' && (
            <Button onClick={() => handleAction('confirm', 'MO Confirmed, materials reserved')} isLoading={actionLoading} icon={<FiCheck />} variant="secondary">
              Confirm Order
            </Button>
          )}
          {order.status === 'confirmed' && (
            <Button onClick={() => handleAction('start', 'Production started')} isLoading={actionLoading} icon={<FiPlay />} className="bg-amber-500 hover:bg-amber-600 text-white">
              Start Production
            </Button>
          )}
          {order.status === 'in_progress' && (
            <Button onClick={() => handleAction('complete', 'MO Completed, inventory updated')} isLoading={actionLoading} icon={<FiCheckSquare />} variant="success">
              Complete MO
            </Button>
          )}
          {['draft', 'confirmed', 'in_progress'].includes(order.status) && (
            <Button onClick={() => handleAction('cancel', 'MO Cancelled')} isLoading={actionLoading} icon={<FiXCircle />} variant="danger">
              Cancel
            </Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column */}
        <div className="lg:col-span-2 space-y-6">
          {/* Work Orders */}
          <div className="glass-card p-6">
            <h3 className="text-lg font-semibold text-white mb-4 border-b border-[var(--border-color)] pb-2 flex items-center gap-2">
              <FiTool className="text-[var(--accent-secondary)]" /> Production Steps (Work Orders)
            </h3>
            
            {order.status === 'draft' || order.status === 'confirmed' ? (
              <div className="bg-[var(--bg-tertiary)] border border-[var(--border-color)] rounded-lg p-6 text-center text-[var(--text-muted)]">
                <FiClock size={32} className="mx-auto mb-3 opacity-50" />
                <p>Start production to manage individual work orders.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {order.workOrders.sort((a, b) => a.sequence - b.sequence).map((wo) => (
                  <div key={wo._id} className="flex flex-col sm:flex-row sm:items-center gap-4 p-4 bg-[var(--bg-tertiary)] rounded-lg border border-[var(--border-color)] relative overflow-hidden">
                    <div className={`absolute left-0 top-0 bottom-0 w-1 ${wo.status === 'done' ? 'bg-emerald-500' : wo.status === 'in_progress' ? 'bg-amber-500 animate-pulse' : 'bg-slate-500'}`}></div>
                    
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="w-6 h-6 rounded-full bg-[var(--bg-secondary)] border border-[var(--border-color)] flex items-center justify-center text-xs font-bold text-white">{wo.sequence}</span>
                        <h4 className="font-semibold text-white text-lg">{wo.operationName}</h4>
                      </div>
                      <p className="text-sm text-[var(--text-muted)] flex items-center gap-2">
                        {wo.workCenter?.name || 'Any Work Center'}
                        <span className="w-1 h-1 rounded-full bg-[var(--text-muted)]"></span>
                        Est: {wo.duration}m
                        {wo.actualDuration > 0 && <span><span className="w-1 h-1 rounded-full bg-[var(--text-muted)] mx-2 inline-block"></span>Act: {wo.actualDuration}m</span>}
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      <StatusBadge status={wo.status} />
                      
                      {order.status === 'in_progress' && (
                        <div className="flex gap-2">
                          {wo.status === 'pending' && (
                            <Button size="sm" onClick={() => handleWorkOrderAction(wo._id, 'start')} className="bg-amber-500/20 text-amber-400 hover:bg-amber-500/30 border border-amber-500/30">
                              Start
                            </Button>
                          )}
                          {wo.status === 'in_progress' && (
                            <Button size="sm" onClick={() => handleWorkOrderAction(wo._id, 'complete')} className="bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30 border border-emerald-500/30">
                              Finish
                            </Button>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Components */}
          <div className="glass-card p-6">
            <h3 className="text-lg font-semibold text-white mb-4 border-b border-[var(--border-color)] pb-2 flex items-center gap-2">
              <FiLayers className="text-[var(--accent-primary)]" /> Material Consumption
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="text-[var(--text-secondary)] border-b border-[var(--border-color)]">
                  <tr>
                    <th className="pb-3 font-medium">Component</th>
                    <th className="pb-3 font-medium text-center">To Consume</th>
                    <th className="pb-3 font-medium text-center">Consumed</th>
                    <th className="pb-3 font-medium text-right">Stock Available</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-color)]">
                  {order.components.map((item, i) => (
                    <tr key={i}>
                      <td className="py-3 text-white">
                        {item.product?.name || item.productName || 'Unknown'}
                        {item.product?.sku && <span className="text-xs text-[var(--text-muted)] block">{item.product.sku}</span>}
                      </td>
                      <td className="py-3 text-center text-white font-medium">{item.requiredQty}</td>
                      <td className="py-3 text-center">
                        <span className={item.consumedQty >= item.requiredQty ? 'text-emerald-400 font-medium' : 'text-amber-400 font-medium'}>
                          {item.consumedQty}
                        </span>
                      </td>
                      <td className="py-3 text-right">
                        {item.product ? (
                          <span className={item.product.onHandQty >= item.requiredQty ? 'text-emerald-400' : 'text-red-400 font-medium'}>
                            {item.product.onHandQty} On Hand
                          </span>
                        ) : '-'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {order.status === 'in_progress' && (
              <div className="mt-4 p-3 bg-[var(--bg-tertiary)] border border-[var(--border-color)] rounded-lg text-sm text-[var(--text-secondary)]">
                <FiLayers className="inline mr-2" /> Materials will be officially deducted from stock when the MO is completed.
              </div>
            )}
          </div>
        </div>

        {/* Right Column */}
        <div className="space-y-6">
          <div className="glass-card p-6 border-t-4 border-t-[var(--accent-primary)]">
            <h3 className="text-sm font-semibold text-[var(--text-secondary)] uppercase tracking-wider mb-4">Production Goal</h3>
            <div className="text-center pb-4 border-b border-[var(--border-color)] mb-4">
              <div className="text-5xl font-bold text-emerald-400 mb-2 drop-shadow-[0_0_10px_rgba(16,185,129,0.3)]">{order.quantity}</div>
              <p className="text-sm text-white font-medium">{order.product?.name}</p>
              <p className="text-xs text-[var(--text-muted)] mt-1">{order.bom?.name}</p>
            </div>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-[var(--text-muted)]">Assignee</span>
                <span className="text-white">{order.assignee || 'Unassigned'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--text-muted)]">Created By</span>
                <span className="text-white">{order.createdBy?.displayName || 'System'}</span>
              </div>
            </div>
          </div>

          <div className="glass-card p-6">
            <h3 className="text-sm font-semibold text-[var(--text-secondary)] uppercase tracking-wider mb-4">Timestamps</h3>
            <div className="space-y-4 relative before:absolute before:inset-0 before:ml-2 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-[var(--border-color)] before:to-transparent">
              
              <div className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                <div className="flex items-center justify-center w-5 h-5 rounded-full border-2 border-[var(--bg-primary)] bg-[var(--accent-primary)] text-white shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 z-10"></div>
                <div className="w-[calc(100%-2.5rem)] md:w-[calc(50%-1.5rem)] pl-4 md:p-0 md:group-odd:text-right md:group-even:text-left">
                  <div className="flex flex-col">
                    <span className="font-medium text-white text-sm">Created</span>
                    <span className="text-xs text-[var(--text-muted)]">{new Date(order.createdAt).toLocaleString()}</span>
                  </div>
                </div>
              </div>

              {order.startedAt && (
                <div className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                  <div className="flex items-center justify-center w-5 h-5 rounded-full border-2 border-[var(--bg-primary)] bg-amber-500 text-white shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 z-10"></div>
                  <div className="w-[calc(100%-2.5rem)] md:w-[calc(50%-1.5rem)] pl-4 md:p-0 md:group-odd:text-right md:group-even:text-left">
                    <div className="flex flex-col">
                      <span className="font-medium text-white text-sm">Started</span>
                      <span className="text-xs text-[var(--text-muted)]">{new Date(order.startedAt).toLocaleString()}</span>
                    </div>
                  </div>
                </div>
              )}

              {order.completedAt && (
                <div className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                  <div className="flex items-center justify-center w-5 h-5 rounded-full border-2 border-[var(--bg-primary)] bg-emerald-500 text-white shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 z-10"></div>
                  <div className="w-[calc(100%-2.5rem)] md:w-[calc(50%-1.5rem)] pl-4 md:p-0 md:group-odd:text-right md:group-even:text-left">
                    <div className="flex flex-col">
                      <span className="font-medium text-white text-sm">Completed</span>
                      <span className="text-xs text-[var(--text-muted)]">{new Date(order.completedAt).toLocaleString()}</span>
                    </div>
                  </div>
                </div>
              )}

            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ManufacturingOrderDetail;
