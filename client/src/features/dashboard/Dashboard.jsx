import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { FiShoppingCart, FiTruck, FiTool, FiAlertTriangle, FiActivity, FiArrowRight, FiClock } from 'react-icons/fi';
import StatusBadge from '../../components/common/StatusBadge';
import toast from 'react-hot-toast';

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const { data } = await api.get('/dashboard/stats');
        setStats(data);
      } catch (error) {
        toast.error('Failed to load dashboard stats');
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 animate-pulse">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="glass-card h-32 rounded-xl"></div>
        ))}
        <div className="glass-card h-96 lg:col-span-2 rounded-xl"></div>
        <div className="glass-card h-96 lg:col-span-2 rounded-xl"></div>
      </div>
    );
  }

  const StatCard = ({ title, main, sub, icon, trend, colorClass, onClick }) => (
    <div
      onClick={onClick}
      className="glass-card p-6 relative overflow-hidden group cursor-pointer"
    >
      <div className="flex justify-between items-start mb-4 relative z-10">
        <div>
          <p className="text-[var(--text-secondary)] font-medium text-sm mb-1">{title}</p>
          <h3 className="text-3xl font-bold text-white">{main}</h3>
        </div>
        <div className={`p-3 rounded-xl ${colorClass}/10 border border-[var(--border-color)]`}>
          {icon}
        </div>
      </div>
      <div className="flex items-center gap-2 mt-4 text-sm relative z-10 border-t border-[var(--border-color)] pt-3">
        <span className="font-medium text-white">{sub}</span>
        <span className="text-[var(--text-muted)]">{trend}</span>
      </div>
    </div>
  );

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-white tracking-tight">Business Overview</h2>
        <div className="text-sm text-[var(--text-muted)] flex items-center gap-2">
          <FiActivity className="animate-pulse text-[var(--accent-primary)]" /> Real-time updates
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
        <StatCard 
          title="Sales Orders" 
          main={stats.salesOrders.total} 
          sub={stats.salesOrders.pending} 
          trend="pending delivery"
          icon={<FiShoppingCart size={24} className="text-blue-400" />}
          colorClass="bg-blue-500"
          onClick={() => navigate('/sales')}
        />
        <StatCard 
          title="Purchase Orders" 
          main={stats.purchaseOrders.total} 
          sub={stats.purchaseOrders.partialReceipts} 
          trend="partially received"
          icon={<FiTruck size={24} className="text-emerald-400" />}
          colorClass="bg-emerald-500"
          onClick={() => navigate('/purchase')}
        />
        <StatCard 
          title="Manufacturing" 
          main={stats.manufacturingOrders.total} 
          sub={stats.manufacturingOrders.inProgress} 
          trend="in progress"
          icon={<FiTool size={24} className="text-amber-400" />}
          colorClass="bg-amber-500"
          onClick={() => navigate('/manufacturing')}
        />
        <StatCard 
          title="Low Stock Alerts" 
          main={stats.lowStockAlerts} 
          sub="Items" 
          trend="need restocking"
          icon={<FiAlertTriangle size={24} className="text-red-400" />}
          colorClass="bg-red-500"
          onClick={() => navigate('/inventory')}
        />
        <StatCard
          title="Delayed Work"
          main={stats.delayedOrders?.total || 0}
          sub={`${stats.delayedOrders?.sales || 0} SO / ${stats.delayedOrders?.manufacturing || 0} MO`}
          trend="need attention"
          icon={<FiClock size={24} className="text-orange-400" />}
          colorClass="bg-orange-500"
          onClick={() => navigate('/dashboard')}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass-card flex flex-col">
          <div className="p-6 border-b border-[var(--border-color)] flex justify-between items-center">
            <h3 className="text-lg font-semibold text-white">Recent Sales Orders</h3>
            <button onClick={() => navigate('/sales')} className="text-sm text-[var(--accent-primary-light)] hover:text-white flex items-center gap-1 transition-colors">
              View All <FiArrowRight />
            </button>
          </div>
          <div className="p-0 overflow-x-auto flex-1">
            <table className="w-full text-left text-sm">
              <tbody className="divide-y divide-[var(--border-color)]">
                {stats.recentSalesOrders.map((order, i) => (
                  <tr key={i} className="hover:bg-[var(--bg-tertiary)] transition-colors cursor-pointer" onClick={() => navigate(`/sales/${order._id}`)}>
                    <td className="p-4">
                      <p className="font-medium text-white">{order.orderNumber}</p>
                      <p className="text-xs text-[var(--text-muted)] mt-1">{new Date(order.createdAt).toLocaleDateString()}</p>
                    </td>
                    <td className="p-4 text-[var(--text-secondary)]">{order.customer?.name}</td>
                    <td className="p-4 text-right font-medium text-emerald-400">${order.totalAmount?.toFixed(2)}</td>
                    <td className="p-4 text-right"><StatusBadge status={order.status} /></td>
                  </tr>
                ))}
                {stats.recentSalesOrders.length === 0 && (
                  <tr><td colSpan="4" className="p-8 text-center text-[var(--text-muted)]">No recent sales orders</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="glass-card flex flex-col">
          <div className="p-6 border-b border-[var(--border-color)] flex justify-between items-center">
            <h3 className="text-lg font-semibold text-white">Active Manufacturing</h3>
            <button onClick={() => navigate('/manufacturing')} className="text-sm text-[var(--accent-primary-light)] hover:text-white flex items-center gap-1 transition-colors">
              View All <FiArrowRight />
            </button>
          </div>
          <div className="p-0 overflow-x-auto flex-1">
            <table className="w-full text-left text-sm">
              <tbody className="divide-y divide-[var(--border-color)]">
                {stats.recentManufacturingOrders.map((order, i) => (
                  <tr key={i} className="hover:bg-[var(--bg-tertiary)] transition-colors cursor-pointer" onClick={() => navigate(`/manufacturing/${order._id}`)}>
                    <td className="p-4">
                      <p className="font-medium text-white">{order.orderNumber}</p>
                      {order.triggeredBy === 'auto' && <span className="bg-[var(--accent-primary)]/20 text-[var(--accent-primary-light)] text-[10px] px-1.5 py-0.5 rounded mt-1 inline-block">Auto</span>}
                    </td>
                    <td className="p-4">
                      <p className="text-[var(--text-secondary)]">{order.product?.name}</p>
                      <p className="text-xs text-amber-400 mt-1">{order.quantity} units</p>
                    </td>
                    <td className="p-4 text-right"><StatusBadge status={order.status} /></td>
                  </tr>
                ))}
                {stats.recentManufacturingOrders.length === 0 && (
                  <tr><td colSpan="3" className="p-8 text-center text-[var(--text-muted)]">No recent manufacturing orders</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
