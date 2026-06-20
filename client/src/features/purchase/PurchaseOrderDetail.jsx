import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../services/api';
import Button from '../../components/common/Button';
import StatusBadge from '../../components/common/StatusBadge';
import Modal from '../../components/common/Modal';
import { FiArrowLeft, FiCheck, FiDownload } from 'react-icons/fi';
import toast from 'react-hot-toast';

const PurchaseOrderDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  
  const [isReceiveModalOpen, setIsReceiveModalOpen] = useState(false);
  const [receiveData, setReceiveData] = useState([]);

  useEffect(() => {
    fetchOrder();
  }, [id]);

  const fetchOrder = async () => {
    try {
      const { data } = await api.get(`/purchase/${id}`);
      setOrder(data);
      setReceiveData(data.items.map(item => ({
        quantity: item.quantity - item.receivedQty
      })));
    } catch (error) {
      toast.error('Failed to load order');
      navigate('/purchase');
    } finally {
      setLoading(false);
    }
  };

  const handleConfirm = async () => {
    if (!window.confirm('Confirm this Purchase Order?')) return;
    setActionLoading(true);
    try {
      await api.post(`/purchase/${id}/confirm`);
      toast.success('PO confirmed');
      fetchOrder();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to confirm PO');
    } finally {
      setActionLoading(false);
    }
  };

  const handleReceive = async () => {
    const receipts = receiveData
      .map((d, index) => ({ itemIndex: index, quantity: Number(d.quantity) }))
      .filter(d => d.quantity > 0);

    if (receipts.length === 0) return toast.error('Enter quantities to receive');

    setActionLoading(true);
    try {
      await api.post(`/purchase/${id}/receive`, { receipts });
      toast.success('Receipt processed successfully');
      setIsReceiveModalOpen(false);
      fetchOrder();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to process receipt');
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) return <div className="p-8 text-center">Loading...</div>;
  if (!order) return null;

  return (
    <div className="space-y-6 max-w-5xl mx-auto animate-fadeIn">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate('/purchase')} className="p-2 text-[var(--text-muted)] hover:text-white bg-[var(--bg-card)] rounded-lg transition-colors">
            <FiArrowLeft />
          </button>
          <div>
            <div className="flex items-center gap-3">
              <h2 className="text-2xl font-bold text-white tracking-tight">{order.orderNumber}</h2>
              <StatusBadge status={order.status} />
              {order.triggeredBy === 'auto' && <span className="bg-[var(--accent-primary)]/20 text-[var(--accent-primary-light)] text-xs px-2 py-1 rounded-full font-medium">Auto-Created</span>}
            </div>
            <p className="text-[var(--text-muted)] text-sm">{new Date(order.createdAt).toLocaleString()}</p>
          </div>
        </div>
        
        <div className="flex gap-2">
          {order.status === 'draft' && (
            <Button onClick={handleConfirm} isLoading={actionLoading} icon={<FiCheck />} variant="success">
              Confirm PO
            </Button>
          )}
          {['confirmed', 'partially_received'].includes(order.status) && (
            <Button onClick={() => setIsReceiveModalOpen(true)} icon={<FiDownload />}>
              Receive Items
            </Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass-card p-6 md:col-span-2">
          <h3 className="text-lg font-semibold text-white mb-4 border-b border-[var(--border-color)] pb-2">Line Items</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-[var(--text-secondary)] border-b border-[var(--border-color)]">
                <tr>
                  <th className="pb-3 font-medium">Product</th>
                  <th className="pb-3 font-medium text-center">Ordered</th>
                  <th className="pb-3 font-medium text-center">Received</th>
                  <th className="pb-3 font-medium text-right">Unit Cost</th>
                  <th className="pb-3 font-medium text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-color)]">
                {order.items.map((item, i) => (
                  <tr key={i}>
                    <td className="py-3 text-white">
                      {item.product?.name || item.productName || 'Unknown Product'}
                      {item.product?.sku && <span className="text-xs text-[var(--text-muted)] block">{item.product.sku}</span>}
                    </td>
                    <td className="py-3 text-center text-white font-medium">{item.quantity}</td>
                    <td className="py-3 text-center">
                      <span className={item.receivedQty >= item.quantity ? 'text-emerald-400 font-medium' : 'text-amber-400 font-medium'}>
                        {item.receivedQty}
                      </span>
                    </td>
                    <td className="py-3 text-right text-[var(--text-muted)]">${item.unitPrice?.toFixed(2)}</td>
                    <td className="py-3 text-right text-white font-medium">${item.total?.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="border-t border-[var(--border-color)] pt-4 mt-4 flex justify-end">
            <div className="text-right">
              <p className="text-sm text-[var(--text-muted)] mb-1">Total Amount</p>
              <p className="text-2xl font-bold text-emerald-400">${order.totalAmount?.toFixed(2)}</p>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="glass-card p-6">
            <h3 className="text-sm font-semibold text-[var(--text-secondary)] uppercase tracking-wider mb-4">Vendor Details</h3>
            {order.vendor ? (
              <div>
                <p className="font-medium text-white mb-1">{order.vendor.name}</p>
                <p className="text-sm text-[var(--text-muted)]">{order.vendor.email}</p>
                <p className="text-sm text-[var(--text-muted)]">{order.vendor.phone}</p>
                {order.vendor.address && <p className="text-sm text-[var(--text-muted)] mt-2">{order.vendor.address}</p>}
              </div>
            ) : (
              <p className="text-sm text-[var(--text-muted)]">No vendor assigned</p>
            )}
          </div>
          
          <div className="glass-card p-6">
            <h3 className="text-sm font-semibold text-[var(--text-secondary)] uppercase tracking-wider mb-4">Order Info</h3>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-[var(--text-muted)]">Created By</span>
                <span className="text-white">{order.createdBy?.displayName || 'System'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--text-muted)]">Triggered By</span>
                <span className="text-white capitalize">{order.triggeredBy}</span>
              </div>
              {order.sourceOrder && (
                <div className="flex justify-between pt-3 border-t border-[var(--border-color)]">
                  <span className="text-[var(--text-muted)]">Source Sales Order</span>
                  <span className="text-[var(--accent-primary-light)] hover:underline cursor-pointer" onClick={() => navigate(`/sales/${order.sourceOrder._id}`)}>
                    {order.sourceOrder.orderNumber}
                  </span>
                </div>
              )}
              {order.notes && (
                <div className="pt-3 border-t border-[var(--border-color)]">
                  <span className="text-[var(--text-muted)] block mb-1">Notes</span>
                  <span className="text-white">{order.notes}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <Modal 
        isOpen={isReceiveModalOpen} 
        onClose={() => setIsReceiveModalOpen(false)}
        title="Receive Items"
        maxWidth="max-w-2xl"
      >
        <div className="space-y-4">
          <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 p-3 rounded-lg text-sm mb-4">
            Receiving items will increase the on-hand stock quantity in the inventory.
          </div>
          
          <div className="grid grid-cols-12 gap-4 text-sm font-medium text-[var(--text-secondary)] pb-2 border-b border-[var(--border-color)]">
            <div className="col-span-6">Product</div>
            <div className="col-span-3 text-center">Pending</div>
            <div className="col-span-3 text-center">Receive Qty</div>
          </div>

          {order.items.map((item, index) => {
            const pending = item.quantity - item.receivedQty;
            if (pending <= 0) return null;
            
            return (
              <div key={index} className="grid grid-cols-12 gap-4 items-center py-2">
                <div className="col-span-6 text-white text-sm">
                  {item.product?.name || item.productName}
                </div>
                <div className="col-span-3 text-center text-[var(--text-muted)] text-sm">
                  {pending}
                </div>
                <div className="col-span-3">
                  <input
                    type="number"
                    min="0"
                    max={pending}
                    value={receiveData[index]?.quantity || 0}
                    onChange={(e) => {
                      const newData = [...receiveData];
                      newData[index] = { quantity: e.target.value };
                      setReceiveData(newData);
                    }}
                    className="w-full px-2 py-1.5 bg-[var(--bg-tertiary)] border border-[var(--border-color)] rounded text-white text-center text-sm"
                  />
                </div>
              </div>
            );
          })}

          <div className="flex justify-end gap-3 pt-4 border-t border-[var(--border-color)] mt-6">
            <Button variant="ghost" onClick={() => setIsReceiveModalOpen(false)}>Cancel</Button>
            <Button onClick={handleReceive} isLoading={actionLoading} icon={<FiDownload />}>Confirm Receipt</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default PurchaseOrderDetail;
